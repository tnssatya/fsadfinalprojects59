package com.studentgroup.projectmanagement.controller;

import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.studentgroup.projectmanagement.dto.AddGroupMemberRequest;
import com.studentgroup.projectmanagement.dto.CreateGroupRequest;
import com.studentgroup.projectmanagement.model.Group;
import com.studentgroup.projectmanagement.model.GroupMember;
import com.studentgroup.projectmanagement.service.GroupService;

@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
@RestController
@RequestMapping("/api/groups")
public class GroupController {

    private final GroupService groupService;

    public GroupController(GroupService groupService) {
        this.groupService = groupService;
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public Group create(@RequestBody CreateGroupRequest request) {
        return groupService.createGroup(request.getProjectId(), request.getName());
    }

    @GetMapping("/project/{projectId}")
    public List<Group> getByProject(@PathVariable Long projectId) {
        return groupService.getGroupsByProject(projectId);
    }

    @PostMapping("/{groupId}/members")
    @PreAuthorize("hasRole('ADMIN')")
    public GroupMember addMember(@PathVariable Long groupId, @RequestBody AddGroupMemberRequest request) {
        return groupService.addMember(groupId, request.getUserId());
    }

    @GetMapping("/{groupId}/members")
    public List<GroupMember> getMembers(@PathVariable Long groupId) {
        return groupService.getMembers(groupId);
    }

    @GetMapping("/my")
    public List<GroupMember> myGroups() {
        return groupService.getMyMemberships();
    }

    @DeleteMapping("/{groupId}/members/{userId}")
    @PreAuthorize("hasRole('ADMIN')")
    public void removeMember(@PathVariable Long groupId, @PathVariable Long userId) {
        groupService.removeMember(groupId, userId);
    }
}
