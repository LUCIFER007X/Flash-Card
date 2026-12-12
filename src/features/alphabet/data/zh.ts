import type { AlphabetEntry, LanguageAlphabetSystem } from '../types';

const ZH_INITIALS: readonly AlphabetEntry[] = [
  { id: 'zh-i-1', symbol: 'b', romanization: 'b (bo)', thaiHint: 'ป (ไม่พ่นลม)', kind: 'consonant', ttsText: '波', note: 'ออกเสียง ป ไม่ใช่ บ', example: { word: '爸爸', reading: 'bàba', meaning: 'พ่อ' } },
  { id: 'zh-i-2', symbol: 'p', romanization: 'p (po)', thaiHint: 'พ (พ่นลม)', kind: 'consonant', ttsText: '坡', note: 'ออกเสียง พ พ่นลมชัดเจน', example: { word: '朋友', reading: 'péngyou', meaning: 'เพื่อน' } },
  { id: 'zh-i-3', symbol: 'm', romanization: 'm (mo)', thaiHint: 'ม', kind: 'consonant', ttsText: '摸', example: { word: '妈妈', reading: 'māma', meaning: 'แม่' } },
  { id: 'zh-i-4', symbol: 'f', romanization: 'f (fo)', thaiHint: 'ฟ', kind: 'consonant', ttsText: '佛', example: { word: '饭', reading: 'fàn', meaning: 'ข้าว' } },
  { id: 'zh-i-5', symbol: 'd', romanization: 'd (de)', thaiHint: 'ต (ไม่พ่นลม)', kind: 'consonant', ttsText: '得', note: 'ออกเสียง ต ไม่ใช่ ด', example: { word: '大', reading: 'dà', meaning: 'ใหญ่' } },
  { id: 'zh-i-6', symbol: 't', romanization: 't (te)', thaiHint: 'ท (พ่นลม)', kind: 'consonant', ttsText: '特', example: { word: '天', reading: 'tiān', meaning: 'วัน / ท้องฟ้า' } },
  { id: 'zh-i-7', symbol: 'n', romanization: 'n (ne)', thaiHint: 'น', kind: 'consonant', ttsText: '呢', example: { word: '你', reading: 'nǐ', meaning: 'คุณ' } },
  { id: 'zh-i-8', symbol: 'l', romanization: 'l (le)', thaiHint: 'ล', kind: 'consonant', ttsText: '勒', example: { word: '老师', reading: 'lǎoshī', meaning: 'คุณครู' } },
  { id: 'zh-i-9', symbol: 'g', romanization: 'g (ge)', thaiHint: 'ก (ไม่พ่นลม)', kind: 'consonant', ttsText: '哥', example: { word: '哥哥', reading: 'gēge', meaning: 'พี่ชาย' } },
  { id: 'zh-i-10', symbol: 'k', romanization: 'k (ke)', thaiHint: 'ค (พ่นลม)', kind: 'consonant', ttsText: '科', example: { word: '看', reading: 'kàn', meaning: 'ดู / อ่าน' } },
  { id: 'zh-i-11', symbol: 'h', romanization: 'h (he)', thaiHint: 'ฮ (เสียดสีลำคอ)', kind: 'consonant', ttsText: '喝', example: { word: '喝', reading: 'hē', meaning: 'ดื่ม' } },
  { id: 'zh-i-12', symbol: 'j', romanization: 'j (ji)', thaiHint: 'จ (ไม่พ่นลม)', kind: 'consonant', ttsText: '机', note: 'ใช้คู่กับ i และ ü (เวลาเขียนตัดจุดเป็น ju)', example: { word: '家', reading: 'jiā', meaning: 'บ้าน' } },
  { id: 'zh-i-13', symbol: 'q', romanization: 'q (qi)', thaiHint: 'ช (พ่นลม ปลายลิ้นแบน)', kind: 'consonant', ttsText: '七', example: { word: '请', reading: 'qǐng', meaning: 'เชิญ / กรุณา' } },
  { id: 'zh-i-14', symbol: 'x', romanization: 'x (xi)', thaiHint: 'ซ (ปลายลิ้นแบน)', kind: 'consonant', ttsText: '西', example: { word: '谢谢', reading: 'xièxie', meaning: 'ขอบคุณ' } },
  { id: 'zh-i-15', symbol: 'zh', romanization: 'zh (zhi)', thaiHint: 'จร (ม้วนลิ้น ไม่พ่นลม)', kind: 'consonant', ttsText: '知', note: 'ม้วนปลายลิ้นแตะเพดานปาก', example: { word: '中国', reading: 'Zhōngguó', meaning: 'ประเทศจีน' } },
  { id: 'zh-i-16', symbol: 'ch', romanization: 'ch (chi)', thaiHint: 'ชร (ม้วนลิ้น พ่นลม)', kind: 'consonant', ttsText: '吃', example: { word: '吃', reading: 'chī', meaning: 'กิน' } },
  { id: 'zh-i-17', symbol: 'sh', romanization: 'sh (shi)', thaiHint: 'ซร/ชร (ม้วนลิ้น)', kind: 'consonant', ttsText: '师', example: { word: '水', reading: 'shuǐ', meaning: 'น้ำ' } },
  { id: 'zh-i-18', symbol: 'r', romanization: 'r (ri)', thaiHint: 'ยร (ม้วนลิ้น สั่น)', kind: 'consonant', ttsText: '日', example: { word: '人', reading: 'rén', meaning: 'คน' } },
  { id: 'zh-i-19', symbol: 'z', romanization: 'z (zi)', thaiHint: 'จือ/ซือ (ไม่ม้วนลิ้น)', kind: 'consonant', ttsText: '资', note: 'ปลายลิ้นแตะหลังฟันบน ไม่พ่นลม', example: { word: '再见', reading: 'zàijiàn', meaning: 'ลาก่อน' } },
  { id: 'zh-i-20', symbol: 'c', romanization: 'c (ci)', thaiHint: 'ชือ/ซือ (พ่นลมแรง)', kind: 'consonant', ttsText: '次', example: { word: '菜', reading: 'cài', meaning: 'กับข้าว / ผัก' } },
  { id: 'zh-i-21', symbol: 's', romanization: 's (si)', thaiHint: 'ซือ (ปลายลิ้นแตะฟัน)', kind: 'consonant', ttsText: '思', example: { word: '三', reading: 'sān', meaning: 'สาม' } },
  { id: 'zh-i-22', symbol: 'y', romanization: 'y (yi)', thaiHint: 'ย / อี', kind: 'consonant', ttsText: '一', example: { word: '一', reading: 'yī', meaning: 'หนึ่ง' } },
  { id: 'zh-i-23', symbol: 'w', romanization: 'w (wu)', thaiHint: 'ว / อู', kind: 'consonant', ttsText: '五', example: { word: '我', reading: 'wǒ', meaning: 'ฉัน' } },
];

