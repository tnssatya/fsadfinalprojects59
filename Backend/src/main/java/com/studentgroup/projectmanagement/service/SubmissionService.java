package com.studentgroup.projectmanagement.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.studentgroup.projectmanagement.model.Group;
import com.studentgroup.projectmanagement.model.Role;
import com.studentgroup.projectmanagement.model.Submission;
import com.studentgroup.projectmanagement.model.SubmissionStatus;
import com.studentgroup.projectmanagement.model.User;
import com.studentgroup.projectmanagement.repository.GroupRepository;
import com.studentgroup.projectmanagement.repository.SubmissionRepository;
import com.studentgroup.projectmanagement.security.CurrentUserService;

@Service
public class SubmissionService {

    private final SubmissionRepository submissionRepository;
    private final GroupRepository groupRepository;
    private final CurrentUserService currentUserService;
    private final NotificationService notificationService;

    public SubmissionService(SubmissionRepository submissionRepository,
                             GroupRepository groupRepository,
                             CurrentUserService currentUserService,
                             NotificationService notificationService) {
        this.submissionRepository = submissionRepository;
        this.groupRepository = groupRepository;
        this.currentUserService = currentUserService;
        this.notificationService = notificationService;
    }

    public Submission create(String fileUrl, String remarks, Long groupId) {
        if (fileUrl == null || fileUrl.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "File URL is required");
        }

        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Group not found"));

        Submission submission = new Submission();
        submission.setFileUrl(fileUrl);
        submission.setRemarks(remarks);
        submission.setGroup(group);
        submission.setStatus(SubmissionStatus.SUBMITTED);
        submission.setSubmittedAt(LocalDateTime.now());

        Submission saved = submissionRepository.save(submission);
        notificationService.createForRole(Role.ADMIN, "New submission received for Group #" + groupId);
        return saved;
    }

    public List<Submission> getByGroup(Long groupId) {
        return submissionRepository.findByGroup_Id(groupId);
    }

    public Submission review(Long submissionId, String status, String remarks) {
        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Submission not found"));

        User reviewer = currentUserService.requireUser();

        SubmissionStatus parsed = null;
        if (status != null && !status.isBlank()) {
            try {
                parsed = SubmissionStatus.valueOf(status.toUpperCase());
            } catch (Exception e) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Invalid submission status");
            }
        }

        if (parsed != null) {
            submission.setStatus(parsed);
        } else {
            submission.setStatus(SubmissionStatus.UNDER_REVIEW);
        }

        submission.setRemarks(remarks);
        submission.setReviewedBy(reviewer);
        Submission saved = submissionRepository.save(submission);
        if (saved.getGroup() != null && saved.getGroup().getId() != null) {
            // Notify group members (students) indirectly via group membership list in frontend for now
            // At minimum, notify admins remains covered.
        }
        return saved;
    }
}
