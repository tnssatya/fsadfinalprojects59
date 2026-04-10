package com.studentgroup.projectmanagement.service;

import java.time.LocalDateTime;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import com.studentgroup.projectmanagement.model.Notification;
import com.studentgroup.projectmanagement.model.Role;
import com.studentgroup.projectmanagement.model.User;
import com.studentgroup.projectmanagement.repository.NotificationRepository;
import com.studentgroup.projectmanagement.repository.UserRepository;
import com.studentgroup.projectmanagement.security.CurrentUserService;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final CurrentUserService currentUserService;
    private final UserRepository userRepository;

    public NotificationService(NotificationRepository notificationRepository,
                               CurrentUserService currentUserService,
                               UserRepository userRepository) {
        this.notificationRepository = notificationRepository;
        this.currentUserService = currentUserService;
        this.userRepository = userRepository;
    }

    public Notification createForUser(User user, String message) {
        Notification n = new Notification();
        n.setUser(user);
        n.setMessage(message);
        n.setReadStatus(false);
        n.setCreatedAt(LocalDateTime.now());
        return notificationRepository.save(n);
    }

    public void createForRole(Role role, String message) {
        List<User> users = userRepository.findByRole(role);
        for (User u : users) {
            createForUser(u, message);
        }
    }

    public List<Notification> getMyNotifications() {
        User user = currentUserService.requireUser();
        return notificationRepository.findByUser_IdOrderByCreatedAtDesc(user.getId());
    }

    public Notification markRead(Long id) {
        User user = currentUserService.requireUser();
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found"));

        if (n.getUser() == null || n.getUser().getId() == null || !n.getUser().getId().equals(user.getId())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Not allowed");
        }

        n.setReadStatus(true);
        return notificationRepository.save(n);
    }
}

