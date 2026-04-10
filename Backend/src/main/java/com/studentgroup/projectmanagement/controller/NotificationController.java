package com.studentgroup.projectmanagement.controller;

import java.util.List;

import org.springframework.web.bind.annotation.*;

import com.studentgroup.projectmanagement.model.Notification;
import com.studentgroup.projectmanagement.service.NotificationService;

@CrossOrigin(origins = {"http://localhost:5173", "http://localhost:5174"})
@RestController
@RequestMapping("/api/notifications")
public class NotificationController {

    private final NotificationService notificationService;

    public NotificationController(NotificationService notificationService) {
        this.notificationService = notificationService;
    }

    @GetMapping
    public List<Notification> getMyNotifications() {
        return notificationService.getMyNotifications();
    }

    @PutMapping("/{id}/read")
    public Notification markRead(@PathVariable Long id) {
        return notificationService.markRead(id);
    }
}

