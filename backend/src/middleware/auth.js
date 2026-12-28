const jwt = require('jsonwebtoken');
const { getJwtSecret } = require('../utils/jwtSecret');

module.exports = (request, h) => {
  const authHeader = request.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return h.response({ error: 'Token não fornecido' }).code(401).takeover();
  }

  const token = authHeader.slice(7).trim();
  if (!token) {
    return h.response({ error: 'Token não fornecido' }).code(401).takeover();
  }

  let secret;
  try {
    secret = getJwtSecret();
  } catch (error) {
    return h.response({ error: 'JWT_SECRET não configurado' }).code(500).takeover();
  }

  try {
    request.user = jwt.verify(token, secret);
    return h.continue;
  } catch (error) {
    return h.response({ error: 'Token inválido ou expirado' }).code(401).takeover();
  }
};
