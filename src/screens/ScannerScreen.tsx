import React, { useState } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TouchableOpacity, 
  Image, 
  ActivityIndicator, 
  Alert 
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '../navigation/AppNavigator';
import { useLanguage } from '../context/LanguageContext';
import * as ImagePicker from 'expo-image-picker';
import { scanMedicalReport } from '../services/ocrService';
import { ReportScan } from '../types';
import { ArrowLeft, FileText, UploadCloud, CheckCircle, AlertTriangle, Activity } from 'lucide-react-native';
import { Button } from '../components/Button';
import { LinearGradient } from 'expo-linear-gradient';

type ScannerScreenNavigationProp = NativeStackNavigationProp<AppStackParamList, 'Scanner'>;

interface Props {
  navigation: ScannerScreenNavigationProp;
}

export const ScannerScreen: React.FC<Props> = ({ navigation }) => {
  const { t } = useLanguage();
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingStage, setLoadingStage] = useState('');
  const [scanResult, setScanResult] = useState<ReportScan | null>(null);

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'We need access to your photos to scan medical reports.');
      return false;
    }
    return true;
  };

  const pickImage = async () => {
    const hasPermission = await requestPermissions();
    if (!hasPermission) return;

    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 1,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedUri = result.assets[0].uri;
        setImageUri(selectedUri);
        setScanResult(null); // Clear previous scans
      }
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image from gallery.');
    }
  };

  const handleScan = async () => {
    if (!imageUri) return;

    setLoading(true);
    setScanResult(null);
    
    // Simulate multi-stage progress for high-fidelity feel
    try {
      setLoadingStage('Extracting text from image (OCR)...');
      await new Promise(r => setTimeout(r, 1000));
      
      setLoadingStage('Analyzing blood parameters with SehatSathi AI...');
      await new Promise(r => setTimeout(r, 800));

      setLoadingStage('Matching clinical reference intervals...');
      
      const result = await scanMedicalReport(imageUri);
      setScanResult(result);
    } catch (error) {
      console.error(error);
      Alert.alert('Analysis Failed', 'Could not process the report image.');
    } finally {
      setLoading(false);
      setLoadingStage('');
    }
  };

  const getStatusColor = (status: 'low' | 'high' | 'normal') => {
    if (status === 'low') return 'text-amber-600 bg-amber-50 border-amber-100';
    if (status === 'high') return 'text-red-600 bg-red-50 border-red-100';
    return 'text-green-600 bg-green-50 border-green-100';
  };

  const getStatusIcon = (status: 'low' | 'high' | 'normal') => {
    if (status === 'normal') {
      return <CheckCircle size={16} color="#22c55e" />;
    }
    return <AlertTriangle size={16} color={status === 'low' ? '#d97706' : '#ef4444'} />;
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-6 py-4 bg-white border-b border-gray-100 flex-row items-center shadow-sm">
        <TouchableOpacity 
          onPress={() => navigation.goBack()}
          className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 items-center justify-center mr-3"
        >
          <ArrowLeft size={20} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-extrabold text-gray-800">
          {t('scannerTitle')}
        </Text>
      </View>

      <ScrollView 
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
        className="px-6 py-6"
      >
        {/* Upload Box */}
        {!imageUri && (
          <TouchableOpacity 
            onPress={pickImage}
            activeOpacity={0.8}
            className="w-full h-64 border-2 border-dashed border-gray-300 rounded-3xl bg-white items-center justify-center p-6 mb-6"
          >
            <View className="w-16 h-16 rounded-full bg-primary-50 items-center justify-center mb-4">
              <UploadCloud size={32} color="#22c55e" />
            </View>
            <Text className="text-gray-800 text-lg font-bold">
              {t('uploadReport')}
            </Text>
            <Text className="text-gray-400 text-xs text-center font-medium mt-1">
              Supports JPEG, PNG lab reports. Select from your phone's photo library.
            </Text>
          </TouchableOpacity>
        )}

        {/* Selected Image Preview */}
        {imageUri && (
          <View className="w-full bg-white rounded-3xl p-4 border border-gray-100 mb-6 shadow-sm">
            <Image 
              source={{ uri: imageUri }} 
              className="w-full h-52 rounded-2xl mb-4"
              resizeMode="cover"
            />
            {!loading && !scanResult && (
              <View className="flex-row space-x-3">
                <Button 
                  title="Pick Another" 
                  onPress={pickImage} 
                  variant="outline" 
                  className="flex-1 py-3"
                />
                <Button 
                  title="Analyze Report" 
                  onPress={handleScan} 
                  variant="primary" 
                  className="flex-1 py-3"
                />
              </View>
            )}
          </View>
        )}

        {/* Loading Spinner Screen */}
        {loading && (
          <View className="w-full bg-white rounded-3xl p-8 border border-gray-100 items-center justify-center shadow-sm py-12 mb-6">
            <ActivityIndicator size="large" color="#22c55e" className="mb-4" />
            <Text className="text-gray-800 font-bold text-base text-center">
              {t('scanProgress')}
            </Text>
            <Text className="text-primary-600 font-semibold text-xs mt-2 text-center">
              {loadingStage}
            </Text>
          </View>
        )}

        {/* Scan Results Display */}
        {scanResult && !loading && (
          <View className="w-full space-y-6">
            {/* Table of Results */}
            <View className="bg-white rounded-3xl border border-gray-100 p-5 shadow-sm">
              <View className="flex-row items-center mb-4 border-b border-gray-100 pb-3">
                <Activity size={20} color="#22c55e" className="mr-2" />
                <Text className="text-base font-extrabold text-gray-800">
                  {t('analysisResult')}
                </Text>
              </View>
              
              <View className="space-y-3">
                {scanResult.results.map((res, index) => (
                  <View 
                    key={index} 
                    className="flex-row justify-between items-center py-2.5 border-b border-gray-50"
                  >
                    <Text className="text-gray-700 font-semibold text-sm flex-1 mr-2">
                      {res.key}
                    </Text>
                    <View 
                      className={`flex-row items-center space-x-1.5 px-3 py-1 rounded-full border ${getStatusColor(res.status)}`}
                    >
                      {getStatusIcon(res.status)}
                      <Text className="text-xs font-bold uppercase">
                        {res.value}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Recommendations Card */}
            <View className="bg-white rounded-3xl border border-gray-100 p-5 shadow-sm">
              <Text className="text-base font-extrabold text-gray-800 mb-3">
                {t('recommendation')}
              </Text>
              
              <View className="space-y-3.5">
                {scanResult.recommendations.map((rec, index) => (
                  <View key={index} className="flex-row items-start">
                    <View className="w-2 h-2 rounded-full bg-primary-500 mt-2 mr-3" />
                    <Text className="text-gray-600 text-sm leading-5 font-medium flex-1">
                      {rec}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Rescan Button */}
            <Button 
              title="Scan New Report" 
              onPress={pickImage} 
              variant="outline" 
              className="mt-2"
            />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};
export default ScannerScreen;
