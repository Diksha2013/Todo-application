const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Verifies the JWT and attaches req.user = { id }. Every task and profile route uses this.
module.exports = async function auth(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : null;
    if (!token) return res.status(401).json({ message: 'Please sign in to continue' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const exists = await User.exists({ _id: payload.id });
    if (!exists) return res.status(401).json({ message: 'Account no longer exists' });

    req.user = { id: payload.id };
    next();
  } catch (err) {
    res.status(401).json({ message: 'Your session has expired. Please sign in again' });
  }
};
