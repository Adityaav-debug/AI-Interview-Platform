const jwt = require('jsonwebtoken');

module.exports = function (req, res, next) {
  // Get token from header or query string
  const authHeader = req.header('Authorization');
  const token = (authHeader && authHeader.split(' ')[1]) || req.query.token;

  // Check if not token
  if (!token) {
    return res.status(401).json({ error: 'No token, authorization denied' });
  }

  // Verify token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'secret');
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Token is not valid' });
  }
};
