import User, { type IUser } from '../models/User.js';
import WatchList from '../models/watchList.js';
import WatchHistory from '../models/watchHistory.js';
import { ApiError } from '../utils/ApiError.js';
import * as auth from '../utils/password.utils.js'
import { signAccessToken, signRefreshToken, verifyRefreshToken, type RefreshTokenPayload } from '../utils/jwt.utils.js';
import { hashSha256 } from '../utils/helper.utils.js';

// ========================================================[PUBLIC]=============================================================

export const findUserByEmail = async (email: string) => {
  const user = await User.findOne({ email: email });
  if(!user){
    throw new ApiError (404, 'Không tìm thấy người dùng');
  };
  return user;
};

// cần trả về token, cần so sánh password mã hóa
export const login = async (email: string, password: string) => {
  const loginUser = await findUserByEmail(email);
  if(!await auth.passCompare(password, loginUser.password)){
    throw new ApiError(401, 'Sai mật khẩu');
  };

  if(!loginUser.is_active){
    throw new ApiError(403, 'Tài khoản của bạn đã bị khóa');
  };
  const refreshToken = signRefreshToken({sub: loginUser._id.toString(), tokenType: 'refresh'});
  const accessToken = signAccessToken({sub: loginUser._id.toString(), role: loginUser.role});

  loginUser.refresh_token = hashSha256(refreshToken);
  const savedUser = await loginUser.save();

  const userObject = savedUser.toObject();
  const { password: _, refresh_token: __, ...safeUser } = userObject;

  return {user: safeUser, accessToken, refreshToken};
};

export const register = async (registerData: IUser) => {
  if(!registerData.password){
    throw new ApiError (400, 'Password không được trống');
  };

  const newUser = new User({
    ...registerData,
    password: await auth.hashPassword(registerData.password), 
    role: 'user',
    is_active: true,
    email_verified: false,
  });

  const refreshToken = signRefreshToken({sub: newUser._id.toString(), tokenType: 'refresh'});
  const accessToken = signAccessToken({sub: newUser._id.toString(), role: newUser.role});
  newUser.refresh_token = hashSha256(refreshToken);

  const registeredUser = await newUser.save();


  const userObject = registeredUser.toObject();
  const { password: _, refresh_token: __, email_verification_token: ___, reset_password_token: ____, ...safeUser } = userObject;

  return {registedUser: safeUser, accessToken, refreshToken};
};

//tính năng này xử lí sau
export const verifyEmail = async (email: string, code: string) => {
  const user = await findUserByEmail(email);
  if(user.email_verified == true){
    throw new ApiError (409, 'Người dùng đã xác thực email');
  };
  return user;
};

export const refreshTokens = async ( incomingRefreshToken: string | undefined ) => {
  if (!incomingRefreshToken){
    throw new ApiError(401, 'Thiếu refresh token');
  };
  const payload: RefreshTokenPayload = verifyRefreshToken(incomingRefreshToken);
  const user = await User.findById(payload.sub);

  if (!user) {
    throw new ApiError(401, 'Người dùng không tồn tại');
  };

  if (!user.is_active) {
    throw new ApiError(403, 'Tài khoản của bạn đã bị khóa');
  };

  const incomingHash = hashSha256(incomingRefreshToken);
  if (!user.refresh_token || user.refresh_token !== incomingHash) {
    user.refresh_token = '';
    await user.save();
    throw new ApiError(401, 'Refresh token không hợp lệ hoặc đã bị thu hồi');
  };

  const newRefreshToken = signRefreshToken({sub: user._id.toString(), tokenType: 'refresh'});
  const newAccessToken = signAccessToken({sub: user._id.toString(), role: user.role});

  user.refresh_token = hashSha256(newRefreshToken);
  await user.save();
  return {accessToken: newAccessToken, refreshToken: newRefreshToken};
};

export const logout = async (incomingRefreshToken: string | undefined) => {
  if(!incomingRefreshToken){
    return;
  };

  try{
    const payload: RefreshTokenPayload = verifyRefreshToken(incomingRefreshToken);
    const user = await User.findById(payload.sub);

    if(user){
      user.refresh_token = '';
      await user.save();      
    };
  } catch{};
};

// ===============================================================[CMS]====================================================================

export const createUser = async (userData: IUser) => {
  const newUser = new User({
    ...userData,
    password: await auth.hashPassword(userData.password)
  });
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
  const user = await User.findById(id);
  if(!user) {
    throw new ApiError(404, 'Không tìm thấy người dùng này');
  };
  return user;
};

export const updateUser = async (id: string, userData: Partial<IUser>) => {
  const updatedUser = await User.findByIdAndUpdate( id, userData, { new: true, runValidators: true } ); // runValidators đảm bảo Mongoose kiểm tra lại rule trong Schema  
  if (!updatedUser) {
    throw new ApiError(404, 'Không tìm thấy người dùng này để cập nhật');
  };
  return updatedUser;
};

export const deleteUserByID = async (id: string) => {
  const deletedUser = await User.findByIdAndDelete(id);
  
  if (!deletedUser) {
    throw new ApiError(404, 'Không tìm thấy người dùng này hoặc đã bị xóa');
  };

  await Promise.all([
    WatchHistory.deleteMany({ user_id: id }),
    WatchList.deleteMany({user_id: id})
  ]);
  const userObject = deletedUser.toObject();
  delete (userObject as Partial<typeof userObject>).password;
  return deletedUser;
};
