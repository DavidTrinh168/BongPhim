import User, { type IUser } from '../models/User.js';
import Episode from '../models/Episode.js';
import WatchList from '../models/watchList.js';
import WatchHistory from '../models/watchHistory.js';
import { ApiError } from '../utils/ApiError.js';
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 12;

export const hashPassword = async (plainPassword: string): Promise<string> => {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
};

// ========================================================[PUBLIC]=============================================================

export const findUserByEmail = async (email: string) => {
  const user = await User.findOne({ email: email });
  if(!user){
    throw new ApiError (404, 'Không tìm thấy người dùng');
  }
  return user;
}

// cần trả về token, cần so sánh password mã hóa
export const login = async (email: string, password: string) => {
  const loginUser = await findUserByEmail(email);
  const passCheck = await bcrypt.compare(password, loginUser.password);
  if(!passCheck){
    throw new ApiError(401, 'Sai mật khẩu');
  }
  const userObject = loginUser.toObject();
  delete (userObject as Partial<typeof userObject>).password;
  return userObject;
}

export const register = async (registerData: IUser) => {
  if(!registerData.password){
     new ApiError (400, 'Password không được trống')
  }

  const hashedPassword = await hashPassword(registerData.password);

  const newUser = new User({
    ...registerData,
    password: hashedPassword,
    role: 'user',
    is_active: true,
    email_verified: false,
  });

  const registeredUser = await newUser.save();

  const userObject = registeredUser.toObject();
  delete (userObject as Partial<typeof userObject>).password;

  return userObject;
}

export const verifyEmail = async (email: string, code: string) => {
  const user = await findUserByEmail(email);
  if(user.email_verified == true){
    throw new ApiError (409, 'Người dùng đã xác thực email');
  }
  return user;
}

// ===============================================================[CMS]====================================================================

export const createUser = async (userData: IUser) => {
  const newUser = new User(userData);
  const savedUser = await newUser.save();

  return savedUser;
};

export const findAllUsers = async () => {
  const users = await User.find({});
  // Ví dụ Logic: Lọc, phân trang hoặc sắp xếp dữ liệu trước khi trả về
  // if (users.length > 100) { /* logic phân trang */ }
  return users;
};

export const findUserById = async (id: string) => {
  const user = await User.findById(id).populate(['genres', 'countries', 'crew']);
  if(!user) {
    throw new ApiError(404, 'Không tìm thấy người dùng này')
  }
  return user;
};

export const updateUser = async (id: string, userData: Partial<IUser>) => {
  const updatedUser = await User.findByIdAndUpdate( id, userData, { new: true, runValidators: true } ); // runValidators đảm bảo Mongoose kiểm tra lại rule trong Schema  
  if (!updatedUser) {
    throw new ApiError(404, 'Không tìm thấy người dùng này để cập nhật');
  }
  return updatedUser;
};

export const deleteUserByID = async (id: string) => {
  const deletedUser = await User.findByIdAndDelete(id);

  //xóa mọi thứ liên quan đến phim đã xóa
  // if (deletedUser) {
  //   await Promise.all([
  //     Episode.deleteMany({ user_id: id }),
  //     WatchHistory.deleteMany({ user_id: id }),
  //     //Lấy ID phim này ra khỏi tất cả các WatchList
  //     //$pull: Kéo (xóa) phim đó ra khỏi mảng
  //     //$push:
  //     //$set:
  //     WatchList.updateMany({ users: id }, { $pull: { users: id } }),
  //   ]);
  // }

  if (!deletedUser) {
    throw new ApiError(404, 'Không tìm thấy người dùng này hoặc đã bị xóa');
  }

  return deletedUser;
};
