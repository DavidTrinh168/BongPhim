import {Router} from 'express';
import {register, login, verirfyEmail} from '../controllers/user.controller.js';
import { validate } from '../middlewares/validate.js';
import { registerUserSchema } from '../schemas/user.schema.js';


const authRouter: Router = Router();

authRouter.get ('/register', validate(registerUserSchema), register);
authRouter.get ('/login', login);
authRouter.get ('/verify', verirfyEmail);

export default authRouter;