![Hackathon](https://img.shields.io/badge/FinSpark-2026-blue)
![Status](https://img.shields.io/badge/Prototype-Working-success)
![MERN](https://img.shields.io/badge/Stack-MERN-green)
![License](https://img.shields.io/badge/License-Hackathon-orange) 

# 🛡️ SentinelX
### Enterprise Privileged Access & Insider Threat Detection Platform

> **Predict. Detect. Protect.**

SentinelX is a modern cybersecurity platform designed to help banks detect, investigate, and respond to privileged access misuse and insider threats before they become critical security incidents.

Built for **FinSpark'26 National Cybersecurity Hackathon**, SentinelX focuses on behavior analytics, privileged session monitoring, dynamic risk assessment, and real-time incident investigation to strengthen banking security.

---

## 📌 Problem Statement

**Problem Statement 1: Privileged Access Misuse & Insider Threat Detection**

Banks face increasing risks from insiders such as employees, administrators, contractors, and vendors who may intentionally or unintentionally misuse privileged access.

SentinelX provides an enterprise-grade solution to:

- Detect suspicious privileged activities
- Monitor employee behavior
- Assess dynamic security risk
- Generate actionable security recommendations
- Help Security Operations Centers (SOC) investigate incidents efficiently

---

# ✨ Key Features

## 📊 Executive Security Dashboard

- Security Health Score
- Active Privileged Sessions
- Live Risk Overview
- Critical Alerts
- Recent Security Events
- Threat Trends
- High-Risk Employees

---

## 👤 Behaviour Analytics

Monitor employee activities such as:

- Login Patterns
- Working Hours
- Device Usage
- Browser History
- VPN Activity
- USB Connections
- File Access
- Database Access
- Historical Behaviour Trends

---

## 🔐 Privileged Access Monitoring

Track sensitive administrative activities:

- Server Access
- Database Access
- Firewall Changes
- Administrative Commands
- Configuration Updates
- Privilege Escalation Attempts

---

## ⚠️ Dynamic Risk Assessment

Every user activity contributes to a real-time risk score.

Example:

| Activity | Risk |
|----------|------|
| Late Login | +20 |
| Unknown Device | +25 |
| VPN Enabled | +10 |
| USB Connected | +15 |
| Database Export | +35 |
| Privilege Escalation | +50 |

---

## 🚨 Insider Threat Center

Provides:

- Incident Timeline
- Evidence Collection
- Threat Summary
- Employee Activity History
- Investigation Notes
- Recommended Actions

---

## ▶️ Attack Replay

Replay the complete attack sequence step by step.

Example:

```
Login
   ↓
VPN Enabled
   ↓
Payroll Database Access
   ↓
USB Connected
   ↓
Bulk Data Export
   ↓
Risk Increased
   ↓
Critical Alert
   ↓
Session Locked
```

---

## 📈 Live Monitoring

Real-time updates using Socket.io

- Active Sessions
- Live Alerts
- Incident Notifications
- Security Events
- Dashboard Updates

---

## 📄 Reports

Generate

- Incident Reports
- Risk Reports
- Audit Reports

---

## 🔮 Quantum Readiness

Provides an informational dashboard that helps organizations understand their readiness for future post-quantum cryptography migration.

---

# 🏗️ System Architecture

```
                Users
                  │
                  ▼
        React + Next.js Frontend
                  │
        REST APIs + Socket.io
                  │
                  ▼
        Node.js + Express Backend
                  │
                  ▼
             MongoDB Atlas
                  │
                  ▼
      Risk Assessment Engine
                  │
                  ▼
      Incident Investigation
                  │
                  ▼
         Dashboard & Reports
```

---

# 🛠️ Tech Stack

## Frontend

- React.js
- Next.js
- Tailwind CSS
- Chart.js / Recharts
- Framer Motion
- Lucide Icons

## Backend

- Node.js
- Express.js
- Socket.io
- JWT Authentication
- bcrypt

## Database

- MongoDB Atlas
- Mongoose

---

# 📂 Project Structure

```
SentinelX/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── pages/
│   ├── hooks/
│   ├── context/
│   └── utils/
│
├── backend/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── socket/
│   ├── utils/
│   └── config/
│
└── README.md
```

---

# 🚀 Installation

## Clone Repository

```bash
git clone https://github.com/yourusername/sentinelx.git
```

---

## Frontend

```bash
cd frontend
npm install
npm run dev
```

---

## Backend

```bash
cd backend
npm install
npm run dev
```

---

# 🔐 Security Highlights

- JWT Authentication
- Role-Based Access Control (RBAC)
- Secure Password Hashing
- Audit Logging
- Dynamic Risk Assessment
- Behaviour Monitoring
- Incident Tracking
- Privileged Session Monitoring

---

# 🎯 Target Users

- Security Operations Center (SOC) Analysts
- Security Administrators
- Chief Information Security Officers (CISO)
- IT Auditors
- Compliance Officers
- Bank Managers

---

# 💼 Business Impact

SentinelX helps financial institutions:

- Reduce insider security risks
- Improve privileged access governance
- Strengthen security monitoring
- Enhance incident investigation
- Improve regulatory readiness
- Support secure digital banking operations

---

# 🔭 Future Enhancements

- Active Directory Integration
- Microsoft Entra ID Integration
- Splunk Integration
- CrowdStrike Integration
- Microsoft Sentinel Integration
- SIEM Integration
- Post-Quantum Cryptography Migration Assistant
- Advanced Behavioural Analytics
- Multi-Cloud Deployment

---

# 👨‍💻 Team

**Team Name:** codeVertex

**Project:** SentinelX

**Hackathon:** FinSpark'26 National Cybersecurity Innovation Challenge

---

# 📜 License

This project was developed as a prototype for the **FinSpark'26 National Cybersecurity Hackathon**.

---

## ⭐ If you like this project, don't forget to star the repository!
