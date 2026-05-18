# 📱 iMessage-Style Web Chat App

A real-time web-based messaging application that mimics the look and feel of iMessage, allowing seamless communication across different browser tabs. Supports **private messages**, **group chats**, and **cross-tab synchronization** using Socket.io.

## ✨ Features

- **💬 Real-time Messaging** – Instant message delivery using Socket.io
- **👥 Private Conversations** – One-on-one direct messaging between users
- **👪 Group Chats** – Create and participate in group conversations
- **🔄 Cross-Tab Communication** – Messages sync across multiple browser tabs from the same user
- **🎨 iMessage-Inspired UI** – Clean, familiar chat interface
- **📱 Responsive Design** – Works on desktop and mobile browsers
- **🔔 Typing Indicators** – See when someone is typing
- **✅ Read Receipts** – Know when messages are delivered and read

## 🛠️ Tech Stack

| Technology | Purpose |
| **Node.js** | Backend runtime |
| **Express.js** | Web server framework |
| **Socket.io** | Real-time bidirectional communication |
| **HTML/CSS** | Frontend structure and styling |
| **JavaScript** | Client-side logic |

## 📁 Project Structure
online-web-server/
├── code/
│ ├── html/
│ │ ├── chatClient.html # Main chat interface
│ │ └── chatClient.js # Client-side Socket.io logic
│ ├── server.js # Express + Socket.io server
│ ├── package.json # Dependencies
│ └── package-lock.json # Locked dependency versions
└── README.md
