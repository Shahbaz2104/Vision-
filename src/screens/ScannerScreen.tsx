import React, { useState } from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '../navigation/AppNavigator';
import { useLanguage } from '../context/LanguageContext';
import * as ImagePicker from 'expo-image-picker';
import { scanMedicalReport } from '../services/ocrService';
import { ReportScan } from '../types';
import { ArrowLeft, FileText, UploadCloud, CheckCircle, AlertTriangle, Activity, Trash2, Share2 } from 'lucide-react-native';
import { Button } from '../components/ui/Button';
import { Spacer } from '../components/ui/Spacer';
import { ScreenWrapper } from '../components/ui/ScreenWrapper';
import { Text } from '../components/ui/Text';
import { LinearGradient } from 'expo-linear-gradient';
import Animated, { FadeInUp, useSharedValue, useAnimatedStyle, withTiming } from 'react-native-reanimated';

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

  const cardOpacity = useSharedValue(0);
  const cardTranslateY = useSharedValue(30);

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    opacity: cardOpacity.value,
    transform: [{ translateY: cardTranslateY.value }],
  }));

  const showCard = () => {
    cardOpacity.value = withTiming(1, { duration: 400 });
    cardTranslateY.value = withTiming(0, { duration: 400 });
  };

  const requestPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert(t('permissionDenied') || 'Permission Denied', t('photoAccessNeeded') || 'We need access to your photos to scan medical reports.');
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
        quality: 0.8,
      });

      if (!result.canceled && result.assets && result.assets.length > 0) {
        const selectedUri = result.assets[0].uri;
        setImageUri(selectedUri);
        setScanResult(null);
        showCard();
      }
    } catch (error) {
      Alert.alert(t('error') || 'Error', t('imagePickFailed') || 'Failed to pick image from gallery.');
    }
  };

  const handleScan = async () => {
    if (!imageUri) return;

    setLoading(true);
    setScanResult(null);
    cardOpacity.value = withTiming(0, { duration: 200 });

    try {
      setLoadingStage(t('extractingText') || 'Extracting text from image (OCR)...');
      await new Promise(r => setTimeout(r, 1000));

      setLoadingStage(t('analyzingParameters') || 'Analyzing blood parameters with SehatSathi AI...');
      await new Promise(r => setTimeout(r, 800));

      setLoadingStage(t('matchingIntervals') || 'Matching clinical reference intervals...');
      await new Promise(r => setTimeout(r, 600));

      const result = await scanMedicalReport(imageUri);
      setScanResult(result);
      showCard();
    } catch (error) {
      Alert.alert(t('analysisFailed') || 'Analysis Failed', t('couldNotProcess') || 'Could not process the report image.');
    } finally {
      setLoading(false);
      setLoadingStage('');
    }
  };

  const handleRescan = () => {
    cardOpacity.value = withTiming(0, { duration: 200 });
    setTimeout(() => {
      setImageUri(null);
      setScanResult(null);
    }, 200);
  };

  const getStatusColor = (status: 'low' | 'high' | 'normal') => {
    if (status === 'low') return 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/30 border-amber-100 dark:border-amber-800';
    if (status === 'high') return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/30 border-red-100 dark:border-red-800';
    return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/30 border-green-100 dark:border-green-800';
  };

  const getStatusIcon = (status: 'low' | 'high' | 'normal') => {
    if (status === 'normal') {
      return <CheckCircle size={16} color="#22c55e" />;
    }
    return <AlertTriangle size={16} color={status === 'low' ? '#d97706' : '#ef4444'} />;
  };

  return (
    <ScreenWrapper safe bg="bg-gray-50 dark:bg-gray-950">
      <View className="px-6 py-4 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 flex-row items-center shadow-sm">
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          className="w-10 h-10 rounded-full bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600 items-center justify-center mr-3"
          accessibilityLabel={t('goBack') || 'Go back'}
          accessibilityRole="button"
        >
          <ArrowLeft size={20} color="#374151" />
        </TouchableOpacity>
        <Text className="text-lg font-extrabold text-gray-800 dark:text-gray-100">
          {t('scannerTitle') || 'Medical Report Scanner'}
        </Text>
      </View>

      <ScrollView
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 40 }}
        className="px-6 py-6"
        showsVerticalScrollIndicator={false}
      >
        {!imageUri && (
          <Animated.View style={cardAnimatedStyle} entering={FadeInUp.delay(100).springify().damping(15)}>
            <TouchableOpacity
              onPress={pickImage}
              activeOpacity={0.8}
              className="w-full h-64 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-3xl bg-white dark:bg-gray-800 items-center justify-center p-6 mb-6"
              accessibilityLabel={t('uploadReport') || 'Upload report image'}
              accessibilityRole="button"
              accessibilityHint={t('uploadHint') || 'Tap to select a medical report from your gallery'}
            >
              <View className="w-16 h-16 rounded-full bg-primary-50 dark:bg-primary-900 items-center justify-center mb-4">
                <UploadCloud size={32} color="#22c55e" />
              </View>
              <Text className="text-gray-800 dark:text-gray-100 text-lg font-bold">
                {t('uploadReport') || 'Upload Report Image'}
              </Text>
              <Text className="text-gray-400 dark:text-gray-400 text-xs text-center font-medium mt-1">
                Supports JPEG, PNG lab reports. Select from your phone's photo library.
              </Text>
            </TouchableOpacity>
          </Animated.View>
        )}

        {imageUri && (
          <Animated.View style={cardAnimatedStyle} entering={FadeInUp.delay(100).springify().damping(15)} className="w-full bg-white dark:bg-gray-800 rounded-3xl p-4 border border-gray-100 dark:border-gray-700 mb-6 shadow-sm">
            <Image
              source={{ uri: imageUri }}
              className="w-full h-52 rounded-2xl mb-4"
              resizeMode="cover"
            />
            {!loading && !scanResult && (
              <View className="flex-row space-x-3">
                <Button
                  title={t('pickAnother') || 'Pick Another'}
                  onPress={pickImage}
                  variant="outline"
                  className="flex-1 py-3"
                  icon={<Trash2 size={18} color="#22c55e" />}
                />
                <Button
                  title={t('analyzeReport') || 'Analyze Report'}
                  onPress={handleScan}
                  variant="primary"
                  className="flex-1 py-3"
                  icon={<Activity size={18} color="#ffffff" />}
                />
              </View>
            )}
          </Animated.View>
        )}

        {loading && (
          <Animated.View style={cardAnimatedStyle} entering={FadeInUp.delay(100).springify().damping(15)} className="w-full bg-white dark:bg-gray-800 rounded-3xl p-8 border border-gray-100 dark:border-gray-700 items-center justify-center shadow-sm py-12 mb-6">
            <ActivityIndicator size="large" color="#22c55e" className="mb-4" />
            <Text className="text-gray-800 dark:text-gray-100 font-bold text-base text-center">
              {t('scanProgress') || 'Analyzing Report with AI...'}
            </Text>
            <Text className="text-primary-600 dark:text-primary-400 font-semibold text-xs mt-2 text-center">
              {loadingStage}
            </Text>
          </Animated.View>
        )}

        {scanResult && !loading && (
          <Animated.View style={cardAnimatedStyle} entering={FadeInUp.delay(100).springify().damping(15)} className="w-full space-y-6">
            <View className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
              <View className="flex-row items-center mb-4 border-b border-gray-100 dark:border-gray-700 pb-3">
                <View className="w-10 h-10 rounded-xl bg-primary-50 dark:bg-primary-900 items-center justify-center mr-2">
                  <Activity size={20} color="#22c55e" />
                </View>
                <Text className="text-base font-extrabold text-gray-800 dark:text-gray-100">
                  {t('analysisResult') || 'AI Analysis Result'}
                </Text>
              </View>

              <View className="space-y-3">
                {scanResult.results.map((res, index) => (
                  <View key={res.key + index} className="flex-row justify-between items-center py-2.5 border-b border-gray-50 dark:border-gray-700">
                    <Text className="text-gray-700 dark:text-gray-200 font-semibold text-sm flex-1 mr-2">
                      {res.key}
                    </Text>
                    <View className={`flex-row items-center space-x-1.5 px-3 py-1 rounded-full border ${getStatusColor(res.status)}`}>
                      {getStatusIcon(res.status)}
                      <Text className="text-xs font-bold uppercase">
                        {res.value}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            <View className="bg-white dark:bg-gray-800 rounded-3xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
              <Text className="text-base font-extrabold text-gray-800 dark:text-gray-100 mb-3">
                {t('recommendation') || 'Recommendations'}
              </Text>
              <View className="space-y-3.5">
                {scanResult.recommendations.map((rec, index) => (
                  <View key={index} className="flex-row items-start">
                    <View className="w-2 h-2 rounded-full bg-primary-500 mt-2 mr-3" />
                    <Text className="text-gray-600 dark:text-gray-300 text-sm leading-5 font-medium flex-1">
                      {rec}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            <View className="flex-row space-x-3">
              <Button
                title={t('scanNewReport') || 'Scan New Report'}
                onPress={handleRescan}
                variant="outline"
                className="flex-1"
                icon={<FileText size={18} color="#22c55e" />}
              />
              <Button
                title={t('shareReport') || 'Share Report'}
                onPress={() => Alert.alert('Share', 'Report sharing coming soon!')}
                variant="secondary"
                className="flex-1"
                icon={<Share2 size={18} color="#ffffff" />}
              />
            </View>
          </Animated.View>
        )}
      </ScrollView>
    </ScreenWrapper>
  );
};

export default ScannerScreen;
