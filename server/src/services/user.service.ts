import User, { type IUser } from '../models/User.js';
import WatchList from '../models/watchList.js';
import WatchHistory from '../models/watchHistory.js';
import { ApiError } from '../utils/ApiError.js';
import * as auth from '../utils/password.utils.js'
import { signAccessToken, signRefreshToken, verifyRefreshToken, type RefreshTokenPayload } from '../utils/jwt.utils.js';
import { hashSha256 } from '../utils/helper.utils.js';
import { uploadBufferToCloudinary } from '../utils/cloudinary.utils.js';

// ========================================================[PUBLIC]=============================================================
const safePublicUser = (userDoc: IUser) => {
  const obj = userDoc.toObject();
  const {
    provider_id: _provider_id,
    auth_provider: _auth_provider,
    is_active:_is_active,
    role: _role,
    password: _password,
    refresh_token: _refreshToken,
    email_verification_token: _emailToken,
    reset_password_token: _resetToken,
    reset_password_expires: _reset_password_expires,
    ...safeUser
  } = obj;
  return safeUser;
};

const issueAuthTokens = async (userDoc: IUser) => {
  const sub = userDoc._id.toString();
  const refreshToken = signRefreshToken({ sub, tokenType: 'refresh' });
  const accessToken = signAccessToken({ sub, role: userDoc.role });

  userDoc.refresh_token = hashSha256(refreshToken);
  await userDoc.save();

  return { accessToken, refreshToken };
};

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

  const tokens = await issueAuthTokens (loginUser);
  return {user: safePublicUser(loginUser), ...tokens};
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
  await newUser.save()
  
  const tokens = await issueAuthTokens (newUser);

  return {registedUser: safePublicUser(newUser), ...tokens};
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

  return issueAuthTokens(user);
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

export const getProfile = async (id: string) => {
  const profile = await findUserById(id);
  if (!profile.is_active) {
    throw new ApiError(403, 'Tài khoản của bạn đã bị khóa');
  }
  return safePublicUser(profile);
};

export const updateProfile = async (id: string, body: Partial<IUser>, file: Express.Multer.File) =>{

  const payload: Partial<IUser> = { ...body };
  console.log('batdau: ', payload);
  
  if (file) {
    const uploaded = await uploadBufferToCloudinary(file.buffer, {
      folder: 'BongPhim/avatars',
      resourceType: 'image'
    });
    console.log(uploaded.secure_url);
    payload.avatar_url =uploaded.secure_url;
    console.log('payload sau khi thêm: ', payload);
  };

  const updatedUser = await User.findByIdAndUpdate( id, payload, { returnDocument: 'after', runValidators: true } );
  if (!updatedUser) {
    throw new ApiError(404, 'Không tìm thấy người dùng này để cập nhật');
  };
  console.log(updatedUser);
  return safePublicUser(updatedUser);  
  
};

export const changePassword = async (id: string, body: { old_password: string; new_password: string; conf_new_password: string }) =>{
  const { old_password, new_password, conf_new_password } = body;  
  if (!old_password || !new_password || !conf_new_password) {
    throw new ApiError(400, 'Vui lòng nhập đầy đủ mật khẩu cũ và mật khẩu mới');
  };
  if ( new_password !== conf_new_password) {
    throw new ApiError(400, 'Mật khẩu xác nhận không khớp');
  };
  if (new_password === old_password) {
    throw new ApiError(400, 'Mật khẩu mới phải khác mật khẩu hiện tại');
  };

  const user = await findUserById(id);
  if (!user.is_active) {
    throw new ApiError(403, 'Tài khoản của bạn đã bị khóa');
  };

  if (!user.password) {
    throw new ApiError(400, 'Tài khoản này chưa thiết lập mật khẩu')
  };

  const is_match = await auth.passCompare(old_password, user.password);
  if (!is_match) {
    throw new ApiError(401, 'Mật khẩu cũ không đúng');
  }

  user.password = await auth.hashPassword(new_password);
  user.refresh_token = '';
  await user.save();

  return safePublicUser(user);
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
  const updatedUser = await User.findByIdAndUpdate( id, userData, { returnDocument: 'after', runValidators: true } ); // runValidators đảm bảo Mongoose kiểm tralại rule trong Schema  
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
  return userObject;
};
