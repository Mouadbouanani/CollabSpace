package com.collabspace.notificationservice.service;

import com.collabspace.notificationservice.dto.NotificationDto;
import com.collabspace.notificationservice.entity.Notification;
import com.collabspace.notificationservice.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class NotificationService {

    private final NotificationRepository notificationRepository;
    @Autowired
    private ModelMapper modelMapper;

    public NotificationDto createNotification(String type, String message, Long relatedId, Long userId) {
        Notification notification = Notification.builder()
                .type(type)
                .message(message)
                .relatedId(relatedId)
                .userId(userId)
                .isRead(false)
                .build();

        Notification savedNotification = notificationRepository.save(notification);
        return convertToDto(savedNotification);
    }

    public List<NotificationDto> getNotificationsByUser(Long userId) {
        List<Notification> notifications = notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
        return notifications.stream()
                .map(this::convertToDto)
                .collect(Collectors.toList());
    }

    public NotificationDto markAsRead(Long id) {
        notificationRepository.markAsRead(id);
        Notification notification = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        return convertToDto(notification);
    }

    public void markAllAsRead(Long userId) {
        notificationRepository.markAllAsRead(userId);
    }

    private NotificationDto convertToDto(Notification notification) {
        return modelMapper.map(notification, NotificationDto.class);
    }
}