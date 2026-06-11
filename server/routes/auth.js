const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { JWT_SECRET } = require('../middleware/auth');

// Simulated OTP storage in-memory for testing
// In production, this would integrate with an SMS gateway like Twilio or MSG91
const activeOtps = new Map();

// Generate a mock 6-digit OTP
function generateOTP() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// 1. Initiate OTP Registration
router.post('/send-otp', async (req, res) => {
  const { mobile } = req.body;
  if (!mobile || mobile.length < 10) {
    return res.status(400).json({ message: 'कृपया वैध मोबाईल क्रमांक प्रविष्ट करा (Please enter a valid mobile number)' });
  }

  const db = req.app.get('db');
  try {
    const user = await db.get('SELECT * FROM users WHERE mobile = ?', [mobile]);
    
    // Generate and store OTP
    const otp = generateOTP();
    activeOtps.set(mobile, otp);

    // Simulated log of sending OTP. For actual production, send via SMS gateway.
    console.log(`[OTP SIMULATOR] Sent OTP ${otp} to mobile number ${mobile}`);

    return res.json({
      success: true,
      message: 'तुमच्या मोबाईलवर ओटीपी पाठवण्यात आला आहे (OTP sent successfully)',
      // We return the OTP in development to make manual testing easy without reading logs!
      otp: otp 
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'सर्व्हर त्रुटी (Server error)' });
  }
});

// 2. Verify OTP & Register
router.post('/register', async (req, res) => {
  const { mobile, otp, password } = req.body;
  
  if (!mobile || !otp || !password) {
    return res.status(400).json({ message: 'सर्व फील्ड आवश्यक आहेत (All fields are required)' });
  }

  // Verify OTP
  const storedOtp = activeOtps.get(mobile);
  if (!storedOtp || storedOtp !== otp) {
    return res.status(400).json({ message: 'अवैध किंवा कालबाह्य ओटीपी (Invalid or expired OTP)' });
  }

  // Clear OTP once used
  activeOtps.delete(mobile);

  const db = req.app.get('db');
  try {
    // Check if user already exists
    const existingUser = await db.get('SELECT * FROM users WHERE mobile = ?', [mobile]);
    if (existingUser) {
      return res.status(400).json({ message: 'हा मोबाईल क्रमांक आधीच नोंदणीकृत आहे (Mobile number already registered)' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Insert new user
    const result = await db.run(
      'INSERT INTO users (mobile, password_hash, role, status) VALUES (?, ?, ?, ?)',
      [mobile, passwordHash, 'user', 'approved']
    );

    const userId = result.lastID;

    // Create token
    const token = jwt.sign({ id: userId, mobile, role: 'user' }, JWT_SECRET, { expiresIn: '7d' });

    return res.status(201).json({
      success: true,
      message: 'नोंदणी यशस्वी झाली (Registration successful)',
      token,
      user: {
        id: userId,
        mobile,
        role: 'user',
        is_premium: 0,
        has_profile: false
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'नोंदणी करताना त्रुटी आली (Error registering user)' });
  }
});

// 3. Password Login
router.post('/login', async (req, res) => {
  const { mobile, password } = req.body;

  if (!mobile || !password) {
    return res.status(400).json({ message: 'मोबाईल आणि पासवर्ड आवश्यक आहेत (Mobile and password required)' });
  }

  const db = req.app.get('db');
  try {
    const user = await db.get('SELECT * FROM users WHERE mobile = ?', [mobile]);
    if (!user) {
      return res.status(400).json({ message: 'मोबाईल क्रमांक सापडला नाही (Mobile number not found)' });
    }

    if (user.status === 'blocked') {
      return res.status(403).json({ message: 'तुमचे खाते ब्लॉक केले गेले आहे (Your account has been blocked)' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ message: 'चुकीचा पासवर्ड (Incorrect password)' });
    }

    // Check if they have created a profile
    const profile = await db.get('SELECT id FROM profiles WHERE user_id = ?', [user.id]);

    const token = jwt.sign({ id: user.id, mobile: user.mobile, role: user.role }, JWT_SECRET, { expiresIn: '7d' });

    return res.json({
      success: true,
      message: 'लॉगिन यशस्वी झाले (Login successful)',
      token,
      user: {
        id: user.id,
        mobile: user.mobile,
        role: user.role,
        is_premium: user.is_premium,
        has_profile: !!profile,
        profile_id: profile ? profile.id : null
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'लॉगिन करताना त्रुटी आली (Error logging in)' });
  }
});

// 4. Reset Password (Forgot Password Mock)
router.post('/forgot-password', async (req, res) => {
  const { mobile, otp, newPassword } = req.body;

  if (!mobile || !otp || !newPassword) {
    return res.status(400).json({ message: 'सर्व माहिती आवश्यक आहे (All fields are required)' });
  }

  const storedOtp = activeOtps.get(mobile);
  if (!storedOtp || storedOtp !== otp) {
    return res.status(400).json({ message: 'अवैध किंवा कालबाह्य ओटीपी (Invalid or expired OTP)' });
  }

  activeOtps.delete(mobile);

  const db = req.app.get('db');
  try {
    const user = await db.get('SELECT * FROM users WHERE mobile = ?', [mobile]);
    if (!user) {
      return res.status(400).json({ message: 'वापरकर्ता सापडला नाही (User not found)' });
    }

    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(newPassword, salt);

    await db.run('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, user.id]);

    return res.json({
      success: true,
      message: 'पासवर्ड यशस्वीरित्या बदलला गेला (Password updated successfully)'
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'पासवर्ड बदलताना त्रुटी आली (Error resetting password)' });
  }
});

module.exports = router;
