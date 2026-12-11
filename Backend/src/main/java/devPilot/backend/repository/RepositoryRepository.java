package devPilot.backend.repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import devPilot.backend.entity.IndexStatus;
import devPilot.backend.entity.Repository;

public interface RepositoryRepository extends JpaRepository<Repository, UUID>{
    Optional<Repository> findByIdAndUserId(UUID id, UUID userId);

    List<Repository> findByUserIdOrderByFullNameAsc(UUID userId);

    Optional<Repository> findByUserIdAndGithubRepoId(UUID userId, Long githubRepoId);

    @Modifying
    @Transactional
    @Query("""
            update Repository r
            set r.indexStatus = :pending,
                r.filesProcessed = 0,
                r.fileTotle = 0,
                r.chunkCount = 0,
                r.errorMessage = null
            where r.indexStatus = :indexing
            """)
    int resetInterruptedIndexing(
            @Param("indexing") IndexStatus indexing,
            @Param("pending") IndexStatus pending);
}
