import React from 'react';
import { useTranslation } from '../context/TranslationContext';

export default function Footer() {
  const { t } = useTranslation();

  return (
    <footer style={styles.footer}>
      <div className="container" style={styles.grid}>
        <div style={styles.section}>
          <h3 style={styles.title}>मराठी मॅट्रिमोनी</h3>
          <p style={styles.text}>
            महाराष्ट्रातील विविध समाज आणि कुटुंबांना जोडणारा विश्वासू विवाह मंच. वर, वधू आणि पालकांसाठी अत्यंत सोयीस्कर आणि सुरक्षित.
          </p>
        </div>

        <div style={styles.section}>
          <h4 style={styles.subtitle}>जिल्हे (Districts)</h4>
          <div style={styles.linksGrid}>
            <a href="#" style={styles.link}>पुणे (Pune)</a>
            <a href="#" style={styles.link}>मुंबई (Mumbai)</a>
            <a href="#" style={styles.link}>कोल्हापूर (Kolhapur)</a>
            <a href="#" style={styles.link}>नागपूर (Nagpur)</a>
            <a href="#" style={styles.link}>नाशिक (Nashik)</a>
            <a href="#" style={styles.link}>सातारा (Satara)</a>
          </div>
        </div>

        <div style={styles.section}>
          <h4 style={styles.subtitle}>संपर्क (Contact Us)</h4>
          <p style={styles.text}>📞 हेल्पलाईन: +९१ ९८७६५ ४३२१०</p>
          <p style={styles.text}>✉️ ईमेल: support@marathimatrimony.in</p>
          <p style={styles.text}>📍 पत्ता: डेक्कन जिमखाना, पुणे, महाराष्ट्र - ४११००४</p>
        </div>
      </div>
      <div style={styles.copyright}>
        <div className="container" style={styles.copyrightContainer}>
          <p>© {new Date().getFullYear()} मराठी मॅट्रिमोनी पोर्टल. सर्व हक्क सुरक्षित.</p>
          <div style={styles.legalLinks}>
            <a href="#" style={styles.legalLink}>अटी आणि शर्ती</a>
            <span>|</span>
            <a href="#" style={styles.legalLink}>गोपनीयता धोरण</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

const styles = {
  footer: {
    background: '#1f1a1a',
    color: '#eae3e2',
    paddingTop: '50px',
    borderTop: '5px solid var(--saffron)',
    marginTop: '60px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '40px',
    paddingBottom: '40px'
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  title: {
    color: 'var(--saffron)',
    fontSize: '1.6rem',
    fontFamily: 'var(--font-marathi)'
  },
  subtitle: {
    color: '#ffffff',
    fontSize: '1.1rem',
    borderBottom: '2px solid rgba(255,255,255,0.1)',
    paddingBottom: '8px',
    textTransform: 'uppercase'
  },
  text: {
    fontSize: '0.95rem',
    lineHeight: '1.6',
    color: '#c2b6b4'
  },
  linksGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '8px 15px'
  },
  link: {
    fontSize: '0.9rem',
    color: '#c2b6b4',
    transition: 'color 0.2s',
    cursor: 'pointer'
  },
  copyright: {
    borderTop: '1px solid rgba(255,255,255,0.05)',
    padding: '20px 0',
    fontSize: '0.85rem',
    background: '#171414',
    color: '#9e9290'
  },
  copyrightContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '15px'
  },
  legalLinks: {
    display: 'flex',
    gap: '10px'
  },
  legalLink: {
    color: '#9e9290'
  }
};
