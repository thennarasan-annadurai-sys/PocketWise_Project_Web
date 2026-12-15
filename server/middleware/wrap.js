// Forwards errors from async route handlers to Express
module.exports = (fn) => (req, res, next) => fn(req, res, next).catch(next);
