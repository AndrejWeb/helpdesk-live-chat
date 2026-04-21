# 🎧 HelpDesk Pro - SaaS Helpdesk & Live Chat Platform

![Node.js](https://img.shields.io/badge/Node.js_22-339933?style=flat&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?style=flat&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_8-47A248?style=flat&logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React_19-61DAFB?style=flat&logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript_5-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS_4-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Socket.io](https://img.shields.io/badge/Socket.io-010101?style=flat&logo=socketdotio&logoColor=white)
![Recharts](https://img.shields.io/badge/Recharts-FF6384?style=flat&logo=chart.js&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-2496ED?style=flat&logo=docker&logoColor=white)

A comprehensive, enterprise-grade SaaS helpdesk platform featuring **ticket management**, **real-time live chat**, **knowledge base**, **SLA policies**, **canned responses**, and **analytics dashboard**. Built with Node.js/Express 5, React 19, MongoDB, Socket.io, and TypeScript - fully Dockerized for instant deployment.

---
![](screenshots/01.png)
![](screenshots/02.png)
![](screenshots/03.png)
![](screenshots/04.png)
![](screenshots/05.png)
![](screenshots/06.png)
![](screenshots/07.png)
![](screenshots/08.png)
![](screenshots/09.png)
![](screenshots/10.png)
![](screenshots/11.png)
---

## ✨ Features

### 🎫 Ticket Management
- Create, assign, track, and resolve support tickets
- Priority levels (low, medium, high, urgent)
- Status workflow (open → in_progress → resolved → closed)
- Embedded ticket messaging/conversations
- Customer satisfaction ratings (1-5 stars)
- Automatic ticket numbering (TK-0001)

### 💬 Live Chat
- Real-time customer-agent chat via Socket.io
- Chat session queue for waiting customers
- Agent session management
- Message history with timestamps
- Online/offline status tracking

### 📚 Knowledge Base
- Public-facing article repository
- Categories and search support
- Article helpful/not-helpful voting
- View count tracking
- WYSIWYG-ready content support

### ⚡ Canned Responses
- Pre-built response templates
- Shortcut commands (/password-reset, /refund, etc.)
- Categorized by topic (Account, Billing, Technical)
- Quick insert for agents

### 📊 SLA Policies
- Priority-based SLA definitions
- First response and resolution time targets
- SLA breach tracking and alerts
- Policy management (CRUD)

### 📈 Analytics Dashboard
- Total/open/resolved/closed ticket counts
- Agent availability monitoring
- Average CSAT score display
- SLA breach statistics
- Active chat session metrics

### 👥 User Management
- Role-based access (Admin, Agent, Customer)
- User profiles with avatars and departments
- Online status tracking
- Admin user management panel

---

## 🏗️ Architecture

```
helpdesk-live-chat/
├── backend/                    # Node.js + Express 5 API
│   ├── src/
│   │   ├── config/             # Environment configuration
│   │   ├── controllers/        # Request handlers (9 controllers)
│   │   ├── middleware/          # Auth, validation, error handling
│   │   ├── models/             # Mongoose schemas (6 models)
│   │   ├── routes/             # Express route definitions
│   │   ├── seeds/              # Database seeder with demo data
│   │   ├── services/           # Business logic layer (8 services)
│   │   ├── socket/             # Socket.io event handlers
│   │   ├── types/              # TypeScript type definitions
│   │   ├── utils/              # Helper utilities
│   │   ├── app.ts              # Express app setup
│   │   └── index.ts            # Server entry point
│   ├── Dockerfile              # Multi-stage build
│   └── docker-entrypoint.sh    # Auto-seed + startup
├── frontend/                   # React 19 SPA
│   ├── src/
│   │   ├── components/         # Reusable UI components
│   │   ├── lib/                # API client, utilities
│   │   ├── pages/              # 13 page components
│   │   ├── stores/             # Zustand state management
│   │   ├── types/              # TypeScript interfaces
│   │   ├── App.tsx             # Root component + routing
│   │   └── main.tsx            # Entry point
│   ├── nginx.conf              # Nginx with API/WebSocket proxy
│   └── Dockerfile              # Multi-stage build
└── docker-compose.yml          # Full stack orchestration
```

### Design Patterns
- **Service Layer**: Business logic separated from controllers
- **Repository Pattern**: Mongoose models as data access layer
- **Middleware Chain**: Auth → Validation → Handler pipeline
- **Observer Pattern**: Socket.io for real-time events
- **Store Pattern**: Zustand for client-side state management

---

## 🚀 Getting Started

### Prerequisites

- **Docker** (v20+) and **Docker Compose** (v2+) installed
- Ports **3013** and **8022** available

### Quick Start

1. **Clone the project**:
   ```bash
   cd helpdesk-live-chat
   ```

2. **Create environment file**:
   ```bash
   cp .env.example .env
   ```
   Update `JWT_SECRET` and `MONGO_ROOT_PASSWORD` with strong values.

**Key environment variables:**

| Variable              | Default (dev) | Description |
|-----------------------|---------------|-------------|
| `JWT_SECRET`          | —             | **Required.** Secret key for signing JWT tokens. Use a long random string in production. |
| `MONGO_ROOT_PASSWORD` | —             | **Required.** MongoDB root password. |
| `AUTH_COOKIE_SECURE`  | `false`       | Set to `true` in **production** (HTTPS only). When `false`, the auth cookie is also sent over HTTP — safe for local development but insecure in production. |

3. **Start all services**:
   ```bash
   docker compose up -d
   ```
   The database is automatically seeded with demo data on first start.

4. **Access the application**:
   - **Frontend**: http://localhost:3013
   - **API**: http://localhost:8022/api

5. **Stop the application**:
   ```bash
   docker compose down
   ```
   To also remove database data: `docker compose down -v`

### Demo Accounts

| Role     | Email                    | Password      |
|----------|--------------------------|---------------|
| Admin    | admin@example.com        | password123   |
| Agent    | agent1@example.com       | password123   |
| Agent    | agent2@example.com       | password123   |
| Customer | customer1@example.com    | password123   |
| Customer | customer2@example.com    | password123   |
| Customer | customer3@example.com    | password123   |

> **⚠️ Password requirements:** When changing the default password via Account Settings, the new password must be at least **12 characters** long and include at least one **uppercase letter**, one **lowercase letter**, one **number**, and one **special character** (e.g. `Admin@Helpdesk1`).

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint            | Description         | Auth |
|--------|---------------------|---------------------|------|
| POST   | `/api/auth/register`| Register new user   | No   |
| POST   | `/api/auth/login`   | Login               | No   |
| GET    | `/api/auth/me`      | Get current user    | Yes  |
| POST   | `/api/auth/logout`  | Logout              | Yes  |

### Tickets (Admin/Agent)
| Method | Endpoint                    | Description          | Auth  |
|--------|-----------------------------|----------------------|-------|
| GET    | `/api/tickets`              | List all tickets     | Admin/Agent |
| POST   | `/api/tickets`              | Create ticket        | Admin/Agent |
| GET    | `/api/tickets/:id`          | Get ticket details   | Admin/Agent |
| PUT    | `/api/tickets/:id`          | Update ticket        | Admin/Agent |
| DELETE | `/api/tickets/:id`          | Delete ticket        | Admin  |
| POST   | `/api/tickets/:id/messages` | Add message          | Admin/Agent |
| PUT    | `/api/tickets/:id/assign`   | Assign to agent      | Admin/Agent |
| PUT    | `/api/tickets/:id/close`    | Close ticket         | Admin/Agent |
| POST   | `/api/tickets/:id/rate`     | Rate ticket          | Admin/Agent |

### My Tickets (Customer)
| Method | Endpoint                       | Description          | Auth     |
|--------|--------------------------------|----------------------|----------|
| GET    | `/api/my-tickets`              | List my tickets      | Customer |
| POST   | `/api/my-tickets`              | Create ticket        | Customer |
| GET    | `/api/my-tickets/:id`          | Get ticket details   | Customer |
| POST   | `/api/my-tickets/:id/messages` | Add message          | Customer |
| POST   | `/api/my-tickets/:id/rate`     | Rate ticket          | Customer |

### Knowledge Base
| Method | Endpoint                        | Description          | Auth       |
|--------|---------------------------------|----------------------|------------|
| GET    | `/api/kb/articles`              | List articles        | Public     |
| GET    | `/api/kb/articles/:idOrSlug`    | Get article          | Public     |
| POST   | `/api/kb/articles`              | Create article       | Admin/Agent|
| PUT    | `/api/kb/articles/:id`          | Update article       | Admin/Agent|
| DELETE | `/api/kb/articles/:id`          | Delete article       | Admin      |
| POST   | `/api/kb/articles/:id/helpful`  | Mark helpful/not     | Public     |

### Chat Sessions
| Method | Endpoint                       | Description          | Auth       |
|--------|--------------------------------|----------------------|------------|
| GET    | `/api/chat/sessions`           | List agent sessions  | Admin/Agent|
| GET    | `/api/chat/sessions/:id`       | Get session          | Admin/Agent|
| GET    | `/api/chat/queue`              | Get waiting queue    | Admin/Agent|

### Canned Responses
| Method | Endpoint                     | Description          | Auth       |
|--------|------------------------------|----------------------|------------|
| GET    | `/api/canned-responses`      | List responses       | Admin/Agent|
| POST   | `/api/canned-responses`      | Create response      | Admin/Agent|
| PUT    | `/api/canned-responses/:id`  | Update response      | Admin/Agent|
| DELETE | `/api/canned-responses/:id`  | Delete response      | Admin      |

### SLA Policies
| Method | Endpoint                 | Description          | Auth       |
|--------|--------------------------|----------------------|------------|
| GET    | `/api/sla-policies`      | List policies        | Admin/Agent|
| POST   | `/api/sla-policies`      | Create policy        | Admin      |
| PUT    | `/api/sla-policies/:id`  | Update policy        | Admin      |
| DELETE | `/api/sla-policies/:id`  | Delete policy        | Admin      |

### Dashboard
| Method | Endpoint                 | Description          | Auth       |
|--------|--------------------------|----------------------|------------|
| GET    | `/api/dashboard/stats`   | Get dashboard stats  | Admin/Agent|

### Users
| Method | Endpoint            | Description          | Auth  |
|--------|---------------------|----------------------|-------|
| GET    | `/api/users`        | List all users       | Admin |
| PUT    | `/api/users/:id`    | Update user          | Admin |
| DELETE | `/api/users/:id`    | Delete user          | Admin |

---

## 🔌 WebSocket Events

### Client → Server
| Event           | Payload                        | Description            |
|-----------------|--------------------------------|------------------------|
| `join:chat`     | `{ sessionId }`                | Join a chat room       |
| `chat:message`  | `{ sessionId, content }`       | Send chat message      |
| `chat:typing`   | `{ sessionId, isTyping }`      | Typing indicator       |

### Server → Client
| Event           | Payload                        | Description            |
|-----------------|--------------------------------|------------------------|
| `chat:message`  | `{ message }`                  | New chat message       |
| `chat:typing`   | `{ userId, isTyping }`         | Typing indicator       |
| `notification`  | `{ type, message, data }`      | Real-time notification |
| `ticket:update` | `{ ticket }`                   | Ticket status change   |

---

## 🐳 Docker Services

| Service    | Image           | Port  | Description              |
|------------|-----------------|-------|--------------------------|
| `db`       | mongo:8         | —     | MongoDB database (internal only) |
| `backend`  | Node.js 22      | 8022  | Express 5 API + Socket.io|
| `frontend` | Nginx + React   | 3013  | SPA + reverse proxy      |

---

## 🛠️ Tech Stack

| Layer      | Technology                                          |
|------------|-----------------------------------------------------|
| Runtime    | Node.js 22, TypeScript 5                            |
| Backend    | Express 5, Mongoose 8, Socket.io 4, JWT             |
| Frontend   | React 19, Vite 6, Tailwind CSS 4, Zustand, Recharts|
| Database   | MongoDB 8                                           |
| Realtime   | Socket.io (WebSocket + fallback)                    |
| DevOps     | Docker, Docker Compose, Nginx                       |

---

## 🔒 Security

- **Required secrets**: `JWT_SECRET` and MongoDB credentials are required from environment variables (no insecure runtime fallbacks).
- **Cookie-based auth**: login/register set an `HttpOnly` auth cookie. Set `AUTH_COOKIE_SECURE=true` in production (HTTPS) - when `false` (the default for local dev) the cookie is also transmitted over plain HTTP.
- **Login throttling**: `/api/auth/login` is rate-limited (5 attempts / 15 minutes per IP+email).
- **Profile update hardening**: only safe profile fields are accepted on `/api/auth/profile`.
- **Chat authorization hardening**:
  - only customers can start chat sessions,
  - only admins/agents can accept waiting chats,
  - only session participants can send messages or end chats,
  - chat session reads are scoped by role/ownership.
- **Infrastructure hardening**:
  - MongoDB is no longer exposed on a host port,
  - security headers are sent by Nginx and Express,
  - Nginx version tokens are disabled.

---

## 📝 License

MIT License with Attribution Clause

Copyright (c) 2026

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

1. The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

2. **Attribution Clause for Commercial Use**: If this software, or any derivative work based on it, is used for commercial purposes, the following conditions must be met:
   - A visible link to [https://aaweb.tech](https://aaweb.tech) must be included in the product, website, or application (e.g., in the footer, about page, or credits section).
   - The link must be accompanied by the text: **"Built upon an original idea and codebase from [aaweb.tech](https://aaweb.tech)"** or similar attribution that clearly credits the original source.
   - This attribution is greatly appreciated and helps support the continued development of open-source projects.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
