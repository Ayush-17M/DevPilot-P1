package devPilot.backend.services.ai;

import java.util.List;
import java.util.UUID;

import org.springframework.ai.chat.client.ChatClient;
import org.springframework.ai.chat.model.ChatModel;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import devPilot.backend.dto.CitationDto;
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
    
    public SseEmitter stream(
        UUID sessionId,
        ChatMessageRepository saveUserMessage,
        List<CitationDto> citations,
        String systemPrompt,
        String userPrompt) {
            
            SseEmitter emitter = new SseEmitter();
            StringBuffer fullReply = new StringBuffer();

            try {
                emitter.send(SseEmitter.event()
                        .name("user message")
                        .data(saveUserMessage));
            
                ChatClient.builder(chatModel)
                          .build()
                          .prompt()
                          .system(systemPrompt)
                          .user(userPrompt)
                          .stream()
                          .content()
                          .doOnNext(token -> appendToken(emitter, fullReply, token))
                          .doOnError(err -> {
                               log.error("Chat stream error", err);
                               emitter.completeWithError(err);
                          })
                          .doOnComplete(() -> completeStream(
                             emitter, sessionId, fullReply, citationMapper))
                          .subscribe();
            } catch (Exception ex) {
                emitter.completeWithError(ex);
            }
            return emitter;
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
                    .data(assistant));
                emitter.send(SseEmitter.event().name("Done"));
                emitter.complete();
            } catch (Exception ex) {
                emitter.completeWithError(ex);
            }
    }

    private ChatMessageRepository toMessageRepository(ChatMessage message) {
        return new ChatMessageRepository(
                  message.getId(),
                  message.getRole(),
                  message.getContent(),
                  citationMapper.fromJson(message.getCitations()),
                  message.getCreatedAt());
     }
}
