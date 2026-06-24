import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CheckCircleIcon, MailIcon, LockIcon, UsersIcon, RocketIcon, BookOpenIcon, GlobalIcon } from './Icons';
import '../styles/Auth.css';

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const { register, loading } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!agreeTerms) {
      setError('Anda harus menyetujui syarat dan ketentuan');
      return;
    }
    const result = await register(username, email, password);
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
            <p>Bergabung dengan komunitas pemain catur terbesar</p>
          </div>
          <div className="auth-features">
            <div className="feature-item">
              <span className="feature-icon"><RocketIcon /></span>
              <span>Mulai bermain dalam hitungan detik</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><RocketIcon /></span>
              <span>Lacak progress dan peningkatan rating</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><BookOpenIcon /></span>
              <span>Akses ribuan pelajaran dan puzzle</span>
            </div>
            <div className="feature-item">
              <span className="feature-icon"><UsersIcon /></span>
              <span>Bermain dengan pemain di seluruh dunia</span>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="auth-right">
          <div className="auth-form-container">
            <h2 className="auth-title">Buat Akun Baru</h2>
            
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={handleSubmit} className="auth-form">
              <div className="form-group">
                <label htmlFor="username">Username</label>
                <input
                  type="text"
                  id="username"
                  placeholder="Pilih username unik Anda"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="email">Email</label>
                <input
                  type="email"
                  id="email"
                  placeholder="nama@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  type="password"
                  id="password"
                  placeholder="Minimal 6 karakter"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-checkbox">
                <input
                  type="checkbox"
                  id="terms"
                  checked={agreeTerms}
                  onChange={(e) => setAgreeTerms(e.target.checked)}
                />
                <label htmlFor="terms">Saya setuju dengan <a href="#terms" className="link">Syarat & Ketentuan</a></label>
              </div>

              <button 
                type="submit" 
                className="btn-submit"
                disabled={loading}
              >
                {loading ? 'Sedang Membuat Akun...' : 'Daftar'}
              </button>
            </form>

            <div className="auth-footer">
              <p>Sudah punya akun? <Link to="/login" className="link">Login di sini</Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Register;