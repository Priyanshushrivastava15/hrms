// server/auth/middleware.js

import jwt from 'jsonwebtoken';

// Middleware to verify JWT and attach user info to request
export function authenticate(req, res, next) {
  const authHeader = req.headers['authorization'];
  let token = null;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.split(' ')[1];
  } else if (req.cookies && req.cookies.auth_token) {
    token = req.cookies.auth_token;
  }
  if (!token) return res.status(401).json({ error: 'Missing Authorization token' });

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    // Attach user info to request for later use
    req.user = {
      id: payload.sub,
      role: payload.role,
      companyId: payload.companyId,
      email: payload.email,
    };
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
}

// Helper to authorize based on allowed roles
export function authorize(allowedRoles = []) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthenticated' });
    if (allowedRoles.length && !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Forbidden: insufficient role' });
    }
    next();
  };
}
