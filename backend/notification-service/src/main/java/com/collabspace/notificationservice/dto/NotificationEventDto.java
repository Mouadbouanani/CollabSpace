package com.collabspace.notificationservice.dto;
import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class NotificationEventDto {
    private Long messageId;
    private String content;
    private Long projectId;
    private Long userId;
    private String userUsername;
    private String eventType;
    private LocalDateTime timestamp;
}