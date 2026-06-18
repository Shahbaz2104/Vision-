import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

// Set up default behavior when a notification is received while the app is foregrounded
try {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldPlaySound: true,
      shouldSetBadge: false,
    } as any),
  });
} catch (e) {
  console.warn('Notifications handler could not be set up: ', e);
}

/**
 * Requests push/local notification permissions from the user.
 * Returns true if granted.
 */
export const requestNotificationPermissions = async (): Promise<boolean> => {
  if (Platform.OS === 'web') return false;
  try {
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
 * @param id Unique ID for the medicine
 * @param name Name of the medicine
 * @param dosage Quantity or dosage info
 * @param time Time string in "HH:MM" format
 * @returns The scheduled notification identifier string, or null if failed
 */
export const scheduleMedicineReminder = async (
  id: string,
  name: string,
  dosage: string,
  time: string
): Promise<string | null> => {
  if (Platform.OS === 'web') return `mock-notification-id-${id}`;
  try {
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

    // Schedule notification daily at the specified hour & minute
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
 * @param notificationId ID of the scheduled notification to cancel
 */
export const cancelMedicineReminder = async (notificationId: string): Promise<void> => {
  if (Platform.OS === 'web') return;
  if (!notificationId || notificationId.startsWith('mock') || notificationId.startsWith('no-permission') || notificationId.startsWith('error')) {
    return;
  }
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
    console.log(`Cancelled scheduled notification ID: ${notificationId}`);
  } catch (error) {
    console.warn(`Failed to cancel notification ID ${notificationId}:`, error);
  }
};
