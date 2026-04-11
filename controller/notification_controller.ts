import { Request, Response } from "express";
import { Notification } from "../scheme/notification_schema.js";
import { sendNotificationToDoctor } from "../services/socket.service.js";

export const notify = async ({
  recipientId,
  senderId,
  type,
  title,
  message,
  resourceType,
  resourceId,
}: {
  recipientId: string;
  senderId?: string;
  type: string;
  title: string;
  message: string;
  resourceType?: string;
  resourceId?: string;
}) => {
  // Save to DB first (so offline doctors get it later)
  const notification = await Notification.create({
    recipient: recipientId,
    sender: senderId,
    type,
    title,
    message,
    resourceType,
    resourceId,
  });
  //   throw new Error("testing the retry functionality");

  //  If doctor is online, push it immediately via WebSocket
  sendNotificationToDoctor(recipientId, {
    id: notification._id,
    type,
    title,
    message,
    resourceType,
    resourceId,
    createdAt: notification.createdAt,
  });
};

export const getNotifications = async (req: Request, res: Response) => {
  try {
    const doctorId = (req as any).user.id;

    const notifications = await Notification.find({ recipient: doctorId })
      .sort({ createdAt: -1 }) // newest first
      .limit(50);

    return res.status(200).json({ data: notifications });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error });
  }
};

export const markAsRead = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const doctorId = (req as any).user.id;

    await Notification.findOneAndUpdate(
      { _id: id, recipient: doctorId }, // safety: only update YOUR notification
      { isRead: true },
    );

    return res.status(200).json({ message: "Marked as read" });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error });
  }
};

export const markAllAsRead = async (req: Request, res: Response) => {
  try {
    const doctorId = (req as any).user.id;
    await Notification.updateMany(
      { recipient: doctorId, isRead: false },
      { isRead: true },
    );
    return res
      .status(200)
      .json({ message: "All notifications marked as read" });
  } catch (error) {
    return res.status(500).json({ message: "Internal server error", error });
  }
};
