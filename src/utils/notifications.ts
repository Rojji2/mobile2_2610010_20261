import { Alert, Platform } from 'react-native';
import Toast from 'react-native-toast-message';

type NotificationType = 'success' | 'error' | 'info';

interface ShowNotificationParams {
  type: NotificationType;
  title: string;
  message: string;
  onPress?: () => void;
  duration?: number; // dalam milidetik
}

/**
 * Tampilkan notifikasi yang kompatibel untuk semua platform:
 * - Web: Gunakan Toast (lebih baik dari window.alert di mobile browser)
 * - Native (iOS/Android): Gunakan Alert.alert
 */
export function showNotification({
  type,
  title,
  message,
  onPress,
  duration = 5000, // default 5 detik (lebih lama dari 4 detik)
}: ShowNotificationParams) {
  if (Platform.OS === 'web') {
    // Di web (desktop & mobile browser), gunakan Toast
    Toast.show({
      type: type === 'error' ? 'error' : type === 'success' ? 'success' : 'info',
      text1: title,
      text2: message,
      visibilityTime: duration,
      autoHide: true,
      topOffset: 50,
      onPress: onPress,
    });
  } else {
    // Di native (Android/iOS), gunakan Alert.alert
    if (onPress) {
      Alert.alert(title, message, [{ text: 'OK', onPress }]);
    } else {
      Alert.alert(title, message);
    }
  }
}

/**
 * Shortcut untuk notifikasi sukses (default 5 detik)
 */
export function showSuccess(title: string, message: string, onPress?: () => void, duration = 5000) {
  showNotification({ type: 'success', title, message, onPress, duration });
}

/**
 * Shortcut untuk notifikasi error (default 5 detik)
 */
export function showError(title: string, message: string, duration = 5000) {
  showNotification({ type: 'error', title, message, duration });
}

/**
 * Shortcut untuk notifikasi info (default 5 detik)
 */
export function showInfo(title: string, message: string, duration = 5000) {
  showNotification({ type: 'info', title, message, duration });
}
