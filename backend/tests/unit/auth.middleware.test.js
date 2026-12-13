const { createAuthMiddleware, requireRole } = require('../../src/middlewares/auth.middleware');

describe('Auth & RBAC Middleware (Unit)', () => {
  let tokenService;
  let userRepository;
  let authenticate;
  let res;
  let next;

  beforeEach(() => {
    tokenService = { verify: jest.fn() };
    userRepository = { findById: jest.fn() };
    authenticate = createAuthMiddleware({ tokenService, userRepository });
    res = {};
    next = jest.fn();
  });

  it('passes 401 ApiError when Authorization header is missing', async () => {
    const req = { headers: {} };

    await authenticate(req, res, next);

    expect(next).toHaveBeenCalledTimes(1);
    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
  });

  it('passes 401 ApiError when token verification fails', async () => {
    const req = { headers: { authorization: 'Bearer bad.token.here' } };
    tokenService.verify.mockImplementation(() => {
      throw new Error('jwt malformed');
    });

    await authenticate(req, res, next);

    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
  });

  it('passes 401 ApiError when user from token no longer exists', async () => {
    const req = { headers: { authorization: 'Bearer valid.token' } };
    tokenService.verify.mockReturnValue({ sub: 'deleted-user' });
    userRepository.findById.mockResolvedValue(null);

    await authenticate(req, res, next);

    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(401);
  });

  it('attaches safe user to req.user and calls next() on valid token', async () => {
    const req = { headers: { authorization: 'Bearer valid.token' } };
    tokenService.verify.mockReturnValue({ sub: 'user-1' });
    userRepository.findById.mockResolvedValue({
      id: 'user-1',
      name: 'Alice',
      email: 'alice@example.com',
      role: 'USER',
    });

    await authenticate(req, res, next);

    expect(req.user).toEqual({
      id: 'user-1',
      name: 'Alice',
      email: 'alice@example.com',
      role: 'USER',
    });
    expect(next).toHaveBeenCalledWith();
  });

  it('rejects cross-tenant x-tenant-slug spoofing with 403', async () => {
    const req = {
      headers: {
        authorization: 'Bearer valid.token',
        'x-tenant-slug': 'other-org',
      },
    };
    tokenService.verify.mockReturnValue({ sub: 'user-1' });
    userRepository.findById.mockResolvedValue({
      id: 'user-1',
      name: 'Alice',
      email: 'alice@example.com',
      role: 'USER',
      tenantId: 'tenant-1',
      tenantSlug: 'acme',
    });

    await authenticate(req, res, next);

    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(403);
  });

  it('requireRole rejects unauthorized role with 403', () => {
    const middleware = requireRole('ADMIN');
    const req = { user: { id: 'user-1', role: 'USER' } };

    middleware(req, res, next);

    const err = next.mock.calls[0][0];
    expect(err.statusCode).toBe(403);
  });

  it('requireRole allows matching role', () => {
    const middleware = requireRole('ADMIN');
    const req = { user: { id: 'admin-1', role: 'ADMIN' } };

    middleware(req, res, next);

    expect(next).toHaveBeenCalledWith();
  });
});
