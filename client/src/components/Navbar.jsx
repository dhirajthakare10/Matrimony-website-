import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/TranslationContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { lang, toggleLanguage, t } = useTranslation();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <header style={styles.header}>
      <div className="container" style={styles.container}>
        <Link to="/" style={styles.logoContainer}>
          <span style={styles.logoIcon}>💍</span>
          <div style={styles.logoText}>
            <span style={styles.logoMain}>मराठी मॅट्रिमोनी</span>
            <span style={styles.logoSub}>Marathi Matrimony</span>
          </div>
        </Link>

        <nav style={styles.nav}>
          <Link to="/" className="btn" style={styles.navLink}>{t('home')}</Link>
          
          {user && user.role !== 'admin' && (
            <Link to="/search" className="btn" style={styles.navLink}>{t('findMatches')}</Link>
          )}

          <Link to="/premium" className="btn" style={styles.navLink}>
            {t('premium')} {user && user.is_premium === 1 && <span style={styles.crown}>👑</span>}
          </Link>

          {user && user.role === 'admin' && (
            <Link to="/admin" className="btn" style={{...styles.navLink, ...styles.adminLink}}>{t('admin')}</Link>
          )}

          {user && user.role !== 'admin' && (
            <Link to="/dashboard" className="btn" style={styles.navLink}>{t('dashboard')}</Link>
          )}

          <button onClick={toggleLanguage} className="btn" style={styles.langBtn}>
            🌐 {t('languageToggle')}
          </button>

          {user ? (
            <div style={styles.userSection}>
              {user.full_name && <span style={styles.username}>नमस्कार, {user.full_name.split(' ')[0]}</span>}
              <button onClick={handleLogout} className="btn btn-outline" style={styles.logoutBtn}>
                {t('logout')}
              </button>
            </div>
          ) : (
            <div style={styles.authButtons}>
              <Link to="/login" className="btn btn-outline" style={styles.loginBtn}>{t('login')}</Link>
              <Link to="/register" className="btn btn-primary">{t('register')}</Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}

const styles = {
  header: {
    background: 'rgba(158, 27, 50, 0.95)',
    backdropFilter: 'blur(10px)',
    borderBottom: '3px solid var(--gold)',
    position: 'sticky',
    top: 0,
    zIndex: 1000,
    color: '#ffffff',
    boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
  },
  container: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    height: '75px',
    padding: '0 20px'
  },
  logoContainer: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  logoIcon: {
    fontSize: '2rem',
    filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.2))'
  },
  logoText: {
    display: 'flex',
    flexDirection: 'column'
  },
  logoMain: {
    fontFamily: 'var(--font-marathi)',
    fontSize: '1.4rem',
    fontWeight: '800',
    color: '#fff',
    letterSpacing: '0.5px',
    lineHeight: '1.2'
  },
  logoSub: {
    fontFamily: 'var(--font-english)',
    fontSize: '0.75rem',
    color: 'rgba(255, 255, 255, 0.8)',
    textTransform: 'uppercase',
    letterSpacing: '1px'
  },
  nav: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  navLink: {
    color: '#ffffff',
    fontSize: '1rem',
    padding: '8px 12px',
    borderRadius: '6px'
  },
  adminLink: {
    border: '1px dashed var(--gold)',
    color: 'var(--gold)'
  },
  langBtn: {
    background: 'rgba(255, 255, 255, 0.15)',
    border: '1px solid rgba(255, 255, 255, 0.25)',
    color: '#ffffff',
    padding: '6px 12px',
    borderRadius: '6px',
    fontSize: '0.9rem'
  },
  userSection: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginLeft: '10px'
  },
  username: {
    fontSize: '0.9rem',
    color: 'rgba(255, 255, 255, 0.9)',
    borderRight: '1px solid rgba(255, 255, 255, 0.3)',
    paddingRight: '12px'
  },
  logoutBtn: {
    padding: '6px 14px',
    fontSize: '0.9rem',
    borderColor: '#ffffff',
    color: '#ffffff'
  },
  authButtons: {
    display: 'flex',
    gap: '8px',
    marginLeft: '10px'
  },
  loginBtn: {
    borderColor: 'rgba(255, 255, 255, 0.7)',
    color: '#ffffff',
    padding: '8px 16px'
  },
  crown: {
    marginLeft: '4px'
  }
};
