import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { Spacer } from '../components/ui/Spacer';
import { ScreenWrapper } from '../components/ui/ScreenWrapper';
import { Header } from '../components/ui/Header';
import { EmptyState } from '../components/feedback/EmptyState';
import {
  scheduleMedicineReminder,
  cancelMedicineReminder,
  requestNotificationPermissions,
} from '../services/notificationService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Medicine } from '../types';
import { ArrowLeft, Clock, Trash2, Plus, X, CheckCircle, AlertCircle } from 'lucide-react-native';
import { db, isMockFirebase } from '../services/firebase';
import { collection, addDoc, getDocs, deleteDoc, doc, query, orderBy } from 'firebase/firestore';
import Animated, { FadeInUp, useSharedValue, useAnimatedStyle, withTiming, withSpring } from 'react-native-reanimated';

type ReminderScreenNavigationProp = NativeStackNavigationProp<AppStackParamList, 'Reminder'>;

interface Props {
  navigation: ReminderScreenNavigationProp;
}

export const ReminderScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [panelVisible, setPanelVisible] = useState(false);
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('');
  const [time, setTime] = useState('');
  const [medNameError, setMedNameError] = useState('');
  const [dosageError, setDosageError] = useState('');
  const [timeError, setTimeError] = useState('');

  const panelTranslateY = useSharedValue(300);
  const panelOpacity = useSharedValue(0);
  const overlayOpacity = useSharedValue(0);

  const panelAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: panelTranslateY.value }],
    opacity: panelOpacity.value,
  }));

  const overlayAnimatedStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const openPanel = () => {
    setPanelVisible(true);
    overlayOpacity.value = withTiming(1, { duration: 250 });
    panelTranslateY.value = withSpring(0, { damping: 20, stiffness: 200 });
    panelOpacity.value = withTiming(1, { duration: 250 });
  };

  const closePanel = () => {
    panelTranslateY.value = withSpring(300, { damping: 20, stiffness: 200 });
    panelOpacity.value = withTiming(0, { duration: 200 });
    overlayOpacity.value = withTiming(0, { duration: 250 });
    setTimeout(() => {
      setPanelVisible(false);
      setMedName('');
      setDosage('');
      setTime('');
      setMedNameError('');
      setDosageError('');
      setTimeError('');
    }, 300);
  };

  useEffect(() => {
    if (!user) return;

    const fetchMedicines = async () => {
      try {
        if (!isMockFirebase && db) {
          const medsRef = collection(db, 'users', user.uid, 'medicines');
          const q = query(medsRef, orderBy('time', 'asc'));
          const querySnapshot = await getDocs(q);
          const loadedMeds: Medicine[] = [];
          querySnapshot.forEach((docSnap) => {
            loadedMeds.push({ id: docSnap.id, ...docSnap.data() } as Medicine);
          });
          setMedicines(loadedMeds);
        } else {
          const localMedsStr = await AsyncStorage.getItem(`sehatsathi_meds_${user.uid}`);
          if (localMedsStr) {
            setMedicines(JSON.parse(localMedsStr));
          }
        }
      } catch (error) {
        console.error('Failed to load medicines:', error);
      }
    };

    fetchMedicines();
    requestNotificationPermissions();
  }, [user]);

  const validateForm = () => {
    let isValid = true;
    setMedNameError('');
    setDosageError('');
    setTimeError('');

    if (!medName.trim()) {
      setMedNameError(t('medNameRequired') || 'Medicine name is required');
      isValid = false;
    }
    if (!dosage.trim()) {
      setDosageError(t('dosageRequired') || 'Dosage is required');
      isValid = false;
    }
    if (!time.trim()) {
      setTimeError(t('timeRequired') || 'Time is required');
      isValid = false;
    } else {
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      if (!timeRegex.test(time)) {
        setTimeError(t('invalidTimeFormat') || 'Time must be in HH:MM format (24-hour)');
        isValid = false;
      }
    }

    return isValid;
  };

  const handleAddMedicine = async () => {
    if (!validateForm() || !user) return;

    try {
      const uniqueId = `med-${Date.now()}`;
      const notificationId = await scheduleMedicineReminder(uniqueId, medName, dosage, time);

      const newMedicine: Medicine = {
        id: uniqueId,
        name: medName,
        dosage,
        time,
        active: true,
        notificationId: notificationId || undefined,
      };

      const updatedMeds = [...medicines, newMedicine];
      if (!isMockFirebase && db) {
        const medsRef = collection(db, 'users', user.uid, 'medicines');
        await addDoc(medsRef, newMedicine);
        const querySnapshot = await getDocs(query(medsRef, orderBy('time', 'asc')));
        const loadedMeds: Medicine[] = [];
        querySnapshot.forEach((docSnap) => {
          loadedMeds.push({ id: docSnap.id, ...docSnap.data() } as Medicine);
        });
        setMedicines(loadedMeds);
      } else {
        await AsyncStorage.setItem(`sehatsathi_meds_${user.uid}`, JSON.stringify(updatedMeds));
        setMedicines(updatedMeds);
      }

      closePanel();
      Alert.alert(t('success') || 'Success', t('medicineAdded') || 'Medicine reminder added successfully!');
    } catch (error) {
      console.error(error);
      Alert.alert(t('error') || 'Error', t('addFailed') || 'Failed to add medicine reminder.');
    }
  };

  const handleDeleteMedicine = (med: Medicine) => {
    if (!user) return;

    Alert.alert(
      t('removeMedicine') || 'Remove Medicine',
      `${t('confirmRemove') || 'Are you sure you want to remove'} ${med.name}?`,
      [
        { text: t('cancel') || 'Cancel', style: 'cancel' },
        {
          text: t('remove') || 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              if (med.notificationId) {
                await cancelMedicineReminder(med.notificationId);
              }

              const updatedMeds = medicines.filter(m => m.id !== med.id);
              if (!isMockFirebase && db) {
                const docRef = doc(db, 'users', user.uid, 'medicines', med.id);
                await deleteDoc(docRef);
              } else {
                await AsyncStorage.setItem(`sehatsathi_meds_${user.uid}`, JSON.stringify(updatedMeds));
              }
              setMedicines(updatedMeds);
            } catch (error) {
              console.error(error);
              Alert.alert(t('error') || 'Error', t('removeFailed') || 'Failed to remove medicine.');
            }
          },
        },
      ]
    );
  };

  const formatTime = (timeStr: string) => {
    const [hours, minutes] = timeStr.split(':');
    const hour = parseInt(hours, 10);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const hour12 = hour % 12 || 12;
    return `${hour12}:${minutes} ${ampm}`;
  };

  return (
    <ScreenWrapper safe bg="bg-gray-50 dark:bg-gray-950">
      <Header
        title={t('reminderHeader') || 'Medicine Reminders'}
        onBack={() => navigation.goBack()}
        rightAction={
          <TouchableOpacity
            onPress={openPanel}
            className="items-center justify-center w-10 h-10 border rounded-full bg-primary-50 dark:bg-primary-900 border-primary-100 dark:border-primary-800"
            accessibilityLabel={t('addMedicine') || 'Add medicine'}
            accessibilityRole="button"
          >
            <Plus size={20} color="#22c55e" />
          </TouchableOpacity>
        }
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        <View className="flex-1 px-6 py-6">
          <Text className="mb-4 text-sm font-bold tracking-wider text-gray-400 dark:text-gray-400 uppercase">
            {t('todaysMedicines') || "Today's Medicines"}
          </Text>

          {medicines.length === 0 ? (
            <EmptyState
              icon={<View className="items-center justify-center w-16 h-16 mb-4 rounded-full bg-teal-50 dark:bg-teal-900"><Clock size={28} color="#0f766e" /></View>}
              title={t('noRemindersSet') || 'No Reminders Set'}
              description={t('noMedicines') || 'Add your first medicine reminder to get notified on time.'}
              actionLabel={t('addMedicine') || 'Add Medicine'}
              onAction={openPanel}
            />
          ) : (
            <FlatList
              data={medicines}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }: { item: Medicine }) => (
                <Animated.View
                  entering={FadeInUp.delay(100).springify().damping(15)}
                  className="bg-white dark:bg-gray-800 p-5 rounded-2xl border border-gray-100 dark:border-gray-700 flex-row items-center justify-between shadow-sm mb-3.5"
                >
                  <View className="flex-row items-center flex-1">
                    <View className="items-center justify-center w-10 h-10 mr-4 rounded-full bg-teal-50 dark:bg-teal-900">
                      <Clock size={20} color="#0f766e" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-extrabold text-gray-800 dark:text-gray-100">
                        {item.name}
                      </Text>
                      <Text className="text-gray-500 dark:text-gray-300 font-semibold text-xs mt-0.5">
                        {t('dosage') || 'Dosage'}: {item.dosage}
                      </Text>
                      <Text className="text-primary-600 dark:text-primary-400 font-bold text-xs mt-1.5">
                        {`⏰ ${formatTime(item.time)}`}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity
                    onPress={() => handleDeleteMedicine(item)}
                    className="items-center justify-center w-10 h-10 border border-red-100 dark:border-red-800 rounded-full bg-red-50 dark:bg-red-900/30"
                    accessibilityLabel={`${t('remove') || 'Remove'} ${item.name}`}
                    accessibilityRole="button"
                  >
                    <Trash2 size={16} color="#ef4444" />
                  </TouchableOpacity>
                </Animated.View>
              )}
            />
          )}
        </View>

        {panelVisible && (
          <Animated.View style={overlayAnimatedStyle} className="absolute inset-0 z-50 justify-end bg-black/50">
            <TouchableOpacity className="absolute inset-0" activeOpacity={1} onPress={closePanel} />
            <Animated.View style={panelAnimatedStyle} className="w-full p-6 pb-10 bg-white dark:bg-gray-800 shadow-2xl rounded-t-3xl">
              <View className="flex-row items-center justify-between mb-6">
                <Text className="text-xl font-extrabold text-gray-800 dark:text-gray-100">
                  {t('addMedicine') || 'Add Medicine'}
                </Text>
                <TouchableOpacity
                  onPress={closePanel}
                  className="items-center justify-center w-8 h-8 bg-gray-100 dark:bg-gray-700 rounded-full"
                  accessibilityLabel={t('close') || 'Close'}
                  accessibilityRole="button"
                >
                  <X size={18} color="#374151" />
                </TouchableOpacity>
              </View>

              <ScrollView className="max-h-[350px]" keyboardShouldPersistTaps="handled">
                <Input
                  key="med-name"
                  label={t('medName') || 'Medicine Name'}
                  placeholder={t('medNamePlaceholder') || 'Panadol / Brufen'}
                  value={medName}
                  onChangeText={setMedName}
                  error={medNameError}
                />

                <Input
                  key="med-dosage"
                  label={t('dosage') || 'Dosage'}
                  placeholder={t('dosagePlaceholder') || '1 Tablet / 2 drops / 10ml'}
                  value={dosage}
                  onChangeText={setDosage}
                  error={dosageError}
                />

                <Input
                  key="med-time"
                  label={t('time') || 'Time'}
                  placeholder={t('timePlaceholder') || '14:30'}
                  value={time}
                  onChangeText={setTime}
                  error={timeError}
                  keyboardType="numbers-and-punctuation"
                  maxLength={5}
                />

                <Button
                  title={t('addMedicine') || 'Add Medicine'}
                  onPress={handleAddMedicine}
                  variant="primary"
                  className="mt-4"
                  size="lg"
                  icon={<Plus size={20} color="#ffffff" />}
                />
              </ScrollView>
            </Animated.View>
          </Animated.View>
        )}
      </KeyboardAvoidingView>
    </ScreenWrapper>
  );
};

export default ReminderScreen;
