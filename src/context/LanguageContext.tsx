import React, { createContext, useContext, useState } from 'react';

type Language = 'en' | 'ur';

interface LanguageContextType {
  language: Language;
  toggleLanguage: () => void;
  t: (key: string) => string;
}

const translations: Record<Language, Record<string, string>> = {
  en: {
    // General / Auth
    welcome: 'Welcome to SehatSathi AI',
    tagline: 'Your Personalized AI Health Companion',
    login: 'Login',
    register: 'Register',
    email: 'Email Address',
    password: 'Password',
    name: 'Full Name',
    age: 'Age',
    bloodGroup: 'Blood Group',
    emergencyContact: 'Emergency Contact Number',
    noAccount: "Don't have an account? Register",
    haveAccount: 'Already have an account? Login',
    logout: 'Logout',
    save: 'Save Changes',
    loading: 'Loading...',

    // Dashboard Cards
    dashboardTitle: 'Dashboard',
    greeting: 'Hello, User',
    aiAssistantTitle: 'AI Health Assistant',
    aiAssistantDesc: 'Chat with our AI companion about health symptoms',
    reportScannerTitle: 'Report Scanner',
    reportScannerDesc: 'Upload & analyze clinical medical reports',
    reminderTitle: 'Medicine Reminder',
    reminderDesc: 'Manage daily dosages and reminders',
    sosTitle: 'Emergency SOS',
    sosDesc: 'Send immediate alerts and coordinates',

    // Chat Screen
    chatTitle: 'SehatSathi AI Assistant',
    chatPlaceholder: 'Describe your symptoms...',
    chatDisclaimer: 'Disclaimer: This assistant provides general information and does not replace professional medical advice.',
    send: 'Send',

    // Scanner Screen
    scannerTitle: 'Medical Report Scanner',
    uploadReport: 'Upload Report Image',
    scanProgress: 'Analyzing Report with AI...',
    analysisResult: 'AI Analysis Result',
    recommendation: 'Recommendations',
    low: 'Low',
    high: 'High',
    normal: 'Normal',

    // Reminder Screen
    reminderHeader: 'Medicine Reminders',
    addMedicine: 'Add Medicine',
    medName: 'Medicine Name',
    dosage: 'Dosage (e.g. 1 Tablet, 5ml)',
    time: 'Time (HH:MM)',
    todaysMedicines: "Today's Medicines",
    noMedicines: 'No medicines added for today.',

    // SOS Screen
    sosHeader: 'Emergency Assistance',
    sosAction: 'Press SOS for Emergency',
    sosAlerting: 'Triggering emergency flow...',
    sendSms: 'Send Emergency SMS',
    currentLocation: 'Current Location',
    gpsUnavailable: 'GPS coordinates unavailable',
    smsPrepared: 'SMS Prepared successfully!',

    // Profile Screen
    profileHeader: 'User Profile',
    profileUpdated: 'Profile updated successfully!',
  },
  ur: {
    // General / Auth
    welcome: 'صحت ساتھی AI میں خوش آمدید',
    tagline: 'آپ کا ذاتی صحت کا ساتھی',
    login: 'لاگ ان کریں',
    register: 'رجسٹر کریں',
    email: 'ای میل ایڈریس',
    password: 'پاس ورڈ',
    name: 'پورا نام',
    age: 'عمر',
    bloodGroup: 'بلڈ گروپ',
    emergencyContact: 'ایمرجنسی رابطہ نمبر',
    noAccount: 'اکاؤنٹ نہیں ہے؟ رجسٹر کریں',
    haveAccount: 'پہلے سے اکاؤنٹ ہے؟ لاگ ان کریں',
    logout: 'لاگ آؤٹ',
    save: 'تبدیلیاں محفوظ کریں',
    loading: 'لوڈنگ ہو رہی ہے...',

    // Dashboard Cards
    dashboardTitle: 'ڈیش بورڈ',
    greeting: 'خوش آمدید، صارف',
    aiAssistantTitle: 'اے آئی ہیلتھ اسسٹنٹ',
    aiAssistantDesc: 'صحت کی علامات کے بارے میں اے آئی سے بات کریں',
    reportScannerTitle: 'رپورٹ اسکینر',
    reportScannerDesc: 'میڈیکل رپورٹس اپ لوڈ کریں اور تجزیہ کریں',
    reminderTitle: 'دوائی کی یاد دہانی',
    reminderDesc: 'روزانہ کی خوراک اور یاد دہانیوں کا انتظام کریں',
    sosTitle: 'ایمرجنسی SOS',
    sosDesc: 'فوری الرٹس اور لوکیشن کوآرڈینیٹس بھیجیں',

    // Chat Screen
    chatTitle: 'صحت ساتھی اے آئی اسسٹنٹ',
    chatPlaceholder: 'اپنی علامات بیان کریں...',
    chatDisclaimer: 'انتباہ: یہ اسسٹنٹ صرف عام معلومات فراہم کرتا ہے اور ڈاکٹر کا متبادل نہیں ہے۔',
    send: 'بھیجیں',

    // Scanner Screen
    scannerTitle: 'میڈیکل رپورٹ اسکینر',
    uploadReport: 'رپورٹ کی تصویر اپ لوڈ کریں',
    scanProgress: 'اے آئی کے ذریعے تجزیہ ہو رہا ہے...',
    analysisResult: 'اے آئی تجزیہ کا نتیجہ',
    recommendation: 'تجاویز',
    low: 'کم',
    high: 'زیادہ',
    normal: 'نارمل',

    // Reminder Screen
    reminderHeader: 'دوائی کی یاد دہانی',
    addMedicine: 'دوائی شامل کریں',
    medName: 'دوائی کا نام',
    dosage: 'خوراک (مثلاً 1 گولی، 5 ملی لیٹر)',
    time: 'وقت (گھنٹہ:منٹ)',
    todaysMedicines: 'آج کی دوائیں',
    noMedicines: 'آج کے لیے کوئی دوائی شامل نہیں کی گئی ہے۔',

    // SOS Screen
    sosHeader: 'ہنگامی مدد',
    sosAction: 'ہنگامی صورتحال کے لیے SOS دبائیں',
    sosAlerting: 'ہنگامی فلو شروع ہو رہا ہے...',
    sendSms: 'ایمرجنسی ایس ایم ایس بھیجیں',
    currentLocation: 'موجودہ لوکیشن',
    gpsUnavailable: 'مقام کی معلومات دستیاب نہیں ہے',
    smsPrepared: 'ایس ایم ایس کامیابی سے تیار ہو گیا!',

    // Profile Screen
    profileHeader: 'صارف کا پروفائل',
    profileUpdated: 'پروفائل کامیابی سے اپ ڈیٹ ہو گیا!',
  }
};

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguage] = useState<Language>('en');

  const toggleLanguage = () => {
    setLanguage((prev) => (prev === 'en' ? 'ur' : 'en'));
  };

  const t = (key: string): string => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
