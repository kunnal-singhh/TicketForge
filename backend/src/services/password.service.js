const bcrypt = require('bcryptjs');

class PasswordService {
  constructor(saltRounds = 10) {
    this.saltRounds = saltRounds;
  }

  async hash(plainText) {
    return bcrypt.hash(plainText, this.saltRounds);
  }

  async compare(plainText, hash) {
    return bcrypt.compare(plainText, hash);
  }
}

module.exports = PasswordService;
