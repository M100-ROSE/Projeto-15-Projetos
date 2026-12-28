const OBJECT_ID_PATTERN = /^[a-fA-F0-9]{24}$/;

function isValidObjectId(id) {
  return typeof id === 'string' && OBJECT_ID_PATTERN.test(id);
}

function pick(source, fields) {
  const result = {};
  fields.forEach((field) => {
    if (source && source[field] !== undefined) {
      result[field] = source[field];
    }
  });
  return result;
}

function handleError(h, error, fallbackMessage) {
  if (error && error.name === 'ValidationError') {
    return h.response({ error: error.message }).code(400);
  }
  if (error && error.name === 'CastError') {
    return h.response({ error: 'ID inválido' }).code(400);
  }
  if (error && error.code === 11000) {
    return h.response({ error: 'Registro duplicado' }).code(400);
  }
  return h.response({ error: fallbackMessage }).code(500);
}

module.exports = { isValidObjectId, pick, handleError };
