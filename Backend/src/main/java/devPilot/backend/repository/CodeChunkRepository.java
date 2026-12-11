package devPilot.backend.repository;

import java.util.List;
import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.transaction.annotation.Transactional;

import devPilot.backend.entity.CodeChunk;

public interface CodeChunkRepository extends JpaRepository<CodeChunk, UUID> {
    @Transactional
    void deleteByRepositoryId(UUID repositoryId);

    List<CodeChunk> findTop100ByRepositoryIdAndContentContainingIgnoreCaseOrderByFilePathAscChunkIndexAsc(
            UUID repositoryId,
            String term);
}
