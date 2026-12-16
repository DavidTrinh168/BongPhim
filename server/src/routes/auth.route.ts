import {Router} from 'express';
import {register, login, verifyEmail, refresh, logout} from '../controllers/user.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { loginUserSchema, registerUserSchema } from '../schemas/user.schema.js';


const authRouter: Router = Router();

authRouter.post ('/register', validate(registerUserSchema), register);
authRouter.post ('/login',validate(loginUserSchema), login);
authRouter.post('/refresh', refresh);
authRouter.post('/logout', logout);
authRouter.post ('/verify', verifyEmail);

export default authRouter;