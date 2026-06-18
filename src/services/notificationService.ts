import Constants from 'expo-constants';
import { Platform } from 'react-native';

const isExpoGo = Constants.appOwnership === 'expo';

type NotificationsModule = typeof import('expo-notifications');
let notificationsModule: NotificationsModule | null = null;
let handlerConfigured = false;

async function getNotifications(): Promise<NotificationsModule | null> {
  if (Platform.OS === 'web' || isExpoGo) {
    return null;
  }

  if (!notificationsModule) {
    notificationsModule = await import('expo-notifications');

    if (!handlerConfigured) {
      try {
        notificationsModule.setNotificationHandler({
          handleNotification: async () => ({
            shouldShowAlert: true,
            shouldPlaySound: true,
            shouldSetBadge: false,
            shouldShowBanner: true,
            shouldShowList: true,
          }),
        });
        handlerConfigured = true;
      } catch (error) {
        console.warn('Notifications handler could not be set up:', error);
      }
    }
  }

  return notificationsModule;
}

/**
 * Requests push/local notification permissions from the user.
 * Returns true if granted.
 */
export const requestNotificationPermissions = async (): Promise<boolean> => {
  if (Platform.OS === 'web' || isExpoGo) return false;

  try {
    const Notifications = await getNotifications();
    if (!Notifications) return false;

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#22c55e',
      });
    }

    return finalStatus === 'granted';
  } catch (error) {
    console.warn('Error requesting notification permissions:', error);
    return false;
  }
};

/**
 * Schedules a daily notification reminder for a specific medicine at a given time.
 */
export const scheduleMedicineReminder = async (
  id: string,
  name: string,
  dosage: string,
  time: string
): Promise<string | null> => {
  if (Platform.OS === 'web' || isExpoGo) return `mock-notification-id-${id}`;

  try {
    const Notifications = await getNotifications();
    if (!Notifications) return `mock-notification-id-${id}`;

    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      console.log('Notification permission not granted. Medicine added to list but reminder alert is disabled.');
      return `no-permission-${id}`;
    }

    const [hourStr, minuteStr] = time.split(':');
    const hour = parseInt(hourStr, 10);
    const minute = parseInt(minuteStr, 10);

    if (isNaN(hour) || isNaN(minute)) {
      throw new Error(`Invalid time format received: ${time}`);
    }

    const trigger = {
      hour,
      minute,
      repeats: true,
    } as any;

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `SehatSathi Reminder: ${name} 💊`,
        body: `Time to take your dosage of ${dosage}. Stay healthy!`,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger,
    });

    console.log(`Successfully scheduled notification ID: ${notificationId} for ${name} at ${time}`);
    return notificationId;
  } catch (error) {
    console.warn(`Failed to schedule notification for ${name}:`, error);
    return `error-fallback-${id}`;
  }
};

/**
 * Cancels a scheduled notification reminder.
 */
export const cancelMedicineReminder = async (notificationId: string): Promise<void> => {
  if (Platform.OS === 'web' || isExpoGo) return;
  if (!notificationId || notificationId.startsWith('mock') || notificationId.startsWith('no-permission') || notificationId.startsWith('error')) {
    return;
  }

  try {
    const Notifications = await getNotifications();
    if (!Notifications) return;

    await Notifications.cancelScheduledNotificationAsync(notificationId);
    console.log(`Cancelled scheduled notification ID: ${notificationId}`);
  } catch (error) {
    console.warn(`Failed to cancel notification ID ${notificationId}:`, error);
  }
};
