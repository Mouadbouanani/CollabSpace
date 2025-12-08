package com.collabspace.messageservice.service;
import com.collabspace.messageservice.dto.CreateMessageRequest;
import com.collabspace.messageservice.dto.MessageDto;
import com.collabspace.messageservice.dto.MessageEventDto;
import com.collabspace.messageservice.entity.Message;
import com.collabspace.messageservice.kafka.KafkaProducerService;
import com.collabspace.messageservice.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final KafkaProducerService kafkaProducerService;

    public MessageDto createMessage(CreateMessageRequest request, Long userId) {
        Message message = Message.builder()
                .content(request.getContent())
                .projectId(request.getProjectId())
                .userId(userId)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        message = messageRepository.save(message);

        // Send event to Kafka
        MessageEventDto event = MessageEventDto.builder()
                .messageId(message.getId())
                .content(message.getContent())
                .projectId(message.getProjectId())
                .userId(message.getUserId())
                .eventType("NEW_MESSAGE")
                .timestamp(LocalDateTime.now())
                .build();

        kafkaProducerService.sendNewMessageEvent(event);

        return mapToDto(message);
    }

    public MessageDto getMessageById(Long id) {
        Message message = messageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Message not found"));
        return mapToDto(message);
    }

    public List<MessageDto> getMessagesByProjectId(Long projectId) {
        return messageRepository.findByProjectId(projectId)
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    public List<MessageDto> getMessagesByUserId(Long userId) {
        return messageRepository.findByUserId(userId)
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    public void deleteMessage(Long id) {
        messageRepository.deleteById(id);
    }

    private MessageDto mapToDto(Message message) {
        return MessageDto.builder()
                .id(message.getId())
                .content(message.getContent())
                .projectId(message.getProjectId())
                .userId(message.getUserId())
                .createdAt(message.getCreatedAt())
                .updatedAt(message.getUpdatedAt())
                .build();
    }
}