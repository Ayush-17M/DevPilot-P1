package devPilot.backend.dto;

import org.jetbrains.annotations.NotNull;

public record ChatMessageRequest(
    @NotNull String content) {
    
}
