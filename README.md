# 🚀 AI-First CRM HCP Module

An AI-powered Customer Relationship Management (CRM) system for Healthcare Professionals (HCPs). The application helps medical representatives manage doctors, products, interactions, follow-ups, and AI-assisted interaction logging.

---

## 📌 Features

- 🔐 User Authentication (Login Validation)
- 👨‍⚕️ Healthcare Professional (HCP) Management
- 👥 User Management
- 💊 Product Management
- 📝 Log Doctor Interactions
- 📅 Follow-up Scheduling
- 🤖 AI Chat Assistant (Groq + LangGraph)
- 📖 Interaction History
- 📊 Dashboard Overview
- 🗄️ MySQL Database Integration
- ⚡ FastAPI Backend
- ⚛️ React + Redux Frontend

---

## 🛠 Tech Stack

### Frontend
- React.js
- Redux Toolkit
- Material UI
- Axios
- Vite

### Backend
- FastAPI
- SQLAlchemy
- LangGraph
- LangChain
- Groq API

### Database
- MySQL

---

## 📂 Project Structure

```
AI-First-CRM-HCP-Module
│
├── backend/
│   ├── app/
│   ├── requirements.txt
│   └── main.py
│
├── frontend/
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
└── README.md
```

---

# 📸 Project Screenshots

## Dashboard

![Dashboard](screenshots/dashboard.png)

Displays:

- Total Doctors
- Today's Visits
- Upcoming Follow-ups
- Recent Interactions

---

## HCP List

![HCP List](screenshots/hcp-list.png)

Features:

- Search Doctors
- View Hospital
- View Specialization
- View City

---

## Products

![Products](screenshots/products.png)

Features:

- Product List
- Category
- Description
- Edit/Delete Product

---

## Interaction History

![Interaction History](screenshots/interaction-history.png)

Features:

- Search by HCP ID
- Timeline View
- Interaction Details
- Edit Interaction

---

## AI Chat

The AI Assistant automatically:

- Understands doctor conversation
- Extracts interaction details
- Stores interaction into MySQL
- Creates follow-up reminders

Example:

```
Visited Dr. Vivek Mehta today.
We discussed Paracetamol.
Doctor requested another visit next week.
```

Output:

```
Interaction Logged Successfully
Follow-up Scheduled
```

---

# Database Tables

- Users
- HCP
- Products
- Interactions
- Followups

---

# Installation

### Backend

```bash
cd backend

python -m venv .venv

.venv\Scripts\activate

pip install -r requirements.txt

python -m uvicorn main:app --reload
```

### Frontend

```bash
cd frontend

npm install

npm run dev
```

---

# API Endpoints

| Method | Endpoint |
|----------|----------------|
| GET | /hcp |
| POST | /hcp |
| GET | /products |
| POST | /products |
| GET | /users |
| POST | /users |
| GET | /history/{hcp_id} |
| POST | /chat |

---

# Author

**Manoj B**

GitHub

https://github.com/Manugowd123

---

⭐ If you like this project, give it a Star.