package com.collabspace.messageservice.dto;
import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageEventDto {
    private Long messageId;
    private String content;
    private Long projectId;
    private Long userId;
    private String userUsername;
    private String eventType;
    private LocalDateTime timestamp;
}