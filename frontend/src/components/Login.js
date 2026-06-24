import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CheckCircleIcon, MailIcon, LockIcon, UsersIcon, GlobalIcon, BookOpenIcon, RocketIcon } from './Icons';
import '../styles/Auth.css';

const Login = () => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const { login, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const result = await login(username, password);
    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-wrapper">
        {/* Left Side - Branding */}
        <div className="auth-left">
          <div className="auth-branding">
            <svg width="80" height="80" viewBox="0 0 50 50">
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
            <h1>WCC</h1>
            <p>Widhy Chess Club</p>
          </div>
          <div className="auth-features">
            <div className="feature-item">
              <span className="feature-icon"><UsersIcon /></span>
              <span>Mainkan dengan jutaan pemain</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><RocketIcon /></span>
              <span>Tingkatkan rating Anda</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><BookOpenIcon /></span>
              <span>Pelajari taktik dan strategi</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><GlobalIcon /></span>
              <span>Bergabung komunitas global</span>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="auth-right">
          <div className="auth-form-container">
            <h2 className="auth-title">Login ke Akun Anda</h2>
            
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="username">Username</label>
                <input
                  type="text"
                  id="username"
                  placeholder="Masukkan username Anda"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  placeholder="Masukkan password Anda"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-checkbox">
                <input
                  type="checkbox"
                  id="remember"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <label htmlFor="remember">Ingat saya</label>
              </div>

              <button 
                type="submit" 
                className="btn-submit"
                disabled={loading}
              >
                {loading ? 'Sedang Login...' : 'Login'}
              </button>
            </form>

            <div className="auth-footer">
              <p>Belum punya akun? <Link to="/register" className="link">Daftar di sini</Link></p>
              <a href="#forgot" className="link">Lupa password?</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;