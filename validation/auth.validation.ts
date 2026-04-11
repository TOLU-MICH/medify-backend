import z from "zod";

export const forgetPasswordValidation = z.object({
  email: z.string().email({ message: "Invalid email address" }),
});

export const loginValidation = forgetPasswordValidation.extend({
  password: z.string().min(8, "Password must be at least 8 characters long"),
});
export const resetPasswordValidation = forgetPasswordValidation.extend({
  token: z.string().min(1, "Token is required"),
  newPassword: z.string().min(8, "Password must be at least 8 characters long"),
});
export const registerValidation = loginValidation.extend({
  fullName: z.string().min(3, "First name must be at least 3 characters"),
  dateOfBirth: z.coerce
    .date()
    .max(new Date(new Date().setFullYear(new Date().getFullYear() - 18)), {
      message: "Must be at least 18 years old",
    }),
  gender: z.enum(["male", "female", "others"]),
  phoneNumber: z.string().regex(/^\+?[0-9]{7,15}$/, "Invalid phone number"),
  address: z.string().min(6, "address must not be less than 6 characters"),
  occupation: z.enum(["doctor", "nurse"]),
  department: z.string().regex(/^[a-f\d]{24}$/i, "Invalid department ID"),
  specialization: z
    .string()
    .min(3, "Specialization must be at least 3 characters"),
});
