# 🎓 Student Result Management System

A full-stack web application for managing student results, built with the MERN stack.

## 🛠 Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18, React Router v6, Axios  |
| Backend   | Node.js, Express.js               |
| Database  | MongoDB, Mongoose ODM             |
| Styling   | Custom CSS (no UI framework)      |
| Alerts    | react-hot-toast                   |
| Icons     | react-icons                       |

---

## 📁 Project Structure

```
student-result-system/
├── backend/
│   ├── models/
│   │   ├── Student.js          ← Student schema
│   │   └── Result.js           ← Result schema (auto-calculates grade/CGPA)
│   ├── routes/
│   │   ├── studentRoutes.js    ← CRUD for students
│   │   └── resultRoutes.js     ← CRUD for results
│   ├── .env                    ← Environment variables
│   ├── server.js               ← Express app + MongoDB connection
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── Navbar.js
    │   ├── pages/
    │   │   ├── Dashboard.js    ← Stats overview
    │   │   ├── Students.js     ← Student list with search/filter
    │   │   ├── AddStudent.js   ← Add student form
    │   │   ├── EditStudent.js  ← Edit student form
    │   │   ├── Results.js      ← Results list
    │   │   ├── AddResult.js    ← Add result with live preview
    │   │   └── ViewResult.js   ← Printable result card
    │   ├── services/
    │   │   └── api.js          ← Axios API calls
    │   ├── App.js
    │   ├── App.css
    │   └── index.js
    └── package.json
```

---

## ⚙️ Prerequisites

Make sure you have the following installed:
- **Node.js** v16 or higher → https://nodejs.org
- **MongoDB** (local) → https://www.mongodb.com/try/download/community
- **npm** (comes with Node.js)

---

## 🚀 Setup & Run (Step by Step)

### Step 1 — Start MongoDB

**On Windows:**
```bash
net start MongoDB
```
**On macOS/Linux:**
```bash
sudo systemctl start mongod
# OR
mongod --dbpath /usr/local/var/mongodb
```

---

### Step 2 — Setup & Start Backend

Open a terminal and run:

```bash
# Navigate to backend
cd student-result-system/backend

# Install dependencies
npm install

# Start the server
npm start
```

You should see:
```
✅  MongoDB connected successfully
🚀  Server running on http://localhost:5000
```

---

### Step 3 — Setup & Start Frontend

Open a **second terminal** and run:

```bash
# Navigate to frontend
cd student-result-system/frontend

# Install dependencies
npm install

# Start the React app
npm start
```

The browser will automatically open at **http://localhost:3000**

---

## 🔗 API Endpoints

### Students
| Method | Endpoint              | Description          |
|--------|-----------------------|----------------------|
| GET    | /api/students         | Get all students     |
| GET    | /api/students/:id     | Get single student   |
| POST   | /api/students         | Create new student   |
| PUT    | /api/students/:id     | Update student       |
| DELETE | /api/students/:id     | Delete student       |

### Results
| Method | Endpoint                      | Description              |
|--------|-------------------------------|--------------------------|
| GET    | /api/results                  | Get all results          |
| GET    | /api/results/:id              | Get single result        |
| GET    | /api/results/student/:sid     | Get results by student   |
| POST   | /api/results                  | Create new result        |
| PUT    | /api/results/:id              | Update result            |
| DELETE | /api/results/:id              | Delete result            |

---

## 🌟 Features

- ✅ Add, Edit, Delete Students
- ✅ Add and Delete Results
- ✅ Auto-calculation of Grade, Percentage, CGPA, Status
- ✅ Live result preview while entering marks
- ✅ Printable result card
- ✅ Search and filter students by name/branch
- ✅ Dashboard with statistics
- ✅ Input validation (frontend + backend)
- ✅ Duplicate entry prevention
- ✅ Toast notifications for all actions
- ✅ Responsive design

---

## 🎨 Grading Scale

| Grade | Percentage  |
|-------|-------------|
| O     | ≥ 90%       |
| A+    | ≥ 80%       |
| A     | ≥ 70%       |
| B+    | ≥ 60%       |
| B     | ≥ 50%       |
| C     | ≥ 40%       |
| F     | < 40%       |

**CGPA Formula:** `Percentage ÷ 9.5`

---

## 👨‍💻 Developed By

**Student Result Management System**  
Course: Computer Science Engineering  
Stack: MongoDB · Express · React · Node.js (MERN)
