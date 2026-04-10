package com.studentgroup.projectmanagement.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.studentgroup.projectmanagement.dto.CreateSubmissionRequest;
import com.studentgroup.projectmanagement.dto.ReviewSubmissionRequest;
import com.studentgroup.projectmanagement.model.Submission;
import com.studentgroup.projectmanagement.service.SubmissionService;

@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
@RestController
@RequestMapping("/api/submissions")
public class SubmissionController {

    private final SubmissionService submissionService;

    public SubmissionController(SubmissionService submissionService) {
        this.submissionService = submissionService;
    }

    @PostMapping
    @PreAuthorize("hasRole('STUDENT')")
    public Submission create(@RequestBody CreateSubmissionRequest request) {
        return submissionService.create(request.getFileUrl(), request.getRemarks(), request.getGroupId());
    }

    @GetMapping("/group/{groupId}")
    public List<Submission> getByGroup(@PathVariable Long groupId) {
        return submissionService.getByGroup(groupId);
    }

    @PutMapping("/{id}/review")
    @PreAuthorize("hasRole('ADMIN')")
    public Submission review(@PathVariable Long id, @RequestBody ReviewSubmissionRequest request) {
        return submissionService.review(id, request.getStatus(), request.getRemarks());
    }
}
