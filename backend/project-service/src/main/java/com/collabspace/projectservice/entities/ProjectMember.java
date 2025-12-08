package com.collabspace.projectservice.entities;


import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "project_members")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProjectMember {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long projectId;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false, columnDefinition = "VARCHAR(50) DEFAULT 'MEMBER'")
    private String role = "MEMBER";
}