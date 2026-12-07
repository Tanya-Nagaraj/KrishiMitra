import type {
  AdvisoryResponse,
  DistrictWeather,
  GovScheme,
  LanguageCode,
  SchemeGuideResponse,
} from '@/lib/types';

export function buildLocalizedAdvisoryFallback(
  weather: DistrictWeather,
  language: LanguageCode
): AdvisoryResponse {
  const highRain = weather.rainProb >= 40;
  const hotDry = weather.tempC >= 29 && weather.rainProb < 20;

  const map: Record<LanguageCode, Omit<AdvisoryResponse, 'source'>> = {
    en: {
      summary: highRain
        ? `${weather.name}: ${weather.tempC}°C with ${weather.rainProb}% rain chance. Clear drainage channels before afternoon showers.`
        : hotDry
          ? `${weather.name}: Warm ${weather.tempC}°C and dry air (${weather.humidity}% humidity). Conserve root-zone moisture.`
          : `${weather.name}: Mild ${weather.tempC}°C with ${weather.humidity}% humidity. Good conditions for vegetable & millet field work.`,
      irrigationTip: highRain
        ? 'Pause flood irrigation for 24–36 hours; keep bund outlets open to prevent waterlogging in tomato and onion beds.'
        : 'Irrigate early morning (6–8 AM) or evening via drip for 35–45 mins to cut evaporation loss.',
      sowingTip: highRain
        ? 'Avoid fresh nursery sowing in low-lying plots today; focus on raised-bed earthing up for vegetables.'
        : 'Ideal window for transplanting vegetable seedlings and intercultural weeding in Ragi and pulses.',
      sprayingTip:
        weather.windKmh >= 18 || highRain
          ? 'Delay foliar nutrient or neem spray until wind drops below 15 km/h and leaves stay dry for 4 hours.'
          : 'Safe low-wind window between 7–10 AM for neem oil or micronutrient foliar application.',
    },
    kn: {
      summary: highRain
        ? `${weather.name}: ${weather.tempC}°C ಮತ್ತು ${weather.rainProb}% ಮಳೆ ಸಾಧ್ಯತೆ. ಮಳೆಗೂ ಮುನ್ನ ಬಸಿಗಾಲುವೆಗಳನ್ನು ಸ್ವಚ್ಛಗೊಳಿಸಿ.`
        : `${weather.name}: ${weather.tempC}°C ತಾಪಮಾನ ಮತ್ತು ${weather.humidity}% ತೇವಾಂಶ. ತರಕಾರಿ ಮತ್ತು ರಾಗಿ ಬೇಸಾಯಕ್ಕೆ ಉತ್ತಮ ಹವಾಮಾನ.`,
      irrigationTip: highRain
        ? 'ಮುಂದಿನ 24 ಗಂಟೆ ಕಾಲ ನೀರು ಹಾಯಿಸುವುದನ್ನು ನಿಲ್ಲಿಸಿ; ಟೊಮೆಟೊ ಮತ್ತು ಈರುಳ್ಳಿ ಮಡಿಗಳಲ್ಲಿ ನೀರು ನಿಲ್ಲದಂತೆ ನೋಡಿಕೊಳ್ಳಿ.'
        : 'ಆವಿಯಾಗುವಿಕೆಯನ್ನು ತಡೆಯಲು ಬೆಳಿಗ್ಗೆ 6–8 ಗಂಟೆಯೊಳಗೆ ಹನಿ ನೀರಾವರಿ ನೀಡಿ.',
      sowingTip: highRain
        ? 'ತಗ್ಗು ಪ್ರದೇಶದಲ್ಲಿ ಹೊಸ ನಾಟಿ ತಪ್ಪಿಸಿ; ಎತ್ತರದ ಮಡಿಗಳಲ್ಲಿ ಕಳೆ ತೆಗೆಯುವ ಕೆಲಸ ಮಾಡಿ.'
        : 'ತರಕಾರಿ ಸಸಿ ನಾಟಿ ಮತ್ತು ರಾಗಿ ಹೊಲದಲ್ಲಿ ಎಡೆಕುಂಟೆ ಮಾಡಲು ಸೂಕ್ತ ಸಮಯ.',
      sprayingTip:
        weather.windKmh >= 18 || highRain
          ? 'ಗಾಳಿ ವೇಗ ಹೆಚ್ಚಿರುವುದರಿಂದ ಅಥವಾ ಮಳೆ ಸಾಧ್ಯತೆ ಇರುವುದರಿಂದ ಸಿಂಪಡಣೆಯನ್ನು ಮುಂದೂಡಿ.'
          : 'ಬೆಳಿಗ್ಗೆ 7–10 ಗಂಟೆಯೊಳಗೆ ಕಡಿಮೆ ಗಾಳಿಯಲ್ಲಿ ಬೇವಿನ ಎಣ್ಣೆ ಸಿಂಪಡಣೆ ಮಾಡಬಹುದು.',
    },
    hi: {
      summary: highRain
        ? `${weather.name}: ${weather.tempC}°C तापमान और ${weather.rainProb}% बारिश की संभावना। खेत की जल निकासी नालियां साफ़ रखें।`
        : `${weather.name}: ${weather.tempC}°C तापमान और ${weather.humidity}% नमी। सब्ज़ियों व मोटे अनाज के कृषि कार्यों के लिए अनुकूल मौसम।`,
      irrigationTip: highRain
        ? 'अगले 24 घंटे सिंचाई रोक दें; टमाटर और प्याज़ की क्यारियों में पानी जमा न होने दें।'
        : 'सुबह 6–8 बजे के बीच ड्रिप से हल्की सिंचाई करें ताकि वाष्पीकरण से पानी बर्बाद न हो।',
      sowingTip: highRain
        ? 'निचले खेतों में नई रोपाई टालें; मेड़ों पर मिट्टी चढ़ाने और निराई का काम करें।'
        : 'सब्ज़ी की पौध रोपाई और रागी व दलहन में गुड़ाई के लिए उपयुक्त समय है।',
      sprayingTip:
        weather.windKmh >= 18 || highRain
          ? 'तेज़ हवा या बारिश के आसार के कारण छिड़काव आज टाल दें।'
          : 'सुबह 7–10 बजे शांत हवा में नीम तेल या सूक्ष्म पोषक तत्वों का छिड़काव सुरक्षित है।',
    },
    mr: {
      summary: highRain
        ? `${weather.name}: ${weather.tempC}°C व ${weather.rainProb}% पावसाची शक्यता. शेतातील पाण्याचा निचरा होणारे चर मोकळे ठेवा.`
        : `${weather.name}: ${weather.tempC}°C तापमान आणि ${weather.humidity}% आर्द्रता. भाजीपाला आणि पिकांच्या मशागतीसाठी पोषक हवामान.`,
      irrigationTip: highRain
        ? 'पुढील २४ तास पाणी देणे थांबवा; टोमॅटो आणि कांद्याच्या वाफ्यात पाणी साचू देऊ नका.'
        : 'बाष्पीभवन टाळण्यासाठी सकाळी ६ ते ८ दरम्यान ठिबकद्वारे सिंचन करा.',
      sowingTip: highRain
        ? 'सखल भागात नवीन लागवड टाळा; उंच गादीवाफ्यावर खुरपणी करा.'
        : 'भाजीपाला रोप लागवड व कोळपणीसाठी आजचा दिवस उत्तम आहे.',
      sprayingTip:
        weather.windKmh >= 18 || highRain
          ? 'वारा किंवा पावसाची शक्यता असल्याने फवारणी पुढे ढकला.'
          : 'सकाळी ७ ते १० दरम्यान कमी वाऱ्यात निंबोळी अर्काची फवारणी करावी.',
    },
    te: {
      summary: highRain
        ? `${weather.name}: ${weather.tempC}°C మరియు ${weather.rainProb}% వర్షం అవకాశం. పొలం నీటి పారుదల కాలువలను శుభ్రం చేయండి.`
        : `${weather.name}: ${weather.tempC}°C ఉష్ణోగ్రత, ${weather.humidity}% తేమ. కూరగాయలు మరియు రాగి పంట పనులకు అనుకూల వాతావరణం.`,
      irrigationTip: highRain
        ? 'వచ్చే 24 గంటలు నీటిపారుదల ఆపండి; టమోటా, ఉల్లి మడుల్లో నీరు నిలవకుండా చూడండి.'
        : 'ఆవిరి నష్టాన్ని తగ్గించడానికి ఉదయం 6–8 గంటల మధ్య డ్రిప్ ద్వారా నీరు ఇవ్వండి.',
      sowingTip: highRain
        ? 'తక్కువ ఎత్తు పొలాల్లో కొత్త నాట్లు వాయిదా వేయండి; కలుపు నివారణపై దృష్టి పెట్టండి.'
        : 'కూరగాయల నారు నాటడానికి మరియు అంతర కృషికి అనువైన సమయం.',
      sprayingTip:
        weather.windKmh >= 18 || highRain
          ? 'గాలి వేగం లేదా వర్ష సూచన ఉన్నందున పిచికారీ వాయిదా వేయండి.'
          : 'ఉదయం 7–10 గంటల మధ్య తక్కువ గాలిలో వేప నూనె పిచికారీ చేయవచ్చు.',
    },
    ta: {
      summary: highRain
        ? `${weather.name}: ${weather.tempC}°C மற்றும் ${weather.rainProb}% மழை வாய்ப்பு. வயல் வடிகால் வாய்க்கால்களைச் சுத்தம் செய்யுங்கள்.`
        : `${weather.name}: ${weather.tempC}°C வெப்பம், ${weather.humidity}% ஈரப்பதம். காய்கறி மற்றும் ராகி சாகுபடிப் பணிகளுக்கு உகந்த வானிலை.`,
      irrigationTip: highRain
        ? 'அடுத்த 24 மணி நேரம் பாசனத்தை நிறுத்தவும்; தக்காளி மற்றும் வெங்காயப் பாத்திகளில் நீர் தேங்காமல் பார்க்கவும்.'
        : 'ஆவியாதலைக் குறைக்க காலை 6–8 மணிக்குள் சொட்டு நீர்ப்பாசனம் செய்யவும்.',
      sowingTip: highRain
        ? 'தாழ்வான நிலங்களில் புதிய நடவைத் தவிர்க்கவும்; மேட்டுப் பாத்திகளில் களை எடுக்கவும்.'
        : 'காய்கறி நாற்று நடவு மற்றும் இடை உழவுக்குச் சிறந்த நேரம்.',
      sprayingTip:
        weather.windKmh >= 18 || highRain
          ? 'அதிக காற்று அல்லது மழை வாய்ப்பு உள்ளதால் தெளிப்பதைத் தள்ளிப் போடவும்.'
          : 'காலை 7–10 மணிக்குள் மிதமான காற்றில் வேப்பெண்ணெய் தெளிக்கலாம்.',
    },
    gu: {
      summary: highRain
        ? `${weather.name}: ${weather.tempC}°C અને ${weather.rainProb}% વરસાદની શક્યતા. ખેતરમાં પાણી નિકાલની નીકો સાફ રાખો.`
        : `${weather.name}: ${weather.tempC}°C તાપમાન અને ${weather.humidity}% ભેજ. શાકભાજી અને ખેતીના કામ માટે અનુકૂળ હવામાન.`,
      irrigationTip: highRain
        ? 'આગામી ૨૪ કલાક પિયત બંધ રાખો; ટામેટા અને ડુંગળીના ક્યારામાં પાણી ભરાવા ન દો.'
        : 'બાષ્પીભવન ઘટાડવા સવારે ૬–૮ વાગ્યાની વચ્ચે ટપક સિંચાઈથી પાણી આપો.',
      sowingTip: highRain
        ? 'નીચાણવાળા ખેતરમાં નવી રોપણી ટાળો; પાળા પર નીંદામણ કરો.'
        : 'શાકભાજીની રોપણી અને આંતરખેડ માટે યોગ્ય સમય છે.',
      sprayingTip:
        weather.windKmh >= 18 || highRain
          ? 'પવન કે વરસાદની શક્યતા હોવાથી છંટકાવ હાલ પૂરતો મોકૂફ રાખો.'
          : 'સવારે ૭–૧૦ વાગ્યે શાંત પવનમાં લીમડાના તેલનો છંટકાવ સુરક્ષિત છે.',
    },
    pa: {
      summary: highRain
        ? `${weather.name}: ${weather.tempC}°C ਅਤੇ ${weather.rainProb}% ਮੀਂਹ ਦੀ ਸੰਭਾਵਨਾ। ਖੇਤ ਦੀਆਂ ਨਿਕਾਸੀ ਨਾਲੀਆਂ ਸਾਫ਼ ਰੱਖੋ।`
        : `${weather.name}: ${weather.tempC}°C ਤਾਪਮਾਨ ਅਤੇ ${weather.humidity}% ਨਮੀ। ਸਬਜ਼ੀਆਂ ਤੇ ਖੇਤੀ ਦੇ ਕੰਮਾਂ ਲਈ ਵਧੀਆ ਮੌਸਮ।`,
      irrigationTip: highRain
        ? 'ਅਗਲੇ 24 ਘੰਟੇ ਸਿੰਚਾਈ ਰੋਕ ਦਿਓ; ਟਮਾਟਰ ਅਤੇ ਪਿਆਜ਼ ਦੀਆਂ ਕਿਆਰੀਆਂ ਵਿੱਚ ਪਾਣੀ ਨਾ ਖੜ੍ਹਨ ਦਿਓ।'
        : 'ਸਵੇਰੇ 6–8 ਵਜੇ ਦਰਮਿਆਨ ਤੁਪਕਾ ਸਿੰਚਾਈ ਨਾਲ ਹਲਕਾ ਪਾਣੀ ਦਿਓ।',
      sowingTip: highRain
        ? 'ਨੀਵੇਂ ਖੇਤਾਂ ਵਿੱਚ ਨਵੀਂ ਪਨੀਰੀ ਨਾ ਲਗਾਓ; ਵੱਟਾਂ ਉੱਤੇ ਗੋਡੀ ਕਰੋ।'
        : 'ਸਬਜ਼ੀ ਦੀ ਪਨੀਰੀ ਲਗਾਉਣ ਅਤੇ ਗੋਡੀ ਕਰਨ ਲਈ ਢੁਕਵਾਂ ਸਮਾਂ ਹੈ।',
      sprayingTip:
        weather.windKmh >= 18 || highRain
          ? 'ਤੇਜ਼ ਹਵਾ ਜਾਂ ਮੀਂਹ ਕਾਰਨ ਅੱਜ ਛਿੜਕਾਅ ਨਾ ਕਰੋ।'
          : 'ਸਵੇਰੇ 7–10 ਵਜੇ ਸ਼ਾਂਤ ਹਵਾ ਵਿੱਚ ਨਿੰਮ ਦੇ ਤੇਲ ਦਾ ਛਿੜਕਾਅ ਕੀਤਾ ਜਾ ਸਕਦਾ ਹੈ।',
    },
    bn: {
      summary: highRain
        ? `${weather.name}: ${weather.tempC}°C এবং ${weather.rainProb}% বৃষ্টির সম্ভাবনা। জমির জল নিকাশি নালা পরিষ্কার রাখুন।`
        : `${weather.name}: ${weather.tempC}°C তাপমাত্রা ও ${weather.humidity}% আর্দ্রতা। সবজি ও দানাশস্যের কাজের জন্য ভালো আবহাওয়া।`,
      irrigationTip: highRain
        ? 'আগামী ২৪ ঘণ্টা সেচ বন্ধ রাখুন; টমেটো ও পেঁয়াজের জমিতে জল জমতে দেবেন না।'
        : 'জল অপচয় কমাতে সকাল ৬–৮টার মধ্যে ড্রিপ সেচ দিন।',
      sowingTip: highRain
        ? 'নিচু জমিতে নতুন চারা রোপণ এড়িয়ে চলুন; আগাছা পরিষ্কারে মন দিন।'
        : 'সবজির চারা রোপণ ও নিড়ানি দেওয়ার জন্য উপযুক্ত সময়।',
      sprayingTip:
        weather.windKmh >= 18 || highRain
          ? 'দমকা বাতাস বা বৃষ্টির সম্ভাবনা থাকায় আজ স্প্রে করা স্থগিত রাখুন।'
          : 'সকাল ৭–১০টার মধ্যে শান্ত বাতাসে নিম তেল বা অনুখাদ্য স্প্রে করুন।',
    },
    or: {
      summary: highRain
        ? `${weather.name}: ${weather.tempC}°C ଏବଂ ${weather.rainProb}% ବର୍ଷା ସମ୍ଭାବନା। ଜମିର ଜଳ ନିଷ୍କାସନ ନାଳ ସଫା ରଖନ୍ତୁ।`
        : `${weather.name}: ${weather.tempC}°C ତାପମାତ୍ରା ଓ ${weather.humidity}% ଆର୍ଦ୍ରତା। ପନିପରିବା ଓ ମାଣ୍ଡିଆ ଚାଷ କାମ ପାଇଁ ଅନୁକୂଳ ପାଣିପାଗ।`,
      irrigationTip: highRain
        ? 'ଆସନ୍ତା ୨୪ ଘଣ୍ଟା ଜଳସେଚନ ବନ୍ଦ ରଖନ୍ତୁ; ଟମାଟୋ ଓ ପିଆଜ କିଆରିରେ ପାଣି ଜମିବାକୁ ଦିଅନ୍ତୁ ନାହିଁ।'
        : 'ସକାଳ ୬–୮ଟା ମଧ୍ୟରେ ଡ୍ରିପ୍ ଦ୍ୱାରା ଜଳସେଚନ କରନ୍ତୁ।',
      sowingTip: highRain
        ? 'ତଳିଆ ଜମିରେ ନୂଆ ରୋଇବା ବନ୍ଦ ରଖନ୍ତୁ; ହୁଡ଼ା ଓ ଘାସ ବଛା କାମ କରନ୍ତୁ।'
        : 'ପନିପରିବା ତଳି ରୋଇବା ଓ ଅନ୍ତଃଚାଷ ପାଇଁ ଉପଯୁକ୍ତ ସମୟ।',
      sprayingTip:
        weather.windKmh >= 18 || highRain
          ? 'ପବନ କିମ୍ବା ବର୍ଷା ସମ୍ଭାବନା ଥିବାରୁ ଆଜି ସିଞ୍ଚନ କରନ୍ତୁ ନାହିଁ।'
          : 'ସକାଳ ୭–୧୦ଟା ମଧ୍ୟରେ ଶାନ୍ତ ପବନରେ ନିମ୍ବ ତେଲ ସିଞ୍ଚନ କରିପାରିବେ।',
    },
  };

  return {
    ...map[language],
    source: 'localized',
  };
}

export function buildLocalizedSchemeGuideFallback(
  scheme: GovScheme,
  language: LanguageCode
): SchemeGuideResponse {
  const helpline = `Portal: ${scheme.officialPortal} | Kisan Call Centre: 1800-180-1551`;

  const byLang: Record<LanguageCode, { steps: string[]; tips: string }> = {
    en: {
      steps: [
        `Keep these ready: ${scheme.requiredDocuments.slice(0, 3).join(', ')}.`,
        `Visit your nearest Raitha Samparka Kendra (RSK), Common Service Centre (CSC), or open ${scheme.officialPortal}.`,
        `Verify your Aadhaar-linked bank account and FRUITS Farmer ID / RTC Pahani details before submitting.`,
        `Submit the ${scheme.code} application and save the acknowledgement receipt number to track DBT status.`,
      ],
      tips: `Apply well before "${scheme.deadline}" and ensure your mobile number is linked to Aadhaar for OTP verification.`,
    },
    kn: {
      steps: [
        `ಈ ದಾಖಲೆಗಳನ್ನು ಸಿದ್ಧಪಡಿಸಿ: ${scheme.requiredDocuments.slice(0, 3).join(', ')}.`,
        `ನಿಮ್ಮ ಹತ್ತಿರದ ರೈತ ಸಂಪರ್ಕ ಕೇಂದ್ರ (RSK), ಗ್ರಾಮ ಒನ್ / CSC ಕೇಂದ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ ಅಥವಾ ${scheme.officialPortal} ತೆರೆಯಿರಿ.`,
        `ಸಲ್ಲಿಸುವ ಮೊದಲು ಆಧಾರ್ ಲಿಂಕ್ ಆಗಿರುವ ಬ್ಯಾಂಕ್ ಖಾತೆ ಮತ್ತು FRUITS ಐಡಿ / ಪಹಣಿ (RTC) ಪರಿಶೀಲಿಸಿ.`,
        `${scheme.code} ಅರ್ಜಿಯನ್ನು ಸಲ್ಲಿಸಿ ಮತ್ತು ಸ್ಟೇಟಸ್ ಪರಿಶೀಲಿಸಲು ರಸೀದಿ ಸಂಖ್ಯೆಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ಇಟ್ಟುಕೊಳ್ಳಿ.`,
      ],
      tips: `ಕೊನೆಯ ದಿನಾಂಕದ (${scheme.deadline}) ಮುನ್ನವೇ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ಮತ್ತು ಒಟಿಪಿಗಾಗಿ ಆಧಾರ್‌ಗೆ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಜೋಡಣೆಯಾಗಿರುವುದನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.`,
    },
    hi: {
      steps: [
        `ये दस्तावेज़ तैयार रखें: ${scheme.requiredDocuments.slice(0, 3).join(', ')}।`,
        `नज़दीकी कृषि सेवा केंद्र (RSK), जन सेवा केंद्र (CSC) जाएं या ${scheme.officialPortal} खोलें।`,
        `आवेदन से पहले आधार से जुड़े बैंक खाते और भूमि रिकॉर्ड (RTC / खतौनी) की जांच करें।`,
        `${scheme.code} आवेदन जमा करें और स्थिति देखने के लिए रसीद संख्या संभाल कर रखें।`,
      ],
      tips: `अंतिम तिथि (${scheme.deadline}) से पहले आवेदन करें और आधार में मोबाइल नंबर अपडेट रखें।`,
    },
    mr: {
      steps: [
        `ही कागदपत्रे तयार ठेवा: ${scheme.requiredDocuments.slice(0, 3).join(', ')}.`,
        `जवळच्या कृषी सेवा केंद्रात (CSC) जा किंवा ${scheme.officialPortal} वेबसाइट उघडा.`,
        `अर्ज करण्यापूर्वी आधार लिंक बँक खाते आणि सातबारा / जमीन उतारा तपासा.`,
        `${scheme.code} अर्ज सबमिट करा आणि पावती क्रमांक जपून ठेवा.`,
      ],
      tips: `मुदतीपूर्वी (${scheme.deadline}) अर्ज करा आणि ओटीपीसाठी मोबाईल नंबर आधारशी लिंक ठेवा.`,
    },
    te: {
      steps: [
        `ఈ పత్రాలు సిద్ధంగా ఉంచండి: ${scheme.requiredDocuments.slice(0, 3).join(', ')}.`,
        `సమీప రైతు సేవా కేంద్రం (RSK / CSC) ను సందర్శించండి లేదా ${scheme.officialPortal} తెరవండి.`,
        `దరఖాస్తుకు ముందు ఆధార్ లింక్ అయిన బ్యాంక్ ఖాతా మరియు భూమి రికార్డులను సరిచూసుకోండి.`,
        `${scheme.code} దరఖాస్తు సమర్పించి రసీదు నంబర్‌ను భద్రపరచుకోండి.`,
      ],
      tips: `చివరి తేదీ (${scheme.deadline}) లోపే దరఖాస్తు చేయండి మరియు ఆధార్‌కు మొబైల్ నంబర్ లింక్ అయిందో లేదో చూడండి.`,
    },
    ta: {
      steps: [
        `இந்த ஆவணங்களைத் தயாராக வைத்திருக்கவும்: ${scheme.requiredDocuments.slice(0, 3).join(', ')}.`,
        `அருகிலுள்ள பொது சேவை மையம் (CSC) அல்லது வேளாண் விரிவாக்க மையத்திற்குச் செல்லவும்; அல்லது ${scheme.officialPortal} பார்க்கவும்.`,
        `விண்ணப்பிக்கும் முன் ஆதார் இணைக்கப்பட்ட வங்கிக் கணக்கு மற்றும் நில ஆவணங்களைச் சரிபார்க்கவும்.`,
        `${scheme.code} விண்ணப்பத்தைச் சமர்ப்பித்து ஒப்புகை எண்ணைப் பாதுகாக்கவும்.`,
      ],
      tips: `கடைசி தேதிக்கு (${scheme.deadline}) முன்பே விண்ணப்பிக்கவும்; OTP பெற ஆதாரில் மொபைல் எண் இணைந்திருப்பதை உறுதிசெய்யவும்.`,
    },
    gu: {
      steps: [
        `આ દસ્તાવેજો તૈયાર રાખો: ${scheme.requiredDocuments.slice(0, 3).join(', ')}.`,
        `નજીકના CSC કેન્દ્રની મુલાકાત લો અથવા ${scheme.officialPortal} ખોલો.`,
        `અરજી કરતા પહેલા આધાર લિંક બેંક ખાતું અને જમીનના ઉતારા ચકાસો.`,
        `${scheme.code} અરજી સબમિટ કરો અને સ્ટેટસ જોવા માટે રસીદ નંબર સાચવો.`,
      ],
      tips: `છેલ્લી તારીખ (${scheme.deadline}) પહેલા અરજી કરો અને OTP માટે મોબાઈલ નંબર આધાર સાથે લિંક રાખો.`,
    },
    pa: {
      steps: [
        `ਇਹ ਦਸਤਾਵੇਜ਼ ਤਿਆਰ ਰੱਖੋ: ${scheme.requiredDocuments.slice(0, 3).join(', ')}।`,
        `ਨੇੜਲੇ CSC ਕੇਂਦਰ ਜਾਓ ਜਾਂ ${scheme.officialPortal} ਖੋਲ੍ਹੋ।`,
        `ਅਰਜ਼ੀ ਤੋਂ ਪਹਿਲਾਂ ਆਧਾਰ ਲਿੰਕ ਬੈਂਕ ਖਾਤਾ ਅਤੇ ਜ਼ਮੀਨੀ ਰਿਕਾਰਡ ਦੀ ਜਾਂਚ ਕਰੋ।`,
        `${scheme.code} ਅਰਜ਼ੀ ਜਮ੍ਹਾਂ ਕਰੋ ਅਤੇ ਰਸੀਦ ਨੰਬਰ ਸੰਭਾਲ ਕੇ ਰੱਖੋ।`,
      ],
      tips: `ਆਖ਼ਰੀ ਮਿਤੀ (${scheme.deadline}) ਤੋਂ ਪਹਿਲਾਂ ਅਰਜ਼ੀ ਦਿਓ ਅਤੇ OTP ਲਈ ਮੋਬਾਈਲ ਨੰਬਰ ਆਧਾਰ ਨਾਲ ਜੋੜੋ।`,
    },
    bn: {
      steps: [
        `এই নথিগুলো প্রস্তুত রাখুন: ${scheme.requiredDocuments.slice(0, 3).join(', ')}।`,
        `নিকটস্থ CSC / কৃষি কেন্দ্রে যান অথবা ${scheme.officialPortal} পোর্টাল খুলুন।`,
        `আবেদনের আগে আধার-সংযুক্ত ব্যাংক অ্যাকাউন্ট এবং জমির নথি যাচাই করুন।`,
        `${scheme.code} আবেদন জমা দিন এবং স্ট্যাটাস দেখার জন্য রসিদ নম্বর সংরক্ষণ করুন।`,
      ],
      tips: `শেষ তারিখের (${scheme.deadline}) আগেই আবেদন করুন এবং OTP-র জন্য আধারে মোবাইল নম্বর যুক্ত রাখুন।`,
    },
    or: {
      steps: [
        `ଏହି କାଗଜପତ୍ର ପ୍ରସ୍ତୁତ ରଖନ୍ତୁ: ${scheme.requiredDocuments.slice(0, 3).join(', ')}।`,
        `ନିକଟସ୍ଥ CSC / କୃଷି ସେବା କେନ୍ଦ୍ରକୁ ଯାଆନ୍ତୁ କିମ୍ବା ${scheme.officialPortal} ଖୋଲନ୍ତୁ।`,
        `ଆବେଦନ ପୂର୍ବରୁ ଆଧାର ଲିଙ୍କ୍ ବ୍ୟାଙ୍କ ଖାତା ଏବଂ ଜମି ରେକର୍ଡ ଯାଞ୍ଚ କରନ୍ତୁ।`,
        `${scheme.code} ଆବେଦନ ଦାଖଲ କରନ୍ତୁ ଏବଂ ରସିଦ ନମ୍ବର ସାଇତି ରଖନ୍ତୁ।`,
      ],
      tips: `ଶେଷ ତାରିଖ (${scheme.deadline}) ପୂର୍ବରୁ ଆବେଦନ କରନ୍ତୁ ଏବଂ OTP ପାଇଁ ଆଧାରରେ ମୋବାଇଲ ନମ୍ବର ଲିଙ୍କ୍ ରଖନ୍ତୁ।`,
    },
  };

  return {
    ...byLang[language],
    helpline,
    source: 'localized',
  };
}
