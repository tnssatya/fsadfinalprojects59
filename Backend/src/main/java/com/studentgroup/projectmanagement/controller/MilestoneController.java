package com.studentgroup.projectmanagement.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.studentgroup.projectmanagement.dto.CreateMilestoneRequest;
import com.studentgroup.projectmanagement.dto.UpdateMilestoneRequest;
import com.studentgroup.projectmanagement.model.Milestone;
import com.studentgroup.projectmanagement.model.MilestoneStatus;
import com.studentgroup.projectmanagement.service.MilestoneService;

@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
@RestController
@RequestMapping("/api/milestones")
public class MilestoneController {

    private final MilestoneService milestoneService;

    public MilestoneController(MilestoneService milestoneService) {
        this.milestoneService = milestoneService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Milestone create(@RequestBody CreateMilestoneRequest request) {
        MilestoneStatus status = null;
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            try {
                status = MilestoneStatus.valueOf(request.getStatus().toUpperCase());
            } catch (Exception ignored) {
            }
        }
        return milestoneService.create(request.getTitle(), request.getDescription(), request.getDueDate(), status, request.getProjectId());
    }

    @GetMapping("/project/{projectId}")
    public List<Milestone> getByProject(@PathVariable Long projectId) {
        return milestoneService.getByProject(projectId);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public Milestone update(@PathVariable Long id, @RequestBody UpdateMilestoneRequest request) {
        MilestoneStatus status = null;
        if (request.getStatus() != null && !request.getStatus().isBlank()) {
            try {
                status = MilestoneStatus.valueOf(request.getStatus().toUpperCase());
            } catch (Exception ignored) {
            }
        }
        return milestoneService.update(id, request.getTitle(), request.getDescription(), request.getDueDate(), status);
    }
}
