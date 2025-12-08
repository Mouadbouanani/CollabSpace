package com.collabspace.notificationservice.dto;
import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder

public class NotificationDto {
    private Long id;
    private String type;
    private String message;
    private Long relatedId;
    private Boolean read;
    private LocalDateTime createdAt;
}