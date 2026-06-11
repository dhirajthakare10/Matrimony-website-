const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

// 1. Send Interest
router.post('/send', authenticateToken, async (req, res) => {
  const db = req.app.get('db');
  const senderId = req.user.id;
  const { receiverUserId } = req.body;

  if (!receiverUserId || senderId === parseInt(receiverUserId)) {
    return res.status(400).json({ message: 'अवैध वापरकर्ता (Invalid target user)' });
  }

  try {
    // Check if interest already sent
    const existing = await db.get(`
      SELECT * FROM interests 
      WHERE (sender_id = ? AND receiver_id = ?) OR (sender_id = ? AND receiver_id = ?)
    `, [senderId, receiverUserId, receiverUserId, senderId]);

    if (existing) {
      return res.status(400).json({ message: 'विनंती आधीच पाठवली गेली आहे (Interest already sent or exists)' });
    }

    await db.run(
      'INSERT INTO interests (sender_id, receiver_id, status) VALUES (?, ?, ?)',
      [senderId, receiverUserId, 'pending']
    );

    return res.json({ success: true, message: 'पसंतीची विनंती यशस्वीरित्या पाठवली (Interest request sent successfully)' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'सर्व्हर त्रुटी (Server error)' });
  }
});

// 2. Accept Interest
router.post('/accept', authenticateToken, async (req, res) => {
  const db = req.app.get('db');
  const receiverId = req.user.id;
  const { senderUserId } = req.body;

  try {
    const result = await db.run(`
      UPDATE interests SET status = 'accepted'
      WHERE sender_id = ? AND receiver_id = ? AND status = 'pending'
    `, [senderUserId, receiverId]);

    if (result.changes === 0) {
      return res.status(404).json({ message: 'विनंती सापडली नाही (Request not found)' });
    }

    return res.json({ success: true, message: 'विनंती स्वीकारली (Interest request accepted)' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'सर्व्हर त्रुटी (Server error)' });
  }
});

// 3. Reject Interest
router.post('/reject', authenticateToken, async (req, res) => {
  const db = req.app.get('db');
  const receiverId = req.user.id;
  const { senderUserId } = req.body;

  try {
    const result = await db.run(`
      UPDATE interests SET status = 'rejected'
      WHERE sender_id = ? AND receiver_id = ? AND status = 'pending'
    `, [senderUserId, receiverId]);

    if (result.changes === 0) {
      return res.status(404).json({ message: 'विनंती सापडली नाही (Request not found)' });
    }

    return res.json({ success: true, message: 'विनंती नाकारली (Interest request rejected)' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'सर्व्हर त्रुटी (Server error)' });
  }
});

// 4. Shortlist / Save Profile
router.post('/shortlist', authenticateToken, async (req, res) => {
  const db = req.app.get('db');
  const userId = req.user.id;
  const { profileId } = req.body;

  try {
    const existing = await db.get('SELECT * FROM shortlists WHERE user_id = ? AND profile_id = ?', [userId, profileId]);
    if (existing) {
      // Toggle off: remove shortlist
      await db.run('DELETE FROM shortlists WHERE user_id = ? AND profile_id = ?', [userId, profileId]);
      return res.json({ success: true, isShortlisted: false, message: 'शॉर्टलिस्ट मधून काढले (Removed from shortlist)' });
    }

    await db.run('INSERT INTO shortlists (user_id, profile_id) VALUES (?, ?)', [userId, profileId]);
    return res.json({ success: true, isShortlisted: true, message: 'शॉर्टलिस्ट मध्ये समाविष्ट केले (Added to shortlist)' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'सर्व्हर त्रुटी (Server error)' });
  }
});

// 5. Retrieve My Shortlists
router.get('/shortlist', authenticateToken, async (req, res) => {
  const db = req.app.get('db');
  const userId = req.user.id;

  try {
    const shortlists = await db.all(`
      SELECT s.id as shortlist_row_id, p.*,
             (SELECT file_path FROM photos WHERE user_id = p.user_id AND photo_type = 'profile' AND status = 'approved' LIMIT 1) as profile_photo
      FROM shortlists s
      JOIN profiles p ON s.profile_id = p.id
      WHERE s.user_id = ?
    `, [userId]);

    return res.json({ success: true, shortlists });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'माहिती मिळवताना त्रुटी (Server error)' });
  }
});

// 6. Retrieve Interests (Sent and Received)
router.get('/', authenticateToken, async (req, res) => {
  const db = req.app.get('db');
  const userId = req.user.id;

  try {
    // Interests received
    const received = await db.all(`
      SELECT i.id as interest_id, i.status, i.created_at, p.id as profile_id, p.user_id, p.full_name, p.gender, p.age, p.district, p.caste,
             (SELECT file_path FROM photos WHERE user_id = p.user_id AND photo_type = 'profile' AND status = 'approved' LIMIT 1) as profile_photo
      FROM interests i
      JOIN profiles p ON i.sender_id = p.user_id
      WHERE i.receiver_id = ?
    `, [userId]);

    // Interests sent
    const sent = await db.all(`
      SELECT i.id as interest_id, i.status, i.created_at, p.id as profile_id, p.user_id, p.full_name, p.gender, p.age, p.district, p.caste,
             (SELECT file_path FROM photos WHERE user_id = p.user_id AND photo_type = 'profile' AND status = 'approved' LIMIT 1) as profile_photo
      FROM interests i
      JOIN profiles p ON i.receiver_id = p.user_id
      WHERE i.sender_id = ?
    `, [userId]);

    return res.json({ success: true, received, sent });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'माहिती मिळवताना त्रुटी (Server error)' });
  }
});

module.exports = router;
