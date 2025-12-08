package com.collabspace.messageservice.dto;
import lombok.*;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MessageDto {
    private Long id;
    private String content;
    private Long projectId;
    private Long userId;
    private String userUsername;
    private String userFullName;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
}
