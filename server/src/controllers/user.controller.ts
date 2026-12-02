import type { Request, Response } from 'express';
import * as userService from '../services/user.service.js';
import { isValidStringParam } from '../utils/helper.js';
import { handleControllerError } from '../utils/handleControllerError.js';

// [PUBLIC]====================================================================
export const login = async (req: Request, res: Response) => {
  const { email, password } = req.body;
  try{
    const userInfor = await userService.login(email, password);
    
    res.status(200).json({
      status: 'success',
      message: 'Login successfully',
      data: userInfor
    })

  } catch(error){
    return handleControllerError(res, error);
  }
}
export const register = async (req: Request, res: Response) => {
  const registerData = req.body;
    try{
      const registedUser = await userService.register(registerData);

      res.status(200).json({
        status: 'success',
        message: 'Register successfully',
        data: registedUser
      })

  } catch(error){
    return handleControllerError(res, error);
  }
}
export const verirfyEmail = async (req: Request, res: Response) => {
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
}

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

    if (!user)
      return res.status(404).json({
        status: 'fail',
        message: 'Không tìm thấy người dùng này',
      });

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

    // Xử lý trường hợp phim không tồn tại
    if (!updatedUser) {
      return res.status(404).json({
        status: 'fail',
        message: 'Không tìm thấy người dùng này để cập nhật',
      });
    }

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

    if (!deletedUser) {
      return res.status(404).json({
        status: 'fail',
        message: 'Không tìm thấy người dùng này hoặc đã bị xóa',
      });
    }

    res.status(204).send();
  } catch (error) {
    return handleControllerError(res, error);
  }
};

