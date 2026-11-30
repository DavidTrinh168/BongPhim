import {Router} from 'express';
import { createrUser, getUsers, getUserDetail, updateUser, deleteUser } from '../controllers/user.controller.js';

import { verifyToken, authorizeRole } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.js';
import { adminCreateUserSchema, adminUpdateUserSchema } from '../schemas/user.schema.js';

const userRouter: Router = Router();

userRouter.post('/', verifyToken, authorizeRole(['admin', 'moderator']), validate(adminCreateUserSchema), createrUser);
userRouter.get('/all', verifyToken, authorizeRole(['admin', 'moderator']), getUsers);
userRouter.get('/:id', verifyToken, authorizeRole(['admin', 'moderator']), getUserDetail);
userRouter.delete('/:id', verifyToken, authorizeRole(['admin', 'moderator']), deleteUser);
userRouter.patch('/:id', verifyToken, authorizeRole(['admin', 'moderator']), validate(adminUpdateUserSchema), updateUser);


export default userRouter;