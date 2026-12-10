const ApiError = require('../utils/ApiError');

class AuthService {
  constructor({ userRepository, passwordService, tokenService }) {
    this.userRepository = userRepository;
    this.passwordService = passwordService;
    this.tokenService = tokenService;
  }

  async register({ name, email, password }) {
    const normalizedEmail = email.toLowerCase().trim();
    const existing = await this.userRepository.findByEmail(normalizedEmail);
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists.');
    }

    const passwordHash = await this.passwordService.hash(password);
    // Public registration always assigns USER role to prevent privilege escalation.
    const user = await this.userRepository.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'USER',
    });

    const token = this.tokenService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return { token, user };
  }

  async login({ email, password }) {
    const normalizedEmail = email.toLowerCase().trim();
    const userRecord = await this.userRepository.findByEmail(normalizedEmail);
    if (!userRecord) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const isValid = await this.passwordService.compare(password, userRecord.passwordHash);
    if (!isValid) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const user = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      role: userRecord.role,
      createdAt: userRecord.createdAt,
    };

    const token = this.tokenService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
    });

    return { token, user };
  }
}

module.exports = AuthService;
