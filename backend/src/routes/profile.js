const router = require('express').Router();
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const auth = require('../middleware/auth');
const wrap = require('../middleware/wrap');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.use(auth);

router.get(
  '/',
  wrap(async (req, res) => {
    res.json({ user: await User.findById(req.user.id) });
  })
);

router.put(
  '/',
  wrap(async (req, res) => {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const bio = String(req.body.bio || '').trim();

    if (!name) return res.status(400).json({ message: 'Name is required' });
    if (!EMAIL_RE.test(email)) return res.status(400).json({ message: 'Enter a valid email address' });
    if (bio.length > 300) return res.status(400).json({ message: 'Bio must be 300 characters or fewer' });

    const taken = await User.exists({ email, _id: { $ne: req.user.id } });
    if (taken) return res.status(409).json({ message: 'That email is already registered' });

    const user = await User.findByIdAndUpdate(req.user.id, { name, email, bio }, { new: true, runValidators: true });
    res.json({ user });
  })
);

router.put(
  '/password',
  wrap(async (req, res) => {
    const currentPassword = String(req.body.currentPassword || '');
    const newPassword = String(req.body.newPassword || '');

    if (newPassword.length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters' });

    const user = await User.findById(req.user.id).select('+password');
    if (!(await bcrypt.compare(currentPassword, user.password))) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }
    user.password = await bcrypt.hash(newPassword, 12);
    await user.save();
    res.json({ message: 'Password updated' });
  })
);

module.exports = router;
