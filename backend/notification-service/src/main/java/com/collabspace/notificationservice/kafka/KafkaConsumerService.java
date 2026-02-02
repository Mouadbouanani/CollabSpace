package com.collabspace.notificationservice.kafka;
import com.collabspace.notificationservice.dto.NotificationEventDto;
import com.collabspace.notificationservice.service.NotificationService;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class KafkaConsumerService {

    private final ObjectMapper objectMapper;
    private final NotificationService notificationService;

    @KafkaListener(topics = "new-message", groupId = "notification-service-group")
    public void consumeNewMessage(String message) {
        try {
            NotificationEventDto event = objectMapper.readValue(message, NotificationEventDto.class);
            processNotification(event);
        } catch (Exception e) {
            log.error("Failed to process message event", e);
        }
    }

    private void processNotification(NotificationEventDto event) {
        // Create a notification for the project members
        String notificationMessage = String.format(
                "🔔 Nouveau message dans le projet %d de %s: %s",
                event.getProjectId(),
                event.getUserUsername(),
                event.getContent()
        );

        log.info(notificationMessage);

        // In a real implementation, you would get all members of the project
        // and create a notification for each member except the sender
        // For now, we'll just create a sample notification
        notificationService.createNotification(
                "NEW_MESSAGE",
                notificationMessage,
                event.getMessageId(),
                event.getUserId() // This would be the recipient ID in a real scenario
        );
    }
}