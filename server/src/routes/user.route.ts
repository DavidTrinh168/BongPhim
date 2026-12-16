import {Router} from 'express';
import { createrUser, getUsers, getUserDetail, updateUser, deleteUser } from '../controllers/user.controller.js';

import { authenticate, authorizeRole } from '../middlewares/auth.middleware.js';
import { validate } from '../middlewares/validate.middleware.js';
import { adminCreateUserSchema, adminUpdateUserSchema } from '../schemas/user.schema.js';

const userRouter: Router = Router();

userRouter.post('/', authenticate, authorizeRole('admin', 'moderator'), validate(adminCreateUserSchema), createrUser);
userRouter.get('/all', authenticate, authorizeRole('admin', 'moderator'), getUsers);
userRouter.get('/:id', authenticate, authorizeRole('admin', 'moderator'), getUserDetail);
userRouter.delete('/:id', authenticate, authorizeRole('admin', 'moderator'), deleteUser);
userRouter.patch('/:id', authenticate, authorizeRole('admin', 'moderator'), validate(adminUpdateUserSchema), updateUser);


export default userRouter;