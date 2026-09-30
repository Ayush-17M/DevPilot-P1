package devPilot.backend.entity;

import java.time.Instant;
import java.util.UUID;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity 
@Table(name = "repositories", 
     uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "github_repo_id"}))

public class Repository {
  @Id 

  @GeneratedValue(strategy = GenerationType.UUID)
  private UUID id;
  private UUID userId;
  private Long githubRepoId;
  private String owner;
  private String name;
  private String fullName;
  private boolean isPrivate;
  private String defautBranch;
  private String language;
  private String htmlUrl;
  private String description;
  private IndexStatus indexStatus = IndexStatus.PENDING;
  private Instant indexedAt;
  private int chunkCount = 0;
  private int filesProcessed = 0;
  private String errorMessage;
  private Instant createdAt;

  @Column(name = "update_at", nullable = false)
  private Instant updatedAt;

  @PrePersist 
  void onCreate() {
    Instant now = Instant.now();
    if(createdAt == null) {
      createdAt = now;
    }
    updatedAt = now;
    if(indexStatus == null) {
      indexStatus = IndexStatus.PENDING;
    }
  }
   

}
