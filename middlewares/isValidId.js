const mongoose = require("mongoose");

function isValidId(req, res, next) {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    const err = new Error("Id is not valid");
    err.status = 400;
    next(err);
    return;
  }
  next();
}

module.exports = isValidId;
