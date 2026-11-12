package devPilot.backend.services.indexing;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;

import org.springframework.ai.document.Document;
import org.springframework.ai.transformer.splitter.TokenTextSplitter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import devPilot.backend.services.ai.RagSettings;



@Component 
public class CodeChunker {
    private final TokenTextSplitter splitter;
    private final CodeFileFilter fileFilter;

    public CodeChunker(
        @Value("${app.indexing.chunk-size:800}") int chunkSize,
        CodeFileFilter fileFilter) {
            
            int chunkTokens = Math.max(50, chunkSize / 4);

            this.splitter = TokenTextSplitter.builder()
                            .withChunkSize(chunkTokens)
                            .build();
           this.fileFilter = fileFilter;
        }
    public List<Document> chunkFile(String repoId, String filepath, String content) {
        if (content == null || content.isBlank()) {
            return List.of();
        }

        String language = fileFilter.detectLanguage(filepath);
        String header = "// File:" + filepath + "\n";

        Document source = new Document(header + content, baseMetadate(repoId, filepath, language));
        List<Document> split = splitter.apply(List.of(source));

        return IntStream.range(0, split.size())
             .mapToObj(i -> withChunkIndex(split.get(i), repoId, filepath, language, i))
               .toList();
    }

    private Map<String, Object> baseMetadate(String repoId, String filepath, String language) {
        Map<String, Object> metadata = new HashMap<>();
        metadata.put("repoId", repoId);
        metadata.put("filePath", filepath);
        metadata.put("language", language);
        return metadata;
    }

    private Document withChunkIndex(
            Document chunk, 
            String repoId, 
            String filepath, 
            String language, 
            int chunkIndex) {
        Map<String, Object> metadata = new java.util.HashMap<>(chunk.getMetadata());
        metadata.put("repoId", repoId);
        metadata.put("filepath", filepath);
        metadata.put("language", language);
        metadata.put("chunkIndex", chunkIndex);
        return new Document(chunk.getText(), metadata);
    }
}
