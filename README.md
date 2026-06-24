# Chess App - Authentication System

Aplikasi Chess dengan sistem autentikasi yang aman menggunakan React, Node.js/Express, dan MongoDB.

## 🏗️ Arsitektur

```
WCC/
├── backend (Node.js + Express)
│   ├── models/User.js (Mongoose schema)
│   ├── routes/auth.js (Login/Register endpoints)
│   ├── middleware/auth.js (JWT authentication)
│   └── server.js (Express setup)
│
├── frontend (React)
│   ├── src/
│   │   ├── components/ (Login, Register)
│   │   ├── context/AuthContext.js (State management)
│   │   └── App.js (Routing)
│   └── public/
│
└── .env (Environment variables)
```

## 🚀 Setup & Running

### Backend Setup

```bash
cd WCC
npm install

# Setup .env file dengan:
# MONGODB_URI=your_mongodb_connection_string
# JWT_SECRET=your_secret_key
# PORT=5000

npm start
# Server akan running di http://localhost:5000
```

### Frontend Setup

```bash
cd frontend
npm install
npm start
# Frontend akan running di http://localhost:3000
```

## 🔐 Security Improvements

### ✅ Perbaikan yang Telah Dilakukan:

1. **Environment Variables**
   - Moved hard-coded credentials ke `.env` file
   - MongoDB URI dan JWT secret sekarang aman
   - Gunakan `require('dotenv').config()` untuk load

2. **Token Management**
   - User session di-restore saat app mount (refresh page)
   - Token disimpan di localStorage
   - Axios header di-set otomatis dengan token untuk protected requests

3. **Authentication Flow**
   - Tambah middleware autentikasi di `middleware/auth.js`
   - JWT verification untuk setiap request yang protected
   - Error handling untuk expired/invalid tokens

4. **User Experience**
   - Auto-redirect setelah login/register berhasil
   - Loading state indicator saat initializing session
   - Proper error messages dari backend

5. **Styling Fixes**
   - Added `box-sizing: border-box` untuk prevent padding overflow
   - Consistent form styling di Login dan Register

## 📋 API Endpoints

### Auth Routes
```
POST /api/auth/register
  Body: { username, email, password }
  Response: { token, user }

POST /api/auth/login
  Body: { email, password }
  Response: { token, user }
```

## 🛡️ Best Practices Implemented

- ✅ Passwords di-hash dengan bcrypt sebelum save
- ✅ JWT token expire dalam 7 hari
- ✅ CORS enabled untuk frontend communication
- ✅ Error handling di semua routes
- ✅ Environment variables untuk sensitive data
- ✅ `.gitignore` untuk prevent accidental credential exposure
- ✅ Session persistence dengan localStorage
- ✅ Protected routes dengan ProtectedRoute component

## 📝 Environment Variables Template

```
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/?appName=AppName
JWT_SECRET=your_super_secret_key_change_in_production
PORT=5000
```

> ⚠️ **PENTING**: Jangan pernah commit `.env` file ke repository!

## 🔄 Authentication Flow

1. User submit login/register form
2. Backend validate credentials dan generate JWT token
3. Token disimpan di localStorage dan Axios header
4. User data disimpan di localStorage
5. Automatic redirect ke home page
6. Saat refresh page, session di-restore dari localStorage
7. Protected routes check user status sebelum render

## 🧪 Testing

Untuk test authentication:

```bash
# Register baru user
POST http://localhost:5000/api/auth/register
{
  "username": "testuser",
  "email": "test@example.com",
  "password": "password123"
}

# Login dengan credentials
POST http://localhost:5000/api/auth/login
{
  "email": "test@example.com",
  "password": "password123"
}
```

## 📦 Dependencies

### Backend
- `express` - Web framework
- `mongoose` - MongoDB ODM
- `bcryptjs` - Password hashing
- `jsonwebtoken` - JWT token generation
- `cors` - Enable cross-origin requests
- `dotenv` - Environment variable management

### Frontend
- `react` - UI library
- `react-router-dom` - Routing
- `axios` - HTTP client

## 🚨 Next Steps / Future Improvements

- [ ] Add refresh token untuk better security
- [ ] Implement rate limiting untuk login attempts
- [ ] Add email verification
- [ ] Add password reset functionality
- [ ] Implement role-based access control (RBAC)
- [ ] Add 2FA (Two-Factor Authentication)
- [ ] Database backup & recovery strategy
- [ ] API rate limiting & DDoS protection

---

**Status**: ✅ Fully Functional & Secure
**Last Updated**: 2024
