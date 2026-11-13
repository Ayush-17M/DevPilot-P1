package devPilot.backend.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import devPilot.backend.entity.ChatMessage;
import java.util.List;
import java.util.UUID;


public interface ChatMessageRepository extends JpaRepository<ChatMessage, UUID> {
    List<ChatMessage> findBySessionIdOrderByCreatedAtAsc(UUID sessionId);
}
