import mongoose from "mongoose";

const { Schema } = mongoose;

const departmentSchema = new Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  headDoctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Doctor",
  },
  createdAt: { type: Date, default: Date.now },
});

export const Department = mongoose.model("department", departmentSchema);
