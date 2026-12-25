import {Router} from 'express';
import { authenticate } from '../middlewares/auth.middleware.js';
import { changePassSchema, updateProfileSchema } from '../schemas/user.schema.js';
import { validate } from '../middlewares/validate.middleware.js';
import { changePassword, getProfile, updateProfile } from '../controllers/profile.controller.js';
import { imageUpload } from '../middlewares/multer.middleware.js';

const profileRouter: Router = Router();

profileRouter.get ('/me', authenticate, getProfile);
profileRouter.patch ('/me', authenticate, imageUpload.single('avatar'), validate(updateProfileSchema), updateProfile);
profileRouter.patch ('/me/password', authenticate, validate(changePassSchema), changePassword);

export default profileRouter;