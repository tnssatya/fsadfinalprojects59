package com.studentgroup.projectmanagement.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.studentgroup.projectmanagement.dto.CreateProjectRequest;
import com.studentgroup.projectmanagement.dto.UpdateProjectRequest;
import com.studentgroup.projectmanagement.model.Project;
import com.studentgroup.projectmanagement.model.ProjectStatus;
import com.studentgroup.projectmanagement.service.ProjectService;

@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Project create(@RequestBody CreateProjectRequest request) {
        Project project = new Project();
        project.setTitle(request.getTitle());
        project.setDescription(request.getDescription());
        project.setDeadline(request.getDeadline());
        return projectService.create(project);
    }

    @GetMapping
    public List<Project> getAll() {
        return projectService.getAll();
    }

    @GetMapping("/{id}")
    public Project getById(@PathVariable Long id) {
        return projectService.getById(id);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Project update(@PathVariable Long id, @RequestBody UpdateProjectRequest request) {
        Project p = new Project();
        p.setTitle(request.getTitle());
        p.setDescription(request.getDescription());
        p.setDeadline(request.getDeadline());

        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            try {
                p.setStatus(ProjectStatus.valueOf(request.getStatus().toUpperCase()));
            } catch (Exception ignored) {
            }
        }

        return projectService.update(id, p);
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public void delete(@PathVariable Long id) {
        projectService.delete(id);
    }
}
