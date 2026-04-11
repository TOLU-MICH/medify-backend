import mongoose, { Schema } from "mongoose";
import { type } from "node:os";

export const notificationScheme = new Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
      required: true,
    },
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Doctor",
    },
    type: {
      type: String,
      enum: [
        "GENERAL",
        "PATIENT_ASSIGNED",
        "NEW_APPOINTMENT",
        "CRITICAL_ALERT",
      ],
      required: true,
    },
    title: { type: String, required: true },
    message: { type: String, required: true },

    resourceType: { type: String, enum: ["Patient", "Appointment"] },
    resourceId: { type: mongoose.Schema.Types.ObjectId },

    isRead: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const failedNotificationSchema = new Schema(
  {
    payload: { type: mongoose.Schema.Types.Mixed, required: true },
    attempts: { type: Number, default: 0 },
    lastAttemptAt: { type: Date },
    lastError: { type: String },
    nextRetryAt: { type: Date },
    status: {
      type: String,
      enum: ["pending", "retrying", "dead"], // dead = gave up
      default: "pending",
    },
  },
  {
    timestamps: true,
  },
);

export const Notification = mongoose.model("Notification", notificationScheme);
export const FailedNotification = mongoose.model(
  "FailedNotification",
  failedNotificationSchema,
);
