import crypto from 'crypto';

function safeEqual(a, b) {
  const hashA = crypto.createHash('sha256').update(String(a)).digest();
  const hashB = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

export function verifyCredentials(username, password) {
  const expectedUser = process.env.ADMIN_USERNAME;
  const expectedPass = process.env.ADMIN_PASSWORD;
  if (!expectedUser || !expectedPass) return false;
  return safeEqual(username, expectedUser) && safeEqual(password, expectedPass);
}

export function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Basic ')) {
    res.setHeader('WWW-Authenticate', 'Basic realm="IndustrialMonitoring"');
    return res.status(401).json({ message: 'Authentication required.' });
  }

  const decoded = Buffer.from(header.slice(6), 'base64').toString('utf8');
  const sepIndex = decoded.indexOf(':');
  if (sepIndex === -1) {
    return res.status(401).json({ message: 'Invalid authorization header.' });
  }

  const username = decoded.slice(0, sepIndex);
  const password = decoded.slice(sepIndex + 1);

  if (!verifyCredentials(username, password)) {
    return res.status(401).json({ message: 'Invalid username or password.' });
  }

  req.user = { username };
  return next();
}
