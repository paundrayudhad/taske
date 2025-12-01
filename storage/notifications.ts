import * as Notifications from "expo-notifications";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function ensureNotificationPermissions() {
  const existing = await Notifications.getPermissionsAsync();
  if (existing.granted) return true;

  const request = await Notifications.requestPermissionsAsync();
  return request.granted;
}

export async function scheduleDeadlineNotification(
  taskName: string,
  deadline: Date
): Promise<string | null> {
  const hasPermission = await ensureNotificationPermissions();
  if (!hasPermission) return null;

  if (deadline.getTime() <= Date.now()) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Pengingat tugas",
      body: `${taskName} jatuh tempo sekarang!`,
      sound: true,
    },
    trigger: deadline,
  });
}

export async function cancelNotification(notificationId?: string | null) {
  if (!notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {}
}
