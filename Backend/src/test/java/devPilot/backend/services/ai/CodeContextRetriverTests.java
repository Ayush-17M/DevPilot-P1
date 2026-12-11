package devPilot.backend.services.ai;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.UUID;

import org.junit.jupiter.api.Test;

import devPilot.backend.dto.CitationDto;
import devPilot.backend.entity.CodeChunk;
import devPilot.backend.repository.CodeChunkRepository;

class CodeContextRetriverTests {
    @Test
    void retrievesMatchingSqlStoredCodeChunks() {
        UUID repositoryId = UUID.randomUUID();
        CodeChunk chunk = CodeChunk.builder()
                .id(UUID.randomUUID())
                .repositoryId(repositoryId)
                .filePath("src/main/java/UserService.java")
                .language("java")
                .chunkIndex(0)
                .content("public User authenticate(String token) { return userRepository.findByToken(token); }")
                .build();
        CodeChunkRepository repository = mock(CodeChunkRepository.class);
        when(repository
                .findTop100ByRepositoryIdAndContentContainingIgnoreCaseOrderByFilePathAscChunkIndexAsc(
                        eq(repositoryId), eq("authenticate")))
                .thenReturn(List.of(chunk));

        RetrievedContext result = new CodeContextRetriver(repository)
                .retrieve(repositoryId, "How does authenticate work?");

        assertEquals(
                List.of(new CitationDto("src/main/java/UserService.java", null, null, "java")),
                result.citations());
        assertTrue(result.contextText().contains("userRepository.findByToken"));
    }
}
