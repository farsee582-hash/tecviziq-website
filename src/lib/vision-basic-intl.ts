import type { Project, Service } from "./site";
import type { Lang } from "./vision-lang";

type Reply = { text: string; suggestions: string[]; contact: boolean };
type Other = Exclude<Lang, "en">;
type Intent = "price" | "services" | "process" | "work" | "contact" | "about" | "hello" | "thanks";

// Parts of words in Arabic, Malayalam and Hindi. Checked in this order.
const INTENTS: [Intent, RegExp][] = [
  ["price", /سعر|أسعار|اسعار|تكلف|كم ال|ميزاني|عرض سعر|വില|ചെലവ്|ചിലവ്|റേറ്റ്|എത്ര രൂപ|എത്രയാകും|ക്വോട്ട്|कीमत|क़ीमत|दाम|खर्च|ख़र्च|कितना|कितने|रेट|कोटेशन/],
  ["contact", /تواصل|اتصل|اتصال|رقم|هاتف|واتساب|شخص|موعد|عنوان|أين|ബന്ധപ്പെ|വിളിക്ക|നമ്പർ|ഫോൺ|വാട്സാപ്പ്|സംസാരിക്ക|എവിടെ|മീറ്റിംഗ്|संपर्क|फ़ोन|फोन|नंबर|व्हाट्सऐप|बात कर|कहाँ|कहां|मीटिंग/],
  ["process", /كيف تعمل|خطوات|كم يستغرق|المدة|എങ്ങനെയാണ് (പ്രവർത്തി|വർക്ക്)|എങ്ങനെ (പ്രവർത്തി|വർക്ക്)|എത്ര ദിവസം|എത്ര സമയം|ഘട്ട|कैसे काम|कितना समय|कितने दिन|प्रक्रिया/],
  ["work", /أعمالكم|اعمالكم|أعمال|مشاريع|നിങ്ങളുടെ വർക്ക|വർക്കുകൾ|പ്രോജക്റ്റുകൾ|പ്രോജക്ടുകൾ|अपना काम|आपका काम|आपके काम|काम दिखा|पोर्टफोलियो/],
  ["services", /خدمات|ماذا تقدم|സേവന|സർവീസ്|എന്തൊക്കെ|सेवा|सर्विस|क्या करते/],
  ["about", /من أنتم|من انتم|المؤسس|ആരാണ്|സ്ഥാപക|कौन|संस्थापक/],
  ["thanks", /شكر|നന്ദി|धन्यवाद|शुक्रिया/],
  ["hello", /مرحب|السلام|أهلا|اهلا|ഹായ്|ഹലോ|നമസ്കാരം|नमस्ते|हैलो|हाय/],
];

const SERVICE_WORDS: Record<string, RegExp> = {
  branding: /شعار|هوية|علامة|براند|ലോഗോ|ബ്രാൻഡ|लोगो|ब्रांड|ब्रैंड/,
  "web-development": /موقع|متجر إلكتروني|متجر الكتروني|വെബ്|ഓൺലൈൻ സ്റ്റോർ|वेब|ऑनलाइन स्टोर/,
  production: /فيديو|تصوير|فيلم|أفلام|വീഡിയോ|ഫോട്ടോ|ഷൂട്ട്|वीडियो|फोटो|फ़ोटो|फिल्म|फ़िल्म|शूट/,
  "business-intelligence": /بيانات|تقارير|لوحة|ഡാറ്റ|റിപ്പോർട്ട്|ഡാഷ്ബോർഡ്|डेटा|रिपोर्ट|डैशबोर्ड/,
  "content-creation": /محتوى|انستغرام|إنستغرام|سوشيال|منشورات|ഉള്ളടക്ക|കണ്ടന്റ്|ഇൻസ്റ്റ|സോഷ്യൽ|कंटेंट|सोशल|इंस्टा/,
  "digital-marketing": /تسويق|إعلان|اعلان|عملاء|زبائن|مبيعات|മാർക്കറ്റിംഗ്|മാർക്കറ്റിങ്|പരസ്യ|കസ്റ്റമ|ഉപഭോക്താ|വിൽപ്പന|मार्केटिंग|विज्ञापन|ग्राहक|बिक्री/,
};

