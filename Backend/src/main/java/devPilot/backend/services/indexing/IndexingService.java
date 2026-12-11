package devPilot.backend.services.indexing;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.ai.document.Document;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import devPilot.backend.entity.CodeChunk;
import devPilot.backend.entity.IndexStatus;
import devPilot.backend.entity.Repository;
import devPilot.backend.exceptions.NotFoundException;
import devPilot.backend.exceptions.BadRequestException;
import devPilot.backend.repository.CodeChunkRepository;
import devPilot.backend.repository.RepositoryRepository;
import devPilot.backend.services.UserService;
import devPilot.backend.services.github.GithubApiClient;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class IndexingService {
    private static final int PROGRESS_EVERY_N_FILES = 5;

    private final RepositoryRepository repositoryRepository;
    private final CodeChunkRepository codeChunkRepository;
    private final UserService userService;
    private final GithubApiClient githubApiClient;
    private final CodeFileFilter fileFilter;
    private final CodeChunker codeChunker;

    @Value("${app.indexing.max-file-bytes:102400}")
    private long maxFileBytes;

    public Repository startIndexing(UUID repoId, UUID userId) {
        Repository repo = repositoryRepository.findByIdAndUserId(repoId, userId)
                .orElseThrow(() -> new NotFoundException("Repository not found"));

        if (repo.getIndexStatus() == IndexStatus.INDEXING) {
            throw new BadRequestException("Repository is already being indexed");
        }

        repo.setIndexStatus(IndexStatus.INDEXING);
        repo.setFilesProcessed(0);
        repo.setFileTotle(0);
        repo.setChunkCount(0);
        repo.setErrorMessage(null);
        repo.setUpdatedAt(Instant.now());
        return repositoryRepository.save(repo);
    }

    @Async("indexingExecutor")
    public void indexAsync(UUID repoId, UUID userId) {
        try {
            log.info("Starting repository indexing for {}", repoId);
            doIndex(repoId, userId);
        } catch (Exception ex) {
            log.error("Indexing failed for repo {}", repoId, ex);
            markFailed(repoId, ex.getMessage());
        }
    }

    private void doIndex(UUID repoId, UUID userId) {
        Repository repo = repositoryRepository.findById(repoId)
                .orElseThrow(() -> new NotFoundException("Repository not found"));

        String token = userService.decryptAccessToken(userService.requiredById(userId));

        String owner = repo.getOwner();
        String name = repo.getName();
        String branch = repo.getDefautBranch();
        Map<String, Object> tree = githubApiClient.getRepoTree(token, owner, name, branch);

        if (tree == null || tree.get("tree") == null) {
            throw new IllegalStateException("GitHub returned no file tree for " + repo.getFullName());
        }

        List<String> filePaths = listIndexableFiles(tree);
        log.info("Found {} indexable files for {}", filePaths.size(), repo.getFullName());
        codeChunkRepository.deleteByRepositoryId(repoId);
        updateProgress(repoId, filePaths.size(), 0, 0, IndexStatus.INDEXING, null);
        int processed = 0;
        int totalChunks = 0;

        for (String path : filePaths) {
            String content;
            try {
                content = githubApiClient.getFileContent(token, owner, name, path);
            } catch (Exception ex) {
                log.warn("Skipping file {} in {}: {}", path, repo.getFullName(), ex.getMessage());
                processed++;
                if (processed % PROGRESS_EVERY_N_FILES == 0 || processed == filePaths.size()) {
                    updateProgress(repoId, filePaths.size(), processed, totalChunks, IndexStatus.INDEXING, null);
                }
                continue;
            }

            List<Document> chunks = codeChunker.chunkFile(repoId.toString(), path, content);
            List<CodeChunk> storedChunks = new ArrayList<>(chunks.size());
            for (int i = 0; i < chunks.size(); i++) {
                storedChunks.add(CodeChunk.builder()
                        .repositoryId(repoId)
                        .filePath(path)
                        .language(fileFilter.detectLanguage(path))
                        .chunkIndex(i)
                        .content(chunks.get(i).getText())
                        .build());
            }
            if (!storedChunks.isEmpty()) {
                codeChunkRepository.saveAll(storedChunks);
            }
            totalChunks += storedChunks.size();

            processed++;
            if (processed % PROGRESS_EVERY_N_FILES == 0 || processed == filePaths.size()) {
                updateProgress(repoId, filePaths.size(), processed, totalChunks, IndexStatus.INDEXING, null);
            }
        }

        markReady(repoId, filePaths.size(), processed, totalChunks, repo.getFullName());
    }

    @SuppressWarnings("unchecked")
    private List<String> listIndexableFiles(Map<String, Object> tree) {
        if (tree == null || tree.get("tree") == null) {
            return List.of();
        }

        List<Map<String, Object>> entries = (List<Map<String, Object>>) tree.get("tree");
        return entries.stream()
                .filter(entry -> "blob".equals(String.valueOf(entry.get("type"))))
                .filter(entry -> {
                    String path = String.valueOf(entry.get("path"));
                    long size = entry.get("size") instanceof Number n ? n.longValue() : 0L;
                    return fileFilter.isEligible(path, size, maxFileBytes);
                })
                .map(entry -> String.valueOf(entry.get("path")))
                .toList();
    }

    @Transactional
    protected void updateProgress(
            UUID repoId,
            int total,
            int processed,
            int chunks,
            IndexStatus status,
            String error) {
        Repository repo = repositoryRepository.findById(repoId)
                .orElseThrow(() -> new NotFoundException("Repository not found"));
        repo.setFileTotle(total);
        repo.setFilesProcessed(processed);
        repo.setChunkCount(chunks);
        repo.setIndexStatus(status);
        repo.setErrorMessage(error);
        repo.setUpdatedAt(Instant.now());
        repositoryRepository.save(repo);
    }

    @Transactional
    protected void markReady(
            UUID repoId,
            int totalFiles,
            int processedFiles,
            int totalChunks,
            String fullName) {
        Repository repo = repositoryRepository.findById(repoId)
                .orElseThrow(() -> new NotFoundException("Repository not found"));
        repo.setIndexStatus(IndexStatus.READY);
        repo.setFileTotle(totalFiles);
        repo.setFilesProcessed(processedFiles);
        repo.setChunkCount(totalChunks);
        repo.setErrorMessage(null);
        repo.setUpdatedAt(Instant.now());
        repositoryRepository.save(repo);
        log.info("Indexed {} files ({} chunks) for {}", processedFiles, totalChunks, fullName);
    }

    @Transactional
    protected void markFailed(UUID repoId, String message) {
        Repository repo = repositoryRepository.findById(repoId)
                .orElseThrow(() -> new NotFoundException("Repository not found"));
        String safeMessage = message != null && message.length() > 2000 ? message.substring(0, 2000) : message;
        repo.setIndexStatus(IndexStatus.FAILED);
        repo.setErrorMessage(safeMessage);
        repo.setUpdatedAt(Instant.now());
        repositoryRepository.save(repo);
    }
}
