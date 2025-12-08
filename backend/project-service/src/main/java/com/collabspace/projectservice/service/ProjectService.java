package com.collabspace.projectservice.service;
import com.collabspace.projectservice.client.UserServiceClient;
import com.collabspace.projectservice.dto.CreateProjectRequest;
import com.collabspace.projectservice.dto.ProjectDto;
import com.collabspace.projectservice.dto.ProjectMemberDto;
import com.collabspace.projectservice.entities.Project;
import com.collabspace.projectservice.entities.ProjectMember;
import com.collabspace.projectservice.repository.ProjectMemberRepository;
import com.collabspace.projectservice.repository.ProjectRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final ProjectMemberRepository projectMemberRepository;
    private final UserServiceClient userServiceClient;

    public ProjectDto createProject(CreateProjectRequest request, Long ownerId) {
        Boolean ownerExists = userServiceClient.userExists(ownerId).getBody();
        if (ownerExists == null || !ownerExists) {
            throw new RuntimeException("User not found");
        }

        Project project = Project.builder()
                .name(request.getName())
                .description(request.getDescription())
                .ownerId(ownerId)
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        project = projectRepository.save(project);

        // Owner is automatically a member
        ProjectMember member = ProjectMember.builder()
                .projectId(project.getId())
                .userId(ownerId)
                .role("OWNER")
                .build();
        projectMemberRepository.save(member);

        return mapToDto(project);
    }

    public ProjectDto getProjectById(Long id) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found"));
        return mapToDto(project);
    }

    public List<ProjectDto> getProjectsByOwnerId(Long ownerId) {
        return projectRepository.findByOwnerId(ownerId)
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    public List<ProjectDto> getProjectsByUserId(Long userId) {
        List<ProjectMember> members = projectMemberRepository.findByUserId(userId);
        return members.stream()
                .map(m -> projectRepository.findById(m.getProjectId()))
                .filter(java.util.Optional::isPresent)
                .map(p -> mapToDto(p.get()))
                .toList();
    }

    public ProjectDto updateProject(Long id, CreateProjectRequest request) {
        Project project = projectRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Project not found"));

        project.setName(request.getName());
        project.setDescription(request.getDescription());
        project.setUpdatedAt(LocalDateTime.now());

        project = projectRepository.save(project);
        return mapToDto(project);
    }

    public void deleteProject(Long id) {
        projectRepository.deleteById(id);
        projectMemberRepository.findByProjectId(id).forEach(m -> projectMemberRepository.delete(m));
    }

    public ProjectMemberDto addMemberToProject(Long projectId, Long userId) {
        if (!projectRepository.existsById(projectId)) {
            throw new RuntimeException("Project not found");
        }
        Boolean userExists = userServiceClient.userExists(userId).getBody();
        if (userExists == null || !userExists) {
            throw new RuntimeException("User not found");
        }
        if (projectMemberRepository.existsByProjectIdAndUserId(projectId, userId)) {
            throw new RuntimeException("User already member of project");
        }

        ProjectMember member = ProjectMember.builder()
                .projectId(projectId)
                .userId(userId)
                .role("MEMBER")
                .build();

        member = projectMemberRepository.save(member);
        return mapToMemberDto(member);
    }

    public List<ProjectMemberDto> getProjectMembers(Long projectId) {
        return projectMemberRepository.findByProjectId(projectId)
                .stream()
                .map(this::mapToMemberDto)
                .toList();
    }

    public boolean isUserMemberOfProject(Long projectId, Long userId) {
        return projectMemberRepository.existsByProjectIdAndUserId(projectId, userId);
    }

    private ProjectDto mapToDto(Project project) {
        return ProjectDto.builder()
                .id(project.getId())
                .name(project.getName())
                .description(project.getDescription())
                .ownerId(project.getOwnerId())
                .createdAt(project.getCreatedAt())
                .updatedAt(project.getUpdatedAt())
                .build();
    }

    private ProjectMemberDto mapToMemberDto(ProjectMember member) {
        return ProjectMemberDto.builder()
                .id(member.getId())
                .projectId(member.getProjectId())
                .userId(member.getUserId())
                .role(member.getRole())
                .build();
    }
}