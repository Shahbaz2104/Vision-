import { ChatMessage } from '../types';

const GEMINI_API_KEY = process.env.EXPO_PUBLIC_GEMINI_API_KEY;

// Check if we have an API key and it's not a placeholder
const hasApiKey = GEMINI_API_KEY && GEMINI_API_KEY !== 'YOUR_GEMINI_API_KEY' && GEMINI_API_KEY.trim() !== '';

/**
 * Sends a message to the AI health companion.
 * Fallback to intelligent local keyword mapping if API key is not configured.
 */
export const sendChatMessage = async (
  messageText: string,
  history: ChatMessage[],
  language: 'en' | 'ur'
): Promise<string> => {
  if (hasApiKey) {
    try {
      const formattedHistory = history.map(msg => ({
        role: msg.sender === 'user' ? 'user' : 'model',
        parts: [{ text: msg.text }]
      }));

      // Add system prompt to guide response
      const systemInstruction = 
        "You are SehatSathi AI, a helpful and empathetic health companion app. " +
        "Provide health insights, lifestyle recommendations, and general information in a friendly manner. " +
        "IMPORTANT: Always speak in the user's language (" + (language === 'ur' ? 'Urdu' : 'English') + "). " +
        "You must end every response with a reminder that this is for informational purposes only and they must consult a doctor for clinical diagnosis.";

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${GEMINI_API_KEY}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            contents: [
              ...formattedHistory,
              {
                role: 'user',
                parts: [{ text: `${systemInstruction}\n\nUser query: ${messageText}` }]
              }
            ]
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Gemini API error: ${response.status}`);
      }

      const json = await response.json();
      const aiResponse = json.candidates?.[0]?.content?.parts?.[0]?.text;
      
      if (aiResponse) {
        return aiResponse;
      }
      throw new Error('Empty response from Gemini');
    } catch (error) {
      console.warn('Error calling Gemini API, falling back to local simulation:', error);
    }
  }

  // Fallback Simulator (Smart Local Keyword Matching)
  return getMockAIResponse(messageText, language);
};

const getMockAIResponse = (text: string, lang: 'en' | 'ur'): string => {
  const query = text.toLowerCase().trim();

  // English Mock Responses
  if (lang === 'en') {
    if (query.includes('headache') || query.includes('sar dard') || query.includes('sar me dard')) {
      return "It sounds like you have a headache. Causes can range from dehydration, stress, lack of sleep, or eye strain.\n\n" +
             "💡 Recommendations:\n" +
             "1. Drink 1-2 glasses of water immediately.\n" +
             "2. Rest in a dark, quiet room.\n" +
             "3. Limit screen time (phone/computer).\n\n" +
             "⚠️ If the headache is sudden, extremely severe, or accompanied by neck stiffness, please seek emergency medical care.";
    }
    if (query.includes('fever') || query.includes('bukhar') || query.includes('garam')) {
      return "A fever is usually a sign that your body is fighting off an infection (viral or bacterial).\n\n" +
             "💡 Recommendations:\n" +
             "1. Get plenty of rest.\n" +
             "2. Stay hydrated with water, ORS, or warm broths.\n" +
             "3. Monitor your temperature using a thermometer.\n" +
             "4. You may take Paracetamol to help reduce fever (as directed by a pharmacist).\n\n" +
             "⚠️ Consult a doctor if your temperature exceeds 103°F (39.4°C) or if the fever lasts for more than 3 days.";
    }
    if (query.includes('stomach') || query.includes('pet dard') || query.includes('loose motion') || query.includes('vomit')) {
      return "Stomach discomfort or pain can be due to indigestion, food poisoning, acidity, or gas.\n\n" +
             "💡 Recommendations:\n" +
             "1. Avoid solid foods for a few hours. Eat light meals like plain rice, yogurt, or banana (BRAT diet).\n" +
             "2. Sip water, coconut water, or ORS to prevent dehydration.\n" +
             "3. Avoid dairy, oily foods, and caffeine.\n\n" +
             "⚠️ If you experience severe abdominal pain, persistent vomiting, or blood in stools, contact a healthcare provider immediately.";
    }
    if (query.includes('cough') || query.includes('khansi') || query.includes('gala')) {
      return "A cough or sore throat is commonly caused by cold viruses, allergies, or environmental irritants.\n\n" +
             "💡 Recommendations:\n" +
             "1. Drink warm fluids like green tea, honey-lemon water, or clear soups.\n" +
             "2. Perform warm water gargles with salt 3-4 times a day.\n" +
             "3. Inhale steam or use a humidifier to moisten your airways.\n\n" +
             "⚠️ If you experience shortness of breath, high fever, or your cough lasts longer than 2 weeks, consult a physician.";
    }
    // Default English
    return "Thank you for sharing your symptoms. I can help you understand general health information and provide helpful tips.\n\n" +
           "To help me assist you better, could you describe what symptoms you are feeling, how long you have had them, or if you have any other signs like fever or pain?\n\n" +
           "💡 General Tips: Remember to stay hydrated, eat balanced meals, and get 7-8 hours of sleep.";
  }

  // Urdu Mock Responses
  else {
    if (query.includes('headache') || query.includes('sar dard') || query.includes('sar me dard')) {
      return "ایسا لگتا ہے کہ آپ کو سر میں درد ہے۔ اس کی وجوہات میں پانی کی کمی، ذہنی تناؤ، نیند کی کمی، یا آنکھوں پر دباؤ شامل ہو سکتے ہیں۔\n\n" +
             "💡 تجاویز:\n" +
             "1. فوراً 1 سے 2 گلاس پانی پیئں۔\n" +
             "2. اندھیرے اور پرسکون کمرے میں آرام کریں۔\n" +
             "3. موبائل یا کمپیوٹر اسکرین کا استعمال بند کر دیں۔\n\n" +
             "⚠️ اگر سر درد اچانک، بہت شدید ہو، یا گردن اکڑنے کے ساتھ ہو، تو براہ کرم فوری طبی امداد حاصل کریں۔";
    }
    if (query.includes('fever') || query.includes('bukhar') || query.includes('garam')) {
      return "بخار عام طور پر اس بات کی علامت ہے کہ آپ کا جسم کسی انفیکشن (وائرس یا بیکٹیریا) سے لڑ رہا ہے۔\n\n" +
             "💡 تجاویز:\n" +
             "1. زیادہ سے زیادہ آرام کریں۔\n" +
             "2. پانی، او آر ایس (ORS) یا نیم گرم سوپ پیئں۔\n" +
             "3. تھرمامیٹر کے ذریعے اپنے جسم کا درجہ حرارت چیک کرتے رہیں۔\n" +
             "4. بخار کم کرنے کے لیے آپ پیراسیٹامول لے سکتے ہیں (ڈاکٹر کے مشورے سے)۔\n\n" +
             "⚠️ اگر بخار 103°F (39.4°C) سے زیادہ ہو جائے یا 3 دن سے زیادہ رہے تو ڈاکٹر سے رجوع کریں۔";
    }
    if (query.includes('stomach') || query.includes('pet dard') || query.includes('loose motion') || query.includes('vomit')) {
      return "پیٹ میں درد یا خرابی بدہضمی، فوڈ پوائزننگ، تیزابیت، یا گیس کی وجہ سے ہو سکتی ہے۔\n\n" +
             "💡 تجاویز:\n" +
             "1. کچھ گھنٹوں کے لیے ٹھوس غذا سے پرہیز کریں۔ ہلکی غذا جیسے کھچڑی، دہی یا کیلا کھائیں۔\n" +
             "2. پانی کی کمی کو پورا کرنے کے لیے پانی یا او آر ایس (ORS) پیئں۔\n" +
             "3. چکنائی والی غذاؤں اور چائے/کافی سے پرہیز کریں۔\n\n" +
             "⚠️ اگر پیٹ میں شدید درد ہو، مسلسل الٹی ہو، تو فوراً ڈاکٹر سے رابطہ کریں۔";
    }
    if (query.includes('cough') || query.includes('khansi') || query.includes('gala')) {
      return "کھانسی یا گلے کی خرابی عام طور پر نزلہ زکام، الرجی، یا گرد و غبار کی وجہ سے ہوتی ہے۔\n\n" +
             "💡 تجاویز:\n" +
             "1. نیم گرم مشروبات جیسے سبز چائے، شہد ملا پانی، یا سوپ پیئں۔\n" +
             "2. دن میں 3 سے 4 بار نمک ملے گرم پانی سے غرارے کریں۔\n" +
             "3. بھاپ لیں یا ہیومیڈیفائر کا استعمال کریں۔\n\n" +
             "⚠️ اگر سانس لینے میں دشواری ہو، تیز بخار ہو، یا کھانسی 2 ہفتوں سے زیادہ رہے تو ڈاکٹر سے رجوع کریں۔";
    }
    // Default Urdu
    return "اپنی علامات بتانے کا شکریہ۔ میں عام صحت کی معلومات اور مفید تجاویز فراہم کرنے میں آپ کی مدد کر سکتا ہوں۔\n\n" +
           "بہتر رہنمائی کے لیے، کیا آپ بتا سکتے ہیں کہ آپ کو کیا علامات محسوس ہو رہی ہیں، یہ کب سے ہیں، اور کیا آپ کو بخار یا جسم میں درد بھی ہے؟\n\n" +
           "💡 عام تجاویز: پانی کا زیادہ استعمال کریں، متوازن غذا کھائیں اور 7 سے 8 گھنٹے کی نیند لیں۔";
  }
};
