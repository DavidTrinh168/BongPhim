import { z } from 'zod';

const phoneRegex = /^(\+84|0)(3|5|7|8|9)[0-9]{8}$/;

const usernameRegex = /^[a-z0-9_]{3,30}$/;

const requiredPassword = z
  .string({
    error: (iss) =>
      iss.input === undefined ? 'Mật khẩu không được để trống' : 'Mật khẩu phải là chuỗi văn bản',
  })
  .min(8, 'Mật khẩu phải có ít nhất 8 ký tự')
  .max(128, 'Mật khẩu không được vượt quá 128 ký tự');

const emailField = z
  .email({
    error: (iss) =>
      iss.input === undefined ? 'Email không được để trống' : 'Email phải là chuỗi văn bản',
  })
  .trim()
  .toLowerCase();

const registerUserBody = z.object({
  username: z
    .string({
      error: (iss) =>
        iss.input === undefined ? 'Username không được để trống' : 'Username phải là chuỗi văn bản',
    })
    .trim()
    .toLowerCase()
    .regex(usernameRegex, 'Username chỉ gồm chữ thường, số hoặc dấu gạch dưới (3-30 ký tự)'),

  full_name: z
    .string({
      error: (iss) =>
        iss.input === undefined ? 'Họ tên không được để trống' : 'Họ tên phải là chuỗi văn bản',
    })
    .trim()
    .min(2, 'Họ tên phải có ít nhất 2 ký tự')
    .max(100, 'Họ tên không được vượt quá 100 ký tự'),

  email: emailField,

  password: requiredPassword,

  birth_date: z.coerce
    .date({
      error: () => 'Ngày sinh không đúng định dạng thời gian',
    })
    .optional(),

  phone: z.string().trim().regex(phoneRegex, 'Số điện thoại không hợp lệ').optional(),

  avatar_url: z.url('Avatar URL không đúng định dạng link').optional(),

  auth_provider: z.enum(['local', 'google', 'facebook']).optional().default('local'),

  provider_id: z.string().trim().optional(),
});

const loginUserBody = z.object({
  email: emailField,
  
  password: requiredPassword,
});

const updateProfileBody = z.object({
  full_name: z.string().trim().min(2, 'Họ tên phải có ít nhất 2 ký tự').max(100).optional(),
  birth_date: z.coerce
    .date({
      error: () => 'Ngày sinh không đúng định dạng thời gian',
    })
    .optional(),
  phone: z.string().trim().regex(phoneRegex, 'Số điện thoại không hợp lệ').optional(),
  avatar_url: z.url('Avatar URL không đúng định dạng link').optional(),
});

const changePassBody = z.object({
    old_password: requiredPassword,
    new_password: requiredPassword,
    conf_new_password: requiredPassword,
  })
  .refine((data) => data.new_password === data.conf_new_password, {
    message: 'Mật khẩu xác nhận không khớp',
    path: ['conf_new_password'],
  })
  .refine((data) => data.new_password !== data.old_password, {
    message: 'Mật khẩu mới phải khác mật khẩu hiện tại',
    path: ['new_password'],
  });

const adminCreateUserBody = registerUserBody.extend({
  password: z.string().min(8, 'Mật khẩu phải có ít nhất 8 ký tự').max(128).optional().default('12345678'),
  role: z.enum(['user', 'admin', 'moderator']).optional().default('user'),
  is_active: z.boolean().optional().default(true),
  email_verified: z.boolean().optional().default(true),
  sub_plan: z.enum(['free', 'basic', 'premium']).optional().default('free'),
});

const adminUpdateUserBody = updateProfileBody.extend({
  role: z.enum(['user', 'admin', 'moderator']).optional(),
  is_active: z.boolean().optional(),
  email_verified: z.boolean().optional(),
  sub_plan: z.enum(['free', 'basic', 'premium']).optional(),
});

// Export schemas đồng bộ với req của Express

export const loginUserSchema = z.object({
  body: loginUserBody.strict(),
});

export const registerUserSchema = z.object({
  body: registerUserBody.strict(),
});

export const updateProfileSchema = z.object({
  body: updateProfileBody.strict(),
});

export const changePassSchema = z.object({
  body: changePassBody.strict(),
});

export const adminCreateUserSchema = z.object({
  body: adminCreateUserBody.strict(),
});

export const adminUpdateUserSchema = z.object({
  body: adminUpdateUserBody.strict(),
});
