/** The languages of the chat window. The AI itself also answers in others. */
export const LANGS = { en: "English", ar: "العربية", ml: "മലയാളം", hi: "हिन्दी" } as const;
export type Lang = keyof typeof LANGS;
export const isLang = (v: unknown): v is Lang => typeof v === "string" && Object.hasOwn(LANGS, v);

/** The language of a message, judged by its letters. English letters say nothing certain, so those return null. */
export const langOf = (text: string): Lang | null =>
  /[\u0600-\u06FF]/.test(text) ? "ar" : /[\u0D00-\u0D7F]/.test(text) ? "ml" : /[\u0900-\u097F]/.test(text) ? "hi" : null;

type Ui = {
  greeting: string; starters: string[]; subtitle: string; placeholder: string; team: string; note: string; privacy: string;
  formTitle: string; name: string; email: string; phone: string; more: string; send: string; sending: string;
  needContact: string; notSaved: string; thanks: (name: string) => string; noAnswer: string;
};

/** The English greeting and questions come from the admin panel instead. */
export const ui: Record<Lang, Ui> = {
  en: {
    greeting: "", starters: [], subtitle: "Tecviziq's AI assistant", placeholder: "Type your question", team: "Talk to the team", note: "AI can make mistakes. Chats are saved.", privacy: "Privacy",
    formTitle: "Leave your details", name: "Name", email: "Email", phone: "Phone or WhatsApp", more: "Anything to add? (optional)", send: "Send to the team", sending: "Sending…",
    needContact: "Add an email or phone number so we can reply.", notSaved: "We could not save your details. Please try again, or use WhatsApp.",
    thanks: (n) => `Thank you, ${n}. The team has your details and will contact you.`, noAnswer: "I could not answer just now. Please try again, or use WhatsApp to reach the team.",
  },
  ar: {
    greeting: "مرحبًا، أنا Vision، مساعد Tecviziq الذكي. اسألني عن خدماتنا أو عن مشروعك، وسأقترح عليك ما يناسبك.",
    starters: ["ما الخدمات التي تقدمونها؟", "أريد عملاء أكثر", "أريد موقعًا جديدًا", "أرني أعمالكم"],
    subtitle: "مساعد Tecviziq الذكي", placeholder: "اكتب سؤالك", team: "تحدث مع الفريق", note: "قد يخطئ الذكاء الاصطناعي. يتم حفظ المحادثات.", privacy: "الخصوصية",
    formTitle: "اترك بياناتك", name: "الاسم", email: "البريد الإلكتروني", phone: "الهاتف أو واتساب", more: "هل تريد إضافة شيء؟ (اختياري)", send: "إرسال إلى الفريق", sending: "جارٍ الإرسال…",
    needContact: "أضف اسمك وبريدًا إلكترونيًا أو رقم هاتف صحيحًا لنتمكن من الرد.", notSaved: "لم نتمكن من حفظ بياناتك. حاول مرة أخرى بعد قليل أو استخدم واتساب.",
    thanks: (n) => `شكرًا ${n}. وصلت بياناتك إلى الفريق وسيتواصل معك.`, noAnswer: "لم أتمكن من الرد الآن. حاول مرة أخرى بعد قليل، أو تواصل مع الفريق عبر واتساب.",
  },
  ml: {
    greeting: "ഹായ്, ഞാൻ Vision, Tecviziq-ന്റെ AI അസിസ്റ്റന്റ്. ഞങ്ങളുടെ സേവനങ്ങളെക്കുറിച്ചോ നിങ്ങളുടെ പ്രോജക്റ്റിനെക്കുറിച്ചോ എന്തും ചോദിക്കാം. നിങ്ങൾക്ക് ചേരുന്നത് ഞാൻ നിർദ്ദേശിക്കാം.",
    starters: ["എന്തൊക്കെ സേവനങ്ങളുണ്ട്?", "കൂടുതൽ കസ്റ്റമേഴ്സിനെ വേണം", "പുതിയ വെബ്സൈറ്റ് വേണം", "നിങ്ങളുടെ വർക്കുകൾ കാണിക്കൂ"],
    subtitle: "Tecviziq-ന്റെ AI അസിസ്റ്റന്റ്", placeholder: "നിങ്ങളുടെ ചോദ്യം എഴുതൂ", team: "ടീമിനോട് സംസാരിക്കാം", note: "AI-ക്ക് തെറ്റ് പറ്റാം. ചാറ്റുകൾ സേവ് ചെയ്യും.", privacy: "സ്വകാര്യത",
    formTitle: "നിങ്ങളുടെ വിവരങ്ങൾ നൽകൂ", name: "പേര്", email: "ഇമെയിൽ", phone: "ഫോൺ അല്ലെങ്കിൽ വാട്സാപ്പ്", more: "മറ്റെന്തെങ്കിലും പറയാനുണ്ടോ? (നിർബന്ധമില്ല)", send: "ടീമിന് അയയ്ക്കൂ", sending: "അയയ്ക്കുന്നു…",
    needContact: "മറുപടി നൽകാൻ പേരും ശരിയായ ഇമെയിലോ ഫോൺ നമ്പറോ നൽകൂ.", notSaved: "വിവരങ്ങൾ സേവ് ചെയ്യാൻ കഴിഞ്ഞില്ല. കുറച്ച് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കൂ, അല്ലെങ്കിൽ വാട്സാപ്പ് ഉപയോഗിക്കൂ.",
    thanks: (n) => `നന്ദി, ${n}. നിങ്ങളുടെ വിവരങ്ങൾ ടീമിന് കിട്ടി. അവർ നിങ്ങളെ ബന്ധപ്പെടും.`, noAnswer: "ഇപ്പോൾ മറുപടി നൽകാൻ കഴിഞ്ഞില്ല. കുറച്ച് കഴിഞ്ഞ് വീണ്ടും ശ്രമിക്കൂ, അല്ലെങ്കിൽ വാട്സാപ്പിൽ ടീമിനെ ബന്ധപ്പെടൂ.",
  },
  hi: {
    greeting: "नमस्ते, मैं Vision हूँ, Tecviziq का AI असिस्टेंट। हमारी सेवाओं या अपने प्रोजेक्ट के बारे में कुछ भी पूछें, मैं बताऊँगा कि आपके लिए क्या सही रहेगा।",
    starters: ["आप कौन सी सेवाएँ देते हैं?", "मुझे और ग्राहक चाहिए", "मुझे नई वेबसाइट चाहिए", "अपना काम दिखाइए"],
    subtitle: "Tecviziq का AI असिस्टेंट", placeholder: "अपना सवाल लिखें", team: "टीम से बात करें", note: "AI से गलती हो सकती है। चैट सेव होती हैं।", privacy: "प्राइवेसी",
    formTitle: "अपनी जानकारी दें", name: "नाम", email: "ईमेल", phone: "फ़ोन या व्हाट्सऐप", more: "कुछ और बताना चाहते हैं? (वैकल्पिक)", send: "टीम को भेजें", sending: "भेजा जा रहा है…",
    needContact: "जवाब देने के लिए अपना नाम और सही ईमेल या फ़ोन नंबर दें।", notSaved: "आपकी जानकारी सेव नहीं हो सकी। थोड़ी देर बाद फिर कोशिश करें या व्हाट्सऐप का इस्तेमाल करें।",
    thanks: (n) => `धन्यवाद, ${n}। आपकी जानकारी टीम को मिल गई है और वे आपसे संपर्क करेंगे।`, noAnswer: "मैं अभी जवाब नहीं दे सका। थोड़ी देर बाद फिर कोशिश करें, या व्हाट्सऐप पर टीम से संपर्क करें।",
  },
};
