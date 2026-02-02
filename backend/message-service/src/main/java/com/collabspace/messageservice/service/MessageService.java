package com.collabspace.messageservice.service;
import com.collabspace.messageservice.dto.CreateMessageRequest;
import com.collabspace.messageservice.dto.MessageDto;
import com.collabspace.messageservice.dto.MessageEventDto;
import com.collabspace.messageservice.entity.Message;
import com.collabspace.messageservice.exception.InvalidMessageException;
import com.collabspace.messageservice.exception.MessageNotFoundException;
import com.collabspace.messageservice.kafka.KafkaProducerService;
import com.collabspace.messageservice.repository.MessageRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final KafkaProducerService kafkaProducerService;

    public MessageDto createMessage(CreateMessageRequest request, Long userId) {
        validateCreateMessageRequest(request);
        
        Message message = Message.builder()
                .content(request.getContent())
                .projectId(request.getProjectId())
                .userId(userId)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        message = messageRepository.save(message);
        log.info("Created message with ID: {} for user: {} in project: {}", 
                message.getId(), userId, request.getProjectId());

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
                .orElseThrow(() -> new MessageNotFoundException("Message not found with ID: " + id));
        return mapToDto(message);
    }

    public List<MessageDto> getMessagesByProjectId(Long projectId) {
        if (projectId == null || projectId <= 0) {
            throw new InvalidMessageException("Project ID must be a positive number");
        }
        
        return messageRepository.findByProjectId(projectId)
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    public List<MessageDto> getMessagesByUserId(Long userId) {
        if (userId == null || userId <= 0) {
            throw new InvalidMessageException("User ID must be a positive number");
        }
        
        return messageRepository.findByUserId(userId)
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    public void deleteMessage(Long id) {
        if (!messageRepository.existsById(id)) {
            throw new MessageNotFoundException("Message not found with ID: " + id);
        }
        messageRepository.deleteById(id);
        log.info("Deleted message with ID: {}", id);
    }

    private void validateCreateMessageRequest(CreateMessageRequest request) {
        if (request == null) {
            throw new InvalidMessageException("Message request cannot be null");
        }
        
        if (!StringUtils.hasText(request.getContent())) {
            throw new InvalidMessageException("Message content cannot be empty");
        }
        
        if (request.getContent().length() > 5000) {
            throw new InvalidMessageException("Message content cannot exceed 5000 characters");
        }
        
        if (request.getProjectId() == null || request.getProjectId() <= 0) {
            throw new InvalidMessageException("Project ID must be a positive number");
        }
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