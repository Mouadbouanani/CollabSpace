package com.collabspace.notificationservice.kafka;
import com.collabspace.notificationservice.dto.NotificationEventDto;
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
        String notification = String.format(
                "🔔 New message in project %d from user %s: %s",
                event.getProjectId(),
                event.getUserUsername(),
                event.getContent()
        );

        log.info(notification);
        // Here you could store in DB, send email, push notifications, etc.
    }
}