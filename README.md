# 💸 Expense Sharing App - SplitWise Clone

A full-stack expense sharing application that allows users to split bills with friends, track expenses, and manage group finances. Built with Next.js 16, PostgreSQL, and JWT authentication.

## 🚀 Live Demo

[View Live Demo](https://expense-sharing-app-omega.vercel.app/)

## ✨ Features

### Core Features
- **User Authentication** - Register, login, logout with JWT tokens
- **Group Management** - Create expense groups for trips, roommates, or events
- **Member Management** - Add/remove members by email
- **Expense Tracking** - Add expenses with automatic equal split
- **Expense History** - View all expenses in a group
- **Responsive Design** - Works on desktop, tablet, and mobile

### Technical Features
- JWT authentication with HTTP-only cookies
- PostgreSQL database with Neon
- Shared users table for cross-app compatibility
- Mobile-responsive navbar
- Playpen Sans custom font
- Pure black & white theme

## 🛠️ Technology Stack

| Category | Technology |
|----------|------------|
| **Frontend** | Next.js 16 (App Router) |
| **Backend** | Next.js API Routes |
| **Authentication** | JWT, bcryptjs, HTTP-only cookies |
| **Database** | PostgreSQL (Neon) |
| **Styling** | Custom CSS (Pure Black & White) |
| **Font** | Playpen Sans (Google Fonts) |

## 📊 Database Schema

### Shared Tables (with other projects)
```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    name VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'user',
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Groups
CREATE TABLE ex_groups (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    created_by INTEGER REFERENCES users(id),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Group Members
CREATE TABLE ex_group_members (
    id SERIAL PRIMARY KEY,
    group_id INTEGER REFERENCES ex_groups(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id),
    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(group_id, user_id)
);

-- Expenses
CREATE TABLE ex_expenses (
    id SERIAL PRIMARY KEY,
    group_id INTEGER REFERENCES ex_groups(id) ON DELETE CASCADE,
    description VARCHAR(255) NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    paid_by INTEGER REFERENCES users(id),
    split_type VARCHAR(50) DEFAULT 'equal',
    expense_date DATE DEFAULT CURRENT_DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Expense Splits
CREATE TABLE ex_expense_splits (
    id SERIAL PRIMARY KEY,
    expense_id INTEGER REFERENCES ex_expenses(id) ON DELETE CASCADE,
    user_id INTEGER REFERENCES users(id),
    amount DECIMAL(10,2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending',
    UNIQUE(expense_id, user_id)
);

# Clone the repository
git clone https://github.com/Musa-Battah/expense-sharing-app.git
cd expense-sharing-app

# Install dependencies
npm install

# Create environment file
cp .env.example .env.local

Create .env.local with your database credentials:
PGHOST=your_neon_host
PGPORT=5432
PGDATABASE=neondb
PGUSER=your_user
PGPASSWORD=your_password
PGSSLMODE=require

JWT_SECRET=your_super_secret_key_change_this

