const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');

// 1. Simulate Premium Payment & Auto Activation
router.post('/charge', authenticateToken, async (req, res) => {
  const db = req.app.get('db');
  const userId = req.user.id;

  const { amount, planDuration, paymentMethod } = req.body; // planDuration in months (1, 3, 6, 12)

  if (!amount || !planDuration || !paymentMethod) {
    return res.status(400).json({ message: 'सर्व पेमेंट माहिती आवश्यक आहे (All payment details are required)' });
  }

  // Generate mock transaction ID
  const transactionId = 'TXN-' + Date.now() + '-' + Math.floor(1000 + Math.random() * 9000);

  try {
    await db.run('BEGIN TRANSACTION');

    // Insert payment record
    await db.run(`
      INSERT INTO payments (user_id, amount, plan_duration, payment_method, transaction_id, status)
      VALUES (?, ?, ?, ?, ?, 'completed')
    `, [userId, amount, planDuration, paymentMethod, transactionId]);

    // Calculate expiry date
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + parseInt(planDuration));
    const expiryStr = expiryDate.toISOString().slice(0, 19).replace('T', ' ');

    // Update user to premium
    await db.run(`
      UPDATE users 
      SET is_premium = 1, premium_expiry = ?
      WHERE id = ?
    `, [expiryStr, userId]);

    await db.run('COMMIT');

    return res.json({
      success: true,
      message: 'पेमेंट यशस्वी झाले! प्रीमियम सक्रिय केले गेले आहे. (Payment successful! Premium features activated.)',
      transactionId,
      expiryDate: expiryStr
    });
  } catch (error) {
    await db.run('ROLLBACK');
    console.error(error);
    return res.status(500).json({ message: 'पेमेंट प्रक्रिया करताना त्रुटी आली (Error processing payment)' });
  }
});

// 2. Fetch User Payment History
router.get('/history', authenticateToken, async (req, res) => {
  const db = req.app.get('db');
  const userId = req.user.id;

  try {
    const history = await db.all('SELECT * FROM payments WHERE user_id = ? ORDER BY created_at DESC', [userId]);
    return res.json({ success: true, history });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ message: 'इतिहास मिळवताना त्रुटी (Error retrieving payment history)' });
  }
});

module.exports = router;
