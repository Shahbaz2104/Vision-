export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  age?: string;
  bloodGroup?: string;
  emergencyContact?: string;
}

export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  time: string; // Format: "HH:MM"
  active: boolean;
  notificationId?: string; // expo-notifications scheduled notification ID
}

export interface ChatMessage {
  id: string;
  text: string;
  sender: 'user' | 'ai';
  timestamp: number;
}

export interface ReportScan {
  id: string;
  imageUrl: string;
  timestamp: number;
  results: {
    key: string;
    value: string;
    status: 'low' | 'high' | 'normal';
  }[];
  recommendations: string[];
}
