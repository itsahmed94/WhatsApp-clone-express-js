const { AsyncHandler } = require("./async");

exports.whereWith = (where) =>
  AsyncHandler((req, res, next) => {
    req.where = { ...where, ...(req.params ? req.params : {}) };
    next();
  });
