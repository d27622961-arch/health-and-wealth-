import { LANGUAGES, LanguageOption, TranslationDictionary } from './i18n/types';
import { en } from './i18n/en';
import { ur, sd, ar, ps } from './i18n/rtlLocales';
import { hi, pa, bn } from './i18n/southAsianLocales';
import { fr, es, zh, tr, de, it, ja, pt } from './i18n/globalLocales';

export { LANGUAGES };
export type { LanguageOption, TranslationDictionary };

export const TRANSLATIONS: Record<string, TranslationDictionary> = {
  English: en,
  Urdu: ur,
  Sindhi: sd,
  Arabic: ar,
  Hindi: hi,
  Punjabi: pa,
  Pashto: ps,
  Bengali: bn,
  French: fr,
  Spanish: es,
  Chinese: zh,
  Turkish: tr,
  German: de,
  Italian: it,
  Japanese: ja,
  Portuguese: pt,
};

export interface LocalizedSampleMeta {
  name: string;
  category: string;
  caloriesLabel?: string;
}

export const LOCALIZED_SAMPLE_META: Record<string, Record<string, LocalizedSampleMeta>> = {
  Urdu: {
    apple: { name: "ہنی کرسپ سیب (Malus domestica)", category: "پھل دار فصل" },
    tomato_blight: { name: "ٹماٹر کا پودا اور ارلی بلائٹ (Solanum lycopersicum)", category: "سبزیوں کی فصل اور امراض" },
    monstera: { name: "مونسٹیرا ڈیلیشیا / سوئس چیز پلانٹ", category: "آرائشی گھریلو پودا" }
  },
  Sindhi: {
    apple: { name: "هني ڪرسپ صوف (Malus domestica)", category: "ميويدار فصل" },
    tomato_blight: { name: "ٽماٽي جو ٻوٽو ۽ بيماري (Solanum lycopersicum)", category: "سبزي جو فصل" },
    monstera: { name: "مونسٽيرا ڊيليشيا (سوئس چيز پلانٽ)", category: "گھريلو آرائشي ٻوٽو" }
  },
  Arabic: {
    apple: { name: "تفاح هاني كريسب (Malus domestica)", category: "محصول فاكهة" },
    tomato_blight: { name: "نبات الطماطم مع اللفحة المبكرة (Solanum lycopersicum)", category: "محصول خضراوات وأمراض" },
    monstera: { name: "نبات مونستيرا ديليشيا (القفص الصدري)", category: "نبات زينة منزلي" }
  },
  Hindi: {
    apple: { name: "हनीक्रिस्प सेब (Malus domestica)", category: "फल फसल" },
    tomato_blight: { name: "टमाटर का पौधा और अर्ली ब्लाइट (Solanum lycopersicum)", category: "सब्जी फसल और रोग" },
    monstera: { name: "मॉन्स्टेरा डेलिसिओसा (स्विस चीज़ प्लांट)", category: "सजावटी इनडोर पौधा" }
  },
  Pashto: {
    apple: { name: "هني کرسپ مڼه (Malus domestica)", category: "د میوې فصل" },
    tomato_blight: { name: "د رومیانو بوټی او ناروغي (Solanum lycopersicum)", category: "د سبزیجاتو فصل" },
    monstera: { name: "مونسټیرا ډیلیشیا (زینتي بوټی)", category: "د کور زینتي بوټی" }
  }
};
