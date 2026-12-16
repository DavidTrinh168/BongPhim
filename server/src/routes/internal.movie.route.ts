import {Router} from 'express';
import { createrMovie, getMovies, getMovieDetail, deleteMovie, updateMovie } from '../controllers/movie.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createMovieSchema, updateMovieSchema  } from '../schemas/movie.schema.js';

// Import Middleware giả
import { authenticate, authorizeRole } from '../middlewares/auth.middleware.js';

const internalMovieRouter: Router = Router();

internalMovieRouter.post('/', authenticate, authorizeRole('admin', 'moderator'), validate(createMovieSchema), createrMovie);
internalMovieRouter.get('/all', authenticate, authorizeRole('admin', 'moderator'), getMovies);
internalMovieRouter.get('/:id', authenticate, authorizeRole('admin', 'moderator'), getMovieDetail);
internalMovieRouter.delete('/:id', authenticate, authorizeRole('admin', 'moderator'), deleteMovie);
internalMovieRouter.patch('/:id', authenticate, authorizeRole('admin', 'moderator'), validate(updateMovieSchema), updateMovie);


export default internalMovieRouter;