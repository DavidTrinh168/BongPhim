import type { Request, Response } from 'express';
import * as userService from '../services/user.service.js';
import { isValidStringParam } from '../utils/param.utils.js';
import { handleControllerError } from '../utils/handleControllerError.js';

export const getProfile = async (req: Request, res: Response) => {
    try {
        const userId = req.user?.sub;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        };
        
        const user = await userService.getProfile(userId);
        
        res.status(200).json({
            status: 'success',
            message: 'Get profile successfully',
            data: user,
        });
    } catch (error) {
        return handleControllerError(res, error);
    };
};

export const updateProfile = async (req: Request, res: Response) => {
    try{
        const updateBody = req.body;
        const userId = req.user?.sub;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        };

        const updatedProfile = await userService.updateProfile(userId, updateBody, req.file!);
        res.status(200).json({
            status: 'success',
            message: 'Update profile successfully',
            data: updatedProfile,
        });
    } catch (error) {
        return handleControllerError(res, error);
    };
};

export const changePassword = async (req: Request, res: Response) =>{
    try{
        const updatePassBody = req.body;
        const userId = req.user?.sub;
        if (!userId) {
            return res.status(401).json({ message: 'Unauthorized' });
        };

        const updatedUser = await userService.changePassword(userId, updatePassBody);
        res.status(200).json({
            status: 'success',
            message: 'Change  successfully',
            data: updatedUser,
        });
    } catch (error) {
        return handleControllerError(res, error);
    };
};
