import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/TranslationContext';

export default function Premium() {
  const { token, user, fetchUserProfile } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  const [selectedPlan, setSelectedPlan] = useState(null); // { name, price, duration }
  const [paymentMethod, setPaymentMethod] = useState('UPI'); // UPI, CARD, NETBANKING
  const [upiId, setUpiId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  const [isProcessing, setIsProcessing] = useState(false);
  const [successData, setSuccessData] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');

  const plans = [
    { id: 1, name: t('plan1Month').split(' - ')[0], duration: 1, price: 999, originalPrice: 1499, popular: false },
    { id: 2, name: t('plan3Months').split(' - ')[0], duration: 3, price: 2499, originalPrice: 3499, popular: true },
    { id: 3, name: t('plan6Months').split(' - ')[0], duration: 6, price: 3999, originalPrice: 5999, popular: false },
    { id: 4, name: t('plan12Months').split(' - ')[0], duration: 12, price: 5999, originalPrice: 9999, popular: false }
  ];

  const handleSelectPlan = (plan) => {
    if (!user) {
      navigate('/login');
      return;
    }
    setSelectedPlan(plan);
    setSuccessData(null);
    setErrorMsg('');
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    setIsProcessing(true);
    setErrorMsg('');

    try {
      const res = await fetch('/api/payments/charge', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: selectedPlan.price,
          planDuration: selectedPlan.duration,
          paymentMethod
        })
      });
      const data = await res.json();
      setIsProcessing(false);

      if (data.success) {
        setSuccessData(data);
        fetchUserProfile(); // Reload profile status in context
      } else {
        setErrorMsg(data.message || 'पेमेंट नाकारले गेले');
      }
    } catch (err) {
      setIsProcessing(false);
      setErrorMsg('तांत्रीक बिघाड झाला, कृपया पुन्हा प्रयत्न करा');
    }
  };

  return (
    <div className="container" style={styles.page}>
      
      {/* Header section */}
      <div style={styles.header}>
        <h1 style={styles.title}>👑 {t('membershipTitle')}</h1>
        <p style={styles.subtitle}>{t('membershipSubtitle')}</p>
      </div>

      {/* Benefits grid */}
      <div style={styles.benefitsGrid}>
        <div className="card" style={styles.benefitCard}>
          <span style={styles.benefitIcon}>📞</span>
          <h4>थेट संपर्क (Direct Contacts)</h4>
          <p>स्थळांचा मोबाईल नंबर आणि नातेवाईकांचे संपर्क क्रमांक थेट पहा.</p>
        </div>
        <div className="card" style={styles.benefitCard}>
          <span style={styles.benefitIcon}>🔍</span>
          <h4>प्रगत फिल्टर (Advanced Search)</h4>
          <p>वय, उंची, उत्पन्न, शिक्षण, नोकरी आणि पोटजातीनुसार सुलभ शोध.</p>
        </div>
        <div className="card" style={styles.benefitCard}>
          <span style={styles.benefitIcon}>⭐</span>
          <h4>featured प्रोफाईल (Priority Listing)</h4>
          <p>तुमचे नाव शोध परिणामांमध्ये सर्वांत वर दिसेल जेणेकरून अधिक प्रतिसाद मिळतील.</p>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div style={styles.pricingGrid}>
        {plans.map(plan => (
          <div 
            key={plan.id} 
            className={`card ${plan.popular ? 'card-premium' : ''}`} 
            style={plan.popular ? {...styles.planCard, ...styles.popularCard} : styles.planCard}
          >
            {plan.popular && <div style={styles.popularBadge}>सर्वाधिक पसंती (Popular)</div>}
            <h3 style={styles.planName}>{plan.name}</h3>
            
            <div style={styles.priceContainer}>
              <span style={styles.priceSymbol}>₹</span>
              <span style={styles.priceVal}>{plan.price.toLocaleString('en-IN')}</span>
              <span style={styles.originalPrice}>₹{plan.originalPrice}</span>
            </div>
            
            <ul style={styles.planFeatures}>
              <li>✓ संपर्क क्रमांक मिळवा</li>
              <li>✓ अमर्यादित प्रोफाईल पहा</li>
              <li>✓ प्राधान्य शोध लिस्टिंग</li>
              <li>✓ प्रगत फिल्टर अनलॉक</li>
            </ul>

            <button onClick={() => handleSelectPlan(plan)} className="btn btn-primary" style={styles.selectBtn}>
              {t('buyNow')}
            </button>
          </div>
        ))}
      </div>

      {/* Checkout Modal / Overlay */}
      {selectedPlan && (
        <div style={styles.modalOverlay}>
          <div className="card" style={styles.modalCard}>
            <button onClick={() => setSelectedPlan(null)} style={styles.closeBtn}>✗</button>
            
            {!successData ? (
              // Payment form
              <div>
                <h3 style={styles.modalTitle}>सुरक्षित पेमेंट गेटवे (Secure Checkout)</h3>
                <p style={styles.orderSummary}>
                  ऑर्डर: <strong>{selectedPlan.name}</strong> - <strong>₹{selectedPlan.price}</strong>
                </p>

                {errorMsg && <div style={styles.errorAlert}>{errorMsg}</div>}

                <form onSubmit={handleCheckoutSubmit}>
                  {/* Select Payment Method */}
                  <div className="form-group">
                    <label className="form-label">पेमेंट पद्धत निवडा (Method)</label>
                    <div style={styles.paymentMethodRow}>
                      <button 
                        type="button" 
                        onClick={() => setPaymentMethod('UPI')} 
                        style={paymentMethod === 'UPI' ? styles.activeMethodBtn : styles.methodBtn}
                      >
                        UPI (GPAY / PhonePe)
                      </button>
                      <button 
                        type="button" 
                        onClick={() => setPaymentMethod('CARD')} 
                        style={paymentMethod === 'CARD' ? styles.activeMethodBtn : styles.methodBtn}
                      >
                        डेबिट/क्रेडिट कार्ड (Card)
                      </button>
                    </div>
                  </div>

                  {paymentMethod === 'UPI' ? (
                    <div className="form-group animate-fade-in">
                      <label className="form-label">UPI आयडी (उदा. user@okhdfcbank)</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="तुमचा युपीआय आयडी लिहा" 
                        value={upiId}
                        onChange={(e) => setUpiId(e.target.value)}
                        required
                      />
                      <div style={styles.qrSimulator}>
                        <div style={styles.qrCode}>QR</div>
                        <p style={styles.qrText}>तुमच्या मोबाईल मधील कोणत्याही युपीआय अॅपद्वारे हा मॉक क्यूआर स्कॅन करा.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="animate-fade-in">
                      <div className="form-group">
                        <label className="form-label">कार्ड क्रमांक (Card Number)</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          placeholder="XXXX XXXX XXXX XXXX" 
                          maxLength="16"
                          value={cardNumber}
                          onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, ''))}
                          required
                        />
                      </div>
                      <div className="form-row">
                        <div className="form-group">
                          <label className="form-label">कालबाह्यता (Expiry)</label>
                          <input 
                            type="text" 
                            className="form-control" 
                            placeholder="MM/YY" 
                            maxLength="5"
                            value={cardExpiry}
                            onChange={(e) => setCardExpiry(e.target.value)}
                            required
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">CVV</label>
                          <input 
                            type="password" 
                            className="form-control" 
                            placeholder="***" 
                            maxLength="3"
                            value={cardCvv}
                            onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                            required
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <button type="submit" disabled={isProcessing} className="btn btn-gold" style={styles.payBtn}>
                    {isProcessing ? 'व्यवहार प्रक्रिया सुरू आहे...' : `भरणा करा (Pay ₹${selectedPlan.price})`}
                  </button>
                </form>
              </div>
            ) : (
              // Payment Successful
              <div style={styles.successBox} className="animate-fade-in">
                <div style={styles.successIcon}>🎉</div>
                <h3 style={styles.successTitle}>पेमेंट यशस्वी झाले! (Payment Successful)</h3>
                <p style={styles.successText}>
                  अभिनंदन! तुमचे प्रीमियम खाते सक्रिय केले गेले आहे.
                </p>
                <div style={styles.receipt}>
                  <p><strong>ट्रान्झॅक्शन आयडी:</strong> {successData.transactionId}</p>
                  <p><strong>कालबाह्यता तारीख:</strong> {new Date(successData.expiryDate).toLocaleDateString('mr-IN')}</p>
                </div>
                <button onClick={() => { setSelectedPlan(null); navigate('/search'); }} className="btn btn-primary" style={styles.closeSuccessBtn}>
                  शोधण्यास सुरुवात करा
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

const styles = {
  page: {
    paddingTop: '40px',
    paddingBottom: '60px',
    fontFamily: 'var(--font-marathi)'
  },
  header: {
    textAlign: 'center',
    marginBottom: '40px'
  },
  title: {
    fontSize: '2rem',
    color: 'var(--primary-dark)',
    marginBottom: '10px'
  },
  subtitle: {
    fontSize: '1.1rem',
    color: 'var(--text-muted)'
  },
  benefitsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
    gap: '25px',
    marginBottom: '50px'
  },
  benefitCard: {
    textAlign: 'center',
    padding: '30px'
  },
  benefitIcon: {
    fontSize: '2.5rem',
    display: 'block',
    marginBottom: '15px'
  },
  pricingGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
    gap: '30px'
  },
  planCard: {
    padding: '30px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    textAlign: 'center',
    background: '#ffffff',
    border: '1px solid var(--border-color)',
    borderRadius: '16px'
  },
  popularCard: {
    border: '2px solid var(--gold)',
    boxShadow: 'var(--shadow-md)',
    transform: 'scale(1.03)',
    position: 'relative'
  },
  popularBadge: {
    position: 'absolute',
    top: '12px',
    background: 'var(--gold)',
    color: 'white',
    fontSize: '0.75rem',
    fontWeight: '700',
    padding: '3px 10px',
    borderRadius: '4px'
  },
  planName: {
    fontSize: '1.25rem',
    color: 'var(--primary-dark)',
    marginBottom: '15px',
    marginTop: '10px'
  },
  priceContainer: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '5px',
    marginBottom: '20px'
  },
  priceSymbol: {
    fontSize: '1.5rem',
    fontWeight: '700',
    color: 'var(--text-color)'
  },
  priceVal: {
    fontSize: '2.5rem',
    fontWeight: '800',
    color: 'var(--text-color)',
    lineHeight: '1'
  },
  originalPrice: {
    fontSize: '1rem',
    textDecoration: 'line-through',
    color: 'var(--text-muted)',
    marginLeft: '5px'
  },
  planFeatures: {
    listStyle: 'none',
    display: 'flex',
    flexDirection: 'column',
    gap: '10px',
    fontSize: '0.95rem',
    color: 'var(--text-muted)',
    marginBottom: '30px',
    textAlign: 'left',
    width: '100%'
  },
  selectBtn: {
    width: '100%',
    padding: '12px',
    marginTop: 'auto'
  },

  // Modal checkout styling
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0,0,0,0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
    padding: '20px'
  },
  modalCard: {
    width: '100%',
    maxWidth: '480px',
    background: '#ffffff',
    padding: '30px',
    borderRadius: '16px',
    position: 'relative',
    boxShadow: 'var(--shadow-lg)',
    border: '1px solid var(--border-color)'
  },
  closeBtn: {
    position: 'absolute',
    top: '15px',
    right: '15px',
    background: 'none',
    border: 'none',
    fontSize: '1.5rem',
    cursor: 'pointer',
    color: 'var(--text-muted)'
  },
  modalTitle: {
    fontSize: '1.3rem',
    color: 'var(--primary-dark)',
    marginBottom: '8px'
  },
  orderSummary: {
    background: 'var(--bg-main)',
    padding: '10px 15px',
    borderRadius: '8px',
    fontSize: '0.95rem',
    marginBottom: '20px'
  },
  paymentMethodRow: {
    display: 'flex',
    gap: '10px',
    marginTop: '5px'
  },
  methodBtn: {
    flex: 1,
    padding: '10px',
    background: 'none',
    border: '1px solid var(--border-color)',
    borderRadius: '8px',
    fontWeight: '600',
    cursor: 'pointer',
    fontFamily: 'var(--font-marathi)',
    fontSize: '0.85rem'
  },
  activeMethodBtn: {
    flex: 1,
    padding: '10px',
    background: '#fff0f2',
    border: '2px solid var(--primary)',
    color: 'var(--primary)',
    borderRadius: '8px',
    fontWeight: '700',
    cursor: 'pointer',
    fontFamily: 'var(--font-marathi)',
    fontSize: '0.85rem'
  },
  qrSimulator: {
    background: '#fcf8f2',
    border: '1px dashed var(--gold)',
    borderRadius: '8px',
    padding: '15px',
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    marginTop: '15px'
  },
  qrCode: {
    width: '60px',
    height: '60px',
    background: '#000000',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold',
    borderRadius: '6px'
  },
  qrText: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    lineHeight: '1.4'
  },
  payBtn: {
    width: '100%',
    padding: '12px',
    fontSize: '1.1rem',
    marginTop: '20px'
  },
  errorAlert: {
    background: '#ffebee',
    color: '#c62828',
    padding: '10px 15px',
    borderRadius: '8px',
    fontSize: '0.9rem',
    marginBottom: '15px'
  },

  // Success Box
  successBox: {
    textAlign: 'center',
    padding: '20px 0'
  },
  successIcon: {
    fontSize: '4rem',
    marginBottom: '15px'
  },
  successTitle: {
    fontSize: '1.5rem',
    color: '#2e7d32',
    marginBottom: '10px'
  },
  successText: {
    fontSize: '1rem',
    color: 'var(--text-color)',
    marginBottom: '20px'
  },
  receipt: {
    background: 'var(--bg-main)',
    padding: '15px',
    borderRadius: '8px',
    textAlign: 'left',
    fontSize: '0.9rem',
    lineHeight: '1.6',
    marginBottom: '25px',
    border: '1px solid var(--border-color)'
  },
  closeSuccessBtn: {
    width: '100%',
    padding: '12px'
  }
};
