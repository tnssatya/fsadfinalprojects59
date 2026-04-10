package com.studentgroup.projectmanagement.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.studentgroup.projectmanagement.dto.CreateCommentRequest;
import com.studentgroup.projectmanagement.model.Comment;
import com.studentgroup.projectmanagement.service.CommentService;

@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
@RestController
@RequestMapping("/api/comments")
public class CommentController {

    private final CommentService commentService;

    public CommentController(CommentService commentService) {
        this.commentService = commentService;
    }

    @PostMapping("/task/{taskId}")
    public Comment addToTask(@PathVariable Long taskId, @RequestBody CreateCommentRequest request) {
        return commentService.addToTask(taskId, request.getMessage());
    }

    @GetMapping("/task/{taskId}")
    public List<Comment> getByTask(@PathVariable Long taskId) {
        return commentService.getByTask(taskId);
    }

    @PostMapping("/submission/{submissionId}")
    public Comment addToSubmission(@PathVariable Long submissionId, @RequestBody CreateCommentRequest request) {
        return commentService.addToSubmission(submissionId, request.getMessage());
    }

    @GetMapping("/submission/{submissionId}")
    public List<Comment> getBySubmission(@PathVariable Long submissionId) {
        return commentService.getBySubmission(submissionId);
    }
}

