import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  TextInput, 
  TouchableOpacity, 
  KeyboardAvoidingView, 
  Platform, 
  ActivityIndicator,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { AppStackParamList } from '../navigation/AppNavigator';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { sendChatMessage } from '../services/aiService';
import { db, isMockFirebase } from '../services/firebase';
import { collection, addDoc, getDocs, query, orderBy } from 'firebase/firestore';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ChatMessage } from '../types';
import { ArrowLeft, Send, AlertCircle } from 'lucide-react-native';
import { shadowMd } from '../utils/shadows';

type ChatScreenNavigationProp = NativeStackNavigationProp<AppStackParamList, 'Chat'>;

interface Props {
  navigation: ChatScreenNavigationProp;
}

export const ChatScreen: React.FC<Props> = ({ navigation }) => {
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  // Load chat history
  useEffect(() => {
    if (!user) return;

    const loadMessages = async () => {
      try {
        if (!isMockFirebase && db) {
          const chatsRef = collection(db, 'users', user.uid, 'chats');
          const q = query(chatsRef, orderBy('timestamp', 'asc'));
          const querySnapshot = await getDocs(q);
          const loadedMsgs: ChatMessage[] = [];
          querySnapshot.forEach((doc) => {
            loadedMsgs.push({ id: doc.id, ...doc.data() } as ChatMessage);
          });
          setMessages(loadedMsgs);
        } else {
          // Load from AsyncStorage
          const localChatsStr = await AsyncStorage.getItem(`sehatsathi_chats_${user.uid}`);
          if (localChatsStr) {
            setMessages(JSON.parse(localChatsStr));
          } else {
            // Initial Welcome Message
            const welcomeMsg: ChatMessage = {
              id: 'welcome-msg',
              text: language === 'ur'
                ? 'خوش آمدید! میں آپ کا صحت کا اے آئی ساتھی ہوں۔ آپ مجھ سے اپنی علامات یا صحت سے متعلق کوئی بھی سوال پوچھ سکتے ہیں۔'
                : 'Welcome! I am your AI Health Companion. Feel free to describe any symptoms or ask any health-related questions.',
              sender: 'ai',
              timestamp: Date.now(),
            };
            setMessages([welcomeMsg]);
          }
        }
      } catch (error) {
        console.error('Failed to load chat history:', error);
      }
    };

    loadMessages();
  }, [user, language]);

  // Save messages helper
  const saveMessages = async (updatedMsgs: ChatMessage[], newMsg: ChatMessage) => {
    if (!user) return;
    try {
      if (!isMockFirebase && db) {
        const chatsRef = collection(db, 'users', user.uid, 'chats');
        await addDoc(chatsRef, {
          text: newMsg.text,
          sender: newMsg.sender,
          timestamp: newMsg.timestamp,
        });
      } else {
        await AsyncStorage.setItem(`sehatsathi_chats_${user.uid}`, JSON.stringify(updatedMsgs));
      }
    } catch (error) {
      console.warn('Error saving message to database:', error);
    }
  };

  const handleSend = async () => {
    if (!inputText.trim() || !user) return;

    const userMsgText = inputText.trim();
    setInputText('');

    const newUserMsg: ChatMessage = {
      id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      text: userMsgText,
      sender: 'user',
      timestamp: Date.now(),
    };

    const updatedMsgs = [...messages, newUserMsg];
    setMessages(updatedMsgs);
    await saveMessages(updatedMsgs, newUserMsg);

    // Trigger AI response
    setSending(true);
    try {
      const aiReplyText = await sendChatMessage(userMsgText, messages, language);
      
      const newAiMsg: ChatMessage = {
        id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        text: aiReplyText,
        sender: 'ai',
        timestamp: Date.now(),
      };

      const finalMsgs = [...updatedMsgs, newAiMsg];
      setMessages(finalMsgs);
      await saveMessages(finalMsgs, newAiMsg);
    } catch (error) {
      console.error(error);
      Alert.alert('Error', 'Unable to receive AI response at this moment.');
    } finally {
      setSending(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* Header */}
      <View className="px-6 py-4 bg-white border-b border-gray-150 flex-row items-center justify-between shadow-sm">
        <View className="flex-row items-center">
          <TouchableOpacity 
            onPress={() => navigation.goBack()}
            className="w-10 h-10 rounded-full bg-gray-50 border border-gray-100 items-center justify-center mr-3"
          >
            <ArrowLeft size={20} color="#374151" />
          </TouchableOpacity>
          <View>
            <Text className="text-base font-extrabold text-gray-800">
              {t('chatTitle')}
            </Text>
            <View className="flex-row items-center mt-0.5">
              <View className="w-2 h-2 rounded-full bg-green-500 mr-1.5" />
              <Text className="text-xs font-semibold text-gray-400">
                Online
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Disclaimer Banner */}
      <View className="bg-amber-50 border-b border-amber-100 px-5 py-3 flex-row items-start space-x-2">
        <AlertCircle size={18} color="#d97706" className="mt-0.5" />
        <Text className="text-amber-800 text-xs font-semibold flex-1 leading-4">
          {t('chatDisclaimer')}
        </Text>
      </View>

      {/* Chat Messages */}
      <FlatList
        ref={flatListRef}
        data={messages}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ padding: 16, paddingBottom: 24, flexGrow: 1 }}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
        onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
        renderItem={({ item }) => {
          const isUser = item.sender === 'user';
          return (
            <View 
              className={`flex-row mb-4 ${
                isUser ? 'justify-end' : 'justify-start'
              }`}
            >
              <View 
                className={`max-w-[78%] px-4 py-3.5 rounded-2xl shadow-sm ${
                  isUser 
                    ? 'bg-primary-600 rounded-tr-none text-white' 
                    : 'bg-white rounded-tl-none text-gray-800 border border-gray-100'
                }`}
              >
                <Text 
                  className={`text-base leading-6 ${
                    isUser ? 'text-white font-medium' : 'text-gray-800 font-normal'
                  }`}
                >
                  {item.text}
                </Text>
                <Text 
                  className={`text-[10px] mt-1.5 text-right ${
                    isUser ? 'text-white/60' : 'text-gray-400'
                  }`}
                >
                  {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            </View>
          );
        }}
      />

      {/* Message Input Bar */}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View className="px-4 py-3 bg-white border-t border-gray-100 flex-row items-center space-x-3.5">
          <View className="flex-1 flex-row items-center bg-gray-50 border border-gray-200 rounded-2xl px-4 py-1">
            <TextInput
              className="flex-1 text-base py-3.5 text-gray-800"
              placeholder={t('chatPlaceholder')}
              placeholderTextColor="#9ca3af"
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
            />
            {sending && <ActivityIndicator size="small" color="#22c55e" className="ml-2" />}
          </View>

          <TouchableOpacity
            onPress={handleSend}
            disabled={!inputText.trim() || sending}
            style={[
              shadowMd,
              {
                width: 48,
                height: 48,
                borderRadius: 24,
                alignItems: 'center',
                justifyContent: 'center',
                backgroundColor: inputText.trim() && !sending ? '#16a34a' : '#e5e7eb',
              },
            ]}
          >
            <Send size={18} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};
export default ChatScreen;
