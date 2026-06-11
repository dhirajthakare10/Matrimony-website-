import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/TranslationContext';

export default function Login() {
  const { login } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  
  // OTP login toggle state
  const [useOtpMode, setUseOtpMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [receivedOtp, setReceivedOtp] = useState(''); // helper to show simulated OTP in UI
  
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePasswordLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, password })
      });
      const data = await res.json();
      setLoading(false);

      if (data.success) {
        login(data.token, data.user);
        if (data.user.role === 'admin') {
          navigate('/admin');
        } else if (data.user.has_profile) {
          navigate('/search');
        } else {
          navigate('/dashboard'); // Will load profile registration wizard!
        }
      } else {
        setError(data.message || 'लॉगिन अयशस्वी झाले (Login failed)');
      }
    } catch (err) {
      setLoading(false);
      setError('सर्व्हरशी संपर्क साधू शकलो नाही');
    }
  };

  const handleSendOtp = async () => {
    if (!mobile || mobile.length < 10) {
      setError('कृपया वैध मोबाईल नंबर प्रविष्ट करा');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile })
      });
      const data = await res.json();
      setLoading(false);

      if (data.success) {
        setOtpSent(true);
        setReceivedOtp(data.otp); // Save mock OTP for demonstration
        setMessage(data.message);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setLoading(false);
      setError('ओटीपी पाठवण्यास असमर्थ');
    }
  };

  const handleOtpLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // In OTP login mode, we register/login using register route with dummy password
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, otp: otpCode, password: 'user123' })
      });
      const data = await res.json();
      setLoading(false);

      if (data.success) {
        login(data.token, data.user);
        navigate('/dashboard'); // New users go to registration wizard
      } else {
        setError(data.message || 'ओटीपी पडताळणी अयशस्वी');
      }
    } catch (err) {
      setLoading(false);
      setError('पडताळणी करताना त्रुटी आली');
    }
  };

  return (
    <div style={styles.container}>
      <div className="card" style={styles.card}>
        <div style={styles.logoCircle}>💍</div>
        <h2 style={styles.title}>{t('login')} / प्रवेश करा</h2>
        
        {error && <div style={styles.errorAlert}>{error}</div>}
        {message && <div style={styles.successAlert}>{message}</div>}

        {!useOtpMode ? (
          // Password Login Form
          <form onSubmit={handlePasswordLogin}>
            <div className="form-group">
              <label className="form-label">मोबाईल क्रमांक (Mobile Number)</label>
              <input 
                type="tel" 
                className="form-control" 
                placeholder="उदा. 98XXXXXXXX" 
                maxLength="10"
                value={mobile}
                onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                required
              />
            </div>

            <div className="form-group">
              <div style={styles.labelRow}>
                <label className="form-label">पासवर्ड (Password)</label>
                <button type="button" onClick={() => setUseOtpMode(true)} style={styles.forgotBtn}>
                  ओटीपी द्वारे प्रवेश करा?
                </button>
              </div>
              <input 
                type="password" 
                className="form-control" 
                placeholder="तुमचा पासवर्ड प्रविष्ट करा"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={styles.submitBtn}>
              {loading ? 'प्रक्रिया सुरू आहे...' : t('login')}
            </button>
          </form>
        ) : (
          // OTP Login Form
          <form onSubmit={handleOtpLogin}>
            <div className="form-group">
              <label className="form-label">मोबाईल क्रमांक (Mobile Number)</label>
              <div style={styles.inputGroup}>
                <input 
                  type="tel" 
                  className="form-control" 
                  placeholder="उदा. 98XXXXXXXX" 
                  maxLength="10"
                  disabled={otpSent}
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, ''))}
                  required
                />
                {!otpSent && (
                  <button type="button" onClick={handleSendOtp} className="btn btn-secondary" style={styles.sendOtpBtn}>
                    ओटीपी मिळवा
                  </button>
                )}
              </div>
            </div>

            {otpSent && (
              <div className="form-group animate-fade-in">
                <label className="form-label">ओटीपी प्रविष्ट करा (Enter OTP)</label>
                <input 
                  type="text" 
                  className="form-control" 
                  placeholder="उदा. 123456" 
                  maxLength="6"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  required
                />
                <span style={styles.mockOtpHelp}>
                  पडताळणीसाठी हा मॉक ओटीपी वापरा: <strong>{receivedOtp}</strong>
                </span>
              </div>
            )}

            {otpSent && (
              <button type="submit" disabled={loading} className="btn btn-primary" style={styles.submitBtn}>
                {loading ? 'पडताळणी सुरू आहे...' : 'ओटीपी पडताळणी करा आणि लॉगिन व्हा'}
              </button>
            )}

            <button type="button" onClick={() => { setUseOtpMode(false); setOtpSent(false); }} style={styles.backBtn}>
              ← पासवर्ड द्वारे लॉगिन करा
            </button>
          </form>
        )}

        <div style={styles.footer}>
          <span>नवीन आहात?</span>
          <Link to="/register" style={styles.registerLink}>{t('register')} / नोंदणी करा</Link>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: '80vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '40px 20px',
    background: 'var(--bg-main)'
  },
  card: {
    width: '100%',
    maxWidth: '420px',
    padding: '30px',
    textAlign: 'center',
    boxShadow: 'var(--shadow-lg)',
    background: '#ffffff',
    border: '1px solid var(--border-color)'
  },
  logoCircle: {
    width: '60px',
    height: '60px',
    background: '#fff0f2',
    color: 'var(--primary)',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '2rem',
    margin: '0 auto 15px auto',
    boxShadow: '0 4px 10px rgba(158, 27, 50, 0.15)'
  },
  title: {
    fontSize: '1.4rem',
    marginBottom: '25px',
    color: 'var(--primary-dark)',
    fontFamily: 'var(--font-marathi)'
  },
  errorAlert: {
    background: '#ffebee',
    color: '#c62828',
    padding: '10px 15px',
    borderRadius: '8px',
    fontSize: '0.9rem',
    marginBottom: '20px',
    textAlign: 'left'
  },
  successAlert: {
    background: '#e8f5e9',
    color: '#2e7d32',
    padding: '10px 15px',
    borderRadius: '8px',
    fontSize: '0.9rem',
    marginBottom: '20px',
    textAlign: 'left'
  },
  labelRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center'
  },
  forgotBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--saffron)',
    fontSize: '0.85rem',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'var(--font-marathi)'
  },
  submitBtn: {
    width: '100%',
    padding: '12px',
    fontSize: '1.1rem',
    marginTop: '10px'
  },
  inputGroup: {
    display: 'flex',
    gap: '8px'
  },
  sendOtpBtn: {
    flexShrink: 0,
    fontSize: '0.9rem',
    padding: '0 16px'
  },
  mockOtpHelp: {
    display: 'block',
    fontSize: '0.85rem',
    color: 'var(--text-muted)',
    marginTop: '6px',
    textAlign: 'left'
  },
  backBtn: {
    background: 'none',
    border: 'none',
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    cursor: 'pointer',
    marginTop: '15px',
    fontFamily: 'var(--font-marathi)'
  },
  footer: {
    marginTop: '25px',
    paddingTop: '15px',
    borderTop: '1px solid var(--border-color)',
    display: 'flex',
    justifyContent: 'center',
    gap: '8px',
    fontSize: '0.95rem'
  },
  registerLink: {
    color: 'var(--primary)',
    fontWeight: '700'
  }
};
