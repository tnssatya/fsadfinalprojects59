package com.studentgroup.projectmanagement.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.studentgroup.projectmanagement.model.Comment;

public interface CommentRepository extends JpaRepository<Comment, Long> {
    List<Comment> findByTask_IdOrderByCreatedAtAsc(Long taskId);

    List<Comment> findBySubmission_IdOrderByCreatedAtAsc(Long submissionId);
}