type Words = {
  services: Record<string, [string, string]>; // name, what it does
  fit: (name: string) => string; page: string; list: string; doing: string; price: string; process: string;
  work: string; allWork: string; contact: string; leave: string; about: (founder: string) => string; hello: string; thanks: string; unknown: string;
  ask: { services: string; quote: string; work: string; how: string };
};

const words: Record<Other, Words> = {
  ar: {
    services: {
      "digital-marketing": ["التسويق الرقمي", "حملات إعلانية على Meta وGoogle تركز على جلب العملاء المحتملين والمبيعات."],
      "content-creation": ["صناعة المحتوى", "منشورات وريلز ونصوص بأسلوب علامتك التجارية."],
      "web-development": ["المواقع والمتاجر الإلكترونية", "مواقع سريعة ومتاجر إلكترونية تحول الزوار إلى عملاء."],
      production: ["الأفلام والإنتاج", "أفلام للعلامات التجارية وإعلانات وتصوير منتجات."],
      "business-intelligence": ["ذكاء الأعمال", "لوحات بيانات واضحة تجمع أرقام المبيعات والتسويق في مكان واحد."],
      branding: ["الهوية التجارية", "شعارات وألوان وأدلة استخدام تجعل علامتك سهلة التذكر."],
    },
    fit: (n) => `أرى أن خدمة **${n}** تناسبك.`, page: "اعرف المزيد", list: "نقدم هذه الخدمات تحت سقف واحد:", doing: "على ماذا تعمل الآن؟",
    price: "يعتمد السعر على ما تحتاجه، لذلك يجهز الفريق عرض سعر لكل مشروع. اترك بياناتك أدناه مع سطر عن مشروعك.",
    process: "نبدأ بفهم عملك وأهدافك، ثم نتفق على الخطة، وبعدها ننفذ ونطلق ونواصل التحسين. تعتمد المدة على المشروع، ويؤكدها الفريق قبل البدء.",
    work: "إليك بعض أعمالنا:", allWork: "شاهد كل الأعمال", contact: "يمكنك التواصل مع الفريق هنا:", leave: "أو اترك بياناتك أدناه وسنتواصل معك.",
    about: (f) => `Tecviziq استوديو رقمي أسسه ${f}.`, hello: "مرحبًا! أخبرني عن مشروعك وسأدلك على الخدمة المناسبة.", thanks: "على الرحب والسعة! اسألني عن أي شيء آخر.",
    unknown: "ليست لدي إجابة جيدة عن هذا الآن، لكن الفريق يستطيع مساعدتك:",
    ask: { services: "ما الخدمات التي تقدمونها؟", quote: "كم السعر؟", work: "أرني أعمالكم", how: "كيف تعملون؟" },
  },
  ml: {
    services: {
      "digital-marketing": ["ഡിജിറ്റൽ മാർക്കറ്റിംഗ്", "ലീഡുകളും വിൽപ്പനയും ലക്ഷ്യമിട്ടുള്ള Meta, Google പരസ്യങ്ങൾ."],
      "content-creation": ["കണ്ടന്റ് ക്രിയേഷൻ", "നിങ്ങളുടെ ബ്രാൻഡിന് ചേരുന്ന പോസ്റ്റുകൾ, റീലുകൾ, സ്ക്രിപ്റ്റുകൾ."],
      "web-development": ["വെബ്സൈറ്റും ഓൺലൈൻ സ്റ്റോറും", "വേഗത്തിൽ തുറക്കുന്ന, സന്ദർശകരെ കസ്റ്റമേഴ്സാക്കുന്ന വെബ്സൈറ്റുകൾ."],
      production: ["ഫിലിം & പ്രൊഡക്ഷൻ", "ബ്രാൻഡ് ഫിലിമുകൾ, പരസ്യ വീഡിയോകൾ, പ്രോഡക്റ്റ് ഷൂട്ടുകൾ."],
      "business-intelligence": ["ബിസിനസ് ഇന്റലിജൻസ്", "വിൽപ്പനയുടെയും മാർക്കറ്റിംഗിന്റെയും കണക്കുകൾ ഒരിടത്ത് കാണിക്കുന്ന ഡാഷ്ബോർഡുകൾ."],
      branding: ["ബ്രാൻഡിംഗ്", "നിങ്ങളുടെ ബ്രാൻഡ് എളുപ്പത്തിൽ തിരിച്ചറിയാൻ സഹായിക്കുന്ന ലോഗോ, നിറങ്ങൾ, ഗൈഡ്‌ലൈനുകൾ."],
    },
    fit: (n) => `നിങ്ങൾക്ക് **${n}** ചേരുമെന്ന് തോന്നുന്നു.`, page: "കൂടുതൽ അറിയാം", list: "ഈ സേവനങ്ങളെല്ലാം ഒരിടത്ത് ലഭിക്കും:", doing: "നിങ്ങൾക്ക് എന്താണ് വേണ്ടത്?",
    price: "നിങ്ങളുടെ ആവശ്യം അനുസരിച്ചാണ് വില. ഓരോ പ്രോജക്റ്റിനും ടീം പ്രത്യേകം ക്വോട്ട് നൽകും. പ്രോജക്റ്റിനെക്കുറിച്ച് ഒരു വരിയും നിങ്ങളുടെ വിവരങ്ങളും താഴെ നൽകൂ.",
    process: "ആദ്യം നിങ്ങളുടെ ബിസിനസും ലക്ഷ്യവും മനസ്സിലാക്കും. പിന്നെ പ്ലാൻ ഉറപ്പിച്ച് വർക്ക് ചെയ്യും, ലോഞ്ച് ചെയ്ത ശേഷം മെച്ചപ്പെടുത്തിക്കൊണ്ടിരിക്കും. എത്ര സമയം വേണമെന്ന് തുടങ്ങുന്നതിന് മുമ്പ് ടീം പറയും.",
    work: "ഞങ്ങളുടെ ചില വർക്കുകൾ:", allWork: "എല്ലാ വർക്കുകളും കാണാം", contact: "ടീമിനെ ഇവിടെ ബന്ധപ്പെടാം:", leave: "അല്ലെങ്കിൽ നിങ്ങളുടെ വിവരങ്ങൾ താഴെ നൽകൂ, ഞങ്ങൾ ബന്ധപ്പെടാം.",
    about: (f) => `${f} സ്ഥാപിച്ച ഡിജിറ്റൽ സ്റ്റുഡിയോയാണ് Tecviziq.`, hello: "ഹലോ! നിങ്ങളുടെ പ്രോജക്റ്റിനെക്കുറിച്ച് പറയൂ, ചേരുന്ന സേവനം ഞാൻ നിർദ്ദേശിക്കാം.", thanks: "സന്തോഷം! മറ്റെന്തെങ്കിലും ഉണ്ടെങ്കിൽ ചോദിച്ചോളൂ.",
    unknown: "ഇതിന് ഇപ്പോൾ എന്റെ കൈയിൽ നല്ല ഉത്തരമില്ല, പക്ഷേ ടീമിന് സഹായിക്കാൻ കഴിയും:",
    ask: { services: "എന്തൊക്കെ സേവനങ്ങളുണ്ട്?", quote: "വില എത്രയാകും?", work: "നിങ്ങളുടെ വർക്കുകൾ കാണിക്കൂ", how: "എങ്ങനെയാണ് വർക്ക് ചെയ്യുന്നത്?" },
  },
  hi: {
    services: {
      "digital-marketing": ["डिजिटल मार्केटिंग", "Meta और Google पर ऐसे विज्ञापन जिनका लक्ष्य लीड और बिक्री है।"],
      "content-creation": ["कंटेंट क्रिएशन", "आपके ब्रांड के अंदाज़ में पोस्ट, रील और स्क्रिप्ट।"],
      "web-development": ["वेबसाइट और ऑनलाइन स्टोर", "तेज़ वेबसाइट और स्टोर जो विज़िटर को ग्राहक बनाते हैं।"],
      production: ["फ़िल्म और प्रोडक्शन", "ब्रांड फ़िल्में, विज्ञापन वीडियो और प्रोडक्ट शूट।"],
      "business-intelligence": ["बिज़नेस इंटेलिजेंस", "बिक्री और मार्केटिंग के आँकड़े एक जगह दिखाने वाले डैशबोर्ड।"],
      branding: ["ब्रांडिंग", "लोगो, रंग और गाइडलाइन जिनसे आपका ब्रांड आसानी से पहचाना जाए।"],
    },
    fit: (n) => `आपके लिए **${n}** सही लगती है।`, page: "और जानें", list: "ये सभी सेवाएँ एक ही जगह मिलती हैं:", doing: "आप किस पर काम कर रहे हैं?",
    price: "कीमत आपकी ज़रूरत पर निर्भर करती है, इसलिए टीम हर प्रोजेक्ट के लिए अलग कोटेशन बनाती है। नीचे अपनी जानकारी और प्रोजेक्ट के बारे में एक लाइन लिखें।",
    process: "पहले हम आपका बिज़नेस और लक्ष्य समझते हैं, फिर योजना तय करते हैं, काम तैयार करके लॉन्च करते हैं और लगातार सुधार करते हैं। समय प्रोजेक्ट पर निर्भर करता है और टीम काम शुरू होने से पहले बता देती है।",
    work: "हमारे कुछ काम:", allWork: "सारा काम देखें", contact: "आप टीम से यहाँ संपर्क कर सकते हैं:", leave: "या नीचे अपनी जानकारी दें, हम आपसे संपर्क करेंगे।",
    about: (f) => `Tecviziq एक डिजिटल स्टूडियो है, जिसकी स्थापना ${f} ने की है।`, hello: "नमस्ते! अपने प्रोजेक्ट के बारे में बताइए, मैं सही सेवा सुझाऊँगा।", thanks: "आपका स्वागत है! कुछ और पूछना हो तो ज़रूर पूछें।",
    unknown: "इसका अच्छा जवाब अभी मेरे पास नहीं है, लेकिन टीम आपकी मदद कर सकती है:",
    ask: { services: "आप कौन सी सेवाएँ देते हैं?", quote: "कीमत कितनी होगी?", work: "अपना काम दिखाइए", how: "आप कैसे काम करते हैं?" },
  },
};

