# 💬 Real-Time Chat Application

A full-stack real-time chat application built using **React.js, Spring Boot, MySQL, and WebSocket**. This application allows users to exchange messages with real-time communication and store chat history in a database.

## 🚀 Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- SockJS
- STOMP Client

### Backend
- Java
- Spring Boot
- Spring Data JPA
- REST APIs
- WebSocket
- Maven

### Database
- MySQL

## ✨ Features

- Real-time messaging using WebSocket.
- Send and receive messages between users.
- Chat history stored in MySQL database.
- REST APIs for message operations.
- Delete messages.
- User online/offline connection status.
- Responsive chat interface.

## 📁 Project Structure

```text
React-Chat-Application/
│
├── frontend/
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   ├── main.jsx
│   └── package.json
│
├── backend/
│   ├── src/
│   │   └── main/
│   │       ├── java/
│   │       └── resources/
│   ├── pom.xml
│   ├── mvnw
│   └── mvnw.cmd
│
└── .gitignore
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/gayatri-312004/React-Chat-Application.git
```

### 2. Frontend Setup

```bash
cd React-Chat-Application/frontend
npm install
npm run dev
```

### 3. Backend Setup

Open another terminal:

```bash
cd React-Chat-Application/backend
```

Configure your MySQL database and environment variables:

```text
DB_USERNAME=root
DB_PASSWORD=your_mysql_password
```

Create the database:

```sql
CREATE DATABASE chat_db;
```

Run the Spring Boot application:

```cmd
mvnw.cmd spring-boot:run
```

Backend runs on:

```text
http://localhost:9099
```

## 🔌 WebSocket Configuration

The application uses WebSocket with SockJS and STOMP for real-time message communication.

WebSocket endpoint:

```text
http://localhost:9099/ws-chat
```

## 🗄️ Database Configuration

Database: MySQL

Database Name: `chat_db`

Hibernate automatically manages the database table structure using JPA.

## 👩‍💻 Developer

**Gayatri Veer**

GitHub: https://github.com/gayatri-312004

---

⭐ If you find this project useful, feel free to explore the repository!
