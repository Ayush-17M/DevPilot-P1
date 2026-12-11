package devPilot.backend.services.ai;

import java.util.List;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

import devPilot.backend.dto.CitationDto;
import devPilot.backend.entity.CodeChunk;
import devPilot.backend.repository.CodeChunkRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class CodeContextRetriver {
    private static final int TOP_K_CHUNKS = 8;
    private static final String NO_MATCHES = "(no matching code chunks found)";
    private static final Pattern WORD_PATTERN = Pattern.compile("[\\p{L}\\p{N}_$]{2,}");
    private static final Set<String> STOP_WORDS = Set.of(
            "what", "when", "where", "which", "who", "why", "how", "does", "did",
            "the", "and", "for", "with", "from", "this", "that", "are", "is", "in",
            "on", "to", "of", "a", "an", "it", "my", "me");

    private final CodeChunkRepository codeChunkRepository;

    public RetrievedContext retrieve(UUID repositoryId, String question) {
        List<String> terms = queryTerms(question);
        if (terms.isEmpty()) {
            return new RetrievedContext(List.of(), NO_MATCHES);
        }

        Map<UUID, CodeChunk> candidates = new LinkedHashMap<>();
        for (String term : terms) {
            codeChunkRepository
                    .findTop100ByRepositoryIdAndContentContainingIgnoreCaseOrderByFilePathAscChunkIndexAsc(
                            repositoryId, term)
                    .forEach(chunk -> candidates.putIfAbsent(chunk.getId(), chunk));
        }

        String normalizedQuestion = question.toLowerCase(Locale.ROOT).trim();
        List<CodeChunk> matches = candidates.values().stream()
                .sorted((left, right) -> Integer.compare(
                        score(right, terms, normalizedQuestion),
                        score(left, terms, normalizedQuestion)))
                .limit(TOP_K_CHUNKS)
                .toList();

        if (matches.isEmpty()) {
            return new RetrievedContext(List.of(), NO_MATCHES);
        }

        List<CitationDto> citations = matches.stream()
                .map(chunk -> new CitationDto(chunk.getFilePath(), null, null, chunk.getLanguage()))
                .distinct()
                .toList();
        String contextText = matches.stream()
                .map(chunk -> "// File: " + chunk.getFilePath() + "\n" + chunk.getContent())
                .collect(java.util.stream.Collectors.joining("\n\n---\n\n"));

        return new RetrievedContext(citations, contextText);
    }

    private static List<String> queryTerms(String question) {
        Matcher matcher = WORD_PATTERN.matcher(question.toLowerCase(Locale.ROOT));
        return matcher.results()
                .map(match -> match.group())
                .filter(term -> !STOP_WORDS.contains(term))
                .distinct()
                .limit(8)
                .toList();
    }

    private static int score(CodeChunk chunk, List<String> terms, String question) {
        String content = chunk.getContent().toLowerCase(Locale.ROOT);
        String filePath = chunk.getFilePath().toLowerCase(Locale.ROOT);
        int score = 0;
        for (String term : terms) {
            if (content.contains(term)) {
                score += 1;
            }
            if (filePath.contains(term)) {
                score += 2;
            }
        }
        if (question.length() > 3 && content.contains(question)) {
            score += 4;
        }
        return score;
    }
}
