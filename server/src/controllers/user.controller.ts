import type { Request, Response } from 'express';
import * as userService from '../services/user.service.js';
import { isValidStringParam } from '../utils/param.utils.js';
import { handleControllerError } from '../utils/handleControllerError.js';

const REFRESH_COOKIE_NAME = 'refreshToken';
const REFRESH_COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'lax' as const,
  path: '/api/v1/public/auth',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

// [PUBLIC]====================================================================
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  try {
    const { user, accessToken, refreshToken } = await userService.login(email, password);

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS);

    return res.status(200).json({
      status: 'success',
      message: 'Login successfully',
      data: { user, accessToken },
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const register = async (req: Request, res: Response) => {
  const registerData = req.body;
  try{
    const {registedUser, accessToken, refreshToken }  = await userService.register(registerData);
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS);

    res.status(201).json({
      status: 'success',
      message: 'Register successfully',
      data: {registedUser, accessToken}
    });
  } catch(error){
    return handleControllerError(res, error);
  }
};

export const refresh = async (req: Request, res: Response) => {
  try{
    const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];

    const { accessToken, refreshToken } = await userService.refreshTokens(incomingToken);
    
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, REFRESH_COOKIE_OPTIONS);
    
    res.status(200).json({
      status: 'success',
      message: 'Token has been refreshed successfully',
      data: {accessToken},
    });
  }catch(error){
    return handleControllerError(res, error);
  }
};

export const logout = async (req: Request, res: Response) => {
  try{
    const incomingToken = req.cookies?.[REFRESH_COOKIE_NAME];
    await userService.logout(incomingToken);

    res.clearCookie(REFRESH_COOKIE_NAME, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax' as const,
      path: '/api/v1/auth',
    })

    res.status(200).json({
      status: 'success',
      message: 'Logout successfully',
    })
  }catch(error){
    return handleControllerError(res, error);
  }
};

export const verifyEmail = async (req: Request, res: Response) => {
  const { email, code } = req.body;

  try{
    const verifiedUser = await userService.verifyEmail(email, code);

    res.status(200).json({
      status: 'success',
      message: 'Email has been verified successfully',
      data: verifiedUser
    })
  }catch(error){
    return handleControllerError(res, error);
  }
};

// [CMS]====================================================================
export const createrUser = async (req: Request, res: Response) => {
  try {
    const userData = req.body;

    const savedUser = await userService.createUser(userData);

    res.status(201).json({
      message: 'User added successfully',
      data: savedUser,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const getUsers = async (req: Request, res: Response) => {
  try {
    // Lấy danh sách users
    const users = await userService.findAllUsers();

    return res.status(200).json({
      status: 'success',
      message: 'Users retrieved successfully',
      count: users.length,
      data: users,
    });

  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const getUserDetail = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!isValidStringParam(id, 'id')) {
      return res.status(400).json({
        status: 'fail',
        message: 'User ID không hợp lệ',
      });
    }

    const user = await userService.findUserById(id);

    return res.status(200).json({
      status: 'success',
      data: user,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const userData = req.body;

    if (!isValidStringParam(id, 'id')) {
      return res.status(400).json({
        status: 'fail',
        message: 'User ID không hợp lệ',
      });
    }

    const updatedUser = await userService.updateUser(id, userData);

    res.status(200).json({
      status: "success",
      message: 'User updated successfully',
      data: updatedUser,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

export const deleteUser = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    if (!isValidStringParam(id, 'id')) {
      return res.status(400).json({
        status: 'fail',
        message: 'userId không hợp lệ',
      });
    }

    const deletedUser = await userService.deleteUserByID(id);

    res.status(204).json({
      status: "success",
      message: 'User deleted successfully',
      data: deletedUser,
    });
  } catch (error) {
    return handleControllerError(res, error);
  }
};