const ZH_SIMPLE_VOWELS: readonly AlphabetEntry[] = [
  { id: 'zh-v-1', symbol: 'a', romanization: 'a', thaiHint: 'อา', kind: 'vowel', ttsText: '啊', note: 'อ้าปากกว้าง เสียง อา ชัดเจน', example: { word: '八', reading: 'bā', meaning: 'แปด' } },
  { id: 'zh-v-2', symbol: 'o', romanization: 'o', thaiHint: 'โอ / อัว', kind: 'vowel', ttsText: '喔', note: 'ห่อปากกลม หลัง b p m f ออกเสียงคล้าย อัว (bo = ปัว)', example: { word: '我', reading: 'wǒ', meaning: 'ฉัน' } },
  { id: 'zh-v-3', symbol: 'e', romanization: 'e', thaiHint: 'เออ', kind: 'vowel', ttsText: '鹅', note: 'ออกเสียง เออ (เมื่อรวมกับ i/ü เป็น ie/üe ออกเสียง เอีย/อเวีย)', example: { word: '喝', reading: 'hē', meaning: 'ดื่ม' } },
  { id: 'zh-v-4', symbol: 'i', romanization: 'i', thaiHint: 'อี (หรือ อือ หลัง z c s zh ch sh r)', kind: 'vowel', ttsText: '一', note: 'ปกติอ่าน อี แต่เมื่อตามหลัง z c s zh ch sh r ให้อ่าน อือ', example: { word: '米', reading: 'mǐ', meaning: 'ข้าวสาร' } },
  { id: 'zh-v-5', symbol: 'u', romanization: 'u', thaiHint: 'อู', kind: 'vowel', ttsText: '五', note: 'ห่อปากกลมออกเสียง อู', example: { word: '书', reading: 'shū', meaning: 'หนังสือ' } },
  { id: 'zh-v-6', symbol: 'ü', romanization: 'ü (yu)', thaiHint: 'อวี (ห่อปากทำเสียง อี)', kind: 'vowel', ttsText: '鱼', note: 'ห่อปากเหมือนพูด อู แต่เปล่งเสียง อี · หลัง j q x y จะละจุดบนเป็น u', example: { word: '鱼', reading: 'yú', meaning: 'ปลา' } },
];

