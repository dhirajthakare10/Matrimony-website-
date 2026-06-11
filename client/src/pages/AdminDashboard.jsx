import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { token } = useAuth();

  // Active Tab
  const [activeTab, setActiveTab] = useState('analytics'); // analytics, users, documents, photos, stories, ads

  // States
  const [analytics, setAnalytics] = useState(null);
  const [recentPayments, setRecentPayments] = useState([]);
  const [revenueByPlan, setRevenueByPlan] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [pendingPhotos, setPendingPhotos] = useState([]);
  const [pendingDocs, setPendingDocs] = useState([]);
  const [pendingStories, setPendingStories] = useState([]);
  const [adsList, setAdsList] = useState([]);

  // Ad creation states
  const [adTitle, setAdTitle] = useState('');
  const [adCategory, setAdCategory] = useState('Hall');
  const [adContact, setAdContact] = useState('');
  const [adImageUrl, setAdImageUrl] = useState('');
  const [adLinkUrl, setAdLinkUrl] = useState('');

  // Alerts
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');
  const [loading, setLoading] = useState(true);

  // Fetch admin dashboard details
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const headers = { 'Authorization': `Bearer ${token}` };

      // 1. Analytics
      const resAnal = await fetch('/api/admin/analytics', { headers });
      const dataAnal = await resAnal.json();
      if (dataAnal.success) {
        setAnalytics(dataAnal.analytics);
        setRecentPayments(dataAnal.recentPayments);
        setRevenueByPlan(dataAnal.revenueByPlan);
      }

      // 2. Users List
      const resUsers = await fetch('/api/admin/users', { headers });
      const dataUsers = await resUsers.json();
      if (dataUsers.success) setUsersList(dataUsers.users);

      // 3. Pending Documents
      const resDocs = await fetch('/api/admin/pending-documents', { headers });
      const dataDocs = await resDocs.json();
      if (dataDocs.success) setPendingDocs(dataDocs.documents);

      // 4. Pending Photos
      const resPhotos = await fetch('/api/admin/pending-photos', { headers });
      const dataPhotos = await resPhotos.json();
      if (dataPhotos.success) setPendingPhotos(dataPhotos.photos);

      // 5. Pending Stories
      const resStories = await fetch('/api/stories/pending', { headers });
      const dataStories = await resStories.json();
      if (dataStories.success) setPendingStories(dataStories.stories);

      // 6. Advertisements
      const resAds = await fetch('/api/ads/all', { headers });
      const dataAds = await resAds.json();
      if (dataAds.success) setAdsList(dataAds.ads);

    } catch (err) {
      console.error(err);
      setMessage('माहिती लोड करताना त्रुटी आली');
      setMessageType('error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Update User Status (Approve/Block/Unblock)
  const handleUserStatusUpdate = async (userId, status) => {
    setMessage('');
    try {
      const res = await fetch('/api/admin/user-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ userId, status })
      });
      const data = await res.json();
      if (data.success) {
        setMessage(data.message);
        setMessageType('success');
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update Photo Status
  const handlePhotoStatusUpdate = async (photoId, status) => {
    setMessage('');
    try {
      const res = await fetch('/api/admin/photo-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ photoId, status })
      });
      const data = await res.json();
      if (data.success) {
        setMessage(data.message);
        setMessageType('success');
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Update Document Status
  const handleDocStatusUpdate = async (docId, status) => {
    setMessage('');
    try {
      const res = await fetch('/api/admin/document-status', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ docId, status })
      });
      const data = await res.json();
      if (data.success) {
        setMessage(data.message);
        setMessageType('success');
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Moderate Story
  const handleStoryModeration = async (storyId, approve) => {
    setMessage('');
    try {
      const res = await fetch('/api/stories/approve', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ storyId, approve })
      });
      const data = await res.json();
      if (data.success) {
        setMessage(data.message);
        setMessageType('success');
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Create Ad
  const handleCreateAdSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    try {
      const res = await fetch('/api/ads', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          title: adTitle,
          category: adCategory,
          contact_number: adContact,
          image_url: adImageUrl,
          link_url: adLinkUrl
        })
      });
      const data = await res.json();
      if (data.success) {
        setMessage(data.message);
        setMessageType('success');
        setAdTitle('');
        setAdContact('');
        setAdImageUrl('');
        setAdLinkUrl('');
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Toggle Ad Active
  const handleToggleAd = async (adId, currentActive) => {
    try {
      const res = await fetch('/api/ads/toggle', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ adId, is_active: !currentActive })
      });
      const data = await res.json();
      if (data.success) {
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Ad
  const handleDeleteAd = async (adId) => {
    try {
      const res = await fetch(`/api/ads/${adId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      if (data.success) {
        setMessage(data.message);
        setMessageType('success');
        fetchDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Securely view document in a new tab
  const handleViewDocSecure = (filePath) => {
    // We fetch the document content with auth token and create an object URL to display securely in standard browser
    fetch(`/api/admin/documents/${filePath}`, {
      headers: { 'Authorization': `Bearer ${token}` }
    })
    .then(res => {
      if (res.status === 404) {
        alert('कागदपत्र फाईल सर्व्हरवर सापडली नाही');
        return;
      }
      return res.blob();
    })
    .then(blob => {
      if (!blob) return;
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
    })
    .catch(err => console.error(err));
  };

  return (
    <div className="container" style={styles.page}>
      
      <div style={styles.header}>
        <h1>⚙️ प्रशासक पॅनेल (Admin Dashboard)</h1>
        <p style={styles.subtitle}>सिस्टम व्यवस्थापन, वापरकर्ते मंजुरी, कागदपत्रे आणि जाहिरात नियंत्रणे.</p>
      </div>

      {message && (
        <div style={messageType === 'success' ? styles.successAlert : styles.errorAlert} className="animate-fade-in">
          {message}
        </div>
      )}

      {/* Tabs */}
      <div style={styles.tabBar}>
        <button onClick={() => setActiveTab('analytics')} style={activeTab === 'analytics' ? styles.activeTab : styles.tab}>📊 विश्लेषक & आकडेवारी</button>
        <button onClick={() => setActiveTab('users')} style={activeTab === 'users' ? styles.activeTab : styles.tab}>👤 वापरकर्ते व्यवस्थापन</button>
        <button onClick={() => setActiveTab('documents')} style={activeTab === 'documents' ? styles.activeTab : styles.tab}>🛡️ कागदपत्र पडताळणी ({pendingDocs.length})</button>
        <button onClick={() => setActiveTab('photos')} style={activeTab === 'photos' ? styles.activeTab : styles.tab}>📸 फोटो मंजुरी ({pendingPhotos.length})</button>
        <button onClick={() => setActiveTab('stories')} style={activeTab === 'stories' ? styles.activeTab : styles.tab}>💍 विवाह यशोगाथा ({pendingStories.length})</button>
        <button onClick={() => setActiveTab('ads')} style={activeTab === 'ads' ? styles.activeTab : styles.tab}>📢 जाहिरात व्यवस्थापन</button>
      </div>

      {/* Tab Contents */}
      {loading ? (
        <div style={styles.loading}>लोड होत आहे...</div>
      ) : (
        <div className="card" style={styles.contentCard}>
          
          {/* TAB 1: ANALYTICS */}
          {activeTab === 'analytics' && analytics && (
            <div className="animate-fade-in">
              <h3 style={styles.tabTitle}>सिस्टम अहवाल (Analytics Summary)</h3>
              
              <div style={styles.analyticsGrid}>
                <div style={{...styles.statBox, borderTop: '4px solid var(--primary)'}}>
                  <h4>एकूण युजर्स (Total Signups)</h4>
                  <p style={styles.statVal}>{analytics.totalUsers}</p>
                </div>
                <div style={{...styles.statBox, borderTop: '4px solid var(--gold)'}}>
                  <h4>प्रीमियम युजर्स (Premium Members)</h4>
                  <p style={styles.statVal}>{analytics.premiumUsers}</p>
                </div>
                <div style={{...styles.statBox, borderTop: '4px solid var(--saffron)'}}>
                  <h4>एकूण महसूल (Total Revenue)</h4>
                  <p style={styles.statVal}>₹{analytics.totalRevenue.toLocaleString('en-IN')}</p>
                </div>
                <div style={{...styles.statBox, borderTop: '4px solid #ef6c00'}}>
                  <h4>मंजुरीसाठी प्रलंबित</h4>
                  <p style={styles.statVal}>{analytics.pendingApproval}</p>
                </div>
              </div>

              <h4 style={styles.sectionHeading}>अलीकडील व्यवहार (Recent Transactions)</h4>
              <div style={styles.tableResponsive}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.tableHeader}>
                      <th>तारीख</th>
                      <th>मोबाईल</th>
                      <th>नाव</th>
                      <th>प्लॅन मुदत</th>
                      <th>रक्कम</th>
                      <th>पद्धत</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentPayments.map(pay => (
                      <tr key={pay.id} style={styles.tableRow}>
                        <td>{new Date(pay.created_at).toLocaleDateString('mr-IN')}</td>
                        <td>{pay.mobile}</td>
                        <td>{pay.full_name || 'N/A'}</td>
                        <td>{pay.plan_duration} महिने</td>
                        <td><strong>₹{pay.amount}</strong></td>
                        <td>{pay.payment_method}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 2: USER MANAGEMENT */}
          {activeTab === 'users' && (
            <div className="animate-fade-in">
              <h3 style={styles.tabTitle}>वापरकर्ते नियंत्रण (User Management)</h3>
              <div style={styles.tableResponsive}>
                <table style={styles.table}>
                  <thead>
                    <tr style={styles.tableHeader}>
                      <th>मोबाईल</th>
                      <th>पूर्ण नाव</th>
                      <th>लिंग</th>
                      <th>जात</th>
                      <th>स्थान</th>
                      <th>सदस्यता</th>
                      <th>स्थिती</th>
                      <th>कृती</th>
                    </tr>
                  </thead>
                  <tbody>
                    {usersList.map(u => (
                      <tr key={u.id} style={styles.tableRow}>
                        <td>{u.mobile}</td>
                        <td>{u.full_name || 'N/A'}</td>
                        <td>{u.gender || 'N/A'}</td>
                        <td>{u.caste || 'N/A'}</td>
                        <td>{u.district || 'N/A'}</td>
                        <td>
                          {u.is_premium === 1 ? (
                            <span style={styles.premiumTag}>Premium 👑</span>
                          ) : 'Free'}
                        </td>
                        <td>
                          <span style={u.status === 'blocked' ? styles.blockedText : styles.activeText}>
                            {u.status}
                          </span>
                        </td>
                        <td>
                          <div style={styles.actionGroup}>
                            {u.status !== 'blocked' ? (
                              <button onClick={() => handleUserStatusUpdate(u.id, 'blocked')} className="btn btn-outline" style={styles.blockBtn}>
                                ब्लॉक करा
                              </button>
                            ) : (
                              <button onClick={() => handleUserStatusUpdate(u.id, 'approved')} className="btn btn-primary" style={styles.approveBtn}>
                                अनब्लॉक करा
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: DOCUMENT VERIFICATION */}
          {activeTab === 'documents' && (
            <div className="animate-fade-in">
              <h3 style={styles.tabTitle}>कागदपत्र पडताळणी प्रलंबित यादी (Pending ID Validations)</h3>
              {pendingDocs.length === 0 ? (
                <p>पडताळणीसाठी कोणतेही दस्तऐवज प्रलंबित नाहीत.</p>
              ) : (
                <div style={styles.tableResponsive}>
                  <table style={styles.table}>
                    <thead>
                      <tr style={styles.tableHeader}>
                        <th>नाव</th>
                        <th>मोबाईल</th>
                        <th>प्रकार</th>
                        <th>फाईल</th>
                        <th>कृती</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pendingDocs.map(doc => (
                        <tr key={doc.id} style={styles.tableRow}>
                          <td>{doc.full_name}</td>
                          <td>{doc.mobile}</td>
                          <td><strong>{doc.doc_type}</strong></td>
                          <td>
                            <button onClick={() => handleViewDocSecure(doc.file_path)} className="btn btn-outline" style={styles.viewDocBtn}>
                              👁️ फाईल पहा (Secure View)
                            </button>
                          </td>
                          <td>
                            <div style={styles.actionBtnRow}>
                              <button onClick={() => handleDocStatusUpdate(doc.id, 'approved')} className="btn btn-primary" style={styles.miniBtn}>मंजूर करा</button>
                              <button onClick={() => handleDocStatusUpdate(doc.id, 'rejected')} className="btn btn-outline" style={styles.miniBtn}>नाकारा</button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {/* TAB 4: PHOTO APPROVALS */}
          {activeTab === 'photos' && (
            <div className="animate-fade-in">
              <h3 style={styles.tabTitle}>फोटो मंजुरी यादी (Photo Approval System)</h3>
              {pendingPhotos.length === 0 ? (
                <p>मंजुरीसाठी कोणतेही फोटो प्रलंबित नाहीत.</p>
              ) : (
                <div style={styles.photoApprovalGrid}>
                  {pendingPhotos.map(photo => (
                    <div key={photo.id} className="card" style={styles.photoApprovalCard}>
                      <img src={`/uploads/photos/${photo.file_path}`} alt="Pending approval" style={styles.pendingImg} />
                      <div style={styles.photoMeta}>
                        <h4>{photo.full_name}</h4>
                        <p>{photo.mobile}</p>
                        <p>प्रकार: <strong>{photo.photo_type}</strong></p>
                      </div>
                      <div style={styles.photoCardButtons}>
                        <button onClick={() => handlePhotoStatusUpdate(photo.id, 'approved')} className="btn btn-primary" style={styles.miniBtn}>मंजूर करा</button>
                        <button onClick={() => handlePhotoStatusUpdate(photo.id, 'rejected')} className="btn btn-outline" style={styles.miniBtn}>नाकारा</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SUCCESS STORIES MODERATION */}
          {activeTab === 'stories' && (
            <div className="animate-fade-in">
              <h3 style={styles.tabTitle}>यशोगाथा मंजुरी (Success Stories Moderator)</h3>
              {pendingStories.length === 0 ? (
                <p>मंजुरीसाठी नवीन यशोगाथा प्रलंबित नाहीत.</p>
              ) : (
                <div style={styles.storiesModeratorGrid}>
                  {pendingStories.map(story => (
                    <div key={story.id} className="card" style={styles.storyModCard}>
                      <h4>{story.bride_name} 🌸 {story.groom_name}</h4>
                      <p>तारीख: {story.marriage_date} | जिल्हा: {story.district}</p>
                      <p style={styles.storyTextContent}>"{story.story}"</p>
                      <div style={styles.storyActionRow}>
                        <button onClick={() => handleStoryModeration(story.id, true)} className="btn btn-primary" style={styles.miniBtn}>मंजूर करा</button>
                        <button onClick={() => handleStoryModeration(story.id, false)} className="btn btn-outline" style={styles.miniBtn}>काढून टाका</button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: ADVERTISEMENTS */}
          {activeTab === 'ads' && (
            <div className="animate-fade-in" style={styles.adsTab}>
              <div className="card" style={styles.createAdCard}>
                <h4>📢 नवीन जाहिरात जोडा (Create Advertisement)</h4>
                <form onSubmit={handleCreateAdSubmit} style={styles.adForm}>
                  <div className="form-group">
                    <label className="form-label">शीर्षक / नाव (Ad Title)</label>
                    <input type="text" className="form-control" placeholder="उदा. राधाकृष्ण मंगल कार्यालय" value={adTitle} onChange={(e) => setAdTitle(e.target.value)} required />
                  </div>
                  <div className="form-row">
                    <div className="form-group">
                      <label className="form-label">श्रेणी (Category)</label>
                      <select className="form-control" value={adCategory} onChange={(e) => setAdCategory(e.target.value)}>
                        <option value="Hall">मंगल कार्यालय (Marriage Hall)</option>
                        <option value="Caterer">केटरर्स (Catering Service)</option>
                        <option value="Photographer">फोटोग्राफर (Wedding Photographer)</option>
                        <option value="Decorator">डेकोरेटर (Decorator)</option>
                        <option value="Jewellery">ज्वेलरी शॉप (Jewellery)</option>
                        <option value="Clothing">कपड्यांचे दुकान (Clothing)</option>
                      </select>
                    </div>
                    <div className="form-group">
                      <label className="form-label">संपर्क क्रमांक (Contact)</label>
                      <input type="tel" className="form-control" placeholder="उदा. 98XXXXXXXX" value={adContact} onChange={(e) => setAdContact(e.target.value)} />
                    </div>
                  </div>
                  <div className="form-group">
                    <label className="form-label">प्रतिमा URL (Placeholder Image Url)</label>
                    <input type="text" className="form-control" placeholder="उदा. hall_ad.jpg" value={adImageUrl} onChange={(e) => setAdImageUrl(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">लिंक URL (Link URL)</label>
                    <input type="text" className="form-control" placeholder="उदा. https://www.hallname.com" value={adLinkUrl} onChange={(e) => setAdLinkUrl(e.target.value)} />
                  </div>
                  <button type="submit" className="btn btn-gold">प्रसिद्ध करा (Publish Ad)</button>
                </form>
              </div>

              <div style={styles.adListSection}>
                <h4>सक्रिय जाहिराती (Active Ads List)</h4>
                <div style={styles.tableResponsive}>
                  <table style={styles.table}>
                    <thead>
                      <tr style={styles.tableHeader}>
                        <th>शीर्षक</th>
                        <th>श्रेणी</th>
                        <th>संपर्क</th>
                        <th>स्थिती</th>
                        <th>कृती</th>
                      </tr>
                    </thead>
                    <tbody>
                      {adsList.map(ad => (
                        <tr key={ad.id} style={styles.tableRow}>
                          <td>{ad.title}</td>
                          <td>{ad.category}</td>
                          <td>{ad.contact_number || 'N/A'}</td>
                          <td>{ad.is_active === 1 ? 'Active' : 'Inactive'}</td>
                          <td>
                            <div style={styles.actionBtnRow}>
                              <button onClick={() => handleToggleAd(ad.id, ad.is_active === 1)} className="btn btn-primary" style={styles.miniBtn}>
                                {ad.is_active === 1 ? 'बंद करा' : 'सुरू करा'}
                              </button>
                              <button onClick={() => handleDeleteAd(ad.id)} className="btn btn-outline" style={styles.miniBtn}>
                                काढून टाका
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    paddingTop: '35px',
    paddingBottom: '60px',
    fontFamily: 'var(--font-marathi)'
  },
  header: {
    textAlign: 'center',
    marginBottom: '35px'
  },
  subtitle: {
    fontSize: '1.1rem',
    color: 'var(--text-muted)',
    marginTop: '4px'
  },
  tabBar: {
    display: 'flex',
    gap: '10px',
    borderBottom: '2px solid var(--border-color)',
    paddingBottom: '12px',
    marginBottom: '30px',
    flexWrap: 'wrap'
  },
  tab: {
    padding: '10px 20px',
    background: 'none',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '600',
    color: 'var(--text-muted)',
    cursor: 'pointer',
    fontFamily: 'var(--font-marathi)',
    transition: 'var(--transition)'
  },
  activeTab: {
    padding: '10px 20px',
    background: 'var(--primary)',
    border: 'none',
    borderRadius: '8px',
    fontSize: '0.95rem',
    fontWeight: '750',
    color: '#ffffff',
    cursor: 'pointer',
    fontFamily: 'var(--font-marathi)',
    boxShadow: '0 4px 10px rgba(158, 27, 50, 0.25)'
  },
  contentCard: {
    padding: '30px',
    background: '#ffffff',
    boxShadow: 'var(--shadow-sm)',
    border: '1px solid var(--border-color)'
  },
  tabTitle: {
    fontSize: '1.3rem',
    color: 'var(--primary-dark)',
    borderBottom: '2px solid var(--border-color)',
    paddingBottom: '8px',
    marginBottom: '25px'
  },
  loading: {
    textAlign: 'center',
    padding: '80px 0',
    fontSize: '1.2rem',
    color: 'var(--primary)'
  },
  errorAlert: {
    background: '#ffebee',
    color: '#c62828',
    padding: '12px 18px',
    borderRadius: '8px',
    marginBottom: '20px'
  },
  successAlert: {
    background: '#e8f5e9',
    color: '#2e7d32',
    padding: '12px 18px',
    borderRadius: '8px',
    marginBottom: '20px'
  },

  // Analytics tab
  analyticsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
    gap: '20px',
    marginBottom: '35px'
  },
  statBox: {
    background: 'var(--bg-main)',
    padding: '24px',
    borderRadius: '12px',
    boxShadow: 'var(--shadow-sm)',
    textAlign: 'center'
  },
  statVal: {
    fontSize: '2rem',
    fontWeight: '800',
    marginTop: '10px',
    color: 'var(--text-color)'
  },
  sectionHeading: {
    fontSize: '1.15rem',
    marginBottom: '15px',
    color: 'var(--primary-dark)'
  },

  // Tables
  tableResponsive: {
    width: '100%',
    overflowX: 'auto'
  },
  table: {
    width: '100%',
    borderCollapse: 'collapse',
    textAlign: 'left',
    fontSize: '0.95rem'
  },
  tableHeader: {
    background: 'var(--bg-main)',
    borderBottom: '2px solid var(--border-color)'
  },
  tableRow: {
    borderBottom: '1px solid var(--border-color)',
    transition: 'background 0.2s'
  },
  premiumTag: {
    background: 'linear-gradient(135deg, var(--gold), #f5d061)',
    color: '#2b2625',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: '700'
  },
  blockedText: {
    color: '#c62828',
    fontWeight: '600'
  },
  activeText: {
    color: '#2e7d32',
    fontWeight: '600'
  },
  actionGroup: {
    display: 'flex',
    gap: '8px'
  },
  blockBtn: {
    borderColor: '#c62828',
    color: '#c62828',
    padding: '6px 12px',
    fontSize: '0.85rem'
  },
  approveBtn: {
    padding: '6px 12px',
    fontSize: '0.85rem'
  },
  viewDocBtn: {
    padding: '6px 12px',
    fontSize: '0.85rem',
    borderColor: 'var(--saffron)',
    color: 'var(--saffron)'
  },
  miniBtn: {
    padding: '6px 12px',
    fontSize: '0.85rem',
    borderRadius: '6px'
  },
  actionBtnRow: {
    display: 'flex',
    gap: '8px'
  },

  // Photo tab
  photoApprovalGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '20px'
  },
  photoApprovalCard: {
    padding: '15px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '10px'
  },
  pendingImg: {
    width: '100%',
    height: '180px',
    objectFit: 'cover',
    borderRadius: '8px'
  },
  photoMeta: {
    textAlign: 'center',
    fontSize: '0.85rem'
  },
  photoCardButtons: {
    display: 'flex',
    gap: '8px',
    width: '100%',
    justifyContent: 'center'
  },

  // Success Stories Mod tab
  storiesModeratorGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
    gap: '20px'
  },
  storyModCard: {
    padding: '20px'
  },
  storyTextContent: {
    fontSize: '0.9rem',
    color: 'var(--text-muted)',
    fontStyle: 'italic',
    margin: '12px 0',
    lineHeight: '1.5'
  },
  storyActionRow: {
    display: 'flex',
    gap: '10px'
  },

  // Ads Tab
  adsTab: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 1.8fr',
    gap: '30px',
    alignItems: 'flex-start'
  },
  createAdCard: {
    padding: '24px'
  },
  adForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    marginTop: '15px'
  },
  adListSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  '@media (max-width: 800px)': {
    adsTab: {
      gridTemplateColumns: '1fr'
    }
  }
};
