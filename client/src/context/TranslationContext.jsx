import React, { createContext, useState, useContext } from 'react';

const TranslationContext = createContext();

const translations = {
  mr: {
    // Nav
    home: 'मुख्यपृष्ठ',
    findMatches: 'जोडीदार शोधा',
    premium: 'प्रीमियम सेवा',
    dashboard: 'माझे खाते',
    admin: 'प्रशासक',
    login: 'लॉगिन',
    register: 'नोंदणी',
    logout: 'बाहेर पडा',
    languageToggle: 'English',

    // Hero
    heroTitle: 'महाराष्ट्रातील विश्वसनीय विवाह संस्था',
    heroSubtitle: 'तुमच्या संस्कृती, जात आणि कुटुंबाशी जुळणारे योग्य स्थळ शोधा.',
    quickSearchGroom: 'वर पाहिजे (Groom)',
    quickSearchBride: 'वधू पाहिजे (Bride)',
    quickSearchCaste: 'जात निवडा',
    quickSearchDistrict: 'जिल्हा निवडा',
    searchNow: 'शोधा',

    // How It Works
    howItWorks: 'हे कसे कार्य करते?',
    step1Title: 'खाते बनवा',
    step1Desc: 'तुमची मूलभूत माहिती भरून मोफत नोंदणी करा.',
    step2Title: 'कागदपत्रे अपलोड करा',
    step2Desc: 'सुरक्षित पडताळणीसाठी आधार/जात प्रमाणपत्र अपलोड करा.',
    step3Title: 'जोडीदार निवडा',
    step3Desc: 'फिल्टर्स वापरून योग्य स्थळे शोधा आणि संपर्क साधा.',

    // Badges & Labels
    verifiedBadge: 'पडताळणीकृत',
    mobileVerified: 'मोबाईल पडताळणीकृत',
    aadhaarVerified: 'आधार पडताळणीकृत',
    educationVerified: 'शिक्षण पडताळणीकृत',
    professionVerified: 'नोकरी पडताळणीकृत',
    casteVerified: 'जात पडताळणीकृत',
    unverified: 'अपडताळणीकृत',

    // Search Page
    searchFilters: 'प्रगत फिल्टर',
    ageRange: 'वय गट',
    heightRange: 'उंची (फूट)',
    religion: 'धर्म',
    caste: 'जात',
    subCaste: 'पोटजात',
    maritalStatus: 'वैवाहिक स्थिती',
    district: 'जिल्हा',
    education: 'शिक्षण',
    profession: 'व्यवसाय',
    annualIncome: 'वार्षिक उत्पन्न (रु.)',
    verifiedOnly: 'फक्त पडताळणीकृत प्रोफाईल',
    noMatches: 'कोणतेही स्थळ आढळले नाही. कृपया फिल्टर बदला.',

    // Actions
    sendInterest: 'रस दाखवा (Express Interest)',
    interestSent: 'विनंती पाठवली',
    accept: 'स्वीकारा',
    reject: 'नाकारा',
    shortlist: 'शॉर्टलिस्ट करा',
    shortlisted: 'शॉर्टलिस्टेड',
    viewDetails: 'माहिती पहा',
    contactDetails: 'संपर्क तपशील',
    upgradeToView: 'संपर्क क्रमांक पाहण्यासाठी प्रीमियम मेंबर व्हा',

    // Profile Form Sections
    personalInfo: 'वैयक्तिक माहिती',
    eduProfInfo: 'शिक्षण आणि नोकरी',
    familyInfo: 'कौटुंबिक माहिती',
    relativesInfo: 'नातेवाईक माहिती',
    communityLocation: 'जात आणि ठिकाण',
    documentsUpload: 'कागदपत्रे आणि फोटो',

    fullName: 'पूर्ण नाव',
    gender: 'लिंग',
    dob: 'जन्म तारीख',
    age: 'वय',
    height: 'उंची',
    weight: 'वजन',
    bloodGroup: 'रक्त गट',
    nativePlace: 'मूळ गाव',
    currentAddress: 'सध्याचा पत्ता',
    fatherName: 'वडिलांचे नाव',
    fatherProfession: 'वडिलांचा व्यवसाय',
    motherName: 'आईचे नाव',
    motherProfession: 'आईचा व्यवसाय',
    brothers: 'भाऊ',
    sisters: 'बहीण',
    familyType: 'कुटुंब प्रकार',
    familyFinancialStatus: 'कौटुंबिक आर्थिक स्थिती',
    gotra: 'गोत्र',
    kuldaivat: 'कुलदैवत',
    taluka: 'तालुका',
    village: 'गाव',
    bio: 'परिचय (Bio)',

    // Relatives Form Labels
    relativeRelation: 'नाते',
    relativeName: 'नातेवाईकाचे नाव',
    relativeVillage: 'नातेवाईकाचे गाव',
    relativeProfession: 'व्यवसाय',
    relativeContact: 'संपर्क क्रमांक',
    addRelative: 'नातेवाईक जोडा',

    // Success Stories
    successStoriesTitle: 'यशस्वी विवाह गाथा',
    successStoriesSubtitle: 'या पोर्टलच्या माध्यमातून जुळलेली आनंदी कुटुंबे.',
    submitStory: 'तुमची यशोगाथा शेअर करा',
    brideName: 'वधूचे नाव',
    groomName: 'वराचे नाव',
    marriageDate: 'विवाह तारीख',
    storyText: 'तुमचा अनुभव',

    // Membership Plans
    membershipTitle: 'प्रीमियम मेंबरशिप प्लॅन्स',
    membershipSubtitle: 'आजच प्रीमियम मेंबर व्हा आणि थेट संपर्क क्रमांक मिळवा.',
    freePlan: 'मोफत खाते',
    freePlanDesc: 'नोंदणी, फोटो अपलोड आणि साधे सर्चिंग.',
    premiumPlan: 'प्रीमियम खाते',
    premiumPlanDesc: 'थेट संपर्क क्रमांक, प्रगत फिल्टर्स आणि सर्वोच्च प्राधान्य.',
    plan1Month: '१ महिना - ₹९९९',
    plan3Months: '३ महिने - ₹२,४९९',
    plan6Months: '६ महिने - ₹३,९९९',
    plan12Months: '१२ महिने - ₹५,९९९',
    buyNow: 'खरेदी करा'
  },
  en: {
    // Nav
    home: 'Home',
    findMatches: 'Find Matches',
    premium: 'Premium Plans',
    dashboard: 'My Account',
    admin: 'Admin Console',
    login: 'Login',
    register: 'Register',
    logout: 'Logout',
    languageToggle: 'मराठी',

    // Hero
    heroTitle: 'Trusted Matrimony for Maharashtra',
    heroSubtitle: 'Find matches aligning with your culture, community, and family background.',
    quickSearchGroom: 'Looking for Groom',
    quickSearchBride: 'Looking for Bride',
    quickSearchCaste: 'Select Caste',
    quickSearchDistrict: 'Select District',
    searchNow: 'Search',

    // How It Works
    howItWorks: 'How It Works',
    step1Title: 'Create Account',
    step1Desc: 'Register for free and enter your profile details.',
    step2Title: 'Upload Verification Docs',
    step2Desc: 'Upload Aadhaar or Caste Certificate for validation.',
    step3Title: 'Find Matches',
    step3Desc: 'Use advanced filters to connect with verified matches.',

    // Badges & Labels
    verifiedBadge: 'Verified',
    mobileVerified: 'Mobile Verified',
    aadhaarVerified: 'Aadhaar Verified',
    educationVerified: 'Education Verified',
    professionVerified: 'Profession Verified',
    casteVerified: 'Caste Verified',
    unverified: 'Unverified',

    // Search Page
    searchFilters: 'Advanced Filters',
    ageRange: 'Age Range',
    heightRange: 'Height (ft)',
    religion: 'Religion',
    caste: 'Caste',
    subCaste: 'Sub-Caste',
    maritalStatus: 'Marital Status',
    district: 'District',
    education: 'Education',
    profession: 'Profession',
    annualIncome: 'Annual Income (Rs.)',
    verifiedOnly: 'Verified Profiles Only',
    noMatches: 'No profiles matched your filters. Please update filters.',

    // Actions
    sendInterest: 'Express Interest',
    interestSent: 'Interest Sent',
    accept: 'Accept',
    reject: 'Reject',
    shortlist: 'Shortlist',
    shortlisted: 'Shortlisted',
    viewDetails: 'View Profile',
    contactDetails: 'Contact Details',
    upgradeToView: 'Upgrade to Premium to view direct contact details',

    // Profile Form Sections
    personalInfo: 'Personal Details',
    eduProfInfo: 'Education & Profession',
    familyInfo: 'Family Details',
    relativesInfo: 'Relatives Info',
    communityLocation: 'Community & Location',
    documentsUpload: 'Photos & Documents',

    fullName: 'Full Name',
    gender: 'Gender',
    dob: 'Date of Birth',
    age: 'Age',
    height: 'Height',
    weight: 'Weight',
    bloodGroup: 'Blood Group',
    nativePlace: 'Native Village/City',
    currentAddress: 'Current Address',
    fatherName: 'Father\'s Name',
    fatherProfession: 'Father\'s Profession',
    motherName: 'Mother\'s Name',
    motherProfession: 'Mother\'s Profession',
    brothers: 'Brothers',
    sisters: 'Sisters',
    familyType: 'Family Type',
    familyFinancialStatus: 'Family Status',
    gotra: 'Gotra',
    kuldaivat: 'Kuldaivat',
    taluka: 'Taluka',
    village: 'Village/City',
    bio: 'About Me (Bio)',

    // Relatives Form Labels
    relativeRelation: 'Relation',
    relativeName: 'Relative\'s Name',
    relativeVillage: 'Relative\'s Village',
    relativeProfession: 'Profession',
    relativeContact: 'Contact Number',
    addRelative: 'Add Relative',

    // Success Stories
    successStoriesTitle: 'Happy Marriages',
    successStoriesSubtitle: 'Couples who found their life partners through us.',
    submitStory: 'Share Your Story',
    brideName: 'Bride Name',
    groomName: 'Groom Name',
    marriageDate: 'Wedding Date',
    storyText: 'Your Success Story',

    // Membership Plans
    membershipTitle: 'Premium Membership Plans',
    membershipSubtitle: 'Go premium to unlock direct contacts and top search priorities.',
    freePlan: 'Free Tier',
    freePlanDesc: 'Basic search, profile upload, and interest responses.',
    premiumPlan: 'Premium Tier',
    premiumPlanDesc: 'Access contacts directly, advanced filters, and featured badges.',
    plan1Month: '1 Month - ₹999',
    plan3Months: '3 Months - ₹2,499',
    plan6Months: '6 Months - ₹3,999',
    plan12Months: '12 Months - ₹5,999',
    buyNow: 'Upgrade Now'
  }
};

export const TranslationProvider = ({ children }) => {
  const [lang, setLang] = useState('mr'); // Marathi as default

  const toggleLanguage = () => {
    setLang((prev) => (prev === 'mr' ? 'en' : 'mr'));
  };

  const t = (key) => {
    return translations[lang][key] || key;
  };

  return (
    <TranslationContext.Provider value={{ lang, toggleLanguage, t }}>
      {children}
    </TranslationContext.Provider>
  );
};

export const useTranslation = () => useContext(TranslationContext);
