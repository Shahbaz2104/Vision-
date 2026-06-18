import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Alert, 
  FlatList, 
  KeyboardAvoidingView, 
  Platform 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { Input } from '../components/Input';
import { Button } from '../components/Button';
import { 
  scheduleMedicineReminder, 
  cancelMedicineReminder,
  requestNotificationPermissions
} from '../services/notificationService';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Medicine } from '../types';
import { ArrowLeft, Clock, Trash2, Plus, X } from 'lucide-react-native';
import { db, isMockFirebase } from '../services/firebase';
import { collection, addDoc, getDocs, deleteDoc, doc } from 'firebase/firestore';

type ReminderScreenNavigationProp = NativeStackNavigationProp<AppStackParamList, 'Reminder'>;

interface Props {
  navigation: ReminderScreenNavigationProp;
}

export const ReminderScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const { t } = useLanguage();

  const [medicines, setMedicines] = useState<Medicine[]>([]);
  const [panelVisible, setPanelVisible] = useState(false); // Changed from modalVisible
  
  // Form States
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('');
  const [time, setTime] = useState(''); 
  
  const [medNameError, setMedNameError] = useState('');
  const [dosageError, setDosageError] = useState('');
  const [timeError, setTimeError] = useState('');

  // Load medicines
  useEffect(() => {
    if (!user) return;
    
    const fetchMedicines = async () => {
      try {
        if (!isMockFirebase && db) {
          const medsRef = collection(db, 'users', user.uid, 'medicines');
          const querySnapshot = await getDocs(medsRef);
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
      setMedNameError('Medicine name is required');
      isValid = false;
    }
    if (!dosage.trim()) {
      setDosageError('Dosage is required');
      isValid = false;
    }
    
    if (!time.trim()) {
      setTimeError('Time is required');
      isValid = false;
    } else {
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      if (!timeRegex.test(time)) {
        setTimeError('Time must be in HH:MM format (24-hour style)');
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
        const querySnapshot = await getDocs(medsRef);
        const loadedMeds: Medicine[] = [];
        querySnapshot.forEach((docSnap) => {
          loadedMeds.push({ id: docSnap.id, ...docSnap.data() } as Medicine);
        });
        setMedicines(loadedMeds);
      } else {
        await AsyncStorage.setItem(`sehatsathi_meds_${user.uid}`, JSON.stringify(updatedMeds));
        setMedicines(updatedMeds);
      }

      setMedName('');
      setDosage('');
      setTime('');
      setPanelVisible(false);
      Alert.alert('Success', 'Medicine reminder added successfully!');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to add medicine reminder.');
    }
  };

  const handleDeleteMedicine = (med: Medicine) => {
    if (!user) return;

    Alert.alert(
      'Remove Medicine',
      `Are you sure you want to remove ${med.name}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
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
              Alert.alert('Error', 'Failed to remove medicine.');
            }
          }
        }
      ]
    );
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Main Layout Container */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        className="flex-1"
      >
        {/* Header */}
        <View className="flex-row items-center justify-between px-6 py-4 bg-white border-b border-gray-100 shadow-sm">
          <View className="flex-row items-center">
            <TouchableOpacity 
              onPress={() => navigation.goBack()}
              className="items-center justify-center w-10 h-10 mr-3 border border-gray-100 rounded-full bg-gray-50"
            >
              <ArrowLeft size={20} color="#374151" />
            </TouchableOpacity>
            <Text className="text-lg font-extrabold text-gray-800">
              {t('reminderHeader')}
            </Text>
          </View>

          <TouchableOpacity 
            onPress={() => setPanelVisible(true)}
            className="items-center justify-center w-10 h-10 border rounded-full bg-primary-50 border-primary-100"
          >
            <Plus size={20} color="#22c55e" />
          </TouchableOpacity>
        </View>

        {/* List content */}
        <View className="flex-1 px-6 py-6">
          <Text className="mb-4 text-sm font-bold tracking-wider text-gray-400 uppercase">
            {t('todaysMedicines')}
          </Text>

          {medicines.length === 0 ? (
            <View className="flex-1 items-center justify-center py-10 bg-white rounded-3xl border border-gray-100 px-6 max-h-[300px] shadow-sm">
              <View className="items-center justify-center w-16 h-16 mb-4 rounded-full bg-teal-50">
                <Clock size={28} color="#0f766e" />
              </View>
              <Text className="text-lg font-bold text-center text-gray-800">
                No Reminders Set
              </Text>
              <Text className="mt-1 text-xs font-medium text-center text-gray-400">
                {t('noMedicines')}
              </Text>
            </View>
          ) : (
            <FlatList
              data={medicines}
              keyExtractor={(item) => item.id}
              showsVerticalScrollIndicator={false}
              renderItem={({ item }: { item: Medicine }) => (
                <View className="bg-white p-5 rounded-2xl border border-gray-100 flex-row items-center justify-between shadow-sm mb-3.5">
                  <View className="flex-row items-center flex-1">
                    <View className="items-center justify-center w-10 h-10 mr-4 rounded-full bg-teal-50">
                      <Clock size={20} color="#0f766e" />
                    </View>
                    <View className="flex-1">
                      <Text className="text-base font-extrabold text-gray-800">
                        {item.name}
                      </Text>
                      <Text className="text-gray-500 font-semibold text-xs mt-0.5">
                        Dosage: {item.dosage}
                      </Text>
                      <Text className="text-primary-600 font-bold text-xs mt-1.5">
                        {`⏰ Scheduled: ${item.time}`}
                      </Text>
                    </View>
                  </View>

                  <TouchableOpacity 
                    onPress={() => handleDeleteMedicine(item)}
                    className="items-center justify-center w-10 h-10 border border-red-100 rounded-full bg-red-50"
                  >
                    <Trash2 size={16} color="#ef4444" />
                  </TouchableOpacity>
                </View>
              )}
            />
          )}
        </View>

        {/* 💡 BULLETPROOF FIX: Inline Custom Overlay Panel instead of primitive Modal */}
        {panelVisible && (
          <View className="absolute inset-0 z-50 justify-end bg-black/50">
            <TouchableOpacity 
              className="absolute inset-0" 
              activeOpacity={1} 
              onPress={() => setPanelVisible(false)} 
            />
            <View className="w-full p-6 pb-10 bg-white shadow-2xl rounded-t-3xl">
              <View className="flex-row items-center justify-between mb-6">
                <Text className="text-xl font-extrabold text-gray-800">
                  {t('addMedicine')}
                </Text>
                <TouchableOpacity 
                  onPress={() => setPanelVisible(false)}
                  className="items-center justify-center w-8 h-8 bg-gray-100 rounded-full"
                >
                  <X size={18} color="#374151" />
                </TouchableOpacity>
              </View>

              <ScrollView className="max-h-[350px]" keyboardShouldPersistTaps="handled">
              <Input
  key="med-name"
  label={t('medName')}
  placeholder="Panadol / Brufen"
  value={medName}
  onChangeText={(txt) => setMedName(txt)}
  error={medNameError}
/>

<Input
  key="med-dosage"
  label={t('dosage')}
  placeholder="1 Tablet / 2 drops / 10ml"
  value={dosage}
  onChangeText={(txt) => setDosage(txt)}
  error={dosageError}
/>

<Input
  key="med-time"
  label={t('time')}
  placeholder="14:30"
  value={time}
  onChangeText={(txt) => setTime(txt)}
  error={timeError}
  keyboardType="numbers-and-punctuation"
  maxLength={5}
/>

                <Button
                  title={t('addMedicine')}
                  onPress={handleAddMedicine}
                  variant="primary"
                  className="mt-4"
                />
              </ScrollView>
            </View>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ReminderScreen;