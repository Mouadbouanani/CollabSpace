package com.collabspace.taskservice.service;

import com.collabspace.taskservice.client.ProjectServiceClient;
import com.collabspace.taskservice.dto.CreateTaskRequest;
import com.collabspace.taskservice.dto.TaskDto;
import com.collabspace.taskservice.dto.UpdateTaskRequest;
import com.collabspace.taskservice.entity.Task;
import com.collabspace.taskservice.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final ProjectServiceClient projectServiceClient;

    public TaskDto createTask(CreateTaskRequest request, Long userId) {
        projectServiceClient.getProjectById(request.getProjectId());

        Task task = Task.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .projectId(request.getProjectId())
                .status(request.getStatus() != null ? request.getStatus() : "TODO")
                .createdBy(userId)
                .assignedTo(request.getAssignedTo())
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        task = taskRepository.save(task);
        return mapToDto(task);
    }

    public TaskDto getTaskById(Long id) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));
        return mapToDto(task);
    }

    public List<TaskDto> getTasksByProjectId(Long projectId) {
        return taskRepository.findByProjectId(projectId)
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    public List<TaskDto> getTasksAssignedToUser(Long userId) {
        return taskRepository.findByAssignedTo(userId)
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    public TaskDto updateTask(Long id, UpdateTaskRequest request) {
        Task task = taskRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        if (request.getTitle() != null) task.setTitle(request.getTitle());
        if (request.getDescription() != null) task.setDescription(request.getDescription());
        if (request.getStatus() != null) task.setStatus(request.getStatus());
        if (request.getAssignedTo() != null) task.setAssignedTo(request.getAssignedTo());

        task.setUpdatedAt(LocalDateTime.now());
        task = taskRepository.save(task);

        return mapToDto(task);
    }

    public void deleteTask(Long id) {
        taskRepository.deleteById(id);
    }

    private TaskDto mapToDto(Task task) {
        return TaskDto.builder()
                .id(task.getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .projectId(task.getProjectId())
                .status(task.getStatus())
                .createdBy(task.getCreatedBy())
                .assignedTo(task.getAssignedTo())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }
}