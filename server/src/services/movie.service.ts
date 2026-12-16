import Movie, { type IMovie } from '../models/Movie.js';
import Episode from '../models/Episode.js';
import WatchList from '../models/watchList.js';
import WatchHistory from '../models/watchHistory.js';
import { ApiError } from '../utils/ApiError.js';
import * as slugUtils from '../utils/slug.utils.js'
// ========================================================[PUBLIC]=============================================================
export const findMovieBySlug = async (slugPara: string) => {
  const movie = await Movie.findOne({ slug: slugPara, is_active: true }).select('-createdAt -updatedAt -__v');
    if (!movie){
      throw new ApiError(404, 'Không tìm thấy phim này');
    }
  return movie;
};

export const findAllPublicMovies = async () => {
  const movies = await Movie.find({is_active: true });
  // Ví dụ Logic: Lọc, phân trang hoặc sắp xếp dữ liệu trước khi trả về
  // if (movies.length > 100) { /* logic phân trang */ }
  return movies;
};




// ===============================================================[CMS]====================================================================

export const createMovie = async (movieData: IMovie) => {
  const  generatedSlug = slugUtils.movSlugGen(( movieData.viTitle ?? movieData.title), movieData.year);
  const newMovie = new Movie({
    ...movieData,
    slug: generatedSlug
  });
  const savedMovie = await newMovie.save();
  return savedMovie;
};

export const findAllMovies = async () => {
  const movies = await Movie.find();
  // Ví dụ Logic: Lọc, phân trang hoặc sắp xếp dữ liệu trước khi trả về
  // if (movies.length > 100) { /* logic phân trang */ }
  return movies;
};

export const findMovieById = async (id: string) => {
  const movie = await Movie.findById(id).populate(['genres', 'countries', 'crew']);
      if (!movie){
      throw new ApiError(404, 'Không tìm thấy phim này');
    }
  return movie;
};

export const updateMovie = async (id: string, movieData: Partial<IMovie>) => {
// Dùng findByIdAndUpdate và truyền { returndocument: 'after' } để Mongoose trả về document SAU khi đã update
  const updatedMovie = await Movie.findByIdAndUpdate( id, movieData, { returndocument: 'after', runValidators: true } ); // runValidators đảm bảo Mongoose kiểm tra lại rule trong Schema  
  if (!updatedMovie){
    throw new ApiError(404, 'Không tìm thấy phim này')
  }  
  return updatedMovie;
};

export const deleteMovieByID = async (id: string) => {
  const deletedMovie = await Movie.findByIdAndDelete(id);
  if (!deletedMovie){
    throw new ApiError(404, 'Không tìm thấy phim này')
  }  
  //xóa mọi thứ liên quan đến phim đã xóa
  if (deletedMovie) {
    await Promise.all([
      Episode.deleteMany({ movie_id: id }),
      WatchHistory.deleteMany({ movie_id: id }),
      //Lấy ID phim này ra khỏi tất cả các WatchList
      //$pull: Kéo (xóa) phim đó ra khỏi mảng
      //$push:
      //$set:
      WatchList.updateMany({ movies: id }, { $pull: { movies: id } }),
    ]);
  }

  return deletedMovie;
};
