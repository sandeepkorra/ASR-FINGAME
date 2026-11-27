import jwt from 'jsonwebtoken';
import crypto from 'crypto';

const getSecret = (name, developmentFallback) => {
  const secret = process.env[name];
  if (process.env.NODE_ENV === 'production' && !secret) {
    throw new Error(`${name} must be configured in production.`);
  }
  return secret || developmentFallback;
};

const ACCESS_SECRET = getSecret('JWT_ACCESS_SECRET', 'asr_default_access_secret_for_development_mode_only');
const REFRESH_SECRET = getSecret('JWT_REFRESH_SECRET', 'asr_default_refresh_secret_for_development_mode_only');
const ACCESS_EXPIRES_IN = process.env.JWT_ACCESS_EXPIRES_IN || '15m';
const REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

export const generateAccessToken = (user) => {
  return jwt.sign(
    {
      id: user._id || user.id,
      email: user.email,
      username: user.username,
      role: user.role,
      jti: crypto.randomUUID(),
    },
    ACCESS_SECRET,
    { expiresIn: ACCESS_EXPIRES_IN }
  );
};

export const generateRefreshToken = (user) => {
  return jwt.sign(
    {
      id: user._id || user.id,
      role: user.role,
      jti: crypto.randomUUID(),
    },
    REFRESH_SECRET,
    { expiresIn: REFRESH_EXPIRES_IN }
  );
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, ACCESS_SECRET);
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, REFRESH_SECRET);
};

export const getRefreshTokenExpiryDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 7);
  return d;
};
