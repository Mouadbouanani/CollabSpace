package com.collabspace.projectservice.dto;


import lombok.*;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectMemberDto {
    private Long id;
    private Long projectId;
    private Long userId;
    private String userUsername;
    private String role;
}