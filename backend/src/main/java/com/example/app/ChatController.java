package com.example.app;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/messages")
@CrossOrigin(origins = "*")
public class ChatController {

    @Autowired
    private MessageRepository messageRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    @GetMapping("/test")
    public String test() {
        return "Backend connected successfully!";
    }

    @GetMapping("/{userId}")
    public List<Message> getMessages(@PathVariable Long userId) {
        return messageRepository.findByUserId(userId);
    }

    @GetMapping("/chat/{userId}/{receiverId}")
    public List<Message> getChatHistory(
            @PathVariable Long userId,
            @PathVariable Long receiverId
    ) {
        return messageRepository.findByUserIdAndReceiverIdOrReceiverIdAndUserId(
                userId,
                receiverId,
                receiverId,
                userId
        );
    }

    @MessageMapping("/chat")
    public void processMessage(@Payload Message message) {
        Message savedMessage = messageRepository.save(message);
        sendToUsers(savedMessage);
    }

    @PostMapping("/send")
    public Message sendMessage(@RequestBody Message message) {

        System.out.println("POST /send called");
        System.out.println("Text: " + message.getText());
        System.out.println("Sender userId: " + message.getUserId());
        System.out.println("Receiver receiverId: " + message.getReceiverId());

        Message savedMessage = messageRepository.save(message);
        sendToUsers(savedMessage);

        return savedMessage;
    }

    @PutMapping("/{id}")
    public Message updateMessage(
            @PathVariable Long id,
            @RequestBody Message newMessage
    ) {
        Message oldMessage = messageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Message not found with id: " + id));

        oldMessage.setText(newMessage.getText());

        Message updatedMessage = messageRepository.save(oldMessage);
        sendToUsers(updatedMessage);

        return updatedMessage;
    }

    @DeleteMapping("/{id}")
    public Message deleteMessage(@PathVariable Long id) {

        Message msg = messageRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Message not found with id: " + id));

        messageRepository.deleteById(id);

        msg.setText("MESSAGE_DELETED");

        sendToUsers(msg);

        return msg;
    }

    private void sendToUsers(Message message) {

        if (message.getReceiverId() != null) {
            messagingTemplate.convertAndSend(
                    "/topic/messages/" + message.getReceiverId(),
                    message
            );
        }

        if (message.getUserId() != null) {
            messagingTemplate.convertAndSend(
                    "/topic/messages/" + message.getUserId(),
                    message
            );
        }
    }
}