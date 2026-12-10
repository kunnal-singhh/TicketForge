const ApiResponse = require('../utils/ApiResponse');
const asyncHandler = require('../utils/asyncHandler');

function createAuthController(authService) {
  return {
    register: asyncHandler(async (req, res) => {
      const result = await authService.register(req.body);
      return res
        .status(201)
        .json(new ApiResponse(201, result, 'User registered successfully.'));
    }),

    login: asyncHandler(async (req, res) => {
      const result = await authService.login(req.body);
      return res
        .status(200)
        .json(new ApiResponse(200, result, 'Login successful.'));
    }),

    me: asyncHandler(async (req, res) => {
      return res
        .status(200)
        .json(new ApiResponse(200, { user: req.user }, 'User profile retrieved.'));
    }),
  };
}

module.exports = createAuthController;
