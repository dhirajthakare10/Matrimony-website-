const express = require('express');
const router = express.Router();
const path = require('path');
const fs = require('fs');
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// 1. Dashboard Analytics Summary
router.get('/analytics', authenticateToken, requireAdmin, async (req, res) => {
  const db = req.app.get('db');

  try {
    const totalUsers = await db.get('SELECT COUNT(*) as count FROM users WHERE role = "user"');
    const premiumUsers = await db.get('SELECT COUNT(*) as count FROM users WHERE role = "user" AND is_premium = 1');
    const pendingApproval = await db.get('SELECT COUNT(*) as count FROM users WHERE status = "pending_approval"');
    const blockedUsers = await db.get('SELECT COUNT(*) as count FROM users WHERE status = "blocked"');

    const totalRevenue = await db.get('SELECT SUM(amount) as sum FROM payments');
    const recentPayments = await db.all(`
      SELECT p.*, u.mobile, pr.full_name
      FROM payments p
      JOIN users u ON p.user_id = u.id
      LEFT JOIN profiles pr ON pr.user_id = u.id
      ORDER BY p.created_at DESC LIMIT 5
    `);

    // Monthly breakdown (mock representation based on seeded/real database entries)
    const revenueByPlan = await db.all(`
      SELECT plan_duration, COUNT(*) as count, SUM(amount) as total
      FROM payments
      GROUP BY plan_duration
    `);

    return res.json({
      success: true,
      analytics: {
        totalUsers: totalUsers.count,
        premiumUsers: premiumUsers.count,
        pendingApproval: pendingApproval.count,
        blockedUsers: blockedUsers.count,
        totalRevenue: totalRevenue.sum || 0
      },
      recentPayments,
      revenueByPlan
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'माहिती मिळवताना त्रुटी (Server error)' });
  }
});

// 2. List Profiles pending approval / All Users
router.get('/users', authenticateToken, requireAdmin, async (req, res) => {
  const db = req.app.get('db');
  try {
    const users = await db.all(`
      SELECT u.id, u.mobile, u.role, u.status, u.is_premium, u.premium_expiry, u.created_at,
             p.full_name, p.gender, p.caste, p.district
      FROM users u
      LEFT JOIN profiles p ON p.user_id = u.id
      ORDER BY u.created_at DESC
    `);
    return res.json({ success: true, users });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'सर्व्हर त्रुटी (Server error)' });
  }
});

// 3. User Controls (Approve, Block, Unblock)
router.post('/user-status', authenticateToken, requireAdmin, async (req, res) => {
  const db = req.app.get('db');
  const { userId, status } = req.body; // approved, blocked, rejected

  if (!userId || !status) {
    return res.status(400).json({ message: 'वापरकर्ता आयडी आणि स्थिती आवश्यक आहे' });
  }

  try {
    await db.run('UPDATE users SET status = ? WHERE id = ?', [status, userId]);
    return res.json({ success: true, message: `स्थिती सुधारली: ${status}` });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'स्थिती बदलताना त्रुटी आली' });
  }
});

// 4. List pending Photos
router.get('/pending-photos', authenticateToken, requireAdmin, async (req, res) => {
  const db = req.app.get('db');
  try {
    const photos = await db.all(`
      SELECT ph.*, p.full_name, u.mobile
      FROM photos ph
      JOIN users u ON ph.user_id = u.id
      LEFT JOIN profiles p ON p.user_id = u.id
      WHERE ph.status = 'pending'
    `);
    return res.json({ success: true, photos });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'सर्व्हर त्रुटी (Server error)' });
  }
});

// 5. Approve / Reject Photos
router.post('/photo-status', authenticateToken, requireAdmin, async (req, res) => {
  const db = req.app.get('db');
  const { photoId, status } = req.body; // approved, rejected

  try {
    await db.run('UPDATE photos SET status = ? WHERE id = ?', [status, photoId]);
    return res.json({ success: true, message: `फोटो स्थिती सुधारली: ${status}` });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'फोटो अपडेट करताना त्रुटी आली' });
  }
});

// 6. List pending Documents for Verification badges
router.get('/pending-documents', authenticateToken, requireAdmin, async (req, res) => {
  const db = req.app.get('db');
  try {
    const documents = await db.all(`
      SELECT d.*, p.full_name, u.mobile
      FROM documents d
      JOIN users u ON d.user_id = u.id
      LEFT JOIN profiles p ON p.user_id = u.id
      WHERE d.status = 'pending'
    `);
    return res.json({ success: true, documents });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'सर्व्हर त्रुटी (Server error)' });
  }
});

// 7. Verify / Approve Document & Activate Badge
router.post('/document-status', authenticateToken, requireAdmin, async (req, res) => {
  const db = req.app.get('db');
  const { docId, status } = req.body; // approved, rejected

  try {
    await db.run('BEGIN TRANSACTION');

    const doc = await db.get('SELECT * FROM documents WHERE id = ?', [docId]);
    if (!doc) {
      await db.run('ROLLBACK');
      return res.status(404).json({ message: 'दस्तऐवज सापडला नाही' });
    }

    // Update document status
    await db.run('UPDATE documents SET status = ? WHERE id = ?', [status, docId]);

    // If approved, turn on the specific badge in the user profile
    if (status === 'approved') {
      let badgeColumn = null;
      if (doc.doc_type === 'Aadhaar') badgeColumn = 'is_aadhaar_verified';
      else if (doc.doc_type === 'PAN') badgeColumn = 'is_aadhaar_verified'; // PAN fits under Aadhaar/ID identity
      else if (doc.doc_type === 'Education') badgeColumn = 'is_education_verified';
      else if (doc.doc_type === 'Employment') badgeColumn = 'is_profession_verified';
      else if (doc.doc_type === 'Caste') badgeColumn = 'is_caste_verified';

      if (badgeColumn) {
        await db.run(`UPDATE profiles SET ${badgeColumn} = 1 WHERE user_id = ?`, [doc.user_id]);
      }
    }

    await db.run('COMMIT');
    return res.json({ success: true, message: `दस्तऐवज पडताळणी यशस्वी: ${status}` });
  } catch (error) {
    await db.run('ROLLBACK');
    console.error(error);
    return res.status(500).json({ message: 'दस्तऐवज अपडेट करताना त्रुटी आली' });
  }
});

// 8. Securely view documents (Only accessible by admins)
router.get('/documents/:filename', authenticateToken, requireAdmin, (req, res) => {
  const filename = req.params.filename;
  
  // Sanitize filename to prevent directory traversal
  const safeFilename = path.basename(filename);
  const filePath = path.join(__dirname, '..', 'uploads', 'documents', safeFilename);

  if (fs.existsSync(filePath)) {
    return res.sendFile(filePath);
  } else {
    return res.status(404).json({ message: 'दस्तऐवज फाईल आढळली नाही (Document file not found)' });
  }
});

module.exports = router;
