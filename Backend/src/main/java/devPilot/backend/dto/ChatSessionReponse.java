package devPilot.backend.dto;

import java.time.Instant;
import java.util.UUID;

public record ChatSessionReponse (
    UUID id,
    UUID repositoryId,
    String title,
    Instant createdAt) {
    
}
