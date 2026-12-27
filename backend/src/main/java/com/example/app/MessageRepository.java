package com.example.app;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findByUserId(Long userId);

    List<Message> findByUserIdAndReceiverIdOrReceiverIdAndUserId(
            Long userId,
            Long receiverId,
            Long receiverId2,
            Long userId2
    );
}