package com.collabspace.projectservice.controller;

import com.collabspace.projectservice.dto.CreateProjectRequest;
import com.collabspace.projectservice.dto.ProjectDto;
import com.collabspace.projectservice.dto.ProjectMemberDto;
import com.collabspace.projectservice.service.ProjectService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.List;

@RestController
@RequestMapping("/api/projects")
@RequiredArgsConstructor
//@CrossOrigin(origins = "http://localhost:4200")
public class ProjectController {

    private static final Logger log =
            LoggerFactory.getLogger(ProjectController.class);

    private final ProjectService projectService;

    @PostMapping("/create")
    public ResponseEntity<ProjectDto> createProject(
            @RequestBody CreateProjectRequest request,
            @RequestHeader(value = "X-User-Id", required = false) Long userId) {
        log.info("Create project request - userId from header: {}", userId);
        if (userId == null) {
            log.error("X-User-Id header is missing");
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(projectService.createProject(request, userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ProjectDto> getProjectById(@PathVariable Long id) {
        return ResponseEntity.ok(projectService.getProjectById(id));
    }

    @GetMapping("/owner/{ownerId}")
    public ResponseEntity<List<ProjectDto>> getProjectsByOwner(@PathVariable Long ownerId) {
        return ResponseEntity.ok(projectService.getProjectsByOwnerId(ownerId));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<ProjectDto>> getProjectsByUser(@PathVariable Long userId) {
        return ResponseEntity.ok(projectService.getProjectsByUserId(userId));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ProjectDto> updateProject(
            @PathVariable Long id,
            @RequestBody CreateProjectRequest request) {
        return ResponseEntity.ok(projectService.updateProject(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(@PathVariable Long id) {
        projectService.deleteProject(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{projectId}/members/{userId}")
    public ResponseEntity<ProjectMemberDto> addMemberToProject(
            @PathVariable Long projectId,
            @PathVariable Long userId) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(projectService.addMemberToProject(projectId, userId));
    }

    @GetMapping("/{projectId}/members")
    public ResponseEntity<List<ProjectMemberDto>> getProjectMembers(@PathVariable Long projectId) {
        return ResponseEntity.ok(projectService.getProjectMembers(projectId));
    }

    @GetMapping("/{projectId}/members/{userId}/exists")
    public ResponseEntity<Boolean> isUserMember(
            @PathVariable Long projectId,
            @PathVariable Long userId) {
        return ResponseEntity.ok(projectService.isUserMemberOfProject(projectId, userId));
    }
    @GetMapping
    public String hello(){
        return "hello ";
        }
}