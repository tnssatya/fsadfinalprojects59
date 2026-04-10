package com.studentgroup.projectmanagement.service;

import java.util.List;
import java.time.LocalDate;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.studentgroup.projectmanagement.model.Group;
import com.studentgroup.projectmanagement.model.Project;
import com.studentgroup.projectmanagement.model.Task;
import com.studentgroup.projectmanagement.model.TaskStatus;
import com.studentgroup.projectmanagement.model.User;
import com.studentgroup.projectmanagement.repository.GroupRepository;
import com.studentgroup.projectmanagement.repository.ProjectRepository;
import com.studentgroup.projectmanagement.repository.TaskRepository;
import com.studentgroup.projectmanagement.repository.UserRepository;

@Service
public class TaskService {

    private final TaskRepository taskRepository;
    private final GroupRepository groupRepository;
    private final UserRepository userRepository;
    private final ProjectRepository projectRepository;
    private final NotificationService notificationService;

    public TaskService(TaskRepository taskRepository,
                       GroupRepository groupRepository,
                       UserRepository userRepository,
                       ProjectRepository projectRepository,
                       NotificationService notificationService) {
        this.taskRepository = taskRepository;
        this.groupRepository = groupRepository;
        this.userRepository = userRepository;
        this.projectRepository = projectRepository;
        this.notificationService = notificationService;
    }

    public Task createTask(String title,
                           String description,
                           LocalDate dueDate,
                           Long assignedUserId,
                           Long groupId,
                           Long projectId) {
        if (title == null || title.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Title is required");
        }

        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Group not found"));

        Project project = null;
        if (projectId != null) {
            project = projectRepository.findById(projectId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
        } else if (group.getProject() != null) {
            project = group.getProject();
        }

        User assignedUser = null;
        if (assignedUserId != null) {
            assignedUser = userRepository.findById(assignedUserId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assigned user not found"));
        }

        Task task = new Task();
        task.setTitle(title);
        task.setDescription(description);
        task.setGroup(group);
        task.setProject(project);
        task.setAssignedUser(assignedUser);
        task.setStatus(TaskStatus.TODO);
        task.setDueDate(dueDate);

        Task saved = taskRepository.save(task);
        if (assignedUser != null) {
            notificationService.createForUser(
                    assignedUser,
                    "You have been assigned a task: " + saved.getTitle()
            );
        }
        return saved;
    }

    public List<Task> getTasksByGroup(Long groupId) {
        return taskRepository.findByGroup_Id(groupId);
    }

    public Task updateStatus(Long taskId, String status) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));

        TaskStatus next;
        try {
            next = TaskStatus.valueOf(status.toUpperCase());
        } catch (Exception e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid task status");
        }

        task.setStatus(next);
        return taskRepository.save(task);
    }

    public Task updateTask(Long taskId, String title, String description, LocalDate dueDate) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));

        if (title != null) {
            if (title.isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Title is required");
            }
            task.setTitle(title);
        }

        if (description != null) {
            task.setDescription(description);
        }

        if (dueDate != null) {
            task.setDueDate(dueDate);
        }

        return taskRepository.save(task);
    }

    public Task assign(Long taskId, Long assignedUserId) {
        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));

        User assignedUser = null;
        if (assignedUserId != null) {
            assignedUser = userRepository.findById(assignedUserId)
                    .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Assigned user not found"));
        }

        task.setAssignedUser(assignedUser);
        Task saved = taskRepository.save(task);
        if (assignedUser != null) {
            notificationService.createForUser(
                    assignedUser,
                    "You have been assigned a task: " + saved.getTitle()
            );
        }
        return saved;
    }
}
