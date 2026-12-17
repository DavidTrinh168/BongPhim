import { Router } from 'express';
import publicMovieRouter from './public.movie.route.js';
import internalMovieRouter from './internal.movie.route.js'
import internalEpisodeRouter from './internal.episode.route.js'
import authRouter from './auth.route.js';
import userRouter from './user.route.js';
import profileRouter from './profile.route.js';

const rootRouter: Router = Router();

// ==========================================
// 1. PUBLIC ROUTES (Dành cho User/Khách/Mobile App)
// ==========================================
// Đường dẫn thực tế sẽ là: /api/v1/public/movies/
rootRouter.use('/public/movies', publicMovieRouter);
rootRouter.use('/public/auth', authRouter);
rootRouter.use('/public/profile', profileRouter);


// ==========================================
// 2. ADMIN ROUTES (Dành cho Quản trị viên trên Web Admin)
// ==========================================
// Đường dẫn thực tế sẽ là: /api/v1/cms/movies/
rootRouter.use('/cms/movies', internalMovieRouter);
rootRouter.use('/cms/episodes', internalEpisodeRouter);
rootRouter.use('/cms/users', userRouter);

export default rootRouter;