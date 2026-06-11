const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const path = require('path');
const bcrypt = require('bcryptjs');

const dbPath = path.join(__dirname, 'matrimony.db');

async function initializeDatabase() {
  const db = await open({
    filename: dbPath,
    driver: sqlite3.Database
  });

  // Enable foreign keys
  await db.run('PRAGMA foreign_keys = ON');

  // Create Users Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      mobile TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'user',
      status TEXT DEFAULT 'approved',
      is_premium INTEGER DEFAULT 0,
      premium_expiry TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Create Profiles Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      full_name TEXT NOT NULL,
      gender TEXT NOT NULL,
      dob TEXT NOT NULL,
      age INTEGER NOT NULL,
      height REAL NOT NULL,
      weight REAL,
      blood_group TEXT,
      marital_status TEXT NOT NULL,
      religion TEXT NOT NULL,
      caste TEXT NOT NULL,
      sub_caste TEXT,
      gotra TEXT,
      kuldaivat TEXT,
      native_place TEXT NOT NULL,
      current_address TEXT NOT NULL,
      state TEXT NOT NULL,
      district TEXT NOT NULL,
      taluka TEXT NOT NULL,
      education_level TEXT NOT NULL,
      college_name TEXT,
      education_specialization TEXT,
      profession TEXT NOT NULL,
      company_name TEXT,
      job_position TEXT,
      monthly_income REAL,
      annual_income REAL,
      father_name TEXT NOT NULL,
      father_profession TEXT,
      mother_name TEXT NOT NULL,
      mother_profession TEXT,
      brothers_count INTEGER DEFAULT 0,
      sisters_count INTEGER DEFAULT 0,
      family_type TEXT NOT NULL,
      family_financial_status TEXT NOT NULL,
      is_mobile_verified INTEGER DEFAULT 0,
      is_aadhaar_verified INTEGER DEFAULT 0,
      is_education_verified INTEGER DEFAULT 0,
      is_profession_verified INTEGER DEFAULT 0,
      is_caste_verified INTEGER DEFAULT 0,
      bio TEXT,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  // Create Relatives Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS relatives (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      profile_id INTEGER NOT NULL,
      relation_type TEXT NOT NULL,
      name TEXT NOT NULL,
      village TEXT,
      profession TEXT,
      contact_number TEXT,
      FOREIGN KEY (profile_id) REFERENCES profiles (id) ON DELETE CASCADE
    )
  `);

  // Create Photos Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS photos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      photo_type TEXT NOT NULL,
      file_path TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  // Create Documents Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS documents (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      doc_type TEXT NOT NULL,
      file_path TEXT NOT NULL,
      status TEXT DEFAULT 'pending',
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  // Create Interests Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS interests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      sender_id INTEGER NOT NULL,
      receiver_id INTEGER NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (sender_id) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (receiver_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  // Create Shortlists Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS shortlists (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      profile_id INTEGER NOT NULL,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
      FOREIGN KEY (profile_id) REFERENCES profiles (id) ON DELETE CASCADE
    )
  `);

  // Create Success Stories Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS success_stories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      bride_name TEXT NOT NULL,
      groom_name TEXT NOT NULL,
      marriage_date TEXT NOT NULL,
      district TEXT NOT NULL,
      wedding_photo TEXT NOT NULL,
      story TEXT NOT NULL,
      is_approved INTEGER DEFAULT 0
    )
  `);

  // Create Advertisements Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS advertisements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      contact_number TEXT,
      image_url TEXT NOT NULL,
      link_url TEXT,
      is_active INTEGER DEFAULT 1
    )
  `);

  // Create Payments Table
  await db.exec(`
    CREATE TABLE IF NOT EXISTS payments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      plan_duration INTEGER NOT NULL,
      payment_method TEXT NOT NULL,
      transaction_id TEXT UNIQUE NOT NULL,
      status TEXT DEFAULT 'completed',
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
    )
  `);

  // Seed Initial Admin User
  const adminMobile = '9999999999';
  const existingAdmin = await db.get('SELECT * FROM users WHERE mobile = ?', [adminMobile]);
  if (!existingAdmin) {
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash('admin123', salt);
    await db.run(
      'INSERT INTO users (mobile, password_hash, role, status) VALUES (?, ?, ?, ?)',
      [adminMobile, passwordHash, 'admin', 'approved']
    );
    console.log('Admin user seeded: Mobile: 9999999999, Password: admin123');
  }

  // Seed some initial demo success stories if empty
  const storyCount = await db.get('SELECT COUNT(*) as count FROM success_stories');
  if (storyCount.count === 0) {
    await db.run(`
      INSERT INTO success_stories (bride_name, groom_name, marriage_date, district, wedding_photo, story, is_approved)
      VALUES 
      ('प्रिया कुलकर्णी', 'अमित देशपांडे', '2025-11-20', 'Pune', 'story1.jpg', 'आम्ही या पोर्टलद्वारे भेटलो. आमचे विचार जुळले आणि आमच्या पालकांच्या संमतीने आम्ही लग्न केले. धन्यवाद मराठी मॅट्रिमोनी!', 1),
      ('स्नेहल पाटील', 'योगेश सावंत', '2026-01-15', 'Kolhapur', 'story2.jpg', 'खूप साधी आणि सुंदर प्रक्रिया. आम्हाला आमच्या अपेक्षेप्रमाणे जोडीदार मिळाला.', 1)
    `);
  }

  // Seed some initial advertisements if empty
  const adCount = await db.get('SELECT COUNT(*) as count FROM advertisements');
  if (adCount.count === 0) {
    await db.run(`
      INSERT INTO advertisements (title, category, contact_number, image_url, link_url, is_active)
      VALUES 
      ('राधाकृष्ण मंगल कार्यालय, पुणे', 'Hall', '9876543210', 'ad_hall.jpg', '#', 1),
      ('शाही केटरर्स - कोल्हापुरी थाट', 'Caterer', '9876543211', 'ad_caterer.jpg', '#', 1),
      ('ऋग्वेद फोटोग्राफी', 'Photographer', '9876543212', 'ad_photo.jpg', '#', 1)
    `);
  }

  // Seed a few demo users with profiles so search works out of the box
  const userCount = await db.get('SELECT COUNT(*) as count FROM users WHERE role = "user"');
  if (userCount.count === 0) {
    const salt = await bcrypt.genSalt(10);
    const passHash = await bcrypt.hash('user123', salt);

    // Profile 1: Male (Groom), Maratha, Pune
    const u1 = await db.run('INSERT INTO users (mobile, password_hash, is_premium, status) VALUES (?, ?, 1, ?)', ['8888888881', passHash, 'approved']);
    await db.run(`
      INSERT INTO profiles (user_id, full_name, gender, dob, age, height, weight, blood_group, marital_status, religion, caste, sub_caste, gotra, kuldaivat, native_place, current_address, state, district, taluka, education_level, college_name, education_specialization, profession, company_name, job_position, monthly_income, annual_income, father_name, father_profession, mother_name, mother_profession, brothers_count, sisters_count, family_type, family_financial_status, is_mobile_verified, is_aadhaar_verified, is_education_verified, is_profession_verified, is_caste_verified, bio)
      VALUES (?, 'राहुल संभाजी पाटील', 'Male', '1995-05-12', 31, 5.9, 74, 'B+', 'Never Married', 'Hindu', 'Maratha', '96 Kuli', 'Kashyap', 'Jyotiba', 'Karad', 'Kothrud, Pune', 'Maharashtra', 'Pune', 'Haveli', 'Post Graduate', 'COEP Pune', 'M.Tech Computer Science', 'Software Engineer', 'TCS', 'Senior Developer', 90000, 1100000, 'संभाजी पाटील', 'निवृत्त शिक्षक', 'सुनीता पाटील', 'गृहिणी', 1, 0, 'Nuclear', 'Upper Middle Class', 1, 1, 1, 1, 1, 'स्वभाव शांत, वाचनाची आवड आणि ट्रेकिंगची आवड असलेले सुशिक्षित वर.')
    `, [u1.lastID]);
    await db.run('INSERT INTO relatives (profile_id, relation_type, name, village, profession, contact_number) VALUES (?, ?, ?, ?, ?, ?)', [1, 'Mama', 'प्रकाश कदम', 'Satara', 'व्यवसाय', '9422000001']);
    await db.run('INSERT INTO photos (user_id, photo_type, file_path, status) VALUES (?, ?, ?, ?)', [u1.lastID, 'profile', 'groom1.jpg', 'approved']);

    // Profile 2: Female (Bride), Brahmin, Mumbai
    const u2 = await db.run('INSERT INTO users (mobile, password_hash, is_premium, status) VALUES (?, ?, 0, ?)', ['8888888882', passHash, 'approved']);
    await db.run(`
      INSERT INTO profiles (user_id, full_name, gender, dob, age, height, weight, blood_group, marital_status, religion, caste, sub_caste, gotra, kuldaivat, native_place, current_address, state, district, taluka, education_level, college_name, education_specialization, profession, company_name, job_position, monthly_income, annual_income, father_name, father_profession, mother_name, mother_profession, brothers_count, sisters_count, family_type, family_financial_status, is_mobile_verified, is_aadhaar_verified, is_education_verified, is_profession_verified, is_caste_verified, bio)
      VALUES (?, 'प्रिया श्रीकांत जोशी', 'Female', '1997-09-20', 28, 5.4, 55, 'A+', 'Never Married', 'Hindu', 'Brahmin', 'Deshastha', 'Vashistha', 'Mahalakshmi', 'Ratnagiri', 'Dadar, Mumbai', 'Maharashtra', 'Mumbai', 'Mumbai City', 'Graduate', 'Ruia College', 'B.Sc Biotechnology', 'Research Analyst', 'Cipla', 'Associate', 45000, 540000, 'श्रीकांत जोशी', 'बँक अधिकारी', 'साधना जोशी', 'शिक्षिका', 0, 1, 'Nuclear', 'Middle Class', 1, 1, 1, 0, 0, 'संगीताची आवड असलेली आणि घरगुती मूल्यांना मानणारी सुशिक्षित मुलगी.')
    `, [u2.lastID]);
    await db.run('INSERT INTO relatives (profile_id, relation_type, name, village, profession, contact_number) VALUES (?, ?, ?, ?, ?, ?)', [2, 'Kaka', 'दिलीप जोशी', 'Ratnagiri', 'शेती', '9422000002']);
    await db.run('INSERT INTO photos (user_id, photo_type, file_path, status) VALUES (?, ?, ?, ?)', [u2.lastID, 'profile', 'bride1.jpg', 'approved']);

    // Profile 3: Male (Groom), Chambhar, Kolhapur
    const u3 = await db.run('INSERT INTO users (mobile, password_hash, is_premium, status) VALUES (?, ?, 0, ?)', ['8888888883', passHash, 'approved']);
    await db.run(`
      INSERT INTO profiles (user_id, full_name, gender, dob, age, height, weight, blood_group, marital_status, religion, caste, sub_caste, gotra, kuldaivat, native_place, current_address, state, district, taluka, education_level, college_name, education_specialization, profession, company_name, job_position, monthly_income, annual_income, father_name, father_profession, mother_name, mother_profession, brothers_count, sisters_count, family_type, family_financial_status, is_mobile_verified, is_aadhaar_verified, is_education_verified, is_profession_verified, is_caste_verified, bio)
      VALUES (?, 'अमोल ज्ञानेश्वर सकपाळ', 'Male', '1994-02-10', 32, 5.7, 68, 'O+', 'Never Married', 'Hindu', 'Chambhar', 'Harnaya', 'N/A', 'Jotiba', 'Kolhapur', 'Rajaram Puri, Kolhapur', 'Maharashtra', 'Kolhapur', 'Karveer', 'Graduate', 'Shivaji University', 'B.Com', 'Government Employee', 'MahaTransco', 'Junior Clerk', 38000, 450000, 'ज्ञानेश्वर सकपाळ', 'निवृत्त सरकारी नोकर', 'मंगल सकपाळ', 'गृहिणी', 1, 1, 'Joint', 'Middle Class', 1, 1, 1, 1, 0, 'साधा आणि कौटुंबिक विचारांचा सुशिक्षित तरुण.')
    `, [u3.lastID]);
    await db.run('INSERT INTO photos (user_id, photo_type, file_path, status) VALUES (?, ?, ?, ?)', [u3.lastID, 'profile', 'groom2.jpg', 'approved']);
  }

  return db;
}

module.exports = {
  initializeDatabase,
  dbPath
};
