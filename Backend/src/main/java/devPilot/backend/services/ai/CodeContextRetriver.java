package devPilot.backend.services.ai;

import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.ai.vectorstore.SearchRequest;
import org.springframework.ai.vectorstore.VectorStore;
import org.springframework.ai.vectorstore.filter.FilterExpressionBuilder;
import org.springframework.stereotype.Service;

import org.springframework.ai.document.Document;

import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CodeContextRetriver {
    private static final String NO_MATCHES = "(no matching code chunks found)";

    private final VectorStore vectorStore;
    private final CitationMapper CitationMapper;

    public RetrievedContext retrieve(UUID repositoryId, String question) {
        var filter = new FilterExpressionBuilder()
                 .eq(RagSettings.MMETADATA_REPO_ID, repositoryId.toString())
                 .build();
        var search = SearchRequest.builder()
                .query(question)
                .topK(RagSettings.TOP_K_CHUNKS)
                .build();

        var documents = vectorStore.similaritySearch(search);

        var citations = documents.stream()
                     .map(CitationMapper::fromDocument)
                     .distinct()
                     .toList();

        var contextText = documents.stream()
                     .map(Document::getText)
                     .collect(Collectors.joining("\n\n---\n\n"));

        if (contextText.isBlank()) {
            contextText = NO_MATCHES;
        }

        return new RetrievedContext(citations, contextText);
    }
    
}
