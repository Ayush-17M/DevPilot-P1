package devPilot.backend.services.ai;

import java.util.List;
import java.util.UUID;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import devPilot.backend.dto.CitationDto;
import devPilot.backend.dto.ChatMessageResponse;
import devPilot.backend.entity.ChatMessage;
import devPilot.backend.entity.MessageRole;
import devPilot.backend.repository.ChatMessageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Component 
@RequiredArgsConstructor 
@Slf4j 
public class ChatStreamHandler {
    
    private final CitationMapper citationMapper;
    private final ChatModel chatModel;
    private final ChatMessageRepository chatMessageRepository;

    @Value("${spring.ai.google.genai.api-key:}")
    private String apiKey;
    
    public SseEmitter stream(
        UUID sessionId,
        ChatMessageResponse saveUserMessage,
        List<CitationDto> citations,
        String systemPrompt,
        String userPrompt) {
            
            SseEmitter emitter = new SseEmitter();
            StringBuffer fullReply = new StringBuffer();

            try {
                emitter.send(SseEmitter.event()
                        .name("user_message")
                        .data(saveUserMessage));
            
                ChatClient.builder(chatModel)
                          .build()
                          .prompt()
                          .system(systemPrompt)
                          .user(userPrompt)
                          .stream()
                          .content()
                          .doOnNext(token -> appendToken(emitter, fullReply, token))
                          .doOnError(err -> failStream(emitter, err))
                          .doOnComplete(() -> completeStream(
                             emitter, sessionId, fullReply, citations))
                          .subscribe();
            } catch (Exception ex) {
                failStream(emitter, ex);
            }
            return emitter;
        }

    private void failStream(SseEmitter emitter, Throwable error) {
        log.error("Chat stream error", error);
        try {
            emitter.send(SseEmitter.event()
                    .name("error")
                    .data(safeErrorMessage(error)));
            emitter.complete();
        } catch (Exception sendError) {
            log.error("Failed to send chat error event", sendError);
            emitter.completeWithError(sendError);
        }
    }

    private String safeErrorMessage(Throwable error) {
        StringBuilder summary = new StringBuilder();
        Throwable cause = error;
        for (int depth = 0; cause != null && depth < 3; depth++, cause = cause.getCause()) {
            String message = cause.getMessage();
            if (message == null || message.isBlank()) {
                continue;
            }
            if (apiKey != null && !apiKey.isBlank()) {
                message = message.replace(apiKey, "[redacted]");
            }
            message = message
                    .replaceAll("(?i)(key=)[^&\\s]+", "$1[redacted]")
                    .replaceAll("[\\r\\n]+", " ");
            if (summary.length() > 0) {
                summary.append(" -> ");
            }
            summary.append(cause.getClass().getSimpleName()).append(": ").append(message);
        }
        if (summary.length() == 0) {
            return "AI response failed (" + error.getClass().getSimpleName() + ").";
        }
        return summary.length() > 500 ? summary.substring(0, 500) + "..." : summary.toString();
    }

    private void appendToken(SseEmitter emitter, StringBuffer fullReply, String token) {
        fullReply.append(token);
        try {
            emitter.send(SseEmitter.event()
                    .name("token")
                    .data(token));
        } catch (Exception ex) {
            log.error("Failed to send chat token", ex);
            emitter.completeWithError(ex);
        }
    }

    private void completeStream(
        SseEmitter emitter,
        UUID sessionId,
        StringBuffer fullReply,
        List<CitationDto> citations) {
            try{
                ChatMessage assistantMessage = new ChatMessage();
                assistantMessage.setSessionId(sessionId);
                assistantMessage.setRole(MessageRole.ASSISTANT);
                assistantMessage.setContent(fullReply.toString());
                assistantMessage.setCitations(citationMapper.toJson(citations));
                ChatMessage assistant = chatMessageRepository.save(assistantMessage);
            
                emitter.send(SseEmitter.event()
                       .name("assistant_message")
                    .data(toMessageResponse(assistant)));
                emitter.send(SseEmitter.event().name("done").data(""));
                emitter.complete();
            } catch (Exception ex) {
                failStream(emitter, ex);
            }
    }

    private ChatMessageResponse toMessageResponse(ChatMessage message) {
        return new ChatMessageResponse(
                message.getId(),
                message.getRole(),
                message.getContent(),
                citationMapper.fromJson(message.getCitations()),
                message.getCreatedAt());
    }

}
