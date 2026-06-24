import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import LandingPage from './pages/LandingPage';
import Login from './components/Login';
import Register from './components/Register';
import Navbar from './components/Navbar';
import PublicChat from './components/PublicChat';
import { PlayIcon, BookOpenIcon, AwardIcon, BarChart2Icon, MessageCircleIcon } from './components/Icons';
import './App.css';

const ProtectedRoute = ({ children }) => {
  const { user, isInitialized } = useAuth();
  
  if (!isInitialized) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', fontSize: '1.2em', color: '#81B64C' }}>Loading...</div>;
  }
  
  return user ? children : <Navigate to="/login" />;
};

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="dashboard-container">
      <Navbar />
      <div className="dashboard-content">
        <div className="dashboard-inner">
          <h1>Selamat datang di WCC!</h1>
          <p className="welcome-text">Halo, <span className="username">{user?.username}</span> 👋</p>
          <div className="dashboard-cards">
            <div className="card">
              <h3><PlayIcon /> Mulai Bermain</h3>
              <p>Pilih lawan dan waktu bermain</p>
            </div>
            <div className="card">
              <h3><BookOpenIcon /> Pelajaran</h3>
              <p>Tingkatkan skill dengan tutorial</p>
            </div>
            <div className="card">
              <h3><AwardIcon /> Leaderboard</h3>
              <p>Lihat ranking pemain terbaik</p>
            </div>
            <div className="card">
              <h3><BarChart2Icon /> Statistik</h3>
              <p>Analisis pertandingan Anda</p>
            </div>
            <div className="card" onClick={() => navigate('/chat')} style={{ cursor: 'pointer' }}>
              <h3><MessageCircleIcon /> Public Chat</h3>
              <p>Bergabung komunitas dan diskusi</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={
            <AppContent />
          } />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          } />
          <Route path="/chat" element={
            <ProtectedRoute>
              <PublicChat />
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

function AppContent() {
  const { user, isInitialized } = useAuth();
  
  if (!isInitialized) {
    return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', fontSize: '1.2em', color: '#81B64C' }}>Loading...</div>;
  }
  
  return user ? <Navigate to="/dashboard" /> : <LandingPage />;
}

export default App;