import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { randomBytes } from 'node:crypto';
import { dbService } from './db.js';

// Evaluate after dotenv initialization, not at ESM import time.
const developmentSecret = randomBytes(32).toString('hex');
function getJwtSecret() {
  const configured = process.env.JWT_SECRET?.trim();
  if (configured && configured.length >= 32 && !/^(?:replace|your|change|example)/i.test(configured)) {
    return configured;
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Configure a unique JWT_SECRET of at least 32 characters before deployment.');
  }
  // Local developer sessions intentionally expire on restart without a configured key.
  return developmentSecret;
}
const COOKIE_NAME = 'domain_portal_token';

// Admin email list from environment
function getAdminEmails() {
  return (process.env.ADMIN_EMAILS || '')
    .split(',')
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);
}

export const authService = {
  hashPassword(password) {
    const salt = bcrypt.genSaltSync(10);
    return bcrypt.hashSync(password, salt);
  },

  comparePassword(plain, hash) {
    if (!plain || !hash) return false;
    return bcrypt.compareSync(plain, hash);
  },

  isAdminEmail(email) {
    if (!email) return false;
    return getAdminEmails().includes(email.trim().toLowerCase());
  },

  generateToken(user) {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
        clientRef: user.client_ref,
        name: user.name
      },
      getJwtSecret(),
      { expiresIn: '7d' }
    );
  },

  verifyToken(token) {
    try {
      return jwt.verify(token, getJwtSecret());
    } catch {
      return null;
    }
  },

  decodeFirebaseToken(token) {
    try {
      const decoded = jwt.decode(token);
      if (decoded && (decoded.iss?.includes('securetoken.google.com') || decoded.user_id || decoded.sub)) {
        return {
          uid: decoded.user_id || decoded.sub,
          email: (decoded.email || '').toLowerCase(),
          name: decoded.name || decoded.display_name || ''
        };
      }
      return null;
    } catch {
      return null;
    }
  },

  getCookieOptions() {
    return {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    };
  },

  COOKIE_NAME
};

export async function requireAuth(req, res, next) {
  // Check cookie or Bearer token header
  let token = req.cookies && req.cookies[COOKIE_NAME];
  if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer ')) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({ error: 'Authentication required. Please sign in.' });
  }

  let user = null;
  const payload = authService.verifyToken(token);

  if (payload) {
    user = await dbService.getUserById(payload.id);
  } else {
    // Check if token is a Firebase ID Token
    const fbDecoded = authService.decodeFirebaseToken(token);
    if (fbDecoded) {
      user = await dbService.getUserById(fbDecoded.uid);
      if (!user && fbDecoded.email) {
        user = await dbService.getUserByEmail(fbDecoded.email);
      }
    }
  }

  if (!user) {
    res.clearCookie(COOKIE_NAME);
    return res.status(401).json({ error: 'Session expired or invalid token. Please sign in again.' });
  }

  req.user = user;
  next();
}

export function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden. Administrator privileges required.' });
  }
  next();
}
