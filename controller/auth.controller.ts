import { Request, Response } from "express";
import {
  loginValidation,
  registerValidation,
  forgetPasswordValidation,
  resetPasswordValidation,
} from "../validation/auth.validation.js";
import { Doctor } from "../scheme/user.scheme.js";
import { comparePassword, hashPassword } from "../utility/bycrypt.js";
import { signToken } from "../utility/jwt.js";
import { sendPasswordResetEmail } from "../services/mailer.js";
import crypto from "crypto";

export const register = async (req: Request, res: Response) => {
  try {
    const validation = registerValidation.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Validation failed",
        error: validation.error.message,
      });
    }

    const { occupation, ...rest } = validation.data;

    const existingUser = await Doctor.findOne({ email: rest.email });
    if (existingUser) {
      if (existingUser.isDeleted) {
        return res.status(403).json({
          message: "This account has been deactivated. Please contact admin.",
        });
      }
      return res.status(409).json({ message: "Email already registered" });
    }

    const hashedPassword = await hashPassword(rest.password);

    const doctor = await Doctor.create({
      ...rest,
      password: hashedPassword,
      role: occupation,
    });

    return res.status(201).json({
      message: "Registration successful, awaiting admin approval",
      data: { id: doctor._id, email: doctor.email, role: doctor.role },
    });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error });
  }
};
export const login = async (req: Request, res: Response) => {
  try {
    const validation = loginValidation.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        message: "Validation failed",
        error: validation.error.message,
      });
    }

    const { email, password } = validation.data;

    const user = await Doctor.findOne({ email });

    if (!user || user.isDeleted) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    if (!user.isActive) {
      return res.status(403).json({
        message: "Account pending admin approval",
      });
    }

    const isMatch = await comparePassword(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = signToken({ id: user._id.toString(), role: user.role });

    return res.status(200).json({
      message: "Login successful",
      data: {
        token,
        user: {
          id: user._id,
          email: user.email,
          role: user.role,
          fullName: user.fullName,
          gender: user.gender,
          phoneNumber: user.phoneNumber,
          department: user.department,
          specialization: user.specialization,
        },
      },
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: "Internal server error",
      error,
    });
  }
};
export const logout = (_req: Request, res: Response) => {
  return res.status(200).json({ message: "Logged out successfully" });
};
export const forgetPassword = async (req: Request, res: Response) => {
  try {
    const validate = forgetPasswordValidation.safeParse(req.body);
    const { email } = validate.data ?? {};

    if (!validate.success) {
      return res.status(400).json({
        message: "invalid email address",
        error: validate.error.message,
      });
    }

    const user = await Doctor.findOne({ email, isDeleted: false });

    if (!user) {
      return res.status(200).json({
        message: "If this email is registered, a reset link has been sent",
      });
    }

    const rawToken = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto
      .createHash("sha256")
      .update(rawToken)
      .digest("hex");

    await Doctor.findOneAndUpdate(
      { email },
      {
        resetPasswordToken: hashedToken,
        resetPasswordExpiry: new Date(Date.now() + 60 * 30 * 1000), //  30 mins.
      },
    );

    await sendPasswordResetEmail(email!, rawToken);

    return res.status(200).json({
      message: "a reset link has been sent",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Internal server error",
      error,
    });
  }
};
export const resetPassword = async (req: Request, res: Response) => {
  try {
    const validate = resetPasswordValidation.safeParse(req.body);

    if (!validate.success) {
      return res.status(400).json({
        message: "all fields are required",
        error: validate.error.message,
      });
    }

    const { email, token, newPassword } = validate.data;

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const user = await Doctor.findOne({
      email,
      resetPasswordToken: hashedToken,
      resetPasswordExpiry: { $gt: new Date() },
      isDeleted: false,
    });

    if (!user) {
      return res
        .status(400)
        .json({ message: "Invalid or expired reset token" });
    }

    const hashedPassword = await hashPassword(newPassword);

    await Doctor.findByIdAndUpdate(user._id, {
      password: hashedPassword,
      resetPasswordToken: undefined,
      resetPasswordExpiry: undefined,
    });

    return res.status(200).json({ message: "Password reset successful" });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error });
  }
};
