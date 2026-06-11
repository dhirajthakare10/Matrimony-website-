import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/TranslationContext';

export default function ProfileDetails() {
  const { id } = useParams();
  const { token, user } = useAuth();
  const { t } = useTranslation();

  const [profile, setProfile] = useState(null);
  const [relatives, setRelatives] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [interestStatus, setInterestStatus] = useState(null); // { status, isSender }
  const [viewerIsPremium, setViewerIsPremium] = useState(false);
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionMessage, setActionMessage] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // Fetch target profile details
  const fetchProfileDetails = async () => {
    try {
      const res = await fetch(`/api/profiles/${id}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
      const data = await res.json();
      setLoading(false);
      if (data.success) {
        setProfile(data.profile);
        setRelatives(data.relatives);
        setPhotos(data.photos);
        setInterestStatus(data.interestStatus);
        setViewerIsPremium(data.viewerIsPremium);
      } else {
        setError(data.message || 'माहिती लोड करण्यात अडचण आली');
      }
    } catch (err) {
      setLoading(false);
      setError('सर्व्हरशी संपर्क साधू शकलो नाही');
    }
  };

  useEffect(() => {
    fetchProfileDetails();
  }, [id]);

  // Express Interest
  const handleExpressInterest = async () => {
    setActionLoading(true);
    setActionMessage('');

    try {
      const res = await fetch('/api/interests/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ receiverUserId: profile.user_id })
      });
      const data = await res.json();
      setActionLoading(false);

      if (data.success) {
        setInterestStatus({ status: 'pending', isSender: true });
        setActionMessage(data.message);
      } else {
        setActionMessage(data.message || 'त्रुटी आली');
      }
    } catch (err) {
      setActionLoading(false);
      setActionMessage('तांत्रीक त्रुटी आली');
    }
  };

  // Accept Interest
  const handleAcceptInterest = async () => {
    setActionLoading(true);
    try {
      const res = await fetch('/api/interests/accept', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ senderUserId: profile.user_id })
      });
      const data = await res.json();
      setActionLoading(false);
      if (data.success) {
        setInterestStatus({ ...interestStatus, status: 'accepted' });
        setActionMessage(data.message);
      }
    } catch (err) {
      setActionLoading(false);
    }
  };

  // Reject Interest
  const handleRejectInterest = async () => {
    setActionLoading(true);
    try {
      const res = await fetch('/api/interests/reject', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ senderUserId: profile.user_id })
      });
      const data = await res.json();
      setActionLoading(false);
      if (data.success) {
        setInterestStatus({ ...interestStatus, status: 'rejected' });
        setActionMessage(data.message);
      }
    } catch (err) {
      setActionLoading(false);
    }
  };

  // Shortlist profile
  const handleShortlist = async () => {
    try {
      const res = await fetch('/api/interests/shortlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ profileId: profile.id })
      });
      const data = await res.json();
      if (data.success) {
        setActionMessage(data.message);
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) return <div style={styles.loading}>लोड होत आहे (Loading profile details)...</div>;
  if (error) return <div className="container" style={styles.errorContainer}>{error}</div>;
  if (!profile) return null;

  const defaultAvatar = profile.gender === 'Female' 
    ? 'https://api.dicebear.com/7.x/adventurer/svg?seed=bride'
    : 'https://api.dicebear.com/7.x/adventurer/svg?seed=groom';

  const mainPhoto = photos.find(p => p.photo_type === 'profile') || photos[0];
  const mainPhotoUrl = mainPhoto ? `/uploads/photos/${mainPhoto.file_path}` : defaultAvatar;

  return (
    <div className="container" style={styles.page}>
      
      {/* Top Banner Profile Summary */}
      <div className="card" style={styles.summaryCard}>
        <div style={styles.summaryFlex}>
          <div style={styles.avatarWrapper}>
            <img src={mainPhotoUrl} alt={profile.full_name} style={styles.mainAvatar} />
          </div>
          
          <div style={styles.summaryInfo}>
            <div style={styles.titleRow}>
              <h1 style={styles.name}>{profile.full_name}</h1>
              {profile.target_is_premium === 1 && (
                <span style={styles.premiumBadge}>Premium 👑</span>
              )}
            </div>

            <p style={styles.bioText}>"{profile.bio || 'परिचय उपलब्ध नाही.'}"</p>

            <div style={styles.badgesWrapper}>
              {profile.is_aadhaar_verified === 1 && <span className="badge-verified">✓ आधार पडताळणीकृत</span>}
              {profile.is_caste_verified === 1 && <span className="badge-verified">✓ जात पडताळणीकृत</span>}
              {profile.is_education_verified === 1 && <span className="badge-verified">✓ शिक्षण पडताळणीकृत</span>}
              {profile.is_profession_verified === 1 && <span className="badge-verified">✓ नोकरी पडताळणीकृत</span>}
            </div>

            {actionMessage && <div style={styles.toast}>{actionMessage}</div>}

            {/* Match action buttons */}
            {user && user.id !== profile.user_id && (
              <div style={styles.actionButtons}>
                {!interestStatus ? (
                  <button onClick={handleExpressInterest} disabled={actionLoading} className="btn btn-primary">
                    💖 {t('sendInterest')}
                  </button>
                ) : interestStatus.status === 'pending' && interestStatus.isSender ? (
                  <button className="btn btn-disabled" disabled>
                    ✓ {t('interestSent')}
                  </button>
                ) : interestStatus.status === 'pending' && !interestStatus.isSender ? (
                  <div style={styles.pendingActions}>
                    <button onClick={handleAcceptInterest} className="btn btn-primary">✓ {t('accept')}</button>
                    <button onClick={handleRejectInterest} className="btn btn-outline">✗ {t('reject')}</button>
                  </div>
                ) : (
                  <span style={styles.statusLabel}>
                    स्थिती: <strong>{interestStatus.status === 'accepted' ? 'स्वीकारले (Connected)' : 'नाकारले (Rejected)'}</strong>
                  </span>
                )}

                <button onClick={handleShortlist} className="btn btn-secondary">
                  ⭐ {t('shortlist')}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Grid Details */}
      <div style={styles.detailGrid}>
        
        {/* Left Col - Detailed Categories */}
        <div style={styles.leftCol}>
          
          {/* Personal details */}
          <section className="card" style={styles.sectionCard}>
            <h3 style={styles.sectionTitle}>👤 {t('personalInfo')}</h3>
            <div style={styles.grid2Col}>
              <div><strong>लिंग (Gender):</strong> {profile.gender}</div>
              <div><strong>जन्म तारीख (DOB):</strong> {profile.dob}</div>
              <div><strong>वय (Age):</strong> {profile.age} वर्षे</div>
              <div><strong>उंची (Height):</strong> {profile.height} फूट</div>
              <div><strong>वजन (Weight):</strong> {profile.weight ? `${profile.weight} किलो` : 'N/A'}</div>
              <div><strong>रक्त गट (Blood Group):</strong> {profile.blood_group || 'N/A'}</div>
              <div><strong>वैवाहिक स्थिती (Marital Status):</strong> {profile.marital_status}</div>
            </div>
          </section>

          {/* Education & Profession */}
          <section className="card" style={styles.sectionCard}>
            <h3 style={styles.sectionTitle}>🎓 {t('eduProfInfo')}</h3>
            <div style={styles.grid2Col}>
              <div><strong>शिक्षण पातळी (Education):</strong> {profile.education_level}</div>
              <div><strong>कॉलेजचे नाव (College):</strong> {profile.college_name || 'N/A'}</div>
              <div><strong>विशेषीकरण (Specialization):</strong> {profile.education_specialization || 'N/A'}</div>
              <div><strong>व्यवसाय (Profession):</strong> {profile.profession}</div>
              <div><strong>कंपनी (Company):</strong> {profile.company_name || 'N/A'}</div>
              <div><strong>पद (Job Position):</strong> {profile.job_position || 'N/A'}</div>
              <div><strong>वार्षिक उत्पन्न (Annual Income):</strong> ₹{profile.annual_income ? profile.annual_income.toLocaleString('en-IN') : 'N/A'}</div>
            </div>
          </section>

          {/* Location & Caste */}
          <section className="card" style={styles.sectionCard}>
            <h3 style={styles.sectionTitle}>🕉️ {t('communityLocation')}</h3>
            <div style={styles.grid2Col}>
              <div><strong>धर्म (Religion):</strong> {profile.religion}</div>
              <div><strong>जात (Caste):</strong> {profile.caste}</div>
              <div><strong>पोटजात (Sub-Caste):</strong> {profile.sub_caste || 'N/A'}</div>
              <div><strong>गोत्र (Gotra):</strong> {profile.gotra || 'N/A'}</div>
              <div><strong>कुलदैवत (Kuldaivat):</strong> {profile.kuldaivat || 'N/A'}</div>
              <div><strong>मूळ गाव (Native Village):</strong> {profile.native_place}</div>
              <div><strong>पत्ता (Address):</strong> {profile.current_address}</div>
              <div><strong>जिल्हा (District):</strong> {profile.district}</div>
              <div><strong>तालुका (Taluka):</strong> {profile.taluka}</div>
            </div>
          </section>

          {/* Family details */}
          <section className="card" style={styles.sectionCard}>
            <h3 style={styles.sectionTitle}>👨‍👩‍👧‍👦 {t('familyInfo')}</h3>
            <div style={styles.grid2Col}>
              <div><strong>वडिलांचे नाव:</strong> {profile.father_name}</div>
              <div><strong>वडिलांचा व्यवसाय:</strong> {profile.father_profession || 'N/A'}</div>
              <div><strong>आईचे नाव:</strong> {profile.mother_name}</div>
              <div><strong>आईचा व्यवसाय:</strong> {profile.mother_profession || 'N/A'}</div>
              <div><strong>भाऊ (Brothers):</strong> {profile.brothers_count}</div>
              <div><strong>बहिणी (Sisters):</strong> {profile.sisters_count}</div>
              <div><strong>कुटुंब प्रकार:</strong> {profile.family_type}</div>
              <div><strong>आर्थिक स्थिती:</strong> {profile.family_financial_status}</div>
            </div>
          </section>

          {/* Relatives Information */}
          {relatives.length > 0 && (
            <section className="card" style={styles.sectionCard}>
              <h3 style={styles.sectionTitle}>🤝 {t('relativesInfo')}</h3>
              <div style={styles.tableResponsive}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.tableHeader}>
                      <th>{t('relativeRelation')}</th>
                      <th>{t('relativeName')}</th>
                      <th>{t('relativeVillage')}</th>
                      <th>{t('relativeProfession')}</th>
                      <th>{t('relativeContact')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {relatives.map((rel, idx) => (
                      <tr key={idx} style={styles.tableRow}>
                        <td><strong>{rel.relation_type}</strong></td>
                        <td>{rel.name}</td>
                        <td>{rel.village || 'N/A'}</td>
                        <td>{rel.profession || 'N/A'}</td>
                        <td style={styles.contactCell}>{rel.contact_number}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </div>

        {/* Right Col - Contact Access / Safe verification locking */}
        <div style={styles.rightCol}>
          
          {/* Photo Gallery */}
          <section className="card" style={styles.sectionCard}>
            <h3 style={styles.sectionTitle}>📸 फोटो गॅलरी (Photos)</h3>
            <div style={styles.galleryGrid}>
              {photos.length === 0 ? (
                <div style={styles.noPhotos}>कोणतेही अतिरिक्त फोटो नाहीत.</div>
              ) : (
                photos.map(p => (
                  <div key={p.id} style={styles.galleryThumbnail}>
                    <img src={`/uploads/photos/${p.file_path}`} alt="Gallery photo" style={styles.galleryImg} />
                    <span style={styles.photoTypeBadge}>{p.photo_type}</span>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Secure Contact information card */}
          <section className="card" style={styles.contactCard}>
            <h3 style={styles.sectionTitle}>📞 {t('contactDetails')}</h3>
            
            {viewerIsPremium || user.id === profile.user_id ? (
              <div style={styles.contactContent}>
                <p style={styles.contactDetailText}>
                  <strong>मोबाईल क्रमांक:</strong> {profile.user_mobile}
                </p>
                <p style={styles.contactNote}>
                  कृपया वधू/वरांशी किंवा त्यांच्या पालकांशी थेट बोलताना कौटुंबिक शिष्टाचार पाळा.
                </p>
              </div>
            ) : (
              <div style={styles.lockedContainer}>
                <div style={styles.lockIcon}>🔒</div>
                <p style={styles.lockText}>
                  {t('upgradeToView')}
                </p>
                <Link to="/premium" className="btn btn-gold" style={styles.upgradeBtn}>
                  {t('buyNow')} / अपग्रेड करा
                </Link>
              </div>
            )}
          </section>
        </div>

      </div>
    </div>
  );
}

const styles = {
  page: {
    paddingTop: '30px',
    paddingBottom: '30px',
    fontFamily: 'var(--font-marathi)'
  },
  loading: {
    textAlign: 'center',
    padding: '100px 0',
    fontSize: '1.2rem',
    color: 'var(--primary)'
  },
  errorContainer: {
    padding: '24px',
    background: '#ffebee',
    color: '#c62828',
    borderRadius: '12px',
    marginTop: '40px'
  },
  summaryCard: {
    background: 'linear-gradient(135deg, #ffffff 0%, #fffbf5 100%)',
    border: '2px solid var(--gold)',
    borderRadius: '20px',
    padding: '30px',
    marginBottom: '35px'
  },
  summaryFlex: {
    display: 'flex',
    gap: '30px',
    flexWrap: 'wrap',
    alignItems: 'center'
  },
  avatarWrapper: {
    width: '180px',
    height: '180px',
    borderRadius: '20px',
    overflow: 'hidden',
    border: '3px solid var(--gold)',
    boxShadow: 'var(--shadow-md)',
    flexShrink: 0
  },
  mainAvatar: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  summaryInfo: {
    flexGrow: 1,
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  titleRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    flexWrap: 'wrap'
  },
  name: {
    fontSize: '2rem',
    fontWeight: '800',
    color: 'var(--primary-dark)'
  },
  premiumBadge: {
    background: 'linear-gradient(135deg, var(--gold), #f5d061)',
    color: '#2b2625',
    fontWeight: '700',
    fontSize: '0.85rem',
    padding: '5px 12px',
    borderRadius: '6px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
  },
  bioText: {
    fontSize: '1.05rem',
    color: 'var(--text-color)',
    fontStyle: 'italic',
    lineHeight: '1.6'
  },
  badgesWrapper: {
    display: 'flex',
    gap: '10px',
    flexWrap: 'wrap',
    margin: '5px 0'
  },
  actionButtons: {
    display: 'flex',
    gap: '12px',
    marginTop: '10px',
    flexWrap: 'wrap',
    alignItems: 'center'
  },
  pendingActions: {
    display: 'flex',
    gap: '10px'
  },
  statusLabel: {
    fontSize: '1rem',
    background: 'var(--bg-main)',
    padding: '8px 16px',
    borderRadius: '8px',
    border: '1px solid var(--border-color)'
  },
  toast: {
    background: '#e8f5e9',
    color: '#2e7d32',
    padding: '10px 15px',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '600'
  },
  detailGrid: {
    display: 'grid',
    gridTemplateColumns: '2fr 1fr',
    gap: '30px',
    alignItems: 'flex-start'
  },
  leftCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '30px'
  },
  rightCol: {
    display: 'flex',
    flexDirection: 'column',
    gap: '30px',
    position: 'sticky',
    top: '100px'
  },
  sectionCard: {
    padding: '24px'
  },
  sectionTitle: {
    fontSize: '1.25rem',
    borderBottom: '2px solid var(--border-color)',
    paddingBottom: '8px',
    marginBottom: '20px',
    color: 'var(--primary-dark)'
  },
  grid2Col: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '12px 20px',
    fontSize: '1rem'
  },
  tableResponsive: {
    width: '100%',
    overflowX: 'auto'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left'
  },
  tableHeader: {
    background: 'var(--bg-main)',
    borderBottom: '2px solid var(--border-color)'
  },
  tableRow: {
    borderBottom: '1px solid var(--border-color)'
  },
  contactCell: {
    color: 'var(--primary)',
    fontWeight: '600'
  },
  galleryGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))',
    gap: '10px'
  },
  galleryThumbnail: {
    aspectRatio: '1',
    borderRadius: '8px',
    overflow: 'hidden',
    border: '1px solid var(--border-color)',
    position: 'relative'
  },
  galleryImg: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  photoTypeBadge: {
    position: 'absolute',
    bottom: '4px',
    right: '4px',
    background: 'rgba(0,0,0,0.6)',
    color: 'white',
    fontSize: '0.65rem',
    padding: '2px 4px',
    borderRadius: '3px'
  },
  noPhotos: {
    textAlign: 'center',
    color: 'var(--text-muted)',
    gridColumn: '1 / -1',
    padding: '20px 0'
  },
  contactCard: {
    padding: '24px',
    border: '2px solid var(--primary)'
  },
  contactContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px'
  },
  contactDetailText: {
    fontSize: '1.2rem',
    color: 'var(--primary-dark)'
  },
  contactNote: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)'
  },
  lockedContainer: {
    textAlign: 'center',
    padding: '10px 0'
  },
  lockIcon: {
    fontSize: '3rem',
    marginBottom: '10px'
  },
  lockText: {
    fontSize: '0.95rem',
    color: 'var(--text-muted)',
    marginBottom: '20px',
    lineHeight: '1.5'
  },
  upgradeBtn: {
    width: '100%',
    padding: '12px'
  },
  // Simple responsive layout
  '@media (max-width: 900px)': {
    detailGrid: {
      gridTemplateColumns: '1fr'
    },
    rightCol: {
      position: 'static'
    }
  }
};
