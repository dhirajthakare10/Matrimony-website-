import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from '../context/TranslationContext';
import AdBanner from '../components/AdBanner';

export default function Home() {
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Quick search states
  const [gender, setGender] = useState('Female');
  const [caste, setCaste] = useState('');
  const [district, setDistrict] = useState('');

  // Stories state
  const [stories, setStories] = useState([]);

  useEffect(() => {
    fetch('/api/stories')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setStories(data.stories);
        }
      })
      .catch(err => console.error('Error loading stories:', err));
  }, []);

  const handleQuickSearch = (e) => {
    e.preventDefault();
    navigate(`/search?gender=${gender}&caste=${caste}&district=${district}`);
  };

  return (
    <div style={styles.page}>
      {/* 1. Hero & Quick Search */}
      <section style={styles.heroSection}>
        <div className="container" style={styles.heroContainer}>
          <div style={styles.heroTextContent}>
            <h1 style={styles.heroTitle}>{t('heroTitle')}</h1>
            <p style={styles.heroSubtitle}>{t('heroSubtitle')}</p>
          </div>

          <div className="card glass-panel" style={styles.searchCard}>
            <h3 style={styles.searchCardTitle}>जोडीदार शोधणे सुरू करा (Begin Search)</h3>
            <form onSubmit={handleQuickSearch}>
              <div className="form-group">
                <label className="form-label">{t('gender')}</label>
                <select 
                  className="form-control"
                  value={gender} 
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="Female">{t('quickSearchBride')}</option>
                  <option value="Male">{t('quickSearchGroom')}</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">{t('caste')}</label>
                <select 
                  className="form-control"
                  value={caste} 
                  onChange={(e) => setCaste(e.target.value)}
                >
                  <option value="">{t('quickSearchCaste')}</option>
                  <option value="Maratha">मराठा (Maratha)</option>
                  <option value="Brahmin">ब्राह्मण (Brahmin)</option>
                  <option value="Chambhar">चर्मकार (Chambhar)</option>
                  <option value="Mali">माळी (Mali)</option>
                  <option value="Dhangar">धनगर (Dhangar)</option>
                  <option value="Kunbi">कुणबी (Kunbi)</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">{t('district')}</label>
                <select 
                  className="form-control"
                  value={district} 
                  onChange={(e) => setDistrict(e.target.value)}
                >
                  <option value="">{t('quickSearchDistrict')}</option>
                  <option value="Pune">पुणे (Pune)</option>
                  <option value="Mumbai">मुंबई (Mumbai)</option>
                  <option value="Kolhapur">कोल्हापूर (Kolhapur)</option>
                  <option value="Nashik">नाशिक (Nashik)</option>
                  <option value="Nagpur">नागपूर (Nagpur)</option>
                  <option value="Satara">सातारा (Satara)</option>
                  <option value="Sangli">सांगली (Sangli)</option>
                  <option value="Solapur">सोलापूर (Solapur)</option>
                </select>
              </div>

              <button type="submit" className="btn btn-primary" style={styles.searchBtn}>
                🔍 {t('searchNow')}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* 2. How It Works */}
      <section style={styles.section}>
        <div className="container">
          <h2 style={styles.sectionTitle}>{t('howItWorks')}</h2>
          <div style={styles.stepsGrid}>
            <div className="card" style={styles.stepCard}>
              <div style={styles.stepNum}>१</div>
              <h3 style={styles.stepTitle}>{t('step1Title')}</h3>
              <p style={styles.stepDesc}>{t('step1Desc')}</p>
            </div>

            <div className="card" style={styles.stepCard}>
              <div style={styles.stepNum}>२</div>
              <h3 style={styles.stepTitle}>{t('step2Title')}</h3>
              <p style={styles.stepDesc}>{t('step2Desc')}</p>
            </div>

            <div className="card" style={styles.stepCard}>
              <div style={styles.stepNum}>३</div>
              <h3 style={styles.stepTitle}>{t('step3Title')}</h3>
              <p style={styles.stepDesc}>{t('step3Desc')}</p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Success Stories */}
      {stories.length > 0 && (
        <section style={{...styles.section, ...styles.bgAlt}}>
          <div className="container">
            <h2 style={styles.sectionTitle}>{t('successStoriesTitle')}</h2>
            <p style={styles.sectionSubtitle}>{t('successStoriesSubtitle')}</p>
            <div style={styles.storiesGrid}>
              {stories.map(story => (
                <div key={story.id} className="card" style={styles.storyCard}>
                  <div style={styles.storyHeader}>
                    <h4>{story.bride_name} 🌸 {story.groom_name}</h4>
                    <span style={styles.storyDate}>{story.marriage_date} | {story.district}</span>
                  </div>
                  <p style={styles.storyText}>"{story.story}"</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Advertisements */}
      <div className="container">
        <AdBanner />
      </div>

      {/* 5. Quick Membership Intro */}
      <section style={styles.section}>
        <div className="container" style={styles.membershipIntro}>
          <h2 style={styles.sectionTitle}>{t('membershipTitle')}</h2>
          <p style={styles.sectionSubtitle}>{t('membershipSubtitle')}</p>
          <button onClick={() => navigate('/premium')} className="btn btn-gold" style={styles.plansBtn}>
            सर्व प्लॅन्स पहा (View Membership Plans)
          </button>
        </div>
      </section>
    </div>
  );
}

const styles = {
  page: {
    background: 'var(--bg-main)'
  },
  heroSection: {
    background: 'linear-gradient(135deg, rgba(158, 27, 50, 0.9) 0%, rgba(242, 108, 37, 0.8) 100%), url("https://images.unsplash.com/photo-1607190074257-dd4b7af0309f?q=80&w=1920") center/cover no-repeat',
    padding: '80px 0',
    color: '#ffffff',
    borderBottom: '4px solid var(--gold)'
  },
  heroContainer: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '40px'
  },
  heroTextContent: {
    flex: '1 1 500px',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px'
  },
  heroTitle: {
    fontFamily: 'var(--font-marathi)',
    fontSize: '3rem',
    fontWeight: '800',
    color: '#ffffff',
    textShadow: '0 2px 8px rgba(0,0,0,0.3)',
    lineHeight: '1.2'
  },
  heroSubtitle: {
    fontFamily: 'var(--font-marathi)',
    fontSize: '1.3rem',
    color: 'rgba(255, 255, 255, 0.95)',
    textShadow: '0 1px 4px rgba(0,0,0,0.2)'
  },
  searchCard: {
    flex: '1 1 360px',
    maxWidth: '440px',
    padding: '30px',
    background: 'rgba(255, 255, 255, 0.95)',
    border: '2px solid var(--gold)',
    boxShadow: 'var(--shadow-lg)',
    color: 'var(--text-color)'
  },
  searchCardTitle: {
    fontSize: '1.2rem',
    color: 'var(--primary-dark)',
    marginBottom: '20px',
    textAlign: 'center',
    borderBottom: '2px solid var(--border-color)',
    paddingBottom: '10px'
  },
  searchBtn: {
    width: '100%',
    marginTop: '10px',
    padding: '12px'
  },
  section: {
    padding: '60px 0'
  },
  bgAlt: {
    background: '#fffbf5'
  },
  sectionTitle: {
    textAlign: 'center',
    fontSize: '2rem',
    marginBottom: '15px',
    fontFamily: 'var(--font-marathi)',
    color: 'var(--primary-dark)'
  },
  sectionSubtitle: {
    textAlign: 'center',
    color: 'var(--text-muted)',
    fontSize: '1.1rem',
    marginBottom: '40px'
  },
  stepsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '30px'
  },
  stepCard: {
    textAlign: 'center',
    padding: '30px',
    position: 'relative'
  },
  stepNum: {
    width: '50px',
    height: '50px',
    background: 'linear-gradient(135deg, var(--saffron), var(--primary))',
    color: 'white',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '1.4rem',
    fontWeight: '700',
    margin: '0 auto 20px auto',
    boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
  },
  stepTitle: {
    fontSize: '1.2rem',
    marginBottom: '10px'
  },
  stepDesc: {
    color: 'var(--text-muted)',
    fontSize: '0.95rem'
  },
  storiesGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
    gap: '30px'
  },
  storyCard: {
    background: '#ffffff',
    borderLeft: '4px solid var(--primary)',
    padding: '24px'
  },
  storyHeader: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
    marginBottom: '15px'
  },
  storyDate: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)'
  },
  storyText: {
    fontStyle: 'italic',
    color: 'var(--text-color)',
    lineHeight: '1.7'
  },
  membershipIntro: {
    textAlign: 'center'
  },
  plansBtn: {
    fontSize: '1.1rem',
    padding: '12px 30px'
  }
};
