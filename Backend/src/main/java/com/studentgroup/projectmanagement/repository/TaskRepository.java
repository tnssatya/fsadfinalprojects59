package com.studentgroup.projectmanagement.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.studentgroup.projectmanagement.model.Task;

public interface TaskRepository extends JpaRepository<Task, Long> {
    List<Task> findByGroup_Id(Long groupId);

    List<Task> findByAssignedUser_Id(Long assignedUserId);
}
