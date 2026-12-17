function serializeUser(user) {
  const value = user.toJSON();
  delete value.passwordHash;
  value.id = String(value.id);
  return value;
}

module.exports = { serializeUser };
