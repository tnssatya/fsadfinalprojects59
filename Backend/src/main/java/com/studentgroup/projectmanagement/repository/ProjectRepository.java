package com.studentgroup.projectmanagement.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.studentgroup.projectmanagement.model.Project;

public interface ProjectRepository extends JpaRepository<Project, Long> {
}
