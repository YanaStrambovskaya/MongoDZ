function authValidation(req, res, next) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: `Required fields are missing` });
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ message: `email is invalid` });
  }

  if (password.length < 8) {
    return res.status(400).json({ message: `Password is too short` });
  }
  next();
}

module.exports = authValidation;
