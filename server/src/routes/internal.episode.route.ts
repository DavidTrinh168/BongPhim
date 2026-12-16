import {Router} from 'express';
import { createrEpisode, getEpisodes, getEpisodeDetail, deleteEpisode, updateEpisode } from '../controllers/episode.controller.js';
import { validate } from '../middlewares/validate.middleware.js';
import { createEpisodeSchema, updateEpisodeSchema  } from '../schemas/episode.schema.js';

// Import Middleware giả
import { authenticate, authorizeRole } from '../middlewares/auth.middleware.js';

const internalEpisodeRouter: Router = Router();

internalEpisodeRouter.post('/', authenticate, authorizeRole('admin', 'moderator'), validate(createEpisodeSchema), createrEpisode);
internalEpisodeRouter.get('/', authenticate, authorizeRole('admin', 'moderator'), getEpisodes);
internalEpisodeRouter.get('/:id', authenticate, authorizeRole('admin', 'moderator'), getEpisodeDetail);
internalEpisodeRouter.delete('/:id', authenticate, authorizeRole('admin', 'moderator'), deleteEpisode);
internalEpisodeRouter.patch('/:id', authenticate, authorizeRole('admin', 'moderator'), validate(updateEpisodeSchema), updateEpisode);

export default internalEpisodeRouter;