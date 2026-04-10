package com.studentgroup.projectmanagement.service;

import java.time.LocalDate;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.studentgroup.projectmanagement.model.Milestone;
import com.studentgroup.projectmanagement.model.MilestoneStatus;
import com.studentgroup.projectmanagement.model.Project;
import com.studentgroup.projectmanagement.repository.MilestoneRepository;
import com.studentgroup.projectmanagement.repository.ProjectRepository;

@Service
public class MilestoneService {

    private final MilestoneRepository milestoneRepository;
    private final ProjectRepository projectRepository;

    public MilestoneService(MilestoneRepository milestoneRepository,
                            ProjectRepository projectRepository) {
        this.milestoneRepository = milestoneRepository;
        this.projectRepository = projectRepository;
    }

    public Milestone create(String title, String description, LocalDate dueDate, MilestoneStatus status, Long projectId) {
        if (title == null || title.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Title is required");
        }

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));

        Milestone milestone = new Milestone();
        milestone.setTitle(title);
        milestone.setDescription(description);
        milestone.setDueDate(dueDate);
        milestone.setStatus(status != null ? status : MilestoneStatus.PENDING);
        milestone.setProject(project);

        return milestoneRepository.save(milestone);
    }

    public List<Milestone> getByProject(Long projectId) {
        return milestoneRepository.findByProject_Id(projectId);
    }

    public Milestone update(Long id, String title, String description, LocalDate dueDate, MilestoneStatus status) {
        Milestone existing = milestoneRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Milestone not found"));

        if (title != null) {
            if (title.isBlank()) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Title is required");
            }
            existing.setTitle(title);
        }
        if (description != null) {
            existing.setDescription(description);
        }
        if (dueDate != null) {
            existing.setDueDate(dueDate);
        }
        if (status != null) {
            existing.setStatus(status);
        }

        return milestoneRepository.save(existing);
    }
}
