package com.studentgroup.projectmanagement.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.studentgroup.projectmanagement.model.Project;
import com.studentgroup.projectmanagement.model.ProjectStatus;
import com.studentgroup.projectmanagement.repository.ProjectRepository;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;

    public ProjectService(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    public Project create(Project project) {
        if (project.getTitle() == null || project.getTitle().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Title is required");
        }

        if (project.getStatus() == null) {
            project.setStatus(ProjectStatus.ACTIVE);
        }
        return projectRepository.save(project);
    }

    public List<Project> getAll() {
        return projectRepository.findAll();
    }

    public Project getById(Long id) {
        return projectRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));
    }

    public Project update(Long id, Project updated) {
        Project existing = getById(id);

        if (updated.getTitle() != null) {
            if (updated.getTitle().isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Title is required");
            }
            existing.setTitle(updated.getTitle());
        }

        if (updated.getDescription() != null) {
            existing.setDescription(updated.getDescription());
        }

        if (updated.getDeadline() != null) {
            existing.setDeadline(updated.getDeadline());
        }

        if (updated.getStatus() != null) {
            existing.setStatus(updated.getStatus());
        }

        return projectRepository.save(existing);
    }

    public void delete(Long id) {
        Project existing = getById(id);
        projectRepository.delete(existing);
    }
}
