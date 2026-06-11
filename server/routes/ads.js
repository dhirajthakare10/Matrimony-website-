const express = require('express');
const router = express.Router();
const { authenticateToken, requireAdmin } = require('../middleware/auth');

// 1. Get Active Advertisements (Public)
router.get('/', async (req, res) => {
  const db = req.app.get('db');
  try {
    const ads = await db.all('SELECT * FROM advertisements WHERE is_active = 1');
    return res.json({ success: true, ads });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'जाहिराती मिळवताना त्रुटी (Error fetching advertisements)' });
  }
});

// 2. Admin: Get All Advertisements (Active and Inactive)
router.get('/all', authenticateToken, requireAdmin, async (req, res) => {
  const db = req.app.get('db');
  try {
    const ads = await db.all('SELECT * FROM advertisements ORDER BY id DESC');
    return res.json({ success: true, ads });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'माहिती मिळवताना त्रुटी (Error retrieving ads)' });
  }
});

// 3. Admin: Create New Advertisement
router.post('/', authenticateToken, requireAdmin, async (req, res) => {
  const db = req.app.get('db');
  const { title, category, contact_number, image_url, link_url } = req.body;

  if (!title || !category || !image_url) {
    return res.status(400).json({ message: 'शीर्षक, श्रेणी आणि प्रतिमा आवश्यक आहेत (Title, category and image are required)' });
  }

  try {
    await db.run(`
      INSERT INTO advertisements (title, category, contact_number, image_url, link_url, is_active)
      VALUES (?, ?, ?, ?, ?, 1)
    `, [title, category, contact_number, image_url, link_url || '#']);

    return res.json({ success: true, message: 'जाहिरात यशस्वीरित्या जोडली गेली (Advertisement added successfully)' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'जाहिरात जोडताना त्रुटी (Error adding advertisement)' });
  }
});

// 4. Admin: Toggle Ad Status
router.post('/toggle', authenticateToken, requireAdmin, async (req, res) => {
  const db = req.app.get('db');
  const { adId, is_active } = req.body;

  try {
    await db.run('UPDATE advertisements SET is_active = ? WHERE id = ?', [is_active ? 1 : 0, adId]);
    return res.json({ success: true, message: 'जाहिरात स्थिती बदलली (Advertisement status updated)' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'स्थिती बदलताना त्रुटी (Error updating ad status)' });
  }
});

// 5. Admin: Delete Advertisement
router.delete('/:id', authenticateToken, requireAdmin, async (req, res) => {
  const db = req.app.get('db');
  const adId = req.params.id;

  try {
    await db.run('DELETE FROM advertisements WHERE id = ?', [adId]);
    return res.json({ success: true, message: 'जाहिरात यशस्वीरित्या काढली गेली (Advertisement deleted)' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'जाहिरात काढताना त्रुटी (Error deleting advertisement)' });
  }
});

module.exports = router;
