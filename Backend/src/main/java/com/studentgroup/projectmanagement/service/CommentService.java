package com.studentgroup.projectmanagement.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.studentgroup.projectmanagement.model.Comment;
import com.studentgroup.projectmanagement.model.Submission;
import com.studentgroup.projectmanagement.model.Task;
import com.studentgroup.projectmanagement.model.User;
import com.studentgroup.projectmanagement.repository.CommentRepository;
import com.studentgroup.projectmanagement.repository.SubmissionRepository;
import com.studentgroup.projectmanagement.repository.TaskRepository;
import com.studentgroup.projectmanagement.security.CurrentUserService;

@Service
public class CommentService {

    private final CommentRepository commentRepository;
    private final TaskRepository taskRepository;
    private final SubmissionRepository submissionRepository;
    private final CurrentUserService currentUserService;

    public CommentService(CommentRepository commentRepository,
                          TaskRepository taskRepository,
                          SubmissionRepository submissionRepository,
                          CurrentUserService currentUserService) {
        this.commentRepository = commentRepository;
        this.taskRepository = taskRepository;
        this.submissionRepository = submissionRepository;
        this.currentUserService = currentUserService;
    }

    public Comment addToTask(Long taskId, String message) {
        if (message == null || message.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Message is required");
        }

        Task task = taskRepository.findById(taskId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Task not found"));

        User user = currentUserService.requireUser();

        Comment comment = new Comment();
        comment.setMessage(message);
        comment.setCreatedAt(LocalDateTime.now());
        comment.setUser(user);
        comment.setTask(task);
        return commentRepository.save(comment);
    }

    public List<Comment> getByTask(Long taskId) {
        return commentRepository.findByTask_IdOrderByCreatedAtAsc(taskId);
    }

    public Comment addToSubmission(Long submissionId, String message) {
        if (message == null || message.isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Message is required");
        }

        Submission submission = submissionRepository.findById(submissionId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Submission not found"));

        User user = currentUserService.requireUser();

        Comment comment = new Comment();
        comment.setMessage(message);
        comment.setCreatedAt(LocalDateTime.now());
        comment.setUser(user);
        comment.setSubmission(submission);
        return commentRepository.save(comment);
    }

    public List<Comment> getBySubmission(Long submissionId) {
        return commentRepository.findBySubmission_IdOrderByCreatedAtAsc(submissionId);
    }
}

