import { Router } from "express";
import { AuthenticationController } from "../modules/auth/auth.controller.js";
import { validate } from "../middlewares/validation.middleware.js";
import { validateLoginRequest } from "../middlewares/auth/validate-loginRequest.middleware.js";
import { validateRefreshTokenRequest } from "../middlewares/auth/validate-refreshToken.middleware.js";
import { validateRegisterUserDto } from "../middlewares/auth/validate-registerUser.middleware.js";
import { authMiddleware } from "../middlewares/auth/auth.middleware.js";
import { loginRateLimiter } from "../middlewares/auth/rateLimiter.middleware.js";

const router = Router();
const authenticationController = new AuthenticationController();

router.post('/register', validate(validateRegisterUserDto), authenticationController.registerNewUser);
router.post('/login', validate(validateLoginRequest), loginRateLimiter, authenticationController.logIn);
router.post('/refresh', validateRefreshTokenRequest, authenticationController.refresh);
router.post('/logout', authMiddleware, authenticationController.logOut);

export default router;