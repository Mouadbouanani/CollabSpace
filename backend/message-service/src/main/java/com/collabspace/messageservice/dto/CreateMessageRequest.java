package com.collabspace.messageservice.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateMessageRequest {
    private String content;
    private Long projectId;
}