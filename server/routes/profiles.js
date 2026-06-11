const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { authenticateToken } = require('../middleware/auth');

// Setup file upload paths
const uploadsDir = path.join(__dirname, '..', 'uploads');
const photosDir = path.join(uploadsDir, 'photos');
const docsDir = path.join(uploadsDir, 'documents');

// Ensure directories exist
if (!fs.existsSync(uploadsDir)) fs.mkdirSync(uploadsDir);
if (!fs.existsSync(photosDir)) fs.mkdirSync(photosDir);
if (!fs.existsSync(docsDir)) fs.mkdirSync(docsDir);

// Multer storage configurations
const photoStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, photosDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'photo-' + req.user.id + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const docStorage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, docsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'doc-' + req.user.id + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const uploadPhoto = multer({ storage: photoStorage });
const uploadDoc = multer({ storage: docStorage });

// Helper to check if a user is premium
async function isUserPremium(db, userId) {
  const user = await db.get('SELECT is_premium, premium_expiry FROM users WHERE id = ?', [userId]);
  if (!user) return false;
  if (user.is_premium === 1) {
    if (user.premium_expiry) {
      const expiry = new Date(user.premium_expiry);
      if (expiry > new Date()) return true;
    } else {
      return true; // No expiry (unlimited or legacy)
    }
  }
  return false;
}

