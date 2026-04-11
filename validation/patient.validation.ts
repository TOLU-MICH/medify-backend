import { z } from "zod";

const emergencyContactSchema = z.object({
  name: z
    .string()
    .min(3, "Name must be at least 3 characters")
    .regex(/^[a-zA-Z\s]+$/, "Name must contain only letters"),
  phoneNumber: z.string().regex(/^\+?[0-9]{7,15}$/, "Invalid phone number"),
  relationship: z.enum([
    "parent",
    "spouse",
    "sibling",
    "friend",
    "guardian",
    "other",
  ]),
});

export const createPatientSchema = z.object({
  fullName: z
    .string()
    .min(3, "Full name must be at least 3 characters")
    .regex(/^[a-zA-Z\s]+$/, "Full name must contain only letters"),
  dateOfBirth: z.coerce
    .date()
    .max(new Date(), "Date of birth cannot be in the future"),
  gender: z.enum(["male", "female", "other"]),
  phoneNumber: z.string().regex(/^\+?[0-9]{7,15}$/, "Invalid phone number"),
  address: z.string().min(5, "Address must be at least 5 characters"),
  doctorAssigned: z.string().min(1, "Doctor is required"),
  emergencyContact: emergencyContactSchema,
  complain: z.string().optional(),
  Disease: z.string().optional(),
});

export const editPatientSchema = createPatientSchema.partial();
