# 🎓 ResultPro - Student Result Management System

A modern, full-stack **MERN** application for managing student results with authentication, role-based access control, and a beautiful dark-themed UI.

![ResultPro Dashboard](https://img.shields.io/badge/Status-Active-brightgreen)
![MERN Stack](https://img.shields.io/badge/Stack-MERN-blue)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-blue)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

### 🔐 Authentication & Authorization
- **JWT Authentication** with access & refresh tokens
- **Role-based Access Control** (Admin, Faculty, Student)
- **Secure Password Hashing** with bcrypt
- **HTTP-only Cookies** for token storage
- **Automatic Token Refresh** with interceptors

### 👨‍🎓 Student Management
- CRUD operations for students
- Search, filter & pagination
- Branch, semester & year filtering
- Duplicate prevention (roll number & email)
- Student statistics dashboard

### 📊 Result Management
- Dynamic subject entry with live preview
- Auto-calculation of grades, percentage, CGPA
- Bulk result creation
- Printable result cards
- Subject-wise grade breakdown
- Pass/Fail status with remarks

### 🎨 Modern UI/UX
- **Dark theme** with gold accent colors
- **Responsive design** (mobile-first)
- **Tailwind CSS** for styling
- **Loading skeletons** for better perceived performance
- **Toast notifications** for all actions
- **Print-optimized** result cards
- **Accessible** components (ARIA labels, keyboard navigation)

### 🛠 Developer Experience
- **TypeScript** throughout (strict mode)
- **Vite** for fast development
- **ESLint + Prettier** configured
- **Docker Compose** for one-command setup
- **GitHub Actions CI/CD** pipeline
- **Swagger/OpenAPI** documentation
- **Zod** schema validation

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, TypeScript, Vite, Tailwind CSS |
| **Routing** | React Router v6 |
| **State** | React Hook Form + Zod, React Context |
| **HTTP** | Axios with interceptors |
| **Notifications** | React Hot Toast |
| **Icons** | React Icons (Font Awesome) |
| **Backend** | Node.js, Express, TypeScript |
| **Database** | MongoDB, Mongoose ODM |
| **Auth** | JWT, bcryptjs, cookie-parser |
| **Validation** | express-validator, Zod |
| **Documentation** | Swagger UI, swagger-jsdoc |
| **DevOps** | Docker, Docker Compose, GitHub Actions |

---

## 📁 Project Structure

```
Result-pro/
├── .github/workflows/          # GitHub Actions CI/CD
├── docker-compose.yml          # Docker orchestration
├── student-result-system/
│   ├── backend/                # Express + TypeScript API
│   │   ├── src/
│   │   │   ├── config/         # Configuration
│   │   │   ├── controllers/    # Route controllers
│   │   │   ├── middleware/     # Auth, validation, errors
│   │   │   ├── models/         # Mongoose models
│   │   │   ├── routes/         # API routes
│   │   │   ├── services/       # Business logic
│   │   │   ├── utils/          # Helpers (JWT, errors, async)
│   │   │   ├── docs/           # Swagger config
│   │   │   └── server.ts       # Entry point
│   │   ├── Dockerfile
│   │   ├── package.json
│   │   └── tsconfig.json
│   │
│   └── frontend/               # React + TypeScript + Vite
│       ├── src/
│       │   ├── components/
│       │   │   ├── ui/         # Reusable UI components
│       │   │   └── layout/     # Navbar, Layout
│       │   ├── contexts/       # React Context (Auth)
│       │   ├── hooks/          # Custom hooks (useApi, etc.)
│       │   ├── pages/          # Page components
│       │   │   ├── auth/       # Login, Register
│       │   │   ├── dashboard/  # Dashboard
│       │   │   ├── students/   # Student CRUD
│       │   │   └── results/    # Result CRUD
│       │   ├── services/       # API client
│       │   ├── types/          # TypeScript types
│       │   ├── utils/          # Helpers
│       │   ├── App.tsx         # Routes
│       │   └── main.tsx        # Entry point
│       ├── Dockerfile
│       ├── nginx.conf
│       ├── package.json
│       ├── tsconfig.json
│       ├── vite.config.ts
│       └── tailwind.config.js
```

---

## ⚙️ Prerequisites

- **Node.js** v18+ → [nodejs.org](https://nodejs.org)
- **MongoDB** v6+ → [mongodb.com](https://www.mongodb.com/try/download/community)
- **Docker** (optional) → [docker.com](https://www.docker.com)
- **npm** (comes with Node.js)

---

## 🚀 Quick Start

### Option 1: Docker Compose (Recommended)

```bash
# Clone the repository
git clone https://github.com/udhaysharma/Result-pro.git
cd Result-pro

# Start all services
docker-compose up -d

# View logs
docker-compose logs -f
```

Services will be available at:
- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:5000
- **API Docs**: http://localhost:5000/api/docs
- **MongoDB**: mongodb://localhost:27017

---

### Option 2: Local Development

#### 1. Start MongoDB

**Windows:**
```bash
net start MongoDB
```

**macOS/Linux:**
```bash
sudo systemctl start mongod
# OR
mongod --dbpath /usr/local/var/mongodb
```

---

#### 2. Setup Backend

```bash
cd student-result-system/backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env
# Edit .env with your configuration

# Start development server
npm run dev
```

Backend runs on **http://localhost:5000**

---

#### 3. Setup Frontend

```bash
cd student-result-system/frontend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Start development server
npm run dev
```

Frontend runs on **http://localhost:3000**

---

## 🔧 Environment Variables

### Backend (`.env`)

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | `5000` |
| `NODE_ENV` | Environment | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://localhost:27017/student_result_db` |
| `JWT_SECRET` | Access token secret | *Generate secure key* |
| `JWT_EXPIRES_IN` | Access token expiry | `7d` |
| `JWT_REFRESH_SECRET` | Refresh token secret | *Generate secure key* |
| `JWT_REFRESH_EXPIRES_IN` | Refresh token expiry | `30d` |
| `FRONTEND_URL` | CORS origin | `http://localhost:3000` |

Generate secrets:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### Frontend (`.env`)

| Variable | Description |
|----------|-------------|
| `VITE_API_URL` | Backend API URL |
| `VITE_APP_NAME` | Application name |
| `VITE_APP_VERSION` | Application version |

---

## 📚 API Documentation

Interactive Swagger UI available at: **http://localhost:5000/api/docs**

### Main Endpoints

| Method | Endpoint | Description | Roles |
|--------|----------|-------------|-------|
| **Auth** | | | |
| POST | `/api/auth/register` | Register new user | Public |
| POST | `/api/auth/login` | Login | Public |
| POST | `/api/auth/logout` | Logout | Authenticated |
| POST | `/api/auth/refresh` | Refresh tokens | Public |
| GET | `/api/auth/me` | Get current user | Authenticated |
| **Students** | | | |
| GET | `/api/students` | List students (paginated) | Admin, Faculty |
| POST | `/api/students` | Create student | Admin, Faculty |
| GET | `/api/students/:id` | Get student | All |
| PUT | `/api/students/:id` | Update student | Admin, Faculty |
| DELETE | `/api/students/:id` | Delete student | Admin |
| GET | `/api/students/stats` | Student statistics | Admin, Faculty |
| **Results** | | | |
| GET | `/api/results` | List results (paginated) | All |
| POST | `/api/results` | Create result | Admin, Faculty |
| GET | `/api/results/:id` | Get result | All |
| GET | `/api/results/student/:id` | Get results by student | All |
| PUT | `/api/results/:id` | Update result | Admin, Faculty |
| DELETE | `/api/results/:id` | Delete result | Admin |
| POST | `/api/results/bulk` | Bulk create results | Admin |
| GET | `/api/results/stats` | Result statistics | Admin, Faculty |

---

## 🧪 Testing

```bash
# Backend tests
cd student-result-system/backend
npm run test        # Run once
npm run test:watch  # Watch mode

# Frontend tests
cd student-result-system/frontend
npm run test
```

---

## 📦 Build for Production

```bash
# Backend
cd student-result-system/backend
npm run build

# Frontend
cd student-result-system/frontend
npm run build
```

Output:
- Backend: `dist/` folder
- Frontend: `dist/` folder (static assets)

---

## 🐳 Docker Production Build

```bash
# Build images
docker-compose -f docker-compose.yml build

# Run in production mode
docker-compose -f docker-compose.yml up -d
```

---

## 🔑 Default Demo Credentials

After first run, create an admin user via registration or use the API:

```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Admin","email":"admin@college.edu","password":"admin123","role":"admin"}'
```

---

## 📝 Grading Scale

| Grade | Percentage | CGPA Equivalent |
|-------|------------|-----------------|
| **O** | ≥ 90% | 9.47 - 10.0 |
| **A+** | ≥ 80% | 8.42 - 9.47 |
| **A** | ≥ 70% | 7.37 - 8.42 |
| **B+** | ≥ 60% | 6.32 - 7.37 |
| **B** | ≥ 50% | 5.26 - 6.32 |
| **C** | ≥ 40% | 4.21 - 5.26 |
| **F** | < 40% | 0 - 4.21 |

**CGPA Formula:** `Percentage ÷ 9.5`  
**Pass Criteria:** ≥ 40% in each subject

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 👨‍💻 Developed By

**Udhay Sharma**  
Computer Science Engineering  
**Stack:** MongoDB · Express · React · Node.js (MERN)

---

## 🙏 Acknowledgments

- [React](https://react.dev)
- [Vite](https://vitejs.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [Express](https://expressjs.com)
- [Mongoose](https://mongoosejs.com)
- [React Hook Form](https://react-hook-form.com)
- [Zod](https://zod.dev)
- [React Hot Toast](https://react-hot-toast.com)
- [React Icons](https://react-icons.github.io/react-icons)