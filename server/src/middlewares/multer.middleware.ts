import multer from "multer";
import { ApiError } from "../utils/ApiError.js";

const ALLOWED_IMAGE_MIME = new Set(['image/jpeg', 'image/png', 'image/webp']);
const MAX_AVATAR_SIZE = 5 * 1024 * 1024; // 5MB

//cấu hình nơi lưu ảnh, giới hạn dung lượng ảnh, loại file được phép upload
export const imageUpload = multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: MAX_AVATAR_SIZE },
    fileFilter: (_req, file, callBack)=> {
        if (!ALLOWED_IMAGE_MIME.has(file.mimetype)) {
            callBack(new ApiError(400, 'Chỉ chấp nhận file ảnh JPG, PNG hoặc WebP'));
            return;
        };
        callBack(null, true)
    },
});