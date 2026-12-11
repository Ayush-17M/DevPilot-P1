package devPilot.backend.services.ai;

import java.util.List;

import org.springframework.stereotype.Component;

import com.fasterxml.jackson.core.JacksonException;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.core.type.TypeReference;

import devPilot.backend.dto.CitationDto;

@Component
public class CitationMapper {

    private final ObjectMapper jsonMapper = new ObjectMapper();

    public String toJson(List<CitationDto> citations) {
        try {
            return jsonMapper.writeValueAsString(citations);
        } catch (JacksonException e) {
            return "[]";
        }
    }

    public List<CitationDto> fromJson(String json) {
        if (json == null || json.isBlank()) {
            return List.of();
        }
        try {
            return jsonMapper.readValue(json, new TypeReference<List<CitationDto>>() {});
        } catch (JacksonException e) {
            return List.of();
        }
    }

}
