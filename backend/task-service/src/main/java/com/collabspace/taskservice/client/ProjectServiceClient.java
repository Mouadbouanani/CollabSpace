package com.collabspace.taskservice.client;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "project-service")
public interface ProjectServiceClient {

    @GetMapping("/api/projects/{id}")
    Object getProjectById(@PathVariable("id") Long id);
}