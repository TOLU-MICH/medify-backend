import { notify } from "../controller/notification_controller.js";
import { FailedNotification } from "../scheme/notification_schema.js";

const MAX_ATTEMPT = 5;
const BASE_DELAY_MS = 2 * 60 * 1000; // 2 minutes

export const retryFailedNotifications = async () => {
  const now = new Date();

  const failedNotifications = await FailedNotification.find({
    status: { $in: ["pending", "retrying"] },
    nextRetryAt: { $lte: now },
    attempts: { $lt: MAX_ATTEMPT },
  });

  for (const notification of failedNotifications) {
    try {
      // Attempt to send notification
      await notify({
        recipientId: notification.payload.recipientId,
        type: notification.payload.type,
        title: notification.payload.title,
        message: notification.payload.message,
        resourceType: notification.payload.resourceType,
        resourceId: notification.payload.resourceId,
      });

      // successful, remove from FailedNotification
      await FailedNotification.deleteOne({ _id: notification._id });
    } catch (error) {
      //  failed, update retry count and next retry time
      const retryCount = notification.attempts + 1;
      const delay = BASE_DELAY_MS * Math.pow(2, retryCount - 1); // Exponential backoff
      const nextRetryAt = new Date(Date.now() + delay);

      await FailedNotification.updateOne(
        { _id: notification._id },
        {
          $set: {
            status: retryCount >= MAX_ATTEMPT ? "dead" : "retrying",
            nextRetryAt,
            attempts: retryCount,
            lastAttemptAt: new Date(),
            lastError: (error as Error).message ?? "Unknown error",
          },
        },
      );
    }
  }
};
