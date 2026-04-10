package com.studentgroup.projectmanagement.service;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.studentgroup.projectmanagement.model.Group;
import com.studentgroup.projectmanagement.model.GroupMember;
import com.studentgroup.projectmanagement.model.Project;
import com.studentgroup.projectmanagement.model.User;
import com.studentgroup.projectmanagement.repository.GroupMemberRepository;
import com.studentgroup.projectmanagement.repository.GroupRepository;
import com.studentgroup.projectmanagement.repository.ProjectRepository;
import com.studentgroup.projectmanagement.repository.UserRepository;
import com.studentgroup.projectmanagement.security.CurrentUserService;

@Service
public class GroupService {

    private final ProjectRepository projectRepository;
    private final GroupRepository groupRepository;
    private final UserRepository userRepository;
    private final GroupMemberRepository groupMemberRepository;
    private final CurrentUserService currentUserService;

    public GroupService(ProjectRepository projectRepository,
                        GroupRepository groupRepository,
                        UserRepository userRepository,
                        GroupMemberRepository groupMemberRepository,
                        CurrentUserService currentUserService) {
        this.projectRepository = projectRepository;
        this.groupRepository = groupRepository;
        this.userRepository = userRepository;
        this.groupMemberRepository = groupMemberRepository;
        this.currentUserService = currentUserService;
    }

    public Group createGroup(Long projectId, String name) {
        Project project = projectRepository.findById(projectId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Project not found"));

        Group group = new Group();
        group.setProject(project);
        group.setName(name);
        return groupRepository.save(group);
    }

    public List<Group> getGroupsByProject(Long projectId) {
        return groupRepository.findByProject_Id(projectId);
    }

    public GroupMember addMember(Long groupId, Long userId) {
        Group group = groupRepository.findById(groupId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Group not found"));

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "User not found"));

        if (groupMemberRepository.existsByGroup_IdAndUser_Id(groupId, userId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "User already in this group");
        }

        GroupMember member = new GroupMember();
        member.setGroup(group);
        member.setUser(user);
        return groupMemberRepository.save(member);
    }

    public List<GroupMember> getMembers(Long groupId) {
        return groupMemberRepository.findByGroup_Id(groupId);
    }

    public List<GroupMember> getMyMemberships() {
        User user = currentUserService.requireUser();
        return groupMemberRepository.findByUser_Id(user.getId());
    }

    public void removeMember(Long groupId, Long userId) {
        List<GroupMember> members = groupMemberRepository.findByGroup_Id(groupId);
        GroupMember match = null;
        for (GroupMember m : members) {
            if (m.getUser() != null && m.getUser().getId() != null && m.getUser().getId().equals(userId)) {
                match = m;
                break;
            }
        }
        if (match == null) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Member not found");
        }
        groupMemberRepository.delete(match);
    }
}
