import jwt from 'jsonwebtoken';

/**
 * Generates a signed JWT access token for the given user ID.
 * Fails explicitly if JWT_SECRET is missing or left as a placeholder.
 */
const generateToken = (userId) => {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret || secret === 'replace_with_a_strong_random_secret') {
    throw new Error('JWT_SECRET is not properly configured in environment variables');
  }

  return jwt.sign({ id: userId }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
};

export default generateToken;