const ZH_COMPOUND_AND_FINALS: readonly AlphabetEntry[] = [
  { id: 'zh-f-1', symbol: 'ai', romanization: 'ai', thaiHint: 'ไอ', kind: 'vowel', ttsText: '爱', example: { word: '爱', reading: 'ài', meaning: 'รัก' } },
  { id: 'zh-f-2', symbol: 'ei', romanization: 'ei', thaiHint: 'เอย', kind: 'vowel', ttsText: '杯', example: { word: '杯子', reading: 'bēizi', meaning: 'แก้วน้ำ' } },
  { id: 'zh-f-3', symbol: 'ui', romanization: 'ui (uei)', thaiHint: 'อุย / เวย', kind: 'vowel', ttsText: '水', example: { word: '水', reading: 'shuǐ', meaning: 'น้ำ' } },
  { id: 'zh-f-4', symbol: 'ao', romanization: 'ao', thaiHint: 'เอา', kind: 'vowel', ttsText: '好', example: { word: '好', reading: 'hǎo', meaning: 'ดี' } },
  { id: 'zh-f-5', symbol: 'ou', romanization: 'ou', thaiHint: 'โอว', kind: 'vowel', ttsText: '口', example: { word: '口', reading: 'kǒu', meaning: 'ปาก' } },
  { id: 'zh-f-6', symbol: 'iu', romanization: 'iu (iou)', thaiHint: 'อิว / โยว', kind: 'vowel', ttsText: '六', example: { word: '六', reading: 'liù', meaning: 'หก' } },
  { id: 'zh-f-7', symbol: 'ie', romanization: 'ie', thaiHint: 'เอีย', kind: 'vowel', ttsText: '谢', example: { word: '谢谢', reading: 'xièxie', meaning: 'ขอบคุณ' } },
  { id: 'zh-f-8', symbol: 'üe', romanization: 'üe (yue)', thaiHint: 'อเวีย', kind: 'vowel', ttsText: '月', example: { word: '月', reading: 'yuè', meaning: 'เดือน / ดวงจันทร์' } },
  { id: 'zh-f-9', symbol: 'er', romanization: 'er', thaiHint: 'เออร์ (ม้วนลิ้น)', kind: 'final', ttsText: '二', note: 'สระม้วนลิ้นท้ายเสียง', example: { word: '二', reading: 'èr', meaning: 'สอง' } },
  // ตัวสะกดนาสิก -n (Front Nasal Final)
  { id: 'zh-f-10', symbol: 'an', romanization: 'an (-n)', thaiHint: 'อัน (สะกด น)', kind: 'final', ttsText: '安', note: 'ตัวสะกดนาสิกหน้า (-n) ปลายลิ้นแตะปุ่มเหงือก', example: { word: '看', reading: 'kàn', meaning: 'ดู' } },
  { id: 'zh-f-11', symbol: 'en', romanization: 'en (-n)', thaiHint: 'เอิน (สะกด น)', kind: 'final', ttsText: '人', note: 'ตัวสะกด -n เสียงสั้นชัด', example: { word: '人', reading: 'rén', meaning: 'คน' } },
  { id: 'zh-f-12', symbol: 'in', romanization: 'in (-n)', thaiHint: 'อิน (สะกด น)', kind: 'final', ttsText: '新', example: { word: '今天', reading: 'jīntiān', meaning: 'วันนี้' } },
  { id: 'zh-f-13', symbol: 'un', romanization: 'un (uen)', thaiHint: 'อุน / เวิ่น', kind: 'final', ttsText: '春', example: { word: '春天', reading: 'chūntiān', meaning: 'ฤดูใบไม้ผลิ' } },
  { id: 'zh-f-14', symbol: 'ün', romanization: 'ün (yun)', thaiHint: 'อวิน', kind: 'final', ttsText: '云', example: { word: '云', reading: 'yún', meaning: 'เมฆ' } },
  // ตัวสะกดนาสิก -ng (Back Nasal Final)
  { id: 'zh-f-15', symbol: 'ang', romanization: 'ang (-ng)', thaiHint: 'อัง (สะกด ง)', kind: 'final', ttsText: '帮', note: 'ตัวสะกดนาสิกหลัง (-ng) โคนลิ้นยกขึ้น ก้องในจมูก', example: { word: '帮忙', reading: 'bāngmáng', meaning: 'ช่วยเหลือ' } },
  { id: 'zh-f-16', symbol: 'eng', romanization: 'eng (-ng)', thaiHint: 'เอิง (สะกด ง)', kind: 'final', ttsText: '风', example: { word: '朋友', reading: 'péngyou', meaning: 'เพื่อน' } },
  { id: 'zh-f-17', symbol: 'ing', romanization: 'ing (-ng)', thaiHint: 'อิง (สะกด ง)', kind: 'final', ttsText: '请', example: { word: '请', reading: 'qǐng', meaning: 'เชิญ' } },
  { id: 'zh-f-18', symbol: 'ong', romanization: 'ong (-ng)', thaiHint: 'อง / อุ้ง (สะกด ง)', kind: 'final', ttsText: '中', example: { word: '中国', reading: 'Zhōngguó', meaning: 'ประเทศจีน' } },
];

