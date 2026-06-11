import React from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from '../context/TranslationContext';

export default function ProfileCard({ profile }) {
  const { t } = useTranslation();

  // Fallback avatars
  const avatarUrl = profile.gender === 'Female' 
    ? 'https://api.dicebear.com/7.x/adventurer/svg?seed=bride'
    : 'https://api.dicebear.com/7.x/adventurer/svg?seed=groom';

  const photoSrc = profile.profile_photo 
    ? `/uploads/photos/${profile.profile_photo}` 
    : avatarUrl;

  const isVerified = profile.is_aadhaar_verified === 1 || 
                     profile.is_caste_verified === 1 || 
                     profile.is_education_verified === 1;

  return (
    <div className={`card ${profile.is_premium === 1 ? 'card-premium' : ''}`} style={styles.card}>
      <div style={styles.imageContainer}>
        <img src={photoSrc} alt={profile.full_name} style={styles.image} />
        {profile.is_premium === 1 && (
          <span style={styles.premiumTag}>PREMIUM 👑</span>
        )}
      </div>

      <div style={styles.details}>
        <div style={styles.header}>
          <h3 style={styles.name}>{profile.full_name}</h3>
          {isVerified && (
            <span className="badge-verified" title={t('verifiedBadge')}>
              ✓ {t('verifiedBadge')}
            </span>
          )}
        </div>

        <p style={styles.info}>
          <strong>{profile.age}</strong> वर्षे | <strong>{profile.height}</strong> फूट
        </p>

        <div style={styles.tagGrid}>
          <span style={styles.tag}>📍 {profile.district}</span>
          <span style={styles.tag}>🕉️ {profile.caste} {profile.sub_caste ? `(${profile.sub_caste})` : ''}</span>
          <span style={styles.tag}>🎓 {profile.education_level}</span>
          <span style={styles.tag}>💼 {profile.profession}</span>
        </div>

        <div style={styles.badgeRow}>
          {profile.is_aadhaar_verified === 1 && <span style={styles.miniBadge} title={t('aadhaarVerified')}>🆔</span>}
          {profile.is_caste_verified === 1 && <span style={styles.miniBadge} title={t('casteVerified')}>📜</span>}
          {profile.is_education_verified === 1 && <span style={styles.miniBadge} title={t('educationVerified')}>🎓</span>}
          {profile.is_profession_verified === 1 && <span style={styles.miniBadge} title={t('professionVerified')}>💼</span>}
        </div>

        <Link to={`/profile/${profile.id}`} className="btn btn-primary" style={styles.viewBtn}>
          {t('viewDetails')}
        </Link>
      </div>
    </div>
  );
}

const styles = {
  card: {
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    padding: 0,
    background: '#ffffff',
    height: '100%'
  },
  imageContainer: {
    width: '100%',
    height: '240px',
    backgroundColor: '#eae3e2',
    position: 'relative'
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'cover'
  },
  premiumTag: {
    position: 'absolute',
    bottom: '10px',
    left: '10px',
    background: 'linear-gradient(135deg, var(--gold), #f5d061)',
    color: '#2b2625',
    fontWeight: '700',
    fontSize: '0.75rem',
    padding: '4px 8px',
    borderRadius: '4px',
    boxShadow: '0 2px 4px rgba(0,0,0,0.15)'
  },
  details: {
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    flexGrow: 1
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '8px',
    gap: '10px'
  },
  name: {
    fontSize: '1.2rem',
    fontWeight: '700',
    color: 'var(--primary-dark)',
    lineHeight: '1.3'
  },
  info: {
    fontSize: '0.95rem',
    color: 'var(--text-muted)',
    marginBottom: '12px'
  },
  tagGrid: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    marginBottom: '15px'
  },
  tag: {
    fontSize: '0.85rem',
    color: 'var(--text-color)',
    background: 'var(--bg-main)',
    padding: '4px 8px',
    borderRadius: '6px',
    width: 'fit-content'
  },
  badgeRow: {
    display: 'flex',
    gap: '6px',
    marginBottom: '20px'
  },
  miniBadge: {
    fontSize: '1.1rem',
    background: '#fcfaf5',
    width: '28px',
    height: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: '50%',
    border: '1px solid var(--border-color)',
    cursor: 'help'
  },
  viewBtn: {
    marginTop: 'auto',
    width: '100%',
    fontSize: '1rem'
  }
};
