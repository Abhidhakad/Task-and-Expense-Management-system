# Task & Expense Management System

A full-stack web application built to manage projects, tasks, expenses, employees, and approvals in one place.
The project focuses on clean architecture, security, scalability, and real-world backend practices.

---

## Features

* User authentication with JWT
* Role-based access control (Admin, Manager, Employee)
* Project and task management
* Expense tracking and approval workflow
* Dashboard with analytics and reports
* Notification system
* File upload support
* Audit logging
* Swagger API documentation

---

## Tech Stack

### Frontend

* React + Vite
* Tailwind CSS
* Zustand
* React Hook Form
* Zod
* Axios
* Recharts

### Backend

* Node.js
* Express.js
* Prisma ORM
* MS SQL Server
* JWT Authentication
* Winston Logger
* Swagger/OpenAPI

---

## Project Architecture

This project follows:

* MVC Architecture
* Service Layer Pattern
* Repository Pattern
* SOLID Principles
* DRY & KISS principles

The backend is structured to keep controllers lightweight while business logic stays inside services.

---

## Getting Started

### Clone the repository

```bash
git clone <your-repo-url>
cd task-expense-manager
```

---

## Install Dependencies

### Backend

```bash
cd backend
npm install
```

### Frontend

```bash
cd frontend
npm install
```

---

## Environment Variables

Create a `.env` file inside the backend folder.

```env
DATABASE_URL="sqlserver://localhost:11433;database=TaskExpenseDB;trusted_connection=true;trustServerCertificate=true"

JWT_SECRET=your-secret-key
JWT_REFRESH_SECRET=your-refresh-secret
PORT=5000
```

> Note:
> This project currently uses a local Named Pipe → TCP proxy setup for MSSQL because TCP/IP access is restricted on the development machine.

---

## Prisma Setup

```bash
npx prisma generate
npx prisma db push
```

Optional seed:

```bash
npm run prisma:seed
```

---

## Running the Project

### Start MSSQL Proxy

```bash
node pipe-proxy.js
```

### Start Backend

```bash
npm run dev
```

### Start Frontend

```bash
npm run dev
```

---

## Default URLs

Frontend:

```txt
http://localhost:5173
```

Backend API:

```txt
http://localhost:5000/api/v1
```

Swagger Docs:

```txt
http://localhost:5000/api-docs
```

---

## Main Modules

* Authentication
* Users Management
* Projects
* Tasks
* Expenses
* Notifications
* Reports & Analytics

---

## Security

Some security practices implemented in this project:

* JWT authentication
* Password hashing with bcrypt
* Request validation
* Rate limiting
* Helmet security headers
* CORS configuration
* Centralized error handling

---

## Logging

Winston is used for logging.

Log files:

* error.log
* combined.log
* auth.log

---

## Future Improvements

* Docker support
* Redis caching
* WebSocket notifications
* CI/CD pipeline
* Unit & integration testing
* Cloud deployment

---

## License

MIT
