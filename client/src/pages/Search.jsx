import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from '../context/TranslationContext';
import { useAuth } from '../context/AuthContext';
import ProfileCard from '../components/ProfileCard';

export default function Search() {
  const { t } = useTranslation();
  const { token } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter States
  const [gender, setGender] = useState(searchParams.get('gender') || 'Female');
  const [ageMin, setAgeMin] = useState(searchParams.get('ageMin') || '18');
  const [ageMax, setAgeMax] = useState(searchParams.get('ageMax') || '60');
  const [heightMin, setHeightMin] = useState(searchParams.get('heightMin') || '4.5');
  const [heightMax, setHeightMax] = useState(searchParams.get('heightMax') || '6.5');
  const [caste, setCaste] = useState(searchParams.get('caste') || '');
  const [subCaste, setSubCaste] = useState(searchParams.get('subCaste') || '');
  const [district, setDistrict] = useState(searchParams.get('district') || '');
  const [maritalStatus, setMaritalStatus] = useState(searchParams.get('maritalStatus') || '');
  const [education, setEducation] = useState(searchParams.get('education') || '');
  const [profession, setProfession] = useState(searchParams.get('profession') || '');
  const [verified, setVerified] = useState(searchParams.get('verified') === 'true' || false);

  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch results based on current states
  const fetchResults = async () => {
    setLoading(true);
    setError('');

    // Construct query parameters
    const query = new URLSearchParams({
      gender,
      ageMin,
      ageMax,
      heightMin,
      heightMax,
      caste,
      subCaste,
      district,
      maritalStatus,
      education,
      profession,
      verified: verified.toString()
    });

    // Sync with browser URL
    setSearchParams(query);

    try {
      const res = await fetch(`/api/profiles/search?${query.toString()}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      setLoading(false);
      if (data.success) {
        setProfiles(data.results);
      } else {
        setError(data.message || 'स्थळे शोधण्यात अडचण आली');
      }
    } catch (err) {
      setLoading(false);
      setError('सर्व्हरशी संपर्क साधता आला नाही');
    }
  };

  // Run search on mount or when searchParams change (to handle redirect from Home)
  useEffect(() => {
    fetchResults();
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchResults();
  };

  return (
    <div className="container" style={styles.container}>
      {/* Sidebar Filters */}
      <aside className="card" style={styles.sidebar}>
        <h2 style={styles.sidebarTitle}>🔍 {t('searchFilters')}</h2>
        
        <form onSubmit={handleSubmit} style={styles.form}>
          <div className="form-group">
            <label className="form-label">{t('gender')}</label>
            <select className="form-control" value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="Female">वधू पाहिजे (Bride)</option>
              <option value="Male">वर पाहिजे (Groom)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">{t('ageRange')}</label>
            <div style={styles.flexRow}>
              <input type="number" className="form-control" placeholder="Min" value={ageMin} onChange={(e) => setAgeMin(e.target.value)} />
              <span>ते</span>
              <input type="number" className="form-control" placeholder="Max" value={ageMax} onChange={(e) => setAgeMax(e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">{t('heightRange')}</label>
            <div style={styles.flexRow}>
              <input type="number" step="0.1" className="form-control" placeholder="Min" value={heightMin} onChange={(e) => setHeightMin(e.target.value)} />
              <span>ते</span>
              <input type="number" step="0.1" className="form-control" placeholder="Max" value={heightMax} onChange={(e) => setHeightMax(e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">{t('caste')}</label>
            <select className="form-control" value={caste} onChange={(e) => setCaste(e.target.value)}>
              <option value="">सर्व (All)</option>
              <option value="Maratha">मराठा (Maratha)</option>
              <option value="Brahmin">ब्राह्मण (Brahmin)</option>
              <option value="Chambhar">चर्मकार (Chambhar)</option>
              <option value="Mali">माळी (Mali)</option>
              <option value="Dhangar">धनगर (Dhangar)</option>
              <option value="Kunbi">कुणबी (Kunbi)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">{t('subCaste')}</label>
            <input type="text" className="form-control" placeholder="पोटजात प्रविष्ट करा" value={subCaste} onChange={(e) => setSubCaste(e.target.value)} />
          </div>

          <div className="form-group">
            <label className="form-label">{t('district')}</label>
            <select className="form-control" value={district} onChange={(e) => setDistrict(e.target.value)}>
              <option value="">सर्व (All)</option>
              <option value="Pune">पुणे (Pune)</option>
              <option value="Mumbai">मुंबई (Mumbai)</option>
              <option value="Kolhapur">कोल्हापूर (Kolhapur)</option>
              <option value="Nashik">नाशिक (Nashik)</option>
              <option value="Nagpur">नागपूर (Nagpur)</option>
              <option value="Satara">सातारा (Satara)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">{t('maritalStatus')}</label>
            <select className="form-control" value={maritalStatus} onChange={(e) => setMaritalStatus(e.target.value)}>
              <option value="">सर्व (All)</option>
              <option value="Never Married">अविवाहित (Never Married)</option>
              <option value="Divorced">घटस्फोटित (Divorced)</option>
              <option value="Widowed">विधूर / विधवा (Widowed)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">{t('education')}</label>
            <select className="form-control" value={education} onChange={(e) => setEducation(e.target.value)}>
              <option value="">सर्व (All)</option>
              <option value="Graduate">पदवीधर (Graduate)</option>
              <option value="Post Graduate">पदव्युत्तर (Post Graduate)</option>
              <option value="Doctorate">डॉक्टरेट (Doctorate)</option>
              <option value="Under Graduate">बारावी / पदविका (Under Graduate)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">{t('profession')}</label>
            <select className="form-control" value={profession} onChange={(e) => setProfession(e.target.value)}>
              <option value="">सर्व (All)</option>
              <option value="Software Engineer">सॉफ्टवेअर इंजिनिअर</option>
              <option value="Government Employee">शासकीय नोकरी</option>
              <option value="Business">व्यवसाय (Business)</option>
              <option value="Doctor/Medical">डॉक्टर / वैद्यकीय</option>
              <option value="Teacher/Professor">शिक्षक / प्राध्यापक</option>
              <option value="Farmer/Agriculture">शेती / कृषी</option>
            </select>
          </div>

          <div className="form-group" style={styles.checkboxGroup}>
            <input 
              type="checkbox" 
              id="verifiedOnly" 
              style={styles.checkbox}
              checked={verified} 
              onChange={(e) => setVerified(e.target.checked)} 
            />
            <label htmlFor="verifiedOnly" style={styles.checkboxLabel}>{t('verifiedOnly')}</label>
          </div>

          <button type="submit" className="btn btn-primary" style={styles.submitBtn}>
            🔍 {t('searchNow')}
          </button>
        </form>
      </aside>

      {/* Main Results Grid */}
      <main style={styles.resultsPanel}>
        <div style={styles.resultsHeader}>
          <h2>स्थळे (Matches Found): {profiles.length}</h2>
        </div>

        {error && <div style={styles.error}>{error}</div>}

        {loading ? (
          <div style={styles.loading}>शोधत आहे (Searching for matches)...</div>
        ) : profiles.length === 0 ? (
          <div className="card" style={styles.emptyCard}>
            <p>{t('noMatches')}</p>
          </div>
        ) : (
          <div className="profile-grid">
            {profiles.map(profile => (
              <div key={profile.id} className="animate-slide-up">
                <ProfileCard profile={profile} />
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    gap: '30px',
    paddingTop: '30px',
    paddingBottom: '30px',
    alignItems: 'flex-start',
    flexWrap: 'wrap'
  },
  sidebar: {
    flex: '1 1 300px',
    maxWidth: '350px',
    padding: '24px',
    background: '#ffffff',
    border: '1px solid var(--border-color)',
    position: 'sticky',
    top: '100px'
  },
  sidebarTitle: {
    fontSize: '1.2rem',
    color: 'var(--primary-dark)',
    borderBottom: '2px solid var(--border-color)',
    paddingBottom: '10px',
    marginBottom: '20px'
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  flexRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  checkboxGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginTop: '5px'
  },
  checkbox: {
    width: '18px',
    height: '18px',
    cursor: 'pointer'
  },
  checkboxLabel: {
    fontSize: '0.9rem',
    fontWeight: '600',
    cursor: 'pointer',
    color: 'var(--text-color)'
  },
  submitBtn: {
    width: '100%',
    padding: '12px'
  },
  resultsPanel: {
    flex: '2 1 600px'
  },
  resultsHeader: {
    marginBottom: '20px',
    borderBottom: '2px solid var(--border-color)',
    paddingBottom: '10px'
  },
  loading: {
    fontSize: '1.2rem',
    color: 'var(--primary)',
    textAlign: 'center',
    padding: '40px'
  },
  error: {
    color: '#c62828',
    background: '#ffebee',
    padding: '12px',
    borderRadius: '8px',
    marginBottom: '20px'
  },
  emptyCard: {
    textAlign: 'center',
    padding: '40px',
    fontSize: '1.1rem',
    color: 'var(--text-muted)'
  }
};
