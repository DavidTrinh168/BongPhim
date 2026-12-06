import {Router} from 'express';
import {register, login, verifyEmail} from '../controllers/user.controller.js';
import { validate } from '../middlewares/validate.js';
import { registerUserSchema } from '../schemas/user.schema.js';


const authRouter: Router = Router();

authRouter.post ('/register', validate(registerUserSchema), register);
authRouter.post ('/login', login);
authRouter.post ('/verify', verifyEmail);

export default authRouter;