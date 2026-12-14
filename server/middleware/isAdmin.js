module.exports = function(req, res, next) {
  if (req.student && req.student.role === 'admin') {
    next();
  } else {
    res.status(403).json({ message: 'Access denied. Admin only.' });
  }
};