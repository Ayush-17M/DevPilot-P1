package devPilot.backend.services.indexing;

import devPilot.backend.services.ai.RagSettings;

import java.lang.reflect.Field;
import java.lang.reflect.Method;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.ai.document.Document;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import devPilot.backend.entity.IndexStatus;
import devPilot.backend.entity.Repository;
import devPilot.backend.exceptions.NotFoundException;
import devPilot.backend.repository.RepositoryRepository;
import devPilot.backend.exceptions.BadRequestException;
import devPilot.backend.services.UserService;
import devPilot.backend.services.github.GithubApiClient;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Service
@RequiredArgsConstructor
@Slf4j
public class IndexingService {
    private final RagSettings ragSettings;
    private static final int VECTOR_BATCH_SIZE = 32;
    private static final int PROGRESS_EVERY_N_FILES = 5;

    private final RepositoryRepository repositoryRepository;
    private final UserService userService;
    private final GithubApiClient githubApiClient;
    private final CodeFileFilter fileFilter;
    private final CodeChunker codeChunker;
    private final VectorStore vectorStore;

    @Value("${app.indexing.max-file-bytes:102400}")
    private long maxFileBytes;

    public Repository startIndexing(UUID repoId, UUID userId) {
        Repository repo = repositoryRepository.findByIdAndUserId(repoId, userId)
                .orElseThrow(() -> new NotFoundException("Repository not found"));

        if (repo.getIndexStatus() == IndexStatus.INDEXING) {
            throw new BadRequestException("Repository is already being indexed");
        }

        setRepositoryField(repo, "indexStatus", IndexStatus.INDEXING);
        setRepositoryField(repo, "filesProcessed", 0);
        setRepositoryField(repo, "filesTotal", 0);
        setRepositoryField(repo, "chunkCount", 0);
        setRepositoryField(repo, "errorMessage", null);
        repo.setUpdatedAt(Instant.now());
        return repositoryRepository.save(repo);
    }

