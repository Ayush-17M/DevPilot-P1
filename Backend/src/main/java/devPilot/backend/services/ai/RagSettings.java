package devPilot.backend.services.ai;

import org.springframework.stereotype.Component;

@Component 
public class RagSettings {
    
    public static final int TOP_K_CHUNKS = 8;
    public static final long SRERAM_TIMEOUT_MS = 180_000L;
    public static final String MMETADATA_REPO_ID = "repoId";

    private void RagSettings() {
        
    }
}
