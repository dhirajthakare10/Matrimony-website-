const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// 1. Get Approved Success Stories (Public)
router.get('/', async (req, res) => {
  const db = req.app.get('db');
  try {
    const stories = await db.all('SELECT * FROM success_stories WHERE is_approved = 1 ORDER BY id DESC');
    return res.json({ success: true, stories });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'कथा मिळवताना त्रुटी (Error fetching stories)' });
  }
});

// 2. Submit Success Story (Authenticated User)
router.post('/', authenticateToken, async (req, res) => {
  const db = req.app.get('db');
  const { bride_name, groom_name, marriage_date, district, story, wedding_photo } = req.body;

  if (!bride_name || !groom_name || !marriage_date || !district || !story) {
    return res.status(400).json({ message: 'सर्व माहिती आवश्यक आहे (All fields are required)' });
  }

  try {
    await db.run(`
      INSERT INTO success_stories (bride_name, groom_name, marriage_date, district, wedding_photo, story, is_approved)
      VALUES (?, ?, ?, ?, ?, ?, 0)
    `, [bride_name, groom_name, marriage_date, district, wedding_photo || 'default_story.jpg', story]);

    return res.json({ success: true, message: 'यशस्वी कथा सबमिट झाली, मंजुरीनंतर ती होमपेजवर दिसेल (Story submitted, pending admin review)' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'कथा जतन करताना त्रुटी (Error saving story)' });
  }
});

// 3. Admin: List Pending Stories
router.get('/pending', authenticateToken, requireAdmin, async (req, res) => {
  const db = req.app.get('db');
  try {
    const stories = await db.all('SELECT * FROM success_stories WHERE is_approved = 0 ORDER BY id DESC');
    return res.json({ success: true, stories });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'माहिती मिळवताना त्रुटी (Error fetching pending stories)' });
  }
});

// 4. Admin: Approve / Reject Story
router.post('/approve', authenticateToken, requireAdmin, async (req, res) => {
  const db = req.app.get('db');
  const { storyId, approve } = req.body; // approve: boolean

  try {
    if (approve) {
      await db.run('UPDATE success_stories SET is_approved = 1 WHERE id = ?', [storyId]);
      return res.json({ success: true, message: 'कथा मंजूर झाली (Success story approved)' });
    } else {
      await db.run('DELETE FROM success_stories WHERE id = ?', [storyId]);
      return res.json({ success: true, message: 'कथा नाकारली / काढली (Success story deleted)' });
    }
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'सर्व्हर त्रुटी (Server error)' });
  }
});

module.exports = router;
