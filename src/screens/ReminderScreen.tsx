import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Alert, 
  FlatList, 
  Modal 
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
import { ArrowLeft, Clock, Trash2, Plus, X, Activity } from 'lucide-react-native';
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
  const [modalVisible, setModalVisible] = useState(false);
  
  // Form States
  const [medName, setMedName] = useState('');
  const [dosage, setDosage] = useState('');
  const [time, setTime] = useState(''); // HH:MM
  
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
          // AsyncStorage fallback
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
    requestNotificationPermissions(); // Proactively request notifications permissions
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
    
    // Time regex validation (HH:MM)
    if (!time.trim()) {
      setTimeError('Time is required');
      isValid = false;
    } else {
      const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
      if (!timeRegex.test(time)) {
        setTimeError('Time must be in HH:MM format (24-hour style, e.g. 08:30 or 21:00)');
        isValid = false;
      }
    }

    return isValid;
  };

  const handleAddMedicine = async () => {
    if (!validateForm() || !user) return;

    try {
      const uniqueId = `med-${Date.now()}`;
      
      // 1. Schedule local alarm reminder
      const notificationId = await scheduleMedicineReminder(uniqueId, medName, dosage, time);

      const newMedicine = {
        id: uniqueId,
        name: medName,
        dosage,
        time,
        active: true,
        notificationId: notificationId || undefined,
      };

      // 2. Save inside DB
      const updatedMeds = [...medicines, newMedicine];
      if (!isMockFirebase && db) {
        const medsRef = collection(db, 'users', user.uid, 'medicines');
        await addDoc(medsRef, newMedicine);
        // Refresh from firestore to get firestore ID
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

      // 3. Clear & Close
      setMedName('');
      setDosage('');
      setTime('');
      setModalVisible(false);
      Alert.alert('Success', 'Medicine reminder added successfully!');
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Failed to add medicine reminder.');
    }
  };

  const handleDeleteMedicine = async (med: any) => {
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
              // 1. Cancel notification
              if (med.notificationId) {
                await cancelMedicineReminder(med.notificationId);
              }

              // 2. Remove from database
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
      {/* Header */}
      <View className="px-6 py-4 bg-white border-b border-gray-100 flex-row items-center justify-between shadow-sm">
        <View className="flex-row items-center">
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 items-center justify-center mr-3"
          >
            <ArrowLeft size={20} color="#374151" />
          </TouchableOpacity>
          <Text className="text-lg font-extrabold text-gray-800">
            {t('reminderHeader')}
          </Text>
        </View>

        <TouchableOpacity 
          onPress={() => setModalVisible(true)}
          className="w-10 h-10 rounded-full bg-primary-50 border border-primary-100 items-center justify-center"
        >
          <Plus size={20} color="#22c55e" />
        </TouchableOpacity>
      </View>

      {/* List content */}
      <View className="flex-1 px-6 py-6">
        <Text className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-4">
          {t('todaysMedicines')}
        </Text>

        {medicines.length === 0 ? (
          <View className="flex-1 items-center justify-center py-10 bg-white rounded-3xl border border-gray-100 px-6 max-h-[300px] shadow-sm">
            <View className="w-16 h-16 rounded-full bg-teal-50 items-center justify-center mb-4">
              <Clock size={28} color="#0f766e" />
            </View>
            <Text className="text-gray-800 text-lg font-bold text-center">
              No Reminders Set
            </Text>
            <Text className="text-gray-400 text-xs text-center font-medium mt-1">
              {t('noMedicines')}
            </Text>
          </View>
        ) : (
          <FlatList
            data={medicines}
            keyExtractor={(item) => item.id}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <View className="bg-white p-5 rounded-2xl border border-gray-100 flex-row items-center justify-between shadow-sm mb-3.5">
                <View className="flex-1 flex-row items-center">
                  <View className="w-10 h-10 rounded-full bg-teal-50 items-center justify-center mr-4">
                    <Clock size={20} color="#0f766e" />
                  </View>
                  <View className="flex-1">
                    <Text className="text-gray-800 font-extrabold text-base">
                      {item.name}
                    </Text>
                    <Text className="text-gray-500 font-semibold text-xs mt-0.5">
                      Dosage: {item.dosage}
                    </Text>
                    <Text className="text-primary-600 font-bold text-xs mt-1.5 flex-row items-center">
                      ⏰ Scheduled: {item.time}
                    </Text>
                  </View>
                </View>

                <TouchableOpacity 
                  onPress={() => handleDeleteMedicine(item)}
                  className="w-10 h-10 rounded-full bg-red-50 border border-red-100 items-center justify-center"
                >
                  <Trash2 size={16} color="#ef4444" />
                </TouchableOpacity>
              </View>
            )}
          />
        )}
      </View>

      {/* Add Medicine Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View className="flex-1 justify-end bg-black/50">
          <View className="bg-white rounded-t-3xl p-6 shadow-2xl">
            <View className="flex-row justify-between items-center mb-6">
              <Text className="text-xl font-extrabold text-gray-800">
                {t('addMedicine')}
              </Text>
              <TouchableOpacity 
                onPress={() => setModalVisible(false)}
                className="w-8 h-8 rounded-full bg-gray-100 items-center justify-center"
              >
                <X size={18} color="#374151" />
              </TouchableOpacity>
            </View>

            <ScrollView className="max-h-[400px]">
              <Input
                label={t('medName')}
                placeholder="Panadol / Brufen"
                value={medName}
                onChangeText={setMedName}
                error={medNameError}
              />

              <Input
                label={t('dosage')}
                placeholder="1 Tablet / 2 drops / 10ml"
                value={dosage}
                onChangeText={setDosage}
                error={dosageError}
              />

              <Input
                label={t('time')}
                placeholder="14:30"
                value={time}
                onChangeText={setTime}
                error={timeError}
                keyboardType="numbers-and-punctuation"
                maxLength={5}
              />

              <Button
                title={t('addMedicine')}
                onPress={handleAddMedicine}
                variant="primary"
                className="mt-4 mb-2"
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};
export default ReminderScreen;
