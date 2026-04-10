package com.studentgroup.projectmanagement.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.studentgroup.projectmanagement.dto.AssignTaskRequest;
import com.studentgroup.projectmanagement.dto.CreateTaskRequest;
import com.studentgroup.projectmanagement.dto.UpdateTaskRequest;
import com.studentgroup.projectmanagement.dto.UpdateTaskStatusRequest;
import com.studentgroup.projectmanagement.model.Task;
import com.studentgroup.projectmanagement.service.TaskService;

@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
@RestController
@RequestMapping("/api/tasks")
public class TaskController {

    private final TaskService taskService;

    public TaskController(TaskService taskService) {
        this.taskService = taskService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Task create(@RequestBody CreateTaskRequest request) {
        return taskService.createTask(
                request.getTitle(),
                request.getDescription(),
                request.getDueDate(),
                request.getAssignedUserId(),
                request.getGroupId(),
                request.getProjectId()
        );
    }

    @GetMapping("/group/{groupId}")
    public List<Task> getByGroup(@PathVariable Long groupId) {
        return taskService.getTasksByGroup(groupId);
    }

    @PutMapping("/{taskId}/status")
    public Task updateStatus(@PathVariable Long taskId, @RequestBody UpdateTaskStatusRequest request) {
        return taskService.updateStatus(taskId, request.getStatus());
    }

    @PutMapping("/{taskId}")
    @PreAuthorize("hasRole('ADMIN')")
    public Task update(@PathVariable Long taskId, @RequestBody UpdateTaskRequest request) {
        return taskService.updateTask(taskId, request.getTitle(), request.getDescription(), request.getDueDate());
    }

    @PutMapping("/{taskId}/assign")
    @PreAuthorize("hasRole('ADMIN')")
    public Task assign(@PathVariable Long taskId, @RequestBody AssignTaskRequest request) {
        return taskService.assign(taskId, request.getAssignedUserId());
    }
}
