/**
 * Authorize specific roles
 * @param  {...string} roles - allowed roles (e.g. 'donor', 'requester', 'admin')
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Forbidden: Access restricted to [${roles.join(', ')}] roles.`
      });
    }

    next();
  };
};

module.exports = { authorize };
