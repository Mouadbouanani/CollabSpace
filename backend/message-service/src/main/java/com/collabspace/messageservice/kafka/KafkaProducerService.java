package com.collabspace.messageservice.kafka;

import com.collabspace.messageservice.dto.MessageEventDto;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class KafkaProducerService {


    private final KafkaTemplate<String, String> kafkaTemplate;
    private final ObjectMapper objectMapper;

    public void sendNewMessageEvent(MessageEventDto event) {
        try {
            String message = objectMapper.writeValueAsString(event);
            kafkaTemplate.send("new-message", String.valueOf(event.getProjectId()), message);
            log.info("Message event sent to Kafka: {}", event);
        } catch (Exception e) {
            log.error("Failed to send message event to Kafka", e);
        }
    }
}