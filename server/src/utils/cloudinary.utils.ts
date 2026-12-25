import { v2 as cloudinary, type UploadApiResponse } from 'cloudinary';
import { ApiError } from '../utils/ApiError.js';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME!,
  api_key: process.env.CLOUDINARY_API_KEY!,
  api_secret: process.env.CLOUDINARY_API_SECRET!,
});

export const uploadBufferToCloudinary = (buffer: Buffer, option: {folder: string, resourceType?: 'image' | 'video' | 'raw' | 'auto'}) : Promise<UploadApiResponse> => {
  return new Promise ((resolve, reject) => {
     const stream = cloudinary.uploader.upload_stream(
      {
        folder: option.folder,
        resource_type: option.resourceType ?? 'image',
      },

      (error, result) => {
        if (error || !result) {
          return reject(new ApiError(500, 'Upload file lên Cloudinary thất bại'))
        };
        resolve(result);
      }
    );
    stream.end(buffer);
  });            
};

//====================================================== Code explain for learning purpose================================
// - buffer: Buffer: Đầu vào bắt buộc thứ nhất — chính là file.buffer (cục dữ liệu nhị phân của tấm ảnh nằm trong RAM).
// - options: Đầu vào thứ hai — gồm 2 cấu hình:
//   + folder: string: Bạn muốn cất ảnh vào thư mục nào trên Cloudinary (ví dụ 'bongphim/avatars').
//   + resourceType?: ...: Dấu ? nghĩa là không bắt buộc truyền. Nó cho phép bạn chọn loại file ('image', 'video', 'raw' như PDF/zip, hoặc 'auto' để Cloudinary tự đoán).
// - : Promise<UploadApiResponse>: Khai báo rằng hàm này là bất đồng bộ (phải đợi mạng gửi ảnh đi). Khi chạy xong thành công, nó hứa sẽ trả về 1 object đúng kiểu UploadApiResponse (có chứa secure_url).
// - new Promise(...): Hàm upload_stream của Cloudinary hoạt động theo kiểu callback (error, result) => .... Bọc nó trong Promise giúp ở tầng Service dùng được await uploadBufferToCloudinary(...).
// - stream.end(buffer): Multer đã gom dữ liệu ảnh vào buffer trong RAM. Dòng này bơm toàn bộ buffer vào luồng gửi đi của Cloudinary rồi báo "gửi xong rồi, đóng luồng lại".
// - Bên trong callback: có lỗi (error) hoặc không có result thì reject(new ApiError(500, ...)); thành công thì resolve(result) trả về thông tin file (trong đó có result.secure_url là link ảnh https://...).