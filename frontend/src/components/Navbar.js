import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  GamepadIcon,
  BookOpenIcon,
  UsersIcon,
  SettingsIcon,
  HelpCircleIcon,
  UserIcon,
  LogOutIcon,
  Menu,
  X
} from './Icons';
import '../styles/Navbar.css';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [showUserDropdown, setShowUserDropdown] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [loadingPlay, setLoadingPlay] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navigateTo = (path) => {
    navigate(path);
    setShowMobileMenu(false);
    setShowUserDropdown(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      console.log('Searching for:', searchQuery);
      setSearchQuery('');
    }
  };

  // ============ FUNGSI BERMAIN - REDIRECT KE PORT 4500 ============
  const handlePlay = async () => {
    if (!user?.username) {
      alert('Anda harus login terlebih dahulu');
      return;
    }

    setLoadingPlay(true);

    try {
      // Panggil API di port 4500 untuk generate token
      const response = await fetch('http://localhost:4500/api/generate-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nickname: user.username,
          secret: 'rahasia_bersama_antara_3000_dan_4500' // HARUS SAMA dengan di index.js
        })
      });

      const data = await response.json();

      if (data.error) {
        alert('Gagal membuat sesi bermain: ' + data.error);
        setLoadingPlay(false);
        return;
      }

      // Redirect ke URL auto-login di port 4500
      window.location.href = data.redirectUrl;

    } catch (error) {
      console.error('Error connecting to chess server:', user.username);
      alert('Server catur sedang tidak tersedia. Coba lagi nanti.');
      setLoadingPlay(false);
    }
  };

  // Get first letter of username for avatar
  const avatarLetter = user?.username?.charAt(0).toUpperCase() || 'U';

  return (
    <nav className="navbar">
      <div className="navbar-container">
        {/* Logo */}
        <div className="navbar-logo" onClick={() => navigateTo('/dashboard')}>
          <svg width="36" height="36" viewBox="0 0 50 50" fill="none">
            <rect width="50" height="50" rx="8" fill="#81B64C" />
            <g fill="white" fillOpacity="0.9">
              <rect x="10" y="10" width="6" height="6" />
              <rect x="20" y="10" width="6" height="6" />
              <rect x="30" y="10" width="6" height="6" />
              <rect x="10" y="20" width="6" height="6" />
              <rect x="30" y="20" width="6" height="6" />
              <rect x="10" y="30" width="6" height="6" />
              <rect x="20" y="30" width="6" height="6" />
              <rect x="30" y="30" width="6" height="6" />
            </g>
          </svg>
          <span className="logo-text">WCC</span>
        </div>

        {/* Desktop Menu */}
        <ul className="desktop-menu">
          <li>
            <a href="#/" className="nav-link" onClick={(e) => { e.preventDefault(); navigateTo('/dashboard'); }}>
              🏠 Dashboard
            </a>
          </li>
          <li>
            <a 
              href="#/" 
              className="nav-link" 
              onClick={(e) => { 
                e.preventDefault(); 
                handlePlay(); // PANGGIL FUNGSI BERMAIN
              }}
              style={{ opacity: loadingPlay ? 0.6 : 1, pointerEvents: loadingPlay ? 'none' : 'auto' }}
            >
              <GamepadIcon /> {loadingPlay ? '⏳ Menghubungkan...' : 'Bermain'}
            </a>
          </li>
         
          <li>
            <a href="#/" className="nav-link" onClick={(e) => { e.preventDefault(); navigateTo('/chat'); }}>
              <UsersIcon /> Komunitas
            </a>
          </li>
        </ul>

        {/* Navbar Right Section */}
        <div className="navbar-right">
          {/* Search Bar */}
          

          {/* User Profile Button */}
          <div className="user-menu-wrapper">
            <button
              className="user-profile-btn"
              onClick={() => setShowUserDropdown(!showUserDropdown)}
            >
              <div className="user-avatar">{avatarLetter}</div>
              <span className="user-name">{user?.username}</span>
            </button>

            {/* User Dropdown Menu */}
            {showUserDropdown && (
              <div className="user-dropdown">
                <div className="dropdown-header">
                  <div className="user-avatar-large">{avatarLetter}</div>
                  <div className="user-info">
                    <p className="user-fullname">{user?.username}</p>
                    <p className="user-email">{user?.email}</p>
                  </div>
                </div>
                <div className="dropdown-divider"></div>
                
                
              </div>
            )}
          </div>

          {/* Mobile Menu Toggle */}
          <button
            className="mobile-toggle"
            onClick={() => setShowMobileMenu(!showMobileMenu)}
          >
            {showMobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {showMobileMenu && (
        <div className="mobile-menu">
          {/* Mobile Search */}
          <div className="mobile-search">
            <form onSubmit={handleSearch}>
              <input
                type="text"
                className="mobile-search-input"
                placeholder="Cari pemain..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </form>
          </div>

          {/* Mobile Menu Items */}
          <ul className="mobile-menu-list">
            <li>
              <a href="#/" className="mobile-menu-item" onClick={(e) => { e.preventDefault(); navigateTo('/dashboard'); }}>
                🏠 Dashboard
              </a>
            </li>
            <li>
              <a 
                href="#/" 
                className="mobile-menu-item" 
                onClick={(e) => { 
                  e.preventDefault(); 
                  handlePlay(); // PANGGIL FUNGSI BERMAIN
                }}
              >
                🎮 {loadingPlay ? 'Menghubungkan...' : 'Bermain'}
              </a>
            </li>
            <li>
              <a href="#/" className="mobile-menu-item" onClick={(e) => e.preventDefault()}>
                🧩 Puzzle
              </a>
            </li>
            <li>
              <a href="#/" className="mobile-menu-item" onClick={(e) => e.preventDefault()}>
                📚 Belajar
              </a>
            </li>
            <li>
              <a href="#/" className="mobile-menu-item" onClick={(e) => { e.preventDefault(); navigateTo('/chat'); }}>
                👥 Komunitas
              </a>
            </li>
          </ul>

          <div className="mobile-menu-divider"></div>

          {/* Mobile User Section */}
          <div className="mobile-user-section">
            <div className="mobile-user-info">
              <div className="mobile-user-avatar">{avatarLetter}</div>
              <div>
                <p className="mobile-username">{user?.username}</p>
                <p className="mobile-email">{user?.email}</p>
              </div>
            </div>

            <button className="dropdown-item" onClick={() => navigateTo('/profile')}
              style={{ justifyContent: 'flex-start', padding: '10px 12px', margin: '4px 0' }}>
              <UserIcon /> Profil
            </button>
            <button className="dropdown-item" onClick={() => navigateTo('/settings')}
              style={{ justifyContent: 'flex-start', padding: '10px 12px', margin: '4px 0' }}>
              <SettingsIcon /> Pengaturan
            </button>
            <button className="dropdown-item" onClick={() => navigateTo('/help')}
              style={{ justifyContent: 'flex-start', padding: '10px 12px', margin: '4px 0' }}>
              <HelpCircleIcon /> Bantuan
            </button>
            <button className="mobile-logout-btn" onClick={handleLogout}>
              <LogOutIcon /> Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;