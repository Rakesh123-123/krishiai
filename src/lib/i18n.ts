export type LanguageCode = 'en' | 'hi' | 'bn';

export const TRANSLATIONS: Record<
  LanguageCode,
  {
    tagline: string;
    welcomeTitle: string;
    welcomeDesc: string;
    login: string;
    createAccount: string;
    continueGuest: string;
    guestNotice: string;
    dashboard: string;
    crops: string;
    disease: string;
    weather: string;
    fertilizer: string;
    market: string;
    myFarm: string;
    profitCalc: string;
    schemes: string;
    history: string;
    notifications: string;
    settings: string;
    admin: string;
    profile: string;
    logout: string;
    goodMorning: string;
    goodAfternoon: string;
    goodEvening: string;
    farmingTip: string;
    quickModules: string;
    recentActivity: string;
    analyzeCrop: string;
    analyzeDisease: string;
    calculateFertilizer: string;
    askKrishiBot: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    save: string;
    downloadReport: string;
  }
> = {
  en: {
    tagline: 'Smart Farming, Better Future.',
    welcomeTitle: 'Precision intelligence for every Indian acre.',
    welcomeDesc:
      'Get ML-backed crop recommendations, instant leaf disease screening, hyper-local weather advisories, fertilizer dosage plans, and multilingual AI support.',
    login: 'Login',
    createAccount: 'Create Account',
    continueGuest: 'Continue as Guest',
    guestNotice: 'Guest mode provides limited preview access. Sign in to save farms, scans, and history.',
    dashboard: 'Dashboard',
    crops: 'Crops',
    disease: 'Disease',
    weather: 'Weather',
    fertilizer: 'Fertilizer',
    market: 'Market',
    myFarm: 'My Farm',
    profitCalc: 'Profit Calculator',
    schemes: 'Govt Schemes',
    history: 'History',
    notifications: 'Alerts',
    settings: 'Settings',
    admin: 'Admin',
    profile: 'Profile',
    logout: 'Logout',
    goodMorning: 'Good morning',
    goodAfternoon: 'Good afternoon',
    goodEvening: 'Good evening',
    farmingTip: 'Farming Tip of the Day',
    quickModules: 'Core Farming Modules',
    recentActivity: 'Recent Farm Activity',
    analyzeCrop: 'Get Crop Recommendation',
    analyzeDisease: 'Analyze Disease',
    calculateFertilizer: 'Calculate Fertilizer Plan',
    askKrishiBot: 'Ask KrishiBot',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    save: 'Save',
    downloadReport: 'Download Report',
  },
  hi: {
    tagline: 'स्मार्ट खेती, बेहतर भविष्य।',
    welcomeTitle: 'हर भारतीय खेत के लिए सटीक कृषि सहायता।',
    welcomeDesc:
      'मशीन लर्निंग आधारित फसल सलाह, पत्तियों के रोग की जांच, लाइव मौसम चेतावनी, उर्वरक गणना और हिंदी में कृषिबॉट सहायता पाएं।',
    login: 'लॉगिन करें',
    createAccount: 'नया खाता बनाएं',
    continueGuest: 'अतिथि के रूप में जारी रखें',
    guestNotice: 'अतिथि मोड में सीमित सुविधाएं हैं। खेत और इतिहास सहेजने के लिए लॉगिन करें।',
    dashboard: 'डैशबोर्ड',
    crops: 'फसलें',
    disease: 'रोग जांच',
    weather: 'मौसम',
    fertilizer: 'उर्वरक',
    market: 'मंडी भाव',
    myFarm: 'मेरा खेत',
    profitCalc: 'लाभ कैलकुलेटर',
    schemes: 'सरकारी योजनाएं',
    history: 'इतिहास',
    notifications: 'अलर्ट',
    settings: 'सेटिंग्स',
    admin: 'एडमिन',
    profile: 'प्रोफ़ाइल',
    logout: 'लॉगआउट',
    goodMorning: 'सुप्रभात',
    goodAfternoon: 'नमस्कार',
    goodEvening: 'शुभ संध्या',
    farmingTip: 'आज की खेती सलाह',
    quickModules: 'मुख्य कृषि सेवाएं',
    recentActivity: 'हाल की गतिविधि',
    analyzeCrop: 'फसल सुझाव पाएं',
    analyzeDisease: 'रोग की जांच करें',
    calculateFertilizer: 'उर्वरक योजना बनाएं',
    askKrishiBot: 'कृषिबॉट से पूछें',
    themeLight: 'लाइट',
    themeDark: 'डार्क',
    themeSystem: 'सिस्टम',
    save: 'सहेजें',
    downloadReport: 'रिपोर्ट डाउनलोड करें',
  },
  bn: {
    tagline: 'স্মার্ট চাষাবাদ, উজ্জ্বল ভবিষ্যৎ।',
    welcomeTitle: 'প্রতিটি ভারতীয় খামারের জন্য নির্ভুল কৃষি বুদ্ধিমত্তা।',
    welcomeDesc:
      'এমএল-ভিত্তিক ফসল পরামর্শ, পাতার রোগ শনাক্তকরণ, লাইভ আবহাওয়া সতর্কতা, সারের হিসাব এবং বাংলায় কৃষিবট সহায়তা পান।',
    login: 'লগইন করুন',
    createAccount: 'অ্যাকাউন্ট তৈরি করুন',
    continueGuest: 'অতিথি হিসেবে চালিয়ে যান',
    guestNotice: 'অতিথি মোডে সীমিত সুবিধা রয়েছে। খামার ও ইতিহাস সংরক্ষণ করতে লগইন করুন।',
    dashboard: 'ড্যাশবোর্ড',
    crops: 'ফসল',
    disease: 'রোগ নির্ণয়',
    weather: 'আবহাওয়া',
    fertilizer: 'সার',
    market: 'বাজার দর',
    myFarm: 'আমার খামার',
    profitCalc: 'লাভ ক্যালকুলেটর',
    schemes: 'সরকারি প্রকল্প',
    history: 'ইতিহাস',
    notifications: 'সতর্কতা',
    settings: 'সেটিংস',
    admin: 'অ্যাডমিন',
    profile: 'প্রোফাইল',
    logout: 'লগআউট',
    goodMorning: 'সুপ্রভাত',
    goodAfternoon: 'নমস্কার',
    goodEvening: 'শুভ সন্ধ্যা',
    farmingTip: 'আজকের কৃষি পরামর্শ',
    quickModules: 'প্রধান কৃষি মডিউল',
    recentActivity: 'সাম্প্রতিক কার্যক্রম',
    analyzeCrop: 'ফসল পরামর্শ পান',
    analyzeDisease: 'রোগ পরীক্ষা করুন',
    calculateFertilizer: 'সারের পরিকল্পনা তৈরি করুন',
    askKrishiBot: 'কৃষিবট-কে জিজ্ঞাসা করুন',
    themeLight: 'লাইট',
    themeDark: 'ডার্ক',
    themeSystem: 'সিস্টেম',
    save: 'সংরক্ষণ করুন',
    downloadReport: 'রিপোর্ট ডাউনলোড করুন',
  },
};
