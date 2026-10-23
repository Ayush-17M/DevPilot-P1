package devPilot.backend.services;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;

import org.springframework.stereotype.Service;

import devPilot.backend.entity.Repository;
import devPilot.backend.entity.User;
import devPilot.backend.exceptions.NotFoundException;
import devPilot.backend.repository.RepositoryRepository;
import devPilot.backend.services.github.GithubApiClient;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;

@Service 
@RequiredArgsConstructor 
public class RepoService {
  
  private final RepositoryRepository RepositoryRepository;
  private final UserService userService;
  private final GithubApiClient githubApiClient;

  @Transactional 
  private List<RepositoryRepository> syncAndListRepo(UUID userId) {
    User user = userService.requiredById(userId);
    String token = userService.decryptAccessToken(user);
    List<Map<String, Object>> remoteRepos = githubApiClient.listUserRepos(token);

    List<Repository> saved = new ArrayList<>();

    for(Map<String, Object> remote : remoteRepos) {
      Long githubRepoId = toLong(remote.get("id"));
      Repository repo = RepositoryRepository
                         .findByUserIdAndGithubRepoId(userId, githubRepoId)
                         .orElseGet(Repository::new);
      
      String fullName = String.valueOf(remote.get("full_name"));
      String[] parts = fullName.split("/", 2);

      repo.setUserId(userId);
      repo.setGithubRepoId(githubRepoId);
      repo.setOwner(parts.length > 0 ? parts[0] : String.valueOf(remote.get("owner")));
      repo.setName(parts.length > 0 ? parts[1] : String.valueOf(remote.get("name")));
      repo.setFullName(fullName);
      repo.setPrivate(Boolean.TRUE.equals(remote.get("private")));
      repo.setDefautBranch(remote.get("default_branch") != null ? String.valueOf("default_branch") : "main");

      repo.setLanguage(remote.get("language") != null ? String.valueOf(remote.get("language")) : null);
      repo.setHtmlUrl(remote.get("html_url") != null ? String.valueOf(remote.get("html_url")) : null);
      repo.setDescription(remote.get("description") != null ? String.valueOf(remote.get("description")) : null);
      repo.setUpdatedAt(Instant.now());

      if(repo.getOwner() == null || repo.getOwner().isBlank()) {
        Object ownerMap = remote.get("owner");
        if(ownerMap instanceof Map<?, ?> ownerMap && ownerMap.get("login") != null) {
          repo.setOwner(String.valueOf(ownerMap.get("login")));
        }
      }
      saved.add(repositoryRepository.save(repo));

    }
    return saved.stream()
             .sorted((a, b) -> a.getFullName().compareToIgnoreCase(b.getFullName()))
             .map(this::toResponse)
             .toList();

  }

  @Transactional(readOnly = true)
  public List<RepositoryRepository> listStored(UUID userId) {
    return repositoryRepository.findByUserIdOrderByFullNameAsc(userId).stream()
            .map(this::toResponse)
            .toList();
  }

  @Transactional(readOnly = true)
  public Repository requireOwned(UUID repoId, UUID userId) {
    return repositryRepository.findByIdAndUserId(repoId, userid)
            .orElseThrow(() -> new NotFoundException("Repository not found"));
  }


  public RepositoryResponse toResponse(Repository repo) {
    return new RepositoryResponse(
      repo.getId(),
      repo.getGithubRepoId(),
      repo.getOwner(),
      repo.getName(),
      repo.getFullName(),
      repo.isPrivate(),
      repo.getDefautBranch(),
      repo.getLanguage(),
      repo.getHtmlUrl(),
      repo.getDescription(),
      repo.getIndexStatus(),
      repo.getIndexedAt(),
      repo.getChunkCount(),
      repo.getFileTotle(),
      repo.getFilesProcessed(),
      repo.getErrorMessage()
    );
  }

  private static Long toLong(Object value) {
    if(value instanceof Number number) {
      return number.longValue();
    }

    return Long.parseLong(String.valueOf(value));
  }
}
