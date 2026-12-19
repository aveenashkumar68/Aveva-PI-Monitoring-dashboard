import { verifyCredentials } from '../middleware/auth.js';

export function login(req, res) {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required.' });
  }

  if (!verifyCredentials(username, password)) {
    return res.status(401).json({ message: 'Invalid username or password.' });
  }

  const token = Buffer.from(`${username}:${password}`, 'utf8').toString('base64');
  return res.json({ username, token });
}