// 1. Create or Update Profile
router.post('/', authenticateToken, async (req, res) => {
  const db = req.app.get('db');
  const userId = req.user.id;

  const {
    full_name, gender, dob, age, height, weight, blood_group, marital_status,
    religion, caste, sub_caste, gotra, kuldaivat, native_place, current_address,
    state, district, taluka, education_level, college_name, education_specialization,
    profession, company_name, job_position, monthly_income, annual_income,
    father_name, father_profession, mother_name, mother_profession,
    brothers_count, sisters_count, family_type, family_financial_status, bio,
    relatives // Array of { relation_type, name, village, profession, contact_number }
  } = req.body;

  if (!full_name || !gender || !dob || !age || !height || !marital_status || !religion || !caste || !native_place || !current_address || !state || !district || !taluka || !education_level || !profession || !father_name || !mother_name || !family_type || !family_financial_status) {
    return res.status(400).json({ message: 'सर्व आवश्यक फील्ड भरा (Please fill all required fields)' });
  }

  try {
    await db.run('BEGIN TRANSACTION');

    const existingProfile = await db.get('SELECT id FROM profiles WHERE user_id = ?', [userId]);

    let profileId;
    if (existingProfile) {
      profileId = existingProfile.id;
      // Update profile
      await db.run(`
        UPDATE profiles SET
          full_name = ?, gender = ?, dob = ?, age = ?, height = ?, weight = ?, blood_group = ?, marital_status = ?,
          religion = ?, caste = ?, sub_caste = ?, gotra = ?, kuldaivat = ?, native_place = ?, current_address = ?,
          state = ?, district = ?, taluka = ?, education_level = ?, college_name = ?, education_specialization = ?,
          profession = ?, company_name = ?, job_position = ?, monthly_income = ?, annual_income = ?,
          father_name = ?, father_profession = ?, mother_name = ?, mother_profession = ?,
          brothers_count = ?, sisters_count = ?, family_type = ?, family_financial_status = ?, bio = ?
        WHERE id = ?
      `, [
        full_name, gender, dob, age, height, weight, blood_group, marital_status,
        religion, caste, sub_caste, gotra, kuldaivat, native_place, current_address,
        state, district, taluka, education_level, college_name, education_specialization,
        profession, company_name, job_position, monthly_income, annual_income,
        father_name, father_profession, mother_name, mother_profession,
        brothers_count, sisters_count, family_type, family_financial_status, bio,
        profileId
      ]);
    } else {
      // Insert profile
      const result = await db.run(`
        INSERT INTO profiles (
          user_id, full_name, gender, dob, age, height, weight, blood_group, marital_status,
          religion, caste, sub_caste, gotra, kuldaivat, native_place, current_address,
          state, district, taluka, education_level, college_name, education_specialization,
          profession, company_name, job_position, monthly_income, annual_income,
          father_name, father_profession, mother_name, mother_profession,
          brothers_count, sisters_count, family_type, family_financial_status, bio
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        userId, full_name, gender, dob, age, height, weight, blood_group, marital_status,
        religion, caste, sub_caste, gotra, kuldaivat, native_place, current_address,
        state, district, taluka, education_level, college_name, education_specialization,
        profession, company_name, job_position, monthly_income, annual_income,
        father_name, father_profession, mother_name, mother_profession,
        brothers_count, sisters_count, family_type, family_financial_status, bio
      ]);
      profileId = result.lastID;
    }

    // Handle relatives updates (clear and recreate is easiest for SQL)
    await db.run('DELETE FROM relatives WHERE profile_id = ?', [profileId]);

    if (relatives && Array.isArray(relatives)) {
      for (const rel of relatives) {
        if (rel.relation_type && rel.name) {
          await db.run(`
            INSERT INTO relatives (profile_id, relation_type, name, village, profession, contact_number)
            VALUES (?, ?, ?, ?, ?, ?)
          `, [profileId, rel.relation_type, rel.name, rel.village, rel.profession, rel.contact_number]);
        }
      }
    }

    await db.run('COMMIT');
    return res.json({ success: true, message: 'प्रोफाईल यशस्विरित्या जतन केली (Profile saved successfully)', profileId });
  } catch (error) {
    await db.run('ROLLBACK');
    console.error(error);
    return res.status(500).json({ message: 'प्रोफाईल जतन करताना त्रुटी (Error saving profile)' });
  }
});

// 2. Retrieve My Profile
router.get('/me', authenticateToken, async (req, res) => {
  const db = req.app.get('db');
  const userId = req.user.id;

  try {
    const profile = await db.get('SELECT * FROM profiles WHERE user_id = ?', [userId]);
    if (!profile) {
      return res.status(404).json({ has_profile: false, message: 'प्रोफाईल आढळली नाही (Profile not found)' });
    }

    const relatives = await db.all('SELECT * FROM relatives WHERE profile_id = ?', [profile.id]);
    const photos = await db.all('SELECT * FROM photos WHERE user_id = ?', [userId]);
    const documents = await db.all('SELECT id, doc_type, status FROM documents WHERE user_id = ?', [userId]);

    return res.json({
      has_profile: true,
      profile,
      relatives,
      photos,
      documents
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'माहिती मिळवताना त्रुटी (Error fetching details)' });
  }
});

// 3. Search Profiles (With Advanced Filters)
router.get('/search', authenticateToken, async (req, res) => {
  const db = req.app.get('db');
  const currentUserId = req.user.id;

  const {
    gender, ageMin, ageMax, heightMin, heightMax, education, profession,
    incomeMin, district, taluka, religion, caste, subCaste, maritalStatus, verified
  } = req.query;

  // Build query dynamically
  let sql = `
    SELECT p.id, p.user_id, p.full_name, p.gender, p.age, p.height, p.marital_status,
           p.religion, p.caste, p.sub_caste, p.district, p.taluka, p.education_level,
           p.profession, p.annual_income, p.is_mobile_verified, p.is_aadhaar_verified,
           p.is_education_verified, p.is_profession_verified, p.is_caste_verified,
           u.is_premium,
           (SELECT file_path FROM photos WHERE user_id = p.user_id AND photo_type = 'profile' AND status = 'approved' LIMIT 1) as profile_photo
    FROM profiles p
    JOIN users u ON p.user_id = u.id
    WHERE p.user_id != ? AND u.status = 'approved'
  `;
  const params = [currentUserId];

  if (gender) {
    sql += ` AND p.gender = ?`;
    params.push(gender);
  }
  if (ageMin) {
    sql += ` AND p.age >= ?`;
    params.push(parseInt(ageMin));
  }
  if (ageMax) {
    sql += ` AND p.age <= ?`;
    params.push(parseInt(ageMax));
  }
  if (heightMin) {
    sql += ` AND p.height >= ?`;
    params.push(parseFloat(heightMin));
  }
  if (heightMax) {
    sql += ` AND p.height <= ?`;
    params.push(parseFloat(heightMax));
  }
  if (education) {
    sql += ` AND p.education_level = ?`;
    params.push(education);
  }
  if (profession) {
    sql += ` AND p.profession = ?`;
    params.push(profession);
  }
  if (incomeMin) {
    sql += ` AND p.annual_income >= ?`;
    params.push(parseFloat(incomeMin));
  }
  if (district) {
    sql += ` AND p.district LIKE ?`;
    params.push(`%${district}%`);
  }
  if (taluka) {
    sql += ` AND p.taluka LIKE ?`;
    params.push(`%${taluka}%`);
  }
  if (religion) {
    sql += ` AND p.religion = ?`;
    params.push(religion);
  }
  if (caste) {
    sql += ` AND p.caste = ?`;
    params.push(caste);
  }
  if (subCaste) {
    sql += ` AND p.sub_caste LIKE ?`;
    params.push(`%${subCaste}%`);
  }
  if (maritalStatus) {
    sql += ` AND p.marital_status = ?`;
    params.push(maritalStatus);
  }
  if (verified === 'true') {
    sql += ` AND p.is_aadhaar_verified = 1`;
  }

  // Priority Listing: Premium users are listed first!
  sql += ` ORDER BY u.is_premium DESC, p.id DESC`;

  try {
    const results = await db.all(sql, params);
    return res.json({ success: true, results });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'शोधताना त्रुटी आली (Error searching profiles)' });
  }
});

// 4. View Single Profile (Obscure details if viewer is not Premium)
router.get('/:id', authenticateToken, async (req, res) => {
  const db = req.app.get('db');
  const viewerId = req.user.id;
  const targetProfileId = req.params.id;

  try {
    const profile = await db.get(`
      SELECT p.*, u.mobile as user_mobile, u.is_premium as target_is_premium
      FROM profiles p
      JOIN users u ON p.user_id = u.id
      WHERE p.id = ? AND u.status = 'approved'
    `, [targetProfileId]);

    if (!profile) {
      return res.status(404).json({ message: 'प्रोफाईल आढळली नाही (Profile not found)' });
    }

    const viewerIsPremium = await isUserPremium(db, viewerId);

    // Get photos
    const photos = await db.all('SELECT * FROM photos WHERE user_id = ? AND status = "approved"', [profile.user_id]);
    
    // Get relatives
    let relatives = await db.all('SELECT * FROM relatives WHERE profile_id = ?', [profile.id]);

    // Check interest status
    const interest = await db.get(`
      SELECT status, sender_id FROM interests 
      WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
    `, [viewerId, profile.user_id, profile.user_id, viewerId]);

    // Privacy Control: If viewer is NOT premium, hide contact number and relatives' contact info!
    if (!viewerIsPremium && viewerId !== profile.user_id) {
      profile.user_mobile = 'XXXXXXXXXX (प्रीमियम युजर्ससाठी उपलब्ध)';
      relatives = relatives.map(r => ({
        ...r,
        contact_number: 'XXXXXXXXXX (प्रीमियम युजर्ससाठी उपलब्ध)'
      }));
    }

    return res.json({
      success: true,
      profile,
      relatives,
      photos,
      interestStatus: interest ? { status: interest.status, isSender: interest.sender_id === viewerId } : null,
      viewerIsPremium
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'माहिती मिळवताना त्रुटी (Error retrieving profile)' });
  }
});

// 5. Upload Profile/Family Photos
router.post('/upload-photo', authenticateToken, uploadPhoto.single('photo'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'कृपया फोटो निवडा (Please choose a file)' });
  }

  const db = req.app.get('db');
  const userId = req.user.id;
  const photoType = req.body.photo_type || 'additional'; // profile, family, additional

  try {
    // If it is a profile photo, mark existing profile photo as non-profile or delete it
    if (photoType === 'profile') {
      await db.run('UPDATE photos SET photo_type = "additional" WHERE user_id = ? AND photo_type = "profile"', [userId]);
    }

    const filePath = req.file.filename;

    await db.run(`
      INSERT INTO photos (user_id, photo_type, file_path, status)
      VALUES (?, ?, ?, 'pending')
    `, [userId, photoType, filePath]);

    return res.json({
      success: true,
      message: 'फोटो अपलोड केला, मंजुरीसाठी प्रलंबित आहे (Photo uploaded, pending administrator approval)',
      filePath
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'फोटो अपलोड करताना त्रुटी (Error uploading photo)' });
  }
});

// 6. Upload Verification Document (Aadhaar, PAN, Caste Certificate, etc.)
router.post('/upload-document', authenticateToken, uploadDoc.single('document'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'कृपया दस्तऐवज निवडा (Please choose a file)' });
  }

  const db = req.app.get('db');
  const userId = req.user.id;
  const docType = req.body.doc_type; // Aadhaar, PAN, Education, Employment, Caste

  if (!docType) {
    return res.status(400).json({ message: 'दस्तऐवज प्रकार आवश्यक आहे (Document type is required)' });
  }

  try {
    const filePath = req.file.filename;

    // Check if doc of this type already exists, if so delete/overwrite record
    const existingDoc = await db.get('SELECT id, file_path FROM documents WHERE user_id = ? AND doc_type = ?', [userId, docType]);
    if (existingDoc) {
      // Delete old file physically
      const oldPath = path.join(docsDir, existingDoc.file_path);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      await db.run('DELETE FROM documents WHERE id = ?', [existingDoc.id]);
    }

    await db.run(`
      INSERT INTO documents (user_id, doc_type, file_path, status)
      VALUES (?, ?, ?, 'pending')
    `, [userId, docType, filePath]);

    return res.json({
      success: true,
      message: 'दस्तऐवज यशस्वीरित्या अपलोड केला (Document uploaded successfully for review)'
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'दस्तऐवज अपलोड करताना त्रुटी (Error uploading document)' });
  }
});

module.exports = router;