const ZH_TONES: readonly AlphabetEntry[] = [
  { id: 'zh-t-1', symbol: 'ā  (ˉ)', romanization: 'เสียง 1 (55)', thaiHint: 'สามัญสูง-เรียบ', kind: 'tone', ttsText: '妈', note: 'ระดับเสียงสูงและเรียบตลอด ไม่ตก', example: { word: '妈', reading: 'mā', meaning: 'แม่' } },
  { id: 'zh-t-2', symbol: 'á  (ˊ)', romanization: 'เสียง 2 (35)', thaiHint: 'จัตวา (ขึ้นสูง)', kind: 'tone', ttsText: '麻', note: 'เริ่มจากกลางแล้วพุ่งขึ้นสูงทันที คล้ายเสียงถามว่า "ห๊ะ?"', example: { word: '麻', reading: 'má', meaning: 'ป่าน / ชา' } },
  { id: 'zh-t-3', symbol: 'ǎ  (ˇ)', romanization: 'เสียง 3 (214)', thaiHint: 'ต่ำแล้วตวัดขึ้น', kind: 'tone', ttsText: '马', note: 'กดเสียงลงต่ำในลำคอแล้วตวัดขึ้นเล็กน้อย', example: { word: '马', reading: 'mǎ', meaning: 'ม้า' } },
  { id: 'zh-t-4', symbol: 'à  (ˋ)', romanization: 'เสียง 4 (51)', thaiHint: 'โท/ตรีสั้น (ตกเร็ว)', kind: 'tone', ttsText: '骂', note: 'เริ่มจากสูงแล้วทิ้งเสียงลงต่ำอย่างรวดเร็วและเด็ดขาด', example: { word: '骂', reading: 'mà', meaning: 'ดุ / ตำหนิ' } },
  { id: 'zh-t-5', symbol: 'a  (เบา)', romanization: 'เสียงเบา (Neutral)', thaiHint: 'สั้นและเบา', kind: 'tone', ttsText: '吗', note: 'ไม่มีเครื่องหมายวรรณยุกต์ อ่านสั้นและเบามาก', example: { word: '吗', reading: 'ma', meaning: 'ไหม (คำลงท้ายคำถาม)' } },
];

export const ZH_ALPHABET: LanguageAlphabetSystem = {
  languageId: 'zh',
  title: 'ระบบเสียงพินอิน (Pinyin · 拼音)',
  subtitle: 'พยัญชนะต้น 23 ตัว, สระเดี่ยว 6 ตัว, สระผสม/ตัวสะกดนาสิก (-n / -ng) และวรรณยุกต์ 4 เสียง',
  sections: [
    {
      id: 'zh-initials',
      title: 'พยัญชนะต้น (声母 · 23 ตัว)',
      shortTitle: 'พยัญชนะต้น',
      description: 'แยกชัดระหว่างเสียงไม่พ่นลม (b d g j zh z) กับพ่นลม (p t k q ch c) กดเพื่อฟังเสียงจริง',
      columns: 5,
      entries: ZH_INITIALS,
    },
    {
      id: 'zh-vowels',
      title: 'สระเดี่ยว (单韵母 · 6 ตัว)',
      shortTitle: 'สระเดี่ยว',
      description: 'สระพื้นฐาน 6 เสียงของภาษาจีนกลาง รวมถึง ü (อวี)',
      columns: 6,
      entries: ZH_SIMPLE_VOWELS,
    },
    {
      id: 'zh-finals',
      title: 'สระผสม & ตัวสะกดนาสิก (-n / -ng)',
      shortTitle: 'สระผสม & ตัวสะกด',
      description: 'ภาษาจีนกลางมีตัวสะกดท้ายพยางค์ 2 เสียงหลักคือ -n (แม่กน) และ -ng (แม่กง) + สระม้วนลิ้น er',
      columns: 5,
      entries: ZH_COMPOUND_AND_FINALS,
    },
    {
      id: 'zh-tones',
      title: 'วรรณยุกต์ 4 เสียง + เสียงเบา (声调)',
      shortTitle: 'วรรณยุกต์',
      description: 'วรรณยุกต์เปลี่ยนความหมายของคำทันที กดฟังเทียบ mā · má · mǎ · mà · ma',
      columns: 5,
      entries: ZH_TONES,
    },
  ],
};