/** The answers of vision-basic.ts in Arabic, Malayalam and Hindi. */
export function basicReplyIntl(lang: Other, message: string, services: Service[], contact: { phone: string; whatsapp: string; email: string }, founder: string, projects: Project[]): Reply {
  const w = words[lang];
  const ways = `- WhatsApp: [${contact.phone}](https://wa.me/${contact.whatsapp})\n- Email: [${contact.email}](mailto:${contact.email})`;
  const nameOf = (s: Service) => w.services[s.slug]?.[0] ?? s.title;
  const reply = (text: string, suggestions: string[], withForm = false): Reply => ({ text, suggestions, contact: withForm });
  const intent = INTENTS.find(([, r]) => r.test(message))?.[0];
  const service = services.find((s) => s.slug === Object.entries(SERVICE_WORDS).find(([, r]) => r.test(message))?.[0]);

  if (intent === "price") return reply(w.price, [w.ask.services, w.ask.how], true);
  if (intent === "contact") return reply(`${w.contact}\n${ways}\n\n${w.leave}`, [w.ask.services], true);
  if (intent === "process") return reply(w.process, [w.ask.services, w.ask.quote]);
  if (service) return reply(`${w.fit(nameOf(service))} ${w.services[service.slug]?.[1] ?? ""}\n\n[${w.page}](/services/${service.slug})`, [w.ask.how, w.ask.quote, w.ask.work]);
  if (intent === "work") {
    const real = projects.filter((p) => !p.concept).slice(0, 4);
    return reply(`${w.work}\n${real.map((p) => `- [${p.client}](/work/${p.slug})`).join("\n")}\n\n[${w.allWork}](/work)`, [w.ask.services, w.ask.quote]);
  }
  if (intent === "services") return reply(`${w.list}\n${services.map((s) => `- [${nameOf(s)}](/services/${s.slug})`).join("\n")}\n\n${w.doing}`, [w.ask.how, w.ask.quote, w.ask.work]);
  if (intent === "about") return reply(`${w.about(founder)}\n\n[${w.page}](/about)`, [w.ask.services, w.ask.work]);
  if (intent === "thanks") return reply(w.thanks, [w.ask.quote, w.ask.work]);
  if (intent === "hello") return reply(w.hello, [w.ask.services, w.ask.work, w.ask.quote]);
  return reply(`${w.unknown}\n${ways}\n\n${w.leave}`, [w.ask.services, w.ask.work], true);
}
