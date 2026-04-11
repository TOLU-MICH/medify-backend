import jwt from "jsonwebtoken";

export const signToken = (payload: { role: string; id: string }): string => {
  return jwt.sign(payload, process.env.JWT_SECRET!, { expiresIn: "7d" });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, process.env.JWT_SECRET!) as { id: string; role: string };
};

export const decodeToken = (token: string) => {
  return jwt.decode(token);
};
