import { Router } from "express";
import { UserController } from '../modules/users/user.controller.js';
import { validate } from "../middlewares/validation.middleware.js";
import { validateCreateUserDto } from "../middlewares/users/validateCreateUserRequest.middleware.js";
import { validateUpdateUserDto } from "../middlewares/users/validateUpdateUserRequest.middleware.js";
import { validateUpdatePasswordDto } from "../middlewares/users/validateUpdatePasswordRequest.middleware.js";
import { authMiddleware } from '../middlewares/auth/auth.middleware.js';

const router = new Router();
const userController = new UserController();

router.use(authMiddleware);

router.get('/getMe', userController.getMyProfile);
router.patch('/updateMe', validate(validateUpdateUserDto), userController.updateUser);
router.patch('/updatepassMe', validate(validateUpdatePasswordDto), userController.updatePassword);
router.delete('/deleteMe', userController.deleteUser);

export default router;