const AuthService = require('../../src/services/auth.service');
const ApiError = require('../../src/utils/ApiError');

describe('AuthService (Unit)', () => {
  let userRepository;
  let passwordService;
  let tokenService;
  let authService;

  beforeEach(() => {
    userRepository = {
      findByEmail: jest.fn(),
      findById: jest.fn(),
      create: jest.fn(),
    };
    passwordService = {
      hash: jest.fn(),
      compare: jest.fn(),
    };
    tokenService = {
      sign: jest.fn(),
      verify: jest.fn(),
    };
    authService = new AuthService({
      userRepository,
      passwordService,
      tokenService,
    });
  });

  describe('register', () => {
    it('registers a new USER, hashes password, and returns token + safe user', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      passwordService.hash.mockResolvedValue('hashed_pw_123');
      userRepository.create.mockResolvedValue({
        id: 'user-1',
        name: 'Alice',
        email: 'alice@example.com',
        role: 'USER',
        createdAt: new Date('2026-01-01T00:00:00Z'),
      });
      tokenService.sign.mockReturnValue('jwt-token-abc');

      const result = await authService.register({
        name: 'Alice',
        email: 'Alice@Example.com',
        password: 'Password123!',
      });

      expect(userRepository.findByEmail).toHaveBeenCalledWith('alice@example.com');
      expect(passwordService.hash).toHaveBeenCalledWith('Password123!');
      expect(userRepository.create).toHaveBeenCalledWith({
        name: 'Alice',
        email: 'alice@example.com',
        passwordHash: 'hashed_pw_123',
        role: 'USER',
      });
      expect(tokenService.sign).toHaveBeenCalledWith({
        sub: 'user-1',
        email: 'alice@example.com',
        role: 'USER',
      });
      expect(result).toEqual({
        token: 'jwt-token-abc',
        user: {
          id: 'user-1',
          name: 'Alice',
          email: 'alice@example.com',
          role: 'USER',
          createdAt: new Date('2026-01-01T00:00:00Z'),
        },
      });
    });

    it('throws 409 ApiError when email is already registered', async () => {
      userRepository.findByEmail.mockResolvedValue({
        id: 'existing-1',
        email: 'alice@example.com',
      });

      await expect(
        authService.register({
          name: 'Alice',
          email: 'alice@example.com',
          password: 'Password123!',
        })
      ).rejects.toMatchObject({
        statusCode: 409,
        message: 'An account with this email already exists.',
      });

      expect(userRepository.create).not.toHaveBeenCalled();
    });
  });

  describe('login', () => {
    it('logs in valid user and returns token + safe user', async () => {
      userRepository.findByEmail.mockResolvedValue({
        id: 'user-1',
        name: 'Alice',
        email: 'alice@example.com',
        passwordHash: 'hashed_pw_123',
        role: 'ADMIN',
        createdAt: new Date('2026-01-01T00:00:00Z'),
      });
      passwordService.compare.mockResolvedValue(true);
      tokenService.sign.mockReturnValue('jwt-token-xyz');

      const result = await authService.login({
        email: 'ALICE@example.com',
        password: 'Password123!',
      });

      expect(userRepository.findByEmail).toHaveBeenCalledWith('alice@example.com');
      expect(passwordService.compare).toHaveBeenCalledWith('Password123!', 'hashed_pw_123');
      expect(result.token).toBe('jwt-token-xyz');
      expect(result.user).not.toHaveProperty('passwordHash');
      expect(result.user.role).toBe('ADMIN');
    });

    it('throws 401 ApiError when user does not exist', async () => {
      userRepository.findByEmail.mockResolvedValue(null);

      await expect(
        authService.login({
          email: 'missing@example.com',
          password: 'Password123!',
        })
      ).rejects.toBeInstanceOf(ApiError);

      await expect(
        authService.login({
          email: 'missing@example.com',
          password: 'Password123!',
        })
      ).rejects.toMatchObject({ statusCode: 401 });
    });

    it('throws 401 ApiError when password does not match', async () => {
      userRepository.findByEmail.mockResolvedValue({
        id: 'user-1',
        email: 'alice@example.com',
        passwordHash: 'hashed_pw_123',
        role: 'USER',
      });
      passwordService.compare.mockResolvedValue(false);

      await expect(
        authService.login({
          email: 'alice@example.com',
          password: 'WrongPassword',
        })
      ).rejects.toMatchObject({ statusCode: 401 });
    });
  });
});
