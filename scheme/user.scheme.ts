import mongoose from "mongoose";

const { Schema } = mongoose;

const doctorSchema = new Schema({
  fullName: { type: String, required: true },
  dateOfBirth: { type: Date },
  email: { type: String, required: true, unique: true },
  specialization: { type: String, required: true },
  gender: { type: String, required: true },
  department: {
    type: mongoose.Schema.Types.ObjectId,
    required: true,
    ref: "department",
  },
  password: { type: String, required: true },
  phoneNumber: { type: String, required: true },
  address: { type: String, required: true },
  isActive: {
    type: Boolean,
    default: false,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
  role: {
    type: String,
    default: "doctor",
    enum: ["doctor", "nurse", "admin"],
    required: true,
  },
  avatar: { type: String },
  resetPasswordToken: { type: String },
  resetPasswordExpiry: { type: Date },
});

const patientSchema = new Schema({
  fullName: { type: String, required: true },
  dateOfBirth: { type: Date },
  gender: { type: String, required: true },
  phoneNumber: { type: String },
  address: { type: String, required: true },
  entryDate: { type: Date, required: true, default: Date.now() },
  emergencyContact: {
    name: { type: String, required: true },
    phoneNumber: { type: String, required: true },
    relationship: { type: String, required: true },
  },
  doctorAssigned: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
    required: true,
  },
  complain: { type: String },
  Disease: {
    type: String,
  },
  isDeleted: {
    type: Boolean,
    default: false,
  },
});

export const Doctor = mongoose.model("Doctor", doctorSchema);
export const Patient = mongoose.model("Patient", patientSchema);
