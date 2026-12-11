package devPilot.backend.services.indexing;

import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

import devPilot.backend.entity.IndexStatus;
import devPilot.backend.repository.RepositoryRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component
@RequiredArgsConstructor
@Slf4j
@ConditionalOnProperty(name = "app.indexing.recovery.enabled", havingValue = "true", matchIfMissing = true)
public class IndexingRecovery {
    private final RepositoryRepository repositoryRepository;

    @EventListener(ApplicationReadyEvent.class)
    public void resetInterruptedIndexing() {
        int resetCount = repositoryRepository.resetInterruptedIndexing(
                IndexStatus.INDEXING,
                IndexStatus.PENDING);
        if (resetCount > 0) {
            log.warn("Reset {} interrupted repository indexing jobs to PENDING", resetCount);
        }
    }
}
