import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import SockJS from 'sockjs-client/dist/sockjs';
import { Client } from '@stomp/stompjs';

function App() {
  const [myId, setMyId] = useState(100);

  const [activeTab, setActiveTab] = useState('chats');
  const [input, setInput] = useState("");
  const [blockedUsers, setBlockedUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState(1);
  const [allMessages, setAllMessages] = useState({});
  const [connected, setConnected] = useState(false);

  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserPhone, setNewUserPhone] = useState("");
  const [customUsers, setCustomUsers] = useState([]);

  const stompClientRef = useRef(null);

  const allUsers = [
    { id: 100, name: "Gayatri Veer", phone: "+91 9876543210", status: "Online" },
    { id: 1, name: "Rahul", phone: "+91 9999988888", status: "Online" },
    { id: 2, name: "Bro", phone: "8421518975", status: "Available" },
    ...customUsers
  ];

  const myInfo = allUsers.find(u => u.id === myId);
  const users = allUsers.filter(u => u.id !== myId);

  useEffect(() => {
    if (selectedUserId === myId) {
      setSelectedUserId(users[0]?.id || 1);
    }
  }, [myId]);

  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS("http://localhost:9099/ws-chat"),
      reconnectDelay: 5000,
      debug: () => {},

      onConnect: () => {
        console.log("WebSocket connected for user:", myId);
        setConnected(true);

        client.subscribe(`/topic/messages/${myId}`, (message) => {
          const receivedMsg = JSON.parse(message.body);
          console.log("Message received:", receivedMsg);

          if (receivedMsg.text === "MESSAGE_DELETED") {
            setAllMessages(prev => {
              const updated = {};
              Object.keys(prev).forEach(key => {
                updated[key] = prev[key].filter(m => m.id !== receivedMsg.id);
              });
              return updated;
            });
            return;
          }

          const otherUserId =
            receivedMsg.userId === myId
              ? receivedMsg.receiverId
              : receivedMsg.userId;

          const finalMsg = {
            ...receivedMsg,
            type: receivedMsg.userId === myId ? "sent" : "received"
          };

          setAllMessages(prev => {
            const oldMsgs = prev[otherUserId] || [];
            const alreadyExists = oldMsgs.some(m => m.id === finalMsg.id);

            if (alreadyExists) return prev;

            return {
              ...prev,
              [otherUserId]: [...oldMsgs, finalMsg]
            };
          });
        });
      },

      onDisconnect: () => setConnected(false),
      onStompError: () => setConnected(false),
      onWebSocketError: () => setConnected(false)
    });

    client.activate();
    stompClientRef.current = client;

    return () => client.deactivate();
  }, [myId]);

  useEffect(() => {
    fetch(`http://localhost:9099/api/messages/chat/${myId}/${selectedUserId}`)
      .then(res => res.json())
      .then(data => {
        const formatted = data.map(m => ({
          ...m,
          type: m.userId === myId ? "sent" : "received"
        }));

        setAllMessages(prev => ({
          ...prev,
          [selectedUserId]: formatted
        }));
      })
      .catch(err => console.error("Error fetching messages:", err));
  }, [selectedUserId, myId]);

  const handleSend = async () => {
    if (blockedUsers.includes(selectedUserId)) {
      alert("This user is blocked. Unblock to send message.");
      return;
    }

    if (!input.trim()) return;

    const now = new Date().toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit'
    });

    const newMsg = {
      text: input,
      type: "sent",
      time: now,
      userId: myId,
      receiverId: selectedUserId
    };

    try {
      const response = await fetch("http://localhost:9099/api/messages/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(newMsg)
      });

      if (response.ok) {
        const savedMsg = await response.json();

        setAllMessages(prev => {
          const oldMsgs = prev[selectedUserId] || [];
          const alreadyExists = oldMsgs.some(m => m.id === savedMsg.id);

          if (alreadyExists) return prev;

          return {
            ...prev,
            [selectedUserId]: [
              ...oldMsgs,
              {
                ...savedMsg,
                type: "sent"
              }
            ]
          };
        });

        setInput("");
      } else {
        alert("Message not sent");
      }
    } catch (error) {
      console.error("Send error:", error);
      alert("Backend connection error");
    }
  };

  const deleteMessage = async (msgId) => {
    if (!msgId) {
      alert("This message cannot be deleted because id is missing.");
      return;
    }

    try {
      const response = await fetch(`http://localhost:9099/api/messages/${msgId}`, {
        method: "DELETE"
      });

      if (response.ok) {
        setAllMessages(prev => ({
          ...prev,
          [selectedUserId]: (prev[selectedUserId] || []).filter(m => m.id !== msgId)
        }));
      } else {
        alert("Message not deleted");
      }
    } catch (error) {
      console.error("Delete error:", error);
      alert("Delete failed");
    }
  };

  const handleAddUser = (e) => {
    e.preventDefault();

    if (newUserName.trim() && newUserPhone.trim()) {
      const newId = Date.now();

      const newUser = {
        id: newId,
        name: newUserName,
        phone: newUserPhone,
        status: "Online"
      };

      setCustomUsers([...customUsers, newUser]);
      setNewUserName("");
      setNewUserPhone("");
      setShowAddUser(false);
    }
  };

  const toggleBlockUser = () => {
    if (blockedUsers.includes(selectedUserId)) {
      setBlockedUsers(blockedUsers.filter(id => id !== selectedUserId));
    } else {
      setBlockedUsers([...blockedUsers, selectedUserId]);
    }
  };

  const selectedUser = allUsers.find(u => u.id === selectedUserId) || users[0];

  return (
    <div className="whatsapp-main">

      {showAddUser && (
        <div className="modal-overlay" onClick={() => setShowAddUser(false)}>
          <div className="profile-modal" onClick={e => e.stopPropagation()}>
            <h3>Add New Contact</h3>

            <form onSubmit={handleAddUser}>
              <input
                type="text"
                placeholder="Name"
                className="modal-input"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                required
              />

              <input
                type="text"
                placeholder="Phone Number"
                className="modal-input"
                value={newUserPhone}
                onChange={(e) => setNewUserPhone(e.target.value)}
                required
              />

              <button type="submit" className="add-confirm-btn">
                Save
              </button>
            </form>
          </div>
        </div>
      )}

      <div className="sidebar">
        <div className="sidebar-header">
          <div>
            👤 <b>{myInfo.name}</b>

            <p style={{ fontSize: '11px', color: connected ? 'green' : 'red' }}>
              {connected ? "Connected" : "Disconnected"}
            </p>

            <select
              value={myId}
              onChange={(e) => {
                setMyId(Number(e.target.value));
                setAllMessages({});
              }}
              style={{
                marginTop: "6px",
                padding: "5px",
                borderRadius: "5px",
                border: "1px solid #ccc"
              }}
            >
              {allUsers.map(user => (
                <option key={user.id} value={user.id}>
                  Login as {user.name}
                </option>
              ))}
            </select>

            <div
              onClick={() => setShowAddUser(true)}
              style={{
                cursor: 'pointer',
                fontSize: '14px',
                marginTop: '8px',
                color: '#00a884',
                fontWeight: 'bold'
              }}
            >
              ➕ Add User
            </div>
          </div>
        </div>

        <div className="nav-tabs">
          <button
            className={activeTab === 'chats' ? 'active' : ''}
            onClick={() => setActiveTab('chats')}
          >
            CHATS
          </button>

          <button
            className={activeTab === 'calls' ? 'active' : ''}
            onClick={() => setActiveTab('calls')}
          >
            CALLS
          </button>
        </div>

        <div className="user-list">
          {activeTab === 'chats' && users.map(user => (
            <div
              key={user.id}
              className={`user-item ${selectedUserId === user.id ? 'active-chat' : ''}`}
              onClick={() => setSelectedUserId(user.id)}
            >
              <div className="user-avatar">👤</div>

              <div style={{ flex: 1 }}>
                <h4>{user.name}</h4>
                <p style={{ fontSize: '12px', color: '#666' }}>
                  {blockedUsers.includes(user.id) ? "Blocked" : user.status}
                </p>
              </div>
            </div>
          ))}

          {activeTab === 'calls' && users.map(user => (
            <div key={user.id} className="call-item">
              <div className="user-avatar-call">📞</div>

              <div style={{ flex: 1 }}>
                <h4>{user.name}</h4>
                <p style={{ fontSize: '12px', color: '#666' }}>
                  {user.phone}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="chat-window">
        <div className="chat-header">
          <div className="user-avatar">👤</div>

          <div style={{ flex: 1, marginLeft: '10px' }}>
            <b>{selectedUser.name}</b>
            <p style={{ fontSize: '12px', color: '#666' }}>
              {blockedUsers.includes(selectedUserId) ? "Blocked" : "Online"}
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
            <span>📞</span>

            <button onClick={toggleBlockUser} className="block-btn">
              {blockedUsers.includes(selectedUserId) ? "Unblock" : "Block"}
            </button>

            <span>⋮</span>
          </div>
        </div>

        <div className="messages-area">
          {(allMessages[selectedUserId] || []).map((m, index) => (
            <div key={m.id || index} className={`msg ${m.type}`}>
              <div className="msg-box">
                {m.text}

                <span className="time">{m.time}</span>

                <span
                  className="del-icon"
                  onClick={() => deleteMessage(m.id)}
                >
                  🗑️
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="input-area">
          <input
            type="text"
            placeholder={
              blockedUsers.includes(selectedUserId)
                ? "User is blocked"
                : `Message ${selectedUser.name}`
            }
            value={input}
            disabled={blockedUsers.includes(selectedUserId)}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          />

          <button
            className="send-btn"
            onClick={handleSend}
            disabled={blockedUsers.includes(selectedUserId)}
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
}

export default App;