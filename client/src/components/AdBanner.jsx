import React, { useState, useEffect } from 'react';

export default function AdBanner() {
  const [ads, setAds] = useState([]);

  useEffect(() => {
    fetch('/api/ads')
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setAds(data.ads);
        }
      })
      .catch(err => console.error('Error fetching ads:', err));
  }, []);

  if (ads.length === 0) return null;

  return (
    <div style={styles.container}>
      <span style={styles.label}>प्रायोजित जाहिराती (Sponsored Advertisements)</span>
      <div style={styles.grid}>
        {ads.map(ad => (
          <a key={ad.id} href={ad.link_url} target="_blank" rel="noopener noreferrer" style={styles.card}>
            <div style={styles.categoryBadge}>{ad.category}</div>
            <div style={styles.content}>
              <h4 style={styles.title}>{ad.title}</h4>
              {ad.contact_number && <p style={styles.contact}>📞 {ad.contact_number}</p>}
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}

const styles = {
  container: {
    margin: '35px 0',
    padding: '20px',
    background: '#fffbf2',
    border: '1px dashed var(--gold)',
    borderRadius: '12px',
    boxShadow: 'var(--shadow-sm)'
  },
  label: {
    display: 'block',
    fontSize: '0.8rem',
    fontWeight: '700',
    color: 'var(--gold)',
    textTransform: 'uppercase',
    letterSpacing: '1px',
    marginBottom: '15px'
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '20px'
  },
  card: {
    display: 'flex',
    flexDirection: 'column',
    background: '#ffffff',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    padding: '15px',
    textDecoration: 'none',
    color: 'inherit',
    transition: 'transform 0.2s',
    cursor: 'pointer',
    position: 'relative',
    overflow: 'hidden'
  },
  categoryBadge: {
    position: 'absolute',
    top: '10px',
    right: '10px',
    background: 'var(--saffron)',
    color: '#ffffff',
    fontSize: '0.7rem',
    fontWeight: '600',
    padding: '2px 8px',
    borderRadius: '4px'
  },
  content: {
    marginTop: '15px'
  },
  title: {
    fontSize: '1rem',
    fontWeight: '700',
    color: 'var(--primary-dark)',
    marginBottom: '5px'
  },
  contact: {
    fontSize: '0.85rem',
    color: 'var(--text-muted)'
  }
};
