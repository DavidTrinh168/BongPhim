import type { Request, Response } from 'express';
import * as movieService from '../services/movie.service.js';
import { isValidStringParam } from '../utils/param.utils.js'
import { handleControllerError } from '../utils/handleControllerError.js';

// [PUBLIC]====================================================================
export const getPublicMovies = async (req: Request, res: Response) => {
  try {
    const movies = await movieService.findAllPublicMovies();
    
    res.status(200).json({
      status: 'success',
      message: 'Movies retrieved successfully',
      count: movies.length,
      data: movies,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const getPublicMovieDetail = async (req: Request, res: Response) => {
  try {
    const { slug } = req.params;

    if (!isValidStringParam(slug, 'slug')) {
      return res.status(400).json({
        status: 'fail',
        message: 'Slug không hợp lệ',
      });
    }

    const movie = await movieService.findMovieBySlug(slug);

    return res.status(200).json({
      status: 'success',
      data: movie,
    });

  } catch (error) {
    return handleControllerError(res, error);
  }
};

// [CMS]====================================================================
export const createrMovie = async (req: Request, res: Response) => {
  try {
    const movieData = req.body;
    const savedMovie = await movieService.createMovie(movieData);

    res.status(201).json({
      status: 'success',
      message: 'Movie or Series added successfully',
      data: savedMovie,
    });
  } catch (error) {
    return handleControllerError(res, error)
  }
};

export const getMovies = async (req: Request, res: Response) => {
  try {
    const movies = await movieService.findAllMovies();
    // logic phân trang
    res.status(200).json({
      status: 'success',
      message: 'Movies retrieved successfully',
      count: movies.length,
      data: movies,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};


export const getMovieDetail = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!isValidStringParam(id, 'id')) {
      return res.status(400).json({
        status: 'fail',
        message: 'Movie ID không hợp lệ',
      });
    }

    const movie = await movieService.findMovieById(id);

    return res.status(200).json({
      status: 'success',
      data: movie,
    });
  } catch (error) {
    return handleControllerError(res, error);
  } 
};

export const updateMovie = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const movieData = req.body;

    if (!isValidStringParam(id, 'id')) {
      return res.status(400).json({
        status: 'fail',
        message: 'Movie ID không hợp lệ',
      });
    };

    const updatedMovie = await movieService.updateMovie(id, movieData);

    res.status(200).json({
      status: 'success',
      message: 'Movie or Series updated successfully',
      data: updatedMovie,
    });
  } catch (error) {
      return handleControllerError(res, error);
  }
};

export const deleteMovie = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!isValidStringParam(id, 'id')) {
      return res.status(400).json({
        status: 'fail',
        message: 'movieId không hợp lệ',
      });
    }

    const deletedMovie = await movieService.deleteMovieByID(id);
    res.status(204).json({
      status: 'success',
      message: 'Movie or Series deleted successfully',
      data: deletedMovie
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};
