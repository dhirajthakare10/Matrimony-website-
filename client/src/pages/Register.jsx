import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/TranslationContext';

export default function Register() {
  const { login } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [receivedOtp, setReceivedOtp] = useState('');
  
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOtp = async (e) => {
    e.preventDefault();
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
        setReceivedOtp(data.otp);
        setMessage(data.message);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setLoading(false);
      setError('ओटीपी मिळवताना त्रुटी आली');
    }
  };

  const handleVerifyAndRegister = async (e) => {
    e.preventDefault();
    if (!otpCode || !password) {
      setError('सर्व तपशील आवश्यक आहेत');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mobile, otp: otpCode, password })
      });
      const data = await res.json();
      setLoading(false);

      if (data.success) {
        login(data.token, data.user);
        navigate('/dashboard'); // Go directly to the multi-step registration wizard
      } else {
        setError(data.message || 'नोंदणी पूर्ण होऊ शकली नाही');
      }
    } catch (err) {
      setLoading(false);
      setError('नोंदणी करताना तांत्रिक अडचण आली');
    }
  };

  return (
    <div style={styles.container}>
      <div className="card" style={styles.card}>
        <div style={styles.logoCircle}>✨</div>
        <h2 style={styles.title}>{t('register')} / मोफत नोंदणी करा</h2>
        
        {error && <div style={styles.errorAlert}>{error}</div>}
        {message && <div style={styles.successAlert}>{message}</div>}

        {!otpSent ? (
          // Step 1: Send OTP
          <form onSubmit={handleSendOtp}>
            <p style={styles.introText}>
              तुमच्या मोबाईल क्रमांकावर ६-अंकी पडताळणी कोड पाठवला जाईल.
            </p>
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

            <button type="submit" disabled={loading} className="btn btn-primary" style={styles.submitBtn}>
              {loading ? 'ओटीपी पाठवत आहे...' : 'पुढील पायरी / ओटीपी मिळवा'}
            </button>
          </form>
        ) : (
          // Step 2: Verify OTP & Password setup
          <form onSubmit={handleVerifyAndRegister}>
            <div className="form-group">
              <label className="form-label">मोबाईल क्रमांक (Mobile Number)</label>
              <input 
                type="tel" 
                className="form-control" 
                value={mobile} 
                disabled 
              />
            </div>

            <div className="form-group">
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

            <div className="form-group">
              <label className="form-label">नवीन पासवर्ड सेट करा (Set Password)</label>
              <input 
                type="password" 
                className="form-control" 
                placeholder="किमान ६ अक्षरे"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength="6"
                required
              />
            </div>

            <button type="submit" disabled={loading} className="btn btn-primary" style={styles.submitBtn}>
              {loading ? 'खाते बनवत आहे...' : 'पडताळणी करा आणि खाते बनवा'}
            </button>

            <button type="button" onClick={() => setOtpSent(false)} style={styles.backBtn}>
              ← मोबाईल क्रमांक बदला
            </button>
          </form>
        )}

        <div style={styles.footer}>
          <span>आधीच खाते आहे का?</span>
          <Link to="/login" style={styles.loginLink}>{t('login')} / लॉगिन करा</Link>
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
    marginBottom: '20px',
    color: 'var(--primary-dark)',
    fontFamily: 'var(--font-marathi)'
  },
  introText: {
    fontSize: '0.95rem',
    color: 'var(--text-muted)',
    marginBottom: '20px',
    lineHeight: '1.5'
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
  submitBtn: {
    width: '100%',
    padding: '12px',
    fontSize: '1.1rem',
    marginTop: '10px'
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
  loginLink: {
    color: 'var(--primary)',
    fontWeight: '700'
  }
};
