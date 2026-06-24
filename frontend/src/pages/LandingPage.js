import React from 'react';
import { useNavigate } from 'react-router-dom';
import { PlayIcon, RocketIcon, AwardIcon, TrendingUpIcon, BarChart2Icon } from '../components/Icons';
import '../styles/LandingPage.css';

const LandingPage = () => {
  const navigate = useNavigate();

  return (
    <div className="landing-container">
      {/* Header */}
      <header className="landing-header">
        <div className="header-content">
          <div className="logo">
            <svg width="50" height="50" viewBox="0 0 50 50">
              <rect width="50" height="50" rx="8" fill="#81B64C"/>
              <g fill="white" fillOpacity="0.9">
                <rect x="10" y="10" width="6" height="6"/>
                <rect x="20" y="10" width="6" height="6"/>
                <rect x="30" y="10" width="6" height="6"/>
                <rect x="10" y="20" width="6" height="6"/>
                <rect x="30" y="20" width="6" height="6"/>
                <rect x="10" y="30" width="6" height="6"/>
                <rect x="20" y="30" width="6" height="6"/>
                <rect x="30" y="30" width="6" height="6"/>
              </g>
            </svg>
            <span className="logo-text">WCC</span>
          </div>
          <nav className="nav-links">
            <a href="#features">Fitur</a>
            <a href="#about">Tentang</a>
          </nav>
          <div className="auth-buttons">
            <button className="btn-login" onClick={() => navigate('/login')}>Login</button>
            <button className="btn-register" onClick={() => navigate('/register')}>Register</button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <h1 className="hero-title">Mainkan Chess Online - World Chess Championship</h1>
          <p className="hero-subtitle">
            Bergabunglah dengan jutaan pemain di seluruh dunia dan tingkatkan kemampuan bermain catur Anda
          </p>
          <button className="btn-play" onClick={() => navigate('/register')}>
            Mulai Bermain Gratis
          </button>
        </div>
        <div className="hero-board">
          <div className="chess-board">
            {[0, 1, 2, 3, 4, 5, 6, 7].map(row => (
              [0, 1, 2, 3, 4, 5, 6, 7].map(col => (
                <div
                  key={`${row}-${col}`}
                  className={`square ${(row + col) % 2 === 0 ? 'light' : 'dark'}`}
                />
              ))
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features" id="features">
        <h2>Mengapa Memilih WCC?</h2>
        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon"><PlayIcon /></div>
            <h3>Bermain Cepat</h3>
            <p>Mainkan berbagai mode permainan dengan waktu sesuai preferensi Anda</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><AwardIcon /></div>
            <h3>Tingkatkan Level</h3>
            <p>Analisis permainan Anda dan pelajari strategi dari pemain terbaik</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><RocketIcon /></div>
            <h3>Komunitas Global</h3>
            <p>Bermain dengan pemain dari seluruh dunia dan buat teman baru</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon"><BarChart2Icon /></div>
            <h3>Statistik Detail</h3>
            <p>Pantau progress Anda dengan analisis mendalam dan rekomendasi</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <p>&copy; 2024 WCC. Semua hak dilindungi.</p>
        <div className="footer-links">
          <a href="#privacy">Privasi</a>
          <a href="#terms">Ketentuan</a>
          <a href="#contact">Hubungi Kami</a>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