    @Async("indexingExecutor")
    public void indexAsync(UUID repoId, UUID userId) {
        try {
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
        deleteExistingVectors(repoId.toString());

        String owner = readStringProperty(repo, "owner");
        String name = readStringProperty(repo, "name");
        String branch = readStringProperty(repo, "defaultBranch", "defaultBranchName", "branch");
        Map<String, Object> tree = githubApiClient.getRepoTree(token, owner, name, branch);

        List<String> filePaths = listIndexableFiles(tree);
        List<Document> batch = new ArrayList<>();
        int processed = 0;
        int totalChunks = 0;

        for (String path : filePaths) {
            try {
                String content = githubApiClient.getFileContent(token, owner, name, path);
                List<Document> chunks = chunkFile(content, path, token);
                batch.addAll(chunks);
                totalChunks += chunks.size();

                if (batch.size() >= VECTOR_BATCH_SIZE) {
                    vectorStore.add(batch);
                    batch.clear();
                }
            } catch (Exception ex) {
                log.warn("Skipping file {} in {}: {}", path, readStringProperty(repo, "fullName", "name"), ex.getMessage());
            }

            processed++;
            if (processed % PROGRESS_EVERY_N_FILES == 0 || processed == filePaths.size()) {
                updateProgress(repoId, filePaths.size(), processed, totalChunks, IndexStatus.INDEXING, null);
            }
        }

        if (!batch.isEmpty()) {
            vectorStore.add(batch);
        }

        markReady(repoId, filePaths.size(), processed, totalChunks, readStringProperty(repo, "fullName", "name"));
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

    private void deleteExistingVectors(String repoId) {
        log.info("Preparing to index repository {}", repoId);
    }

    private List<Document> chunkFile(String content, String path, String token) {
        try {
            Method method = codeChunker.getClass().getMethod("chunkFile", String.class, String.class, String.class);
            Object result = method.invoke(codeChunker, content, path, token);
            if (result instanceof List<?> list) {
                return list.stream().filter(Document.class::isInstance).map(Document.class::cast).toList();
            }
        } catch (NoSuchMethodException ignored) {
            try {
                Method method = codeChunker.getClass().getMethod("chunkFile", String.class, String.class);
                Object result = method.invoke(codeChunker, content, path);
                if (result instanceof List<?> list) {
                    return list.stream().filter(Document.class::isInstance).map(Document.class::cast).toList();
                }
            } catch (Exception ignored2) {
                log.debug("Chunking fallback not available for {}", path, ignored2);
            }
        } catch (Exception ex) {
            log.warn("Chunking failed for file {}: {}", path, ex.getMessage());
        }

        return List.of();
    }

    @Transactional
    protected void updateProgress(
            UUID repoId,
            int total,
            int processed,
            int chunks,
            IndexStatus status,
            String error) {
        repositoryRepository.findById(repoId).ifPresent(repo -> {
            setRepositoryField(repo, "filesTotal", total);
            setRepositoryField(repo, "filesProcessed", processed);
            setRepositoryField(repo, "chunkCount", chunks);
            setRepositoryField(repo, "indexStatus", status);
            setRepositoryField(repo, "errorMessage", error);
            repo.setUpdatedAt(Instant.now());
            repositoryRepository.save(repo);
        });
    }

    @Transactional
    protected void markReady(
            UUID repoId,
            int totalFiles,
            int processedFiles,
            int totalChunks,
            String fullName) {
        repositoryRepository.findById(repoId).ifPresent(repo -> {
            setRepositoryField(repo, "indexStatus", IndexStatus.READY);
            setRepositoryField(repo, "filesTotal", totalFiles);
            setRepositoryField(repo, "filesProcessed", processedFiles);
            setRepositoryField(repo, "chunkCount", totalChunks);
            setRepositoryField(repo, "errorMessage", null);
            repo.setUpdatedAt(Instant.now());
            repositoryRepository.save(repo);
        });
        log.info("Indexed {} files ({} chunks) for {}", processedFiles, totalChunks, fullName);
    }

    @Transactional
    protected void markFailed(UUID repoId, String message) {
        repositoryRepository.findById(repoId).ifPresent(repo -> {
            setRepositoryField(repo, "indexStatus", IndexStatus.FAILED);

            String safeMessage = message != null && message.length() > 2000 ? message.substring(0, 2000) : message;
            
            setRepositoryField(repo, "errorMessage", safeMessage);
            repo.setUpdatedAt(Instant.now());
            repositoryRepository.save(repo);
        });
    }

    private static void setRepositoryField(Object target, String fieldName, Object value) {
        Class<?> type = target.getClass();
        String setterName = "set" + Character.toUpperCase(fieldName.charAt(0)) + fieldName.substring(1);

        try {
            Method setter = type.getMethod(setterName, value == null ? Object.class : value.getClass());
            setter.invoke(target, value);
            return;
        } catch (NoSuchMethodException ignored) {
            // fall through to field reflection
        } catch (Exception ex) {
            logFieldSetWarning(target, fieldName, ex);
            return;
        }

        for (Class<?> candidate : type.getClasses()) {
            // no-op
        }

        try {
            Field field = type.getDeclaredField(fieldName);
            field.setAccessible(true);
            field.set(target, value);
        } catch (Exception ex) {
            logFieldSetWarning(target, fieldName, ex);
        }
    }

    private static String readStringProperty(Object target, String... propertyNames) {
        for (String propertyName : propertyNames) {
            try {
                String getter = "get" + Character.toUpperCase(propertyName.charAt(0)) + propertyName.substring(1);
                Method method = target.getClass().getMethod(getter);
                Object value = method.invoke(target);
                if (value != null) {
                    return String.valueOf(value);
                }
            } catch (Exception ignored) {
                // try field access below
            }

            try {
                Field field = target.getClass().getDeclaredField(propertyName);
                field.setAccessible(true);
                Object value = field.get(target);
                if (value != null) {
                    return String.valueOf(value);
                }
            } catch (Exception ignored) {
                // ignore
            }
        }

        return "";
    }

    private static void logFieldSetWarning(Object target, String fieldName, Exception ex) {
        log.warn("Unable to set field {} on {}: {}", fieldName, target.getClass().getSimpleName(), ex.getMessage());
    }
}
