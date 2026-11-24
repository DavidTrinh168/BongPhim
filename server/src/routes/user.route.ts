import {Router} from 'express';
// import { } from '';
// import { } from '';
// import { } from '';

import { verifyToken, authorizeRole } from '../middlewares/auth.middleware.js';

const userRouter: Router = Router();

userRouter.post('/', verifyToken, authorizeRole(['admin', 'moderator']));
userRouter.get('/all', verifyToken, authorizeRole(['admin', 'moderator']));
userRouter.get('/:id', verifyToken, authorizeRole(['admin', 'moderator']));
userRouter.delete('/:id', verifyToken, authorizeRole(['admin', 'moderator']));
userRouter.patch('/:id', verifyToken, authorizeRole(['admin', 'moderator']));


export default userRouter;