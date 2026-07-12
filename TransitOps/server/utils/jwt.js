import jwt from 'jsonwebtoken';
import crypto from 'crypto';
import config from '../config/index.js';

export const signAccessToken = (payload) => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
};

export const signRefreshToken = (payload) => {
  return jwt.sign(payload, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });
};

export const verifyAccessToken = (token) => {
  return jwt.verify(token, config.jwt.secret);
};

export const verifyRefreshToken = (token) => {
  return jwt.verify(token, config.jwt.refreshSecret);
};

export const hashToken = (token) => {
  return crypto.createHash('sha256').update(token).digest('hex');
};

export const getRefreshExpiryDate = () => {
  const match = /^(\d+)([smhd])$/.exec(config.jwt.refreshExpiresIn || '7d');
  const amount = match ? Number(match[1]) : 7;
  const unit = match ? match[2] : 'd';

  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return new Date(Date.now() + amount * (multipliers[unit] || multipliers.d));
};
