package com.studentgroup.projectmanagement.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.studentgroup.projectmanagement.model.Group;

public interface GroupRepository extends JpaRepository<Group, Long> {
    List<Group> findByProject_Id(Long projectId);
}
