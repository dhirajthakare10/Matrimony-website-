import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTranslation } from '../context/TranslationContext';
import ProfileCard from '../components/ProfileCard';

export default function Dashboard() {
  const { user, token, updateHasProfile, fetchUserProfile } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();

  // Active Tab state for completed profiles
  const [activeTab, setActiveTab] = useState('recommendations'); // recommendations, shortlist, interests, uploads, profile

  // Lists state
  const [recommendations, setRecommendations] = useState([]);
  const [shortlists, setShortlists] = useState([]);
  const [interestsReceived, setInterestsReceived] = useState([]);
  const [interestsSent, setInterestsSent] = useState([]);
  const [myProfileData, setMyProfileData] = useState(null);

  // General message alerts
  const [alertMsg, setAlertMsg] = useState('');
  const [alertType, setAlertType] = useState('success'); // success, error
  const [loadingLists, setLoadingLists] = useState(false);

  // WIZARD STATES (for profile creation)
  const [wizardStep, setWizardStep] = useState(1);
  const [fullName, setFullName] = useState('');
  const [gender, setGender] = useState('Female');
  const [dob, setDob] = useState('');
  const [age, setAge] = useState(24);
  const [height, setHeight] = useState(5.2);
  const [weight, setWeight] = useState('');
  const [bloodGroup, setBloodGroup] = useState('');
  const [maritalStatus, setMaritalStatus] = useState('Never Married');
  
  // Education & Job
  const [educationLevel, setEducationLevel] = useState('Graduate');
  const [collegeName, setCollegeName] = useState('');
  const [specialization, setSpecialization] = useState('');
  const [profession, setProfession] = useState('Software Engineer');
  const [companyName, setCompanyName] = useState('');
  const [jobPosition, setJobPosition] = useState('');
  const [annualIncome, setAnnualIncome] = useState('');

  // Family
  const [fatherName, setFatherName] = useState('');
  const [fatherProfession, setFatherProfession] = useState('');
  const [motherName, setMotherName] = useState('');
  const [motherProfession, setMotherProfession] = useState('');
  const [brothers, setBrothers] = useState(0);
  const [sisters, setSisters] = useState(0);
  const [familyType, setFamilyType] = useState('Nuclear');
  const [familyStatus, setFamilyStatus] = useState('Middle Class');

  // Relatives (dynamic list of objects)
  const [relatives, setRelatives] = useState([
    { relation_type: 'Mama', name: '', village: '', profession: '', contact_number: '' }
  ]);

  // Location & Religion
  const [religion, setReligion] = useState('Hindu');
  const [caste, setCaste] = useState('Maratha');
  const [subCaste, setSubCaste] = useState('');
  const [gotra, setGotra] = useState('');
  const [kuldaivat, setKuldaivat] = useState('');
  const [nativePlace, setNativePlace] = useState('');
  const [currentAddress, setCurrentAddress] = useState('');
  const [stateName, setStateName] = useState('Maharashtra');
  const [district, setDistrict] = useState('Pune');
  const [taluka, setTaluka] = useState('');
  const [bio, setBio] = useState('');

  // Document Upload files
  const [profilePhotoFile, setProfilePhotoFile] = useState(null);
  const [verificationDocFile, setVerificationDocFile] = useState(null);
  const [docType, setDocType] = useState('Aadhaar'); // Aadhaar, Caste, Education

  // Fetch dashboard lists
  const loadDashboardData = async () => {
    if (!user || !user.has_profile) return;
    setLoadingLists(true);
    try {
      // Load current user profile details
      const resMe = await fetch('/api/profiles/me', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataMe = await resMe.json();
      if (dataMe.has_profile) {
        setMyProfileData(dataMe);
        // Pre-fill wizard if they want to edit, but primary focus is dashboard display
      }

      // Load shortlists
      const resShort = await fetch('/api/interests/shortlist', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataShort = await resShort.json();
      if (dataShort.success) setShortlists(dataShort.shortlists);

      // Load Interests
      const resInt = await fetch('/api/interests', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataInt = await resInt.json();
      if (dataInt.success) {
        setInterestsReceived(dataInt.received);
        setInterestsSent(dataInt.sent);
      }

      // Load matched recommendations (opposite gender, matching caste or district)
      const oppositeGender = dataMe.profile ? (dataMe.profile.gender === 'Female' ? 'Male' : 'Female') : 'Male';
      const resRec = await fetch(`/api/profiles/search?gender=${oppositeGender}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataRec = await resRec.json();
      if (dataRec.success) {
        setRecommendations(dataRec.results);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingLists(false);
    }
  };

  useEffect(() => {
    if (user && user.has_profile) {
      loadDashboardData();
    }
  }, [user]);

  // Handle Relative Input Changes
  const handleRelativeChange = (index, field, value) => {
    const updated = [...relatives];
    updated[index][field] = value;
    setRelatives(updated);
  };

  const addRelativeRow = () => {
    setRelatives([...relatives, { relation_type: 'Mama', name: '', village: '', profession: '', contact_number: '' }]);
  };

  const removeRelativeRow = (index) => {
    const updated = relatives.filter((_, idx) => idx !== index);
    setRelatives(updated);
  };

  // Submit profile wizard
  const handleWizardSubmit = async (e) => {
    e.preventDefault();
    setAlertMsg('');

    const profilePayload = {
      full_name: fullName, gender, dob, age: parseInt(age), height: parseFloat(height),
      weight: weight ? parseFloat(weight) : null, blood_group: bloodGroup, marital_status: maritalStatus,
      religion, caste, sub_caste: subCaste, gotra, kuldaivat, native_place: nativePlace, current_address: currentAddress,
      state: stateName, district, taluka, education_level: educationLevel, college_name: collegeName, education_specialization: specialization,
      profession, company_name: companyName, job_position: jobPosition, annual_income: annualIncome ? parseFloat(annualIncome) : null,
      father_name: fatherName, father_profession: fatherProfession, mother_name: motherName, mother_profession: motherProfession,
      brothers_count: parseInt(brothers), sisters_count: parseInt(sisters), family_type: familyType, family_financial_status: familyStatus,
      bio, relatives
    };

    try {
      const res = await fetch('/api/profiles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(profilePayload)
      });
      const data = await res.json();
      
      if (data.success) {
        updateHasProfile(true, data.profileId);
        
        // Handle uploading photo/docs if selected
        if (profilePhotoFile) await uploadPhotoHandler();
        if (verificationDocFile) await uploadDocHandler();

        setAlertMsg('तुमची प्रोफाईल यशस्वीरित्या तयार केली आहे (Profile created successfully!)');
        setAlertType('success');
        
        // Reload dashboard
        fetchUserProfile();
      } else {
        setAlertMsg(data.message || 'त्रुटी आली');
        setAlertType('error');
      }
    } catch (err) {
      setAlertMsg('नोंदणी करताना तांत्रिक अडचण आली');
      setAlertType('error');
    }
  };

  // Upload Handlers
  const uploadPhotoHandler = async () => {
    if (!profilePhotoFile) return;
    const formData = new FormData();
    formData.append('photo', profilePhotoFile);
    formData.append('photo_type', 'profile');

    await fetch('/api/profiles/upload-photo', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });
  };

  const uploadDocHandler = async () => {
    if (!verificationDocFile) return;
    const formData = new FormData();
    formData.append('document', verificationDocFile);
    formData.append('doc_type', docType);

    await fetch('/api/profiles/upload-document', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${token}` },
      body: formData
    });
  };

  const handleDashboardDocUpload = async (e) => {
    e.preventDefault();
    if (!verificationDocFile) {
      setAlertMsg('कृपया फाईल निवडा');
      setAlertType('error');
      return;
    }
    setAlertMsg('');
    try {
      const formData = new FormData();
      formData.append('document', verificationDocFile);
      formData.append('doc_type', docType);

      const res = await fetch('/api/profiles/upload-document', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        setAlertMsg(data.message);
        setAlertType('success');
        setVerificationDocFile(null);
        loadDashboardData();
      } else {
        setAlertMsg(data.message);
        setAlertType('error');
      }
    } catch (err) {
      setAlertMsg('अपलोड अयशस्वी');
      setAlertType('error');
    }
  };

  const handleDashboardPhotoUpload = async (e) => {
    e.preventDefault();
    if (!profilePhotoFile) {
      setAlertMsg('कृपया फोटो फाईल निवडा');
      setAlertType('error');
      return;
    }
    setAlertMsg('');
    try {
      const formData = new FormData();
      formData.append('photo', profilePhotoFile);
      formData.append('photo_type', 'additional');

      const res = await fetch('/api/profiles/upload-photo', {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` },
        body: formData
      });
      const data = await res.json();
      if (data.success) {
        setAlertMsg(data.message);
        setAlertType('success');
        setProfilePhotoFile(null);
        loadDashboardData();
      } else {
        setAlertMsg(data.message);
        setAlertType('error');
      }
    } catch (err) {
      setAlertMsg('अपलोड अयशस्वी');
      setAlertType('error');
    }
  };

  const handleInterestResponse = async (senderId, action) => {
    try {
      const endpoint = action === 'accept' ? '/api/interests/accept' : '/api/interests/reject';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ senderUserId: senderId })
      });
      const data = await res.json();
      if (data.success) {
        setAlertMsg(data.message);
        setAlertType('success');
        loadDashboardData();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // RENDER WIZARD (if profile is not created)
  if (user && !user.has_profile) {
    return (
      <div className="container" style={styles.wizardPage}>
        <div className="card" style={styles.wizardCard}>
          <div style={styles.wizardProgress}>
            <div style={{...styles.progressBar, width: `${(wizardStep / 5) * 100}%`}}></div>
          </div>
          <div style={styles.stepIndicator}>
            पायरी (Step) {wizardStep} / ५
          </div>

          <h2 style={styles.wizardTitle}>
            {wizardStep === 1 && '१. वैयक्तिक माहिती (Personal Details)'}
            {wizardStep === 2 && '२. शिक्षण आणि व्यवसाय (Education & Job)'}
            {wizardStep === 3 && '३. कौटुंबिक आणि नातेवाईक माहिती (Family & Relatives)'}
            {wizardStep === 4 && '४. जात, धर्म आणि ठिकाण (Community & Location)'}
            {wizardStep === 5 && '५. फोटो आणि कागदपत्रे अपलोड (Verification Docs)'}
          </h2>

          {alertMsg && (
            <div style={alertType === 'success' ? styles.successAlert : styles.errorAlert}>
              {alertMsg}
            </div>
          )}

          <form onSubmit={handleWizardSubmit}>
            {/* STEP 1: Personal Details */}
            {wizardStep === 1 && (
              <div className="animate-fade-in" style={styles.formSection}>
                <div className="form-group">
                  <label className="form-label">{t('fullName')} *</label>
                  <input type="text" className="form-control" placeholder="उदा. राहुल संभाजी पाटील" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('gender')} *</label>
                    <select className="form-control" value={gender} onChange={(e) => setGender(e.target.value)}>
                      <option value="Female">स्त्री (Bride)</option>
                      <option value="Male">पुरुष (Groom)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('dob')} *</label>
                    <input type="date" className="form-control" value={dob} onChange={(e) => setDob(e.target.value)} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('age')} *</label>
                    <input type="number" className="form-control" value={age} onChange={(e) => setAge(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('height')} (फूट) *</label>
                    <input type="number" step="0.1" className="form-control" placeholder="उदा. 5.6" value={height} onChange={(e) => setHeight(e.target.value)} required />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('weight')} (किलो)</label>
                    <input type="number" className="form-control" placeholder="उदा. 65" value={weight} onChange={(e) => setWeight(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('bloodGroup')}</label>
                    <input type="text" className="form-control" placeholder="उदा. B+" value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('maritalStatus')} *</label>
                  <select className="form-control" value={maritalStatus} onChange={(e) => setMaritalStatus(e.target.value)}>
                    <option value="Never Married">अविवाहित (Never Married)</option>
                    <option value="Divorced">घटस्फोटित (Divorced)</option>
                    <option value="Widowed">विधूर/विधवा (Widowed)</option>
                  </select>
                </div>
              </div>
            )}

            {/* STEP 2: Education & Profession */}
            {wizardStep === 2 && (
              <div className="animate-fade-in" style={styles.formSection}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('education')} *</label>
                    <select className="form-control" value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)}>
                      <option value="Graduate">पदवीधर (Graduate)</option>
                      <option value="Post Graduate">पदव्युत्तर (Post Graduate)</option>
                      <option value="Doctorate">डॉक्टरेट (Doctorate)</option>
                      <option value="Under Graduate">बारावी / पदविका (Under Graduate)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">शाखा / विशेषीकरण (Specialization)</label>
                    <input type="text" className="form-control" placeholder="उदा. B.Tech Computer" value={specialization} onChange={(e) => setSpecialization(e.target.value)} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">कॉलेज / विद्यापीठाचे नाव</label>
                  <input type="text" className="form-control" placeholder="उदा. सीओईपी पुणे" value={collegeName} onChange={(e) => setCollegeName(e.target.value)} />
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('profession')} *</label>
                    <select className="form-control" value={profession} onChange={(e) => setProfession(e.target.value)}>
                      <option value="Software Engineer">सॉफ्टवेअर इंजिनिअर</option>
                      <option value="Government Employee">शासकीय नोकरी</option>
                      <option value="Business">व्यवसाय (Business)</option>
                      <option value="Doctor/Medical">डॉक्टर / वैद्यकीय</option>
                      <option value="Teacher/Professor">शिक्षक / प्राध्यापक</option>
                      <option value="Farmer/Agriculture">शेती / कृषी</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">नोकरीचे पद (Job Position)</label>
                    <input type="text" className="form-control" placeholder="उदा. सीनियर मॅनेजर" value={jobPosition} onChange={(e) => setJobPosition(e.target.value)} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">कंपनीचे नाव</label>
                    <input type="text" className="form-control" placeholder="उदा. टीसीएस" value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">वार्षिक उत्पन्न (Annual Income in Rs.)</label>
                    <input type="number" className="form-control" placeholder="उदा. 700000" value={annualIncome} onChange={(e) => setAnnualIncome(e.target.value)} />
                  </div>
                </div>
              </div>
            )}

            {/* STEP 3: Family & Relatives */}
            {wizardStep === 3 && (
              <div className="animate-fade-in" style={styles.formSection}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">वडिलांचे नाव *</label>
                    <input type="text" className="form-control" value={fatherName} onChange={(e) => setFatherName(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">वडिलांचा व्यवसाय</label>
                    <input type="text" className="form-control" value={fatherProfession} onChange={(e) => setFatherProfession(e.target.value)} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">आईचे नाव *</label>
                    <input type="text" className="form-control" value={motherName} onChange={(e) => setMotherName(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">आईचा व्यवसाय</label>
                    <input type="text" className="form-control" value={motherProfession} onChange={(e) => setMotherProfession(e.target.value)} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">भाऊंची संख्या</label>
                    <input type="number" className="form-control" value={brothers} onChange={(e) => setBrothers(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">बहिणींची संख्या</label>
                    <input type="number" className="form-control" value={sisters} onChange={(e) => setSisters(e.target.value)} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">कुटुंब प्रकार</label>
                    <select className="form-control" value={familyType} onChange={(e) => setFamilyType(e.target.value)}>
                      <option value="Nuclear">विभक्त (Nuclear)</option>
                      <option value="Joint">एकत्रित (Joint)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">कुटुंबाची आर्थिक स्थिती</label>
                    <select className="form-control" value={familyStatus} onChange={(e) => setFamilyStatus(e.target.value)}>
                      <option value="Middle Class">मध्यमवर्गीय (Middle Class)</option>
                      <option value="Upper Middle Class">उच्च मध्यमवर्गीय (Upper Middle Class)</option>
                      <option value="Rich">श्रीमंत (Rich)</option>
                    </select>
                  </div>
                </div>

                <div style={styles.relativesHeader}>
                  <h4 style={styles.relTitle}>{t('relativesInfo')} (मामा, काका इ.)</h4>
                  <button type="button" onClick={addRelativeRow} className="btn btn-outline" style={styles.addRelBtn}>
                    + नातेवाईक जोडा
                  </button>
                </div>

                {relatives.map((rel, idx) => (
                  <div key={idx} className="card" style={styles.relativeRowCard}>
                    <div style={styles.relativeFormRow}>
                      <select 
                        className="form-control"
                        value={rel.relation_type}
                        onChange={(e) => handleRelativeChange(idx, 'relation_type', e.target.value)}
                      >
                        <option value="Mama">मामा (Mama)</option>
                        <option value="Kaka">काका (Kaka)</option>
                        <option value="Aatya">आत्या (Aatya)</option>
                        <option value="Mavshi">मावशी (Mavshi)</option>
                        <option value="Other">इतर (Other)</option>
                      </select>

                      <input 
                        type="text" 
                        placeholder="नाव" 
                        className="form-control" 
                        value={rel.name} 
                        onChange={(e) => handleRelativeChange(idx, 'name', e.target.value)} 
                        required
                      />

                      <input 
                        type="text" 
                        placeholder="गाव" 
                        className="form-control" 
                        value={rel.village} 
                        onChange={(e) => handleRelativeChange(idx, 'village', e.target.value)} 
                      />

                      <input 
                        type="text" 
                        placeholder="व्यवसाय" 
                        className="form-control" 
                        value={rel.profession} 
                        onChange={(e) => handleRelativeChange(idx, 'profession', e.target.value)} 
                      />

                      <input 
                        type="tel" 
                        placeholder="मोबाईल" 
                        className="form-control" 
                        value={rel.contact_number} 
                        onChange={(e) => handleRelativeChange(idx, 'contact_number', e.target.value)} 
                      />

                      {relatives.length > 1 && (
                        <button type="button" onClick={() => removeRelativeRow(idx)} style={styles.removeRelBtn}>
                          ✗
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* STEP 4: Caste, Gotra & Location */}
            {wizardStep === 4 && (
              <div className="animate-fade-in" style={styles.formSection}>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('religion')} *</label>
                    <input type="text" className="form-control" value={religion} onChange={(e) => setReligion(e.target.value)} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('caste')} *</label>
                    <select className="form-control" value={caste} onChange={(e) => setCaste(e.target.value)}>
                      <option value="Maratha">मराठा (Maratha)</option>
                      <option value="Brahmin">ब्राह्मण (Brahmin)</option>
                      <option value="Chambhar">चर्मकार (Chambhar)</option>
                      <option value="Mali">माळी (Mali)</option>
                      <option value="Dhangar">धनगर (Dhangar)</option>
                      <option value="Kunbi">कुणबी (Kunbi)</option>
                    </select>
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('subCaste')}</label>
                    <input type="text" className="form-control" placeholder="उदा. ९६ कुळी" value={subCaste} onChange={(e) => setSubCaste(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('gotra')}</label>
                    <input type="text" className="form-control" placeholder="उदा. काश्यप" value={gotra} onChange={(e) => setGotra(e.target.value)} />
                  </div>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">{t('kuldaivat')}</label>
                    <input type="text" className="form-control" placeholder="उदा. जोतिबा" value={kuldaivat} onChange={(e) => setKuldaivat(e.target.value)} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">{t('nativePlace')} *</label>
                    <input type="text" className="form-control" placeholder="उदा. कराड, सातारा" value={nativePlace} onChange={(e) => setNativePlace(e.target.value)} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('currentAddress')} *</label>
                  <textarea className="form-control" rows="2" placeholder="सध्याचा रहिवासी पत्ता" value={currentAddress} onChange={(e) => setCurrentAddress(e.target.value)} required></textarea>
                </div>
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">जिल्हा (District) *</label>
                    <select className="form-control" value={district} onChange={(e) => setDistrict(e.target.value)}>
                      <option value="Pune">पुणे (Pune)</option>
                      <option value="Mumbai">मुंबई (Mumbai)</option>
                      <option value="Kolhapur">कोल्हापूर (Kolhapur)</option>
                      <option value="Nashik">नाशिक (Nashik)</option>
                      <option value="Nagpur">नागपूर (Nagpur)</option>
                      <option value="Satara">सातारा (Satara)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">तालुका (Taluka) *</label>
                    <input type="text" className="form-control" placeholder="उदा. हवेली" value={taluka} onChange={(e) => setTaluka(e.target.value)} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">{t('bio')}</label>
                  <textarea className="form-control" rows="3" placeholder="स्वत:बद्दल थोडक्यात सांगा (हौस, विचार इ.)" value={bio} onChange={(e) => setBio(e.target.value)}></textarea>
                </div>
              </div>
            )}

            {/* STEP 5: Verification Document uploads */}
            {wizardStep === 5 && (
              <div className="animate-fade-in" style={styles.formSection}>
                <div className="form-group" style={styles.fileUploadGroup}>
                  <label className="form-label">प्रोफाईल फोटो अपलोड करा (Profile Photo)</label>
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="form-control"
                    onChange={(e) => setProfilePhotoFile(e.target.files[0])}
                  />
                  <small style={styles.helpText}>हा फोटो तुमच्या प्रोफाईलवर इतर वापरकर्त्यांना दिसेल (अॅडमिन मंजुरीनंतर).</small>
                </div>

                <div className="card" style={styles.docVerifyBox}>
                  <h4 style={styles.docVerifyTitle}>🛡️ सरकारी पडताळणी कागदपत्रे (ID Document Verification)</h4>
                  <p style={styles.docVerifyDesc}>
                    तुमच्या प्रोफाईलवर <strong>'पडताळणीकृत' (Verified Badge)</strong> मिळवण्यासाठी तुमचे कागदपत्र अपलोड करा. हे कागदपत्रे गोपनीय ठेवले जातील आणि फक्त प्रशासक पाहू शकतील.
                  </p>

                  <div className="form-group">
                    <label className="form-label">कागदपत्र प्रकार (Document Type)</label>
                    <select className="form-control" value={docType} onChange={(e) => setDocType(e.target.value)}>
                      <option value="Aadhaar">आधार कार्ड (Aadhaar Card)</option>
                      <option value="Caste">जात प्रमाणपत्र (Caste Certificate)</option>
                      <option value="Education">शिक्षण प्रमाणपत्र (Education Certificate)</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label className="form-label">फाईल निवडा (Select File)</label>
                    <input 
                      type="file" 
                      accept=".pdf, image/*"
                      className="form-control"
                      onChange={(e) => setVerificationDocFile(e.target.files[0])}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Navigation buttons for wizard */}
            <div style={styles.wizardButtons}>
              {wizardStep > 1 && (
                <button type="button" onClick={() => setWizardStep(wizardStep - 1)} className="btn btn-outline" style={styles.stepBtn}>
                  ← मागे (Back)
                </button>
              )}

              {wizardStep < 5 ? (
                <button type="button" onClick={() => setWizardStep(wizardStep + 1)} className="btn btn-primary" style={styles.stepBtn}>
                  पुढील पायरी (Next) →
                </button>
              ) : (
                <button type="submit" className="btn btn-gold" style={styles.stepBtnSubmit}>
                  ✔️ प्रोफाईल जतन करा (Save Profile)
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    );
  }

  // RENDER COMPLETED USER DASHBOARD
  return (
    <div className="container" style={styles.dashboardPage}>
      
      {/* Welcome & Premium Summary */}
      <div className="card" style={styles.dashboardHeader}>
        <div>
          <h2>माझे खाते (My Dashboard)</h2>
          <p style={styles.greeting}>
            हॅलो, {myProfileData?.profile?.full_name || 'वापरकर्ता'} 
            {user?.is_premium === 1 ? (
              <span style={styles.headerPremiumBadge}>प्रीमियम सदस्य 👑</span>
            ) : (
              <span style={styles.headerFreeBadge}>मोफत सदस्य</span>
            )}
          </p>
        </div>

        {user?.is_premium !== 1 && (
          <Link to="/premium" className="btn btn-gold">
            👑 प्रीमियम व्हा (Go Premium)
          </Link>
        )}
      </div>

      {alertMsg && (
        <div style={alertType === 'success' ? styles.successAlert : styles.errorAlert} className="animate-fade-in">
          {alertMsg}
        </div>
      )}

      {/* Tabs Layout */}
      <div style={styles.tabLayout}>
        
        {/* Sidebar Tabs */}
        <aside style={styles.tabSidebar}>
          <button 
            onClick={() => setActiveTab('recommendations')} 
            style={activeTab === 'recommendations' ? styles.activeTabBtn : styles.tabBtn}
          >
            🎯 जोडीदार शिफारसी
          </button>
          <button 
            onClick={() => setActiveTab('shortlist')} 
            style={activeTab === 'shortlist' ? styles.activeTabBtn : styles.tabBtn}
          >
            ⭐ शॉर्टलिस्ट केलेले
          </button>
          <button 
            onClick={() => setActiveTab('interests')} 
            style={activeTab === 'interests' ? styles.activeTabBtn : styles.tabBtn}
          >
            ✉️ पसंती विनंत्या ({interestsReceived.length})
          </button>
          <button 
            onClick={() => setActiveTab('uploads')} 
            style={activeTab === 'uploads' ? styles.activeTabBtn : styles.tabBtn}
          >
            📤 कागदपत्रे आणि फोटो
          </button>
          <button 
            onClick={() => setActiveTab('profile')} 
            style={activeTab === 'profile' ? styles.activeTabBtn : styles.tabBtn}
          >
            👤 माझी प्रोफाईल
          </button>
        </aside>

        {/* Tab Content Display */}
        <main style={styles.tabContent}>
          
          {/* TAB 1: RECOMMENDATIONS */}
          {activeTab === 'recommendations' && (
            <div className="animate-fade-in">
              <h3 style={styles.tabTitle}>योग्य जोडीदार शिफारसी (Recommended Matches)</h3>
              {loadingLists ? (
                <div>लोड होत आहे...</div>
              ) : recommendations.length === 0 ? (
                <p>सध्या कोणतीही शिफारस नाही.</p>
              ) : (
                <div style={styles.dashGrid}>
                  {recommendations.map(p => (
                    <ProfileCard key={p.id} profile={p} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: SHORTLISTED */}
          {activeTab === 'shortlist' && (
            <div className="animate-fade-in">
              <h3 style={styles.tabTitle}>शॉर्टलिस्ट केलेल्या प्रोफाईल्स (Shortlisted Profiles)</h3>
              {shortlists.length === 0 ? (
                <p>तुम्ही अजून कोणत्याही प्रोफाईल शॉर्टलिस्ट केल्या नाहीत.</p>
              ) : (
                <div style={styles.dashGrid}>
                  {shortlists.map(p => (
                    <ProfileCard key={p.id} profile={p} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: INTERESTS */}
          {activeTab === 'interests' && (
            <div className="animate-fade-in" style={styles.interestsTab}>
              <div style={styles.interestsHalf}>
                <h3 style={styles.tabTitle}>आलेल्या पसंती विनंत्या (Received Requests)</h3>
                {interestsReceived.length === 0 ? (
                  <p>अजून कोणतीही विनंती आलेली नाही.</p>
                ) : (
                  <div style={styles.requestList}>
                    {interestsReceived.map(req => (
                      <div key={req.interest_id} className="card" style={styles.requestCard}>
                        <img 
                          src={req.profile_photo ? `/uploads/photos/${req.profile_photo}` : 'https://api.dicebear.com/7.x/adventurer/svg'} 
                          alt={req.full_name} 
                          style={styles.reqAvatar} 
                        />
                        <div style={styles.reqDetails}>
                          <h4>{req.full_name}</h4>
                          <p>{req.age} वर्षे | {req.district} | {req.caste}</p>
                          <span style={styles.statusBadge}>स्थिती: {req.status}</span>
                        </div>
                        {req.status === 'pending' && (
                          <div style={styles.reqButtons}>
                            <button onClick={() => handleInterestResponse(req.user_id, 'accept')} className="btn btn-primary" style={styles.reqBtnMini}>स्वीकारा</button>
                            <button onClick={() => handleInterestResponse(req.user_id, 'reject')} className="btn btn-outline" style={styles.reqBtnMini}>नाकारा</button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={styles.interestsHalf}>
                <h3 style={styles.tabTitle}>पाठवलेल्या पसंती विनंत्या (Sent Requests)</h3>
                {interestsSent.length === 0 ? (
                  <p>तुम्ही अजून कोणालाही विनंती पाठवली नाही.</p>
                ) : (
                  <div style={styles.requestList}>
                    {interestsSent.map(req => (
                      <div key={req.interest_id} className="card" style={styles.requestCard}>
                        <img 
                          src={req.profile_photo ? `/uploads/photos/${req.profile_photo}` : 'https://api.dicebear.com/7.x/adventurer/svg'} 
                          alt={req.full_name} 
                          style={styles.reqAvatar} 
                        />
                        <div style={styles.reqDetails}>
                          <h4>{req.full_name}</h4>
                          <p>{req.age} वर्षे | {req.district} | {req.caste}</p>
                          <span style={styles.statusBadge}>स्थिती: {req.status === 'pending' ? 'प्रलंबित (Pending)' : req.status}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 4: UPLOADS & PHOTO MANAGER */}
          {activeTab === 'uploads' && (
            <div className="animate-fade-in" style={styles.uploadsTab}>
              <div className="card" style={styles.uploadFormBox}>
                <h3 style={styles.tabTitle}>अतिरिक्त फोटो जोडा (Add Photos)</h3>
                <form onSubmit={handleDashboardPhotoUpload} style={styles.dashUploadForm}>
                  <div className="form-group">
                    <label className="form-label">फोटो निवडा (Profile or Additional)</label>
                    <input 
                      type="file" 
                      accept="image/*"
                      className="form-control"
                      onChange={(e) => setProfilePhotoFile(e.target.files[0])}
                    />
                  </div>
                  <button type="submit" className="btn btn-primary">📸 फोटो अपलोड करा</button>
                </form>
              </div>

              <div className="card" style={styles.uploadFormBox}>
                <h3 style={styles.tabTitle}>सरकारी ओळखपत्र अपलोड करा (Verify ID Badge)</h3>
                <form onSubmit={handleDashboardDocUpload} style={styles.dashUploadForm}>
                  <div className="form-group">
                    <label className="form-label">दस्तऐवज प्रकार</label>
                    <select className="form-control" value={docType} onChange={(e) => setDocType(e.target.value)}>
                      <option value="Aadhaar">आधार कार्ड (Aadhaar Card)</option>
                      <option value="Caste">जात प्रमाणपत्र (Caste Certificate)</option>
                      <option value="Education">शिक्षण प्रमाणपत्र (Education Certificate)</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">फाईल निवडा</label>
                    <input 
                      type="file" 
                      accept=".pdf, image/*"
                      className="form-control"
                      onChange={(e) => setVerificationDocFile(e.target.files[0])}
                    />
                  </div>
                  <button type="submit" className="btn btn-gold">🛡️ कागदपत्र अपलोड करा</button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 5: PROFILE VIEW SUMMARY */}
          {activeTab === 'profile' && myProfileData && (
            <div className="animate-fade-in" style={styles.myProfileTab}>
              <div style={styles.profileSummaryRow}>
                <img 
                  src={myProfileData.photos.find(p => p.photo_type === 'profile')?.file_path 
                    ? `/uploads/photos/${myProfileData.photos.find(p => p.photo_type === 'profile').file_path}` 
                    : 'https://api.dicebear.com/7.x/adventurer/svg'} 
                  alt="My profile" 
                  style={styles.myAvatar} 
                />
                <div>
                  <h3>{myProfileData.profile.full_name}</h3>
                  <p>वय: {myProfileData.profile.age} वर्षे | जात: {myProfileData.profile.caste} | ठिकाण: {myProfileData.profile.native_place}</p>
                  <p>शिक्षण: {myProfileData.profile.education_level} | व्यवसाय: {myProfileData.profile.profession}</p>
                </div>
              </div>
              <Link to={`/profile/${myProfileData.profile.id}`} className="btn btn-primary" style={styles.viewSelfBtn}>
                माझी सार्वजनिक प्रोफाईल पहा (View Public Profile)
              </Link>
            </div>
          )}

        </main>
      </div>
    </div>
  );
}

const styles = {
  wizardPage: {
    paddingTop: '40px',
    paddingBottom: '60px'
  },
  wizardCard: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '40px',
    background: '#ffffff',
    boxShadow: 'var(--shadow-lg)',
    border: '1px solid var(--border-color)',
    borderRadius: '20px'
  },
  wizardProgress: {
    height: '6px',
    background: 'var(--border-color)',
    borderRadius: '3px',
    overflow: 'hidden',
    marginBottom: '20px'
  },
  progressBar: {
    height: '100%',
    background: 'linear-gradient(90deg, var(--saffron), var(--primary))',
    transition: 'width 0.3s ease'
  },
  stepIndicator: {
    fontSize: '0.9rem',
    fontWeight: '700',
    color: 'var(--text-muted)',
    marginBottom: '10px'
  },
  wizardTitle: {
    fontSize: '1.4rem',
    color: 'var(--primary-dark)',
    marginBottom: '30px',
    fontFamily: 'var(--font-marathi)'
  },
  formSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '10px'
  },
  wizardButtons: {
    display: 'flex',
    justifyContent: 'space-between',
    marginTop: '40px',
    gap: '15px'
  },
  stepBtn: {
    padding: '12px 25px'
  },
  stepBtnSubmit: {
    padding: '12px 30px',
    marginLeft: 'auto'
  },
  relativesHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '30px',
    borderTop: '2px solid var(--border-color)',
    paddingTop: '20px',
    marginBottom: '15px'
  },
  relTitle: {
    fontSize: '1.1rem',
    color: 'var(--primary-dark)'
  },
  addRelBtn: {
    fontSize: '0.85rem',
    padding: '6px 12px'
  },
  relativeRowCard: {
    padding: '15px',
    marginBottom: '10px',
    border: '1px solid var(--border-color)',
    background: '#fffcf8'
  },
  relativeFormRow: {
    display: 'grid',
    gridTemplateColumns: '1.2fr 2fr 1.5fr 1.5fr 1.8fr auto',
    gap: '10px',
    alignItems: 'center'
  },
  removeRelBtn: {
    background: '#ffebee',
    color: '#c62828',
    border: '1px solid #ffcdd2',
    width: '32px',
    height: '32px',
    borderRadius: '50%',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 'bold'
  },
  docVerifyBox: {
    background: '#f6f9fc',
    border: '1px dashed #b0c4de',
    padding: '24px',
    marginTop: '20px'
  },
  docVerifyTitle: {
    fontSize: '1.1rem',
    color: '#2c3e50',
    marginBottom: '8px'
  },
  docVerifyDesc: {
    fontSize: '0.85rem',
    color: '#7f8c8d',
    marginBottom: '15px',
    lineHeight: '1.5'
  },
  helpText: {
    color: 'var(--text-muted)',
    fontSize: '0.8rem',
    marginTop: '4px'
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

  // Dashboard completed styles
  dashboardPage: {
    paddingTop: '35px',
    paddingBottom: '60px'
  },
  dashboardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: '24px 30px',
    background: 'linear-gradient(135deg, var(--primary), var(--primary-light))',
    color: 'white',
    borderRadius: '16px',
    marginBottom: '35px',
    boxShadow: 'var(--shadow-md)'
  },
  greeting: {
    fontSize: '1.1rem',
    marginTop: '4px',
    display: 'flex',
    alignItems: 'center',
    gap: '10px'
  },
  headerPremiumBadge: {
    background: 'linear-gradient(135deg, var(--gold), #f5d061)',
    color: '#2b2625',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '0.75rem',
    fontWeight: '700'
  },
  headerFreeBadge: {
    background: 'rgba(255,255,255,0.2)',
    color: 'white',
    padding: '2px 8px',
    borderRadius: '4px',
    fontSize: '0.75rem'
  },
  tabLayout: {
    display: 'grid',
    gridTemplateColumns: '250px 1fr',
    gap: '30px',
    alignItems: 'flex-start'
  },
  tabSidebar: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    background: '#ffffff',
    padding: '15px',
    borderRadius: '12px',
    border: '1px solid var(--border-color)',
    boxShadow: 'var(--shadow-sm)'
  },
  tabBtn: {
    width: '100%',
    padding: '12px 16px',
    background: 'none',
    border: 'none',
    borderRadius: '8px',
    textAlign: 'left',
    fontSize: '1rem',
    fontWeight: '600',
    color: 'var(--text-color)',
    cursor: 'pointer',
    transition: 'var(--transition)',
    fontFamily: 'var(--font-marathi)'
  },
  activeTabBtn: {
    width: '100%',
    padding: '12px 16px',
    background: '#fff0f2',
    border: 'none',
    borderRadius: '8px',
    textAlign: 'left',
    fontSize: '1rem',
    fontWeight: '700',
    color: 'var(--primary)',
    cursor: 'pointer',
    transition: 'var(--transition)',
    fontFamily: 'var(--font-marathi)',
    boxShadow: '0 2px 6px rgba(158, 27, 50, 0.1)'
  },
  tabContent: {
    background: '#ffffff',
    border: '1px solid var(--border-color)',
    borderRadius: '12px',
    padding: '30px',
    boxShadow: 'var(--shadow-sm)',
    minHeight: '400px'
  },
  tabTitle: {
    fontSize: '1.3rem',
    color: 'var(--primary-dark)',
    borderBottom: '2px solid var(--border-color)',
    paddingBottom: '10px',
    marginBottom: '25px'
  },
  dashGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
    gap: '20px'
  },
  interestsTab: {
    display: 'flex',
    gap: '30px',
    flexWrap: 'wrap'
  },
  interestsHalf: {
    flex: '1 1 300px'
  },
  requestList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px'
  },
  requestCard: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    padding: '15px',
    border: '1px solid var(--border-color)'
  },
  reqAvatar: {
    width: '60px',
    height: '60px',
    borderRadius: '8px',
    objectFit: 'cover'
  },
  reqDetails: {
    flexGrow: 1
  },
  statusBadge: {
    fontSize: '0.8rem',
    color: 'var(--text-muted)',
    display: 'block',
    marginTop: '4px'
  },
  reqButtons: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px'
  },
  reqBtnMini: {
    padding: '4px 10px',
    fontSize: '0.8rem',
    borderRadius: '4px'
  },
  uploadsTab: {
    display: 'flex',
    flexDirection: 'column',
    gap: '25px'
  },
  uploadFormBox: {
    padding: '20px',
    border: '1px dashed var(--border-color)'
  },
  dashUploadForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
    maxWidth: '450px'
  },
  myProfileTab: {
    textAlign: 'center',
    padding: '20px 0'
  },
  profileSummaryRow: {
    display: 'flex',
    gap: '20px',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: '30px',
    flexWrap: 'wrap'
  },
  myAvatar: {
    width: '100px',
    height: '100px',
    borderRadius: '50%',
    objectFit: 'cover',
    border: '2px solid var(--gold)'
  },
  viewSelfBtn: {
    padding: '12px 30px'
  }
};
