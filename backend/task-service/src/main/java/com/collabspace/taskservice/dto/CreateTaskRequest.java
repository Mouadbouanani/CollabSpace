package com.collabspace.taskservice.dto;

import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateTaskRequest {
    private String title;
    private String description;
    private Long projectId;
    private String status;
    private Long assignedTo;
}