import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  FlatList,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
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
import { ArrowLeft, Send, AlertCircle, RefreshCw, Copy } from 'lucide-react-native';
import { Text } from '../components/ui/Text';
import Animated, { FadeInUp, useSharedValue, useAnimatedStyle, withTiming, withSpring } from 'react-native-reanimated';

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
  const inputRef = useRef<TextInput>(null);

  const messagesOpacity = useSharedValue(0);
  const messagesTranslateY = useSharedValue(20);

  const messagesAnimatedStyle = useAnimatedStyle(() => ({
    opacity: messagesOpacity.value,
    transform: [{ translateY: messagesTranslateY.value }],
  }));

  const scrollToBottom = useCallback(() => {
    flatListRef.current?.scrollToEnd({ animated: true });
  }, []);

  useEffect(() => {
    messagesOpacity.value = withTiming(1, { duration: 400 });
    messagesTranslateY.value = withSpring(0, { damping: 15, stiffness: 100 });
  }, []);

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
          const localChatsStr = await AsyncStorage.getItem(`sehatsathi_chats_${user.uid}`);
          if (localChatsStr) {
            setMessages(JSON.parse(localChatsStr));
          } else {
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
        console.warn('Failed to load chat history:', error);
      }
    };

    loadMessages();
  }, [user]);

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
    scrollToBottom();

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
      scrollToBottom();
    } catch (error) {
      Alert.alert(t('error') || 'Error', t('unableToReceiveResponse') || 'Unable to receive AI response at this moment.');
    } finally {
      setSending(false);
    }
  };

  const copyToClipboard = (text: string) => {
    Alert.alert(t('copied') || 'Copied', t('messageCopied') || 'Message copied to clipboard');
  };

  const renderItem = useCallback(({ item }: { item: ChatMessage }) => {
    const isUser = item.sender === 'user';
    return (
      <Animated.View
        entering={FadeInUp.duration(300).springify().damping(15)}
        className={`flex-row mb-4 ${isUser ? 'justify-end' : 'justify-start'}`}
      >
        <TouchableOpacity
          onLongPress={() => copyToClipboard(item.text)}
          className={`max-w-[78%] px-4 py-3.5 rounded-2xl shadow-sm ${isUser
            ? 'bg-primary-600 rounded-tr-none'
            : 'bg-white dark:bg-gray-800 rounded-tl-none border border-gray-100 dark:border-gray-700'}`}
          accessibilityLabel={isUser ? 'Your message' : 'AI response'}
          accessibilityHint="Long press to copy"
        >
          <Text
            className={`text-base leading-6 ${isUser ? 'text-white font-medium' : 'text-gray-800 dark:text-gray-100 font-normal'}`}
          >
            {item.text}
          </Text>
          <Text
            className={`text-[10px] mt-1.5 text-right ${isUser ? 'text-white/60' : 'text-gray-400 dark:text-gray-400'}`}
          >
            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </Text>
        </TouchableOpacity>
      </Animated.View>
    );
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-gray-50 dark:bg-gray-950">
      <View className="px-6 py-4 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700 flex-row items-center justify-between shadow-sm">
        <View className="flex-row items-center">
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            className="w-10 h-10 rounded-full bg-gray-50 dark:bg-gray-700 border border-gray-100 dark:border-gray-600 items-center justify-center mr-3"
            accessibilityLabel={t('goBack') || 'Go back'}
            accessibilityRole="button"
          >
            <ArrowLeft size={20} color="#374151" />
          </TouchableOpacity>
          <View>
            <Text className="text-base font-extrabold text-gray-800 dark:text-gray-100">
              {t('chatTitle') || 'SehatSathi AI Assistant'}
            </Text>
            <View className="flex-row items-center mt-0.5">
              <View className="w-2 h-2 rounded-full bg-green-500 mr-1.5" />
              <Text className="text-xs font-semibold text-gray-400 dark:text-gray-400">
                {t('online') || 'Online'}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <View className="bg-amber-50 dark:bg-amber-900/30 border-b border-amber-100 dark:border-amber-800 px-5 py-3 flex-row items-start space-x-2">
        <AlertCircle size={18} color="#d97706" className="mt-0.5" />
        <Text className="text-amber-800 dark:text-amber-200 text-xs font-semibold flex-1 leading-4">
          {t('chatDisclaimer') || 'Disclaimer: This assistant provides general information and does not replace professional medical advice.'}
        </Text>
      </View>

      <Animated.View style={messagesAnimatedStyle} className="flex-1">
        <FlatList
          ref={flatListRef}
          data={messages}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, paddingBottom: 24, flexGrow: 1 }}
          onContentSizeChange={scrollToBottom}
          onLayout={scrollToBottom}
          renderItem={renderItem}
          ListFooterComponent={
            sending ? (
              <View className="flex-row justify-start items-center px-4 py-2">
                <View className="bg-white dark:bg-gray-800 rounded-2xl rounded-tl-none p-3.5 shadow-sm border border-gray-100 dark:border-gray-700 flex-row items-center">
                  <ActivityIndicator size="small" color="#22c55e" />
                  <Text className="text-gray-500 dark:text-gray-300 text-sm font-medium ml-2">
                    {t('typing') || 'AI is typing...'}
                  </Text>
                </View>
              </View>
            ) : null
          }
        />
      </Animated.View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        <View className="px-4 py-3 bg-white dark:bg-gray-800 border-t border-gray-100 dark:border-gray-700 flex-row items-center space-x-3.5">
          <View className="flex-1 flex-row items-center bg-gray-50 dark:bg-gray-700 border border-gray-200 dark:border-gray-600 rounded-2xl px-4 py-1">
            <TextInput
              ref={inputRef}
              className="flex-1 text-base py-3.5 text-gray-800 dark:text-gray-100"
              placeholder={t('chatPlaceholder') || 'Describe your symptoms...'}
              placeholderTextColor="#9ca3af"
              value={inputText}
              onChangeText={setInputText}
              multiline
              maxLength={500}
              onSubmitEditing={handleSend}
              accessibilityLabel={t('messageInput') || 'Message input'}
            />
            {sending && <ActivityIndicator size="small" color="#22c55e" className="ml-2" />}
          </View>

          <TouchableOpacity
            onPress={handleSend}
            disabled={!inputText.trim() || sending}
            className={`flex-shrink-0 items-center justify-center w-12 h-12 rounded-full shadow-md ${
              inputText.trim() && !sending ? 'bg-primary-600' : 'bg-gray-300 dark:bg-gray-600'
            }`}
            accessibilityLabel={t('send') || 'Send message'}
            accessibilityRole="button"
            accessibilityState={{ disabled: !inputText.trim() || sending }}
          >
            <Send size={20} color="#ffffff" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatScreen;
