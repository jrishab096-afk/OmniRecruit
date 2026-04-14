# 🏛️ OmniRecruit ERP Suite

OmniRecruit is a premium, high-fidelity **Placement ERP Software** designed for elite educational institutions. It provides a comprehensive command center for managing recruitment pipelines, auditing historical placement data, and analyzing drive yields with a stunning glass-morphic interface.

---

## ✨ Features
- 🚀 **Live Procurement Pipeline**: Track candidate progress across multiple rounds in real-time.
- 📊 **Yield Analytics**: Detailed metrics on placement success and institutional performance.
- 🏛️ **Historical Intelligence Hub**: Deep-dive into 3+ years of institutional recruitment history.
- 🛡️ **Admin Command Center**: Secure institutional management with branded auditing surfaces.
- 🎨 **Premium UI/UX**: Ultra-modern, responsive sidebar architecture with kinetic workspace toggles.

---

## 🛠️ Quick Setup (Mac & Windows)

### Option 1: Using Docker (Recommended)
The easiest way to get the entire OmniRecruit suite running in seconds.

1.  **Requirement**: Install [Docker Desktop](https://www.docker.com/products/docker-desktop/).
2.  **Launch**: Open your terminal or powershell in the project root and run:
    ```bash
    docker-compose up --build
    ```
3.  **Access**:
    - **Frontend**: [http://localhost](http://localhost) (or port 80)
    - **Backend API**: [http://localhost:5001](http://localhost:5001)

---

### Option 2: Local Development Setup

#### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher)
- npm (installed with Node.js)

#### 2. Install Dependencies
Run these commands in two separate terminal windows:

**For Backend:**
```bash
cd backend
npm install
npm run dev
```

**For Frontend:**
```bash
cd frontend
npm install
npm run dev
```

#### 3. Accessing the Portal
Once both servers are running:
- **URL**: [http://localhost:3000](http://localhost:3000)
- **Login Credentials**: 
    - **Username**: `admin`
    - **Password**: `admin123`

---

## 🏗️ Tech Stack
- **Frontend**: React, Vite, Lucide-React, Recharts, Framer Motion.
- **Backend**: Node.js, Express, REST API.
- **Architecture**: Docker-orchestrated microservices.

---

## 🚀 Deployment
This repository is already prepared with **Docker Orchestration**. To deploy to a server:
1. Clone the repo: `git clone https://github.com/jrishab096-afk/OmniRecruit.git`
2. Run `docker-compose up -d` for a detached production cluster.

---
**Developed with ❤️ for elite placement automation.**
