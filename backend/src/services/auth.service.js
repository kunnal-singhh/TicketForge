const ApiError = require('../utils/ApiError');

function toSlug(value) {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

class AuthService {
  constructor({
    userRepository,
    tenantRepository = null,
    passwordService,
    tokenService,
  }) {
    this.userRepository = userRepository;
    this.tenantRepository = tenantRepository;
    this.passwordService = passwordService;
    this.tokenService = tokenService;
  }

  async register({ name, email, password, tenantSlug, tenantName }) {
    const normalizedEmail = email.toLowerCase().trim();
    const existing = await this.userRepository.findByEmail(normalizedEmail);
    if (existing) {
      throw new ApiError(409, 'An account with this email already exists.');
    }

    let tenant = null;
    if (this.tenantRepository) {
      const resolvedSlug =
        (tenantSlug && tenantSlug.trim().toLowerCase()) ||
        (tenantName && toSlug(tenantName)) ||
        'default';
      tenant = await this.tenantRepository.findOrCreateBySlug({
        slug: resolvedSlug,
        name: tenantName,
      });
    }

    const passwordHash = await this.passwordService.hash(password);
    // Public registration always assigns USER role to prevent privilege escalation.
    const user = await this.userRepository.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'USER',
      ...(tenant ? { tenantId: tenant.id } : {}),
    });

    const token = this.tokenService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
      ...(user.tenantId ? { tenantId: user.tenantId, tenantSlug: user.tenantSlug } : {}),
    });

    return { token, user };
  }

  async login({ email, password, tenantSlug }) {
    const normalizedEmail = email.toLowerCase().trim();
    const userRecord = await this.userRepository.findByEmail(normalizedEmail);
    if (!userRecord) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    const isValid = await this.passwordService.compare(password, userRecord.passwordHash);
    if (!isValid) {
      throw new ApiError(401, 'Invalid email or password.');
    }

    if (
      tenantSlug &&
      userRecord.tenantSlug &&
      userRecord.tenantSlug !== tenantSlug.trim().toLowerCase()
    ) {
      throw new ApiError(401, 'Invalid email, password, or workspace.');
    }

    const user = {
      id: userRecord.id,
      name: userRecord.name,
      email: userRecord.email,
      role: userRecord.role,
      ...(userRecord.tenantId
        ? {
            tenantId: userRecord.tenantId,
            tenantSlug: userRecord.tenantSlug,
            tenantName: userRecord.tenantName,
          }
        : {}),
      createdAt: userRecord.createdAt,
    };

    const token = this.tokenService.sign({
      sub: user.id,
      email: user.email,
      role: user.role,
      ...(user.tenantId ? { tenantId: user.tenantId, tenantSlug: user.tenantSlug } : {}),
    });

    return { token, user };
  }
}

module.exports = AuthService;
