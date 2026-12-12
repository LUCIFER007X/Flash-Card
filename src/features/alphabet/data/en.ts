import type { AlphabetEntry, LanguageAlphabetSystem } from '../types';

const EN_VOWELS: readonly AlphabetEntry[] = [
  { id: 'en-v-1', symbol: 'A a', romanization: '/æ/ · /eɪ/', thaiHint: 'แอ (สั้น) · เอ (ยาว)', kind: 'vowel', ttsText: 'apple, cake', note: 'สระสั้น /æ/ เช่น cat, apple · สระยาว /eɪ/ เช่น cake, name', example: { word: 'apple / cake', reading: '/ˈæp.əl/ · /keɪk/', meaning: 'แอปเปิ้ล / เค้ก' } },
  { id: 'en-v-2', symbol: 'E e', romanization: '/e/ · /iː/', thaiHint: 'เอะ (สั้น) · อี (ยาว)', kind: 'vowel', ttsText: 'egg, tree', note: 'สระสั้น /e/ เช่น pen, egg · สระยาว /iː/ เช่น tree, see', example: { word: 'egg / tree', reading: '/eɡ/ · /triː/', meaning: 'ไข่ / ต้นไม้' } },
  { id: 'en-v-3', symbol: 'I i', romanization: '/ɪ/ · /aɪ/', thaiHint: 'อิ (สั้น) · ไอ (ยาว)', kind: 'vowel', ttsText: 'ink, time', note: 'สระสั้น /ɪ/ เช่น sit, ink · สระยาว /aɪ/ เช่น time, bike', example: { word: 'ink / time', reading: '/ɪŋk/ · /taɪm/', meaning: 'หมึก / เวลา' } },
  { id: 'en-v-4', symbol: 'O o', romanization: '/ɒ/ · /oʊ/', thaiHint: 'เอาะ (สั้น) · โอว (ยาว)', kind: 'vowel', ttsText: 'box, home', note: 'สระสั้น /ɒ/ เช่น box, hot · สระยาว /oʊ/ เช่น home, go', example: { word: 'box / home', reading: '/bɒks/ · /hoʊm/', meaning: 'กล่อง / บ้าน' } },
  { id: 'en-v-5', symbol: 'U u', romanization: '/ʌ/ · /juː/', thaiHint: 'อะ (สั้น) · ยู/อู (ยาว)', kind: 'vowel', ttsText: 'cup, music', note: 'สระสั้น /ʌ/ เช่น cup, sun · สระยาว /juː/ เช่น music, cute', example: { word: 'cup / music', reading: '/kʌp/ · /ˈmjuː.zɪk/', meaning: 'ถ้วย / ดนตรี' } },
];

const EN_CONSONANTS: readonly AlphabetEntry[] = [
  { id: 'en-c-1', symbol: 'B b', romanization: '/b/', thaiHint: 'บ', kind: 'consonant', ttsText: 'book', example: { word: 'book', reading: '/bʊk/', meaning: 'หนังสือ' } },
  { id: 'en-c-2', symbol: 'C c', romanization: '/k/ · /s/', thaiHint: 'ค (หรือ ซ หน้า e,i,y)', kind: 'consonant', ttsText: 'cat, city', note: 'Hard C = /k/ (cat) · Soft C หน้า e/i/y = /s/ (city)', example: { word: 'cat / city', reading: '/kæt/ · /ˈsɪt.i/', meaning: 'แมว / เมือง' } },
  { id: 'en-c-3', symbol: 'D d', romanization: '/d/', thaiHint: 'ด', kind: 'consonant', ttsText: 'day', example: { word: 'day', reading: '/deɪ/', meaning: 'วัน' } },
  { id: 'en-c-4', symbol: 'F f', romanization: '/f/', thaiHint: 'ฟ (ฟันบนแตะริมฝีปากล่าง)', kind: 'consonant', ttsText: 'friend', example: { word: 'friend', reading: '/frend/', meaning: 'เพื่อน' } },
  { id: 'en-c-5', symbol: 'G g', romanization: '/ɡ/ · /dʒ/', thaiHint: 'ก (หรือ จ หน้า e,i,y)', kind: 'consonant', ttsText: 'good, gentle', example: { word: 'good', reading: '/ɡʊd/', meaning: 'ดี' } },
  { id: 'en-c-6', symbol: 'H h', romanization: '/h/', thaiHint: 'ฮ', kind: 'consonant', ttsText: 'house', example: { word: 'house', reading: '/haʊs/', meaning: 'บ้าน' } },
  { id: 'en-c-7', symbol: 'J j', romanization: '/dʒ/', thaiHint: 'จ (ก้อง)', kind: 'consonant', ttsText: 'joy', example: { word: 'joy', reading: '/dʒɔɪ/', meaning: 'ความสุข' } },
  { id: 'en-c-8', symbol: 'K k', romanization: '/k/', thaiHint: 'ค (พ่นลม)', kind: 'consonant', ttsText: 'key', example: { word: 'key', reading: '/kiː/', meaning: 'กุญแจ' } },
  { id: 'en-c-9', symbol: 'L l', romanization: '/l/', thaiHint: 'ล (สะกด ล ปลายลิ้นแตะบน)', kind: 'consonant', ttsText: 'learn', note: 'Dark L ท้ายคำ เช่น ball, feel ต้องแตะปลายลิ้นที่ปุ่มเหงือก (ไม่ใช่ น)', example: { word: 'learn', reading: '/lɜːrn/', meaning: 'เรียนรู้' } },
  { id: 'en-c-10', symbol: 'M m', romanization: '/m/', thaiHint: 'ม', kind: 'consonant', ttsText: 'morning', example: { word: 'morning', reading: '/ˈmɔːr.nɪŋ/', meaning: 'ตอนเช้า' } },
  { id: 'en-c-11', symbol: 'N n', romanization: '/n/', thaiHint: 'น', kind: 'consonant', ttsText: 'night', example: { word: 'night', reading: '/naɪt/', meaning: 'กลางคืน' } },
  { id: 'en-c-12', symbol: 'P p', romanization: '/p/', thaiHint: 'พ (พ่นลม)', kind: 'consonant', ttsText: 'park', example: { word: 'park', reading: '/pɑːrk/', meaning: 'สวนสาธารณะ' } },
  { id: 'en-c-13', symbol: 'Q q', romanization: '/kw/', thaiHint: 'คว (มักคู่กับ u)', kind: 'consonant', ttsText: 'quiet', example: { word: 'quiet', reading: '/ˈkwaɪ.ət/', meaning: 'เงียบสงบ' } },
  { id: 'en-c-14', symbol: 'R r', romanization: '/r/', thaiHint: 'ร (ม้วนลิ้น ไม่กระดก)', kind: 'consonant', ttsText: 'ready', example: { word: 'ready', reading: '/ˈred.i/', meaning: 'พร้อม' } },
  { id: 'en-c-15', symbol: 'S s', romanization: '/s/ · /z/', thaiHint: 'ซ / ส (ท้ายคำอย่าลืมออกเสียง)', kind: 'consonant', ttsText: 'sun', example: { word: 'sun', reading: '/sʌn/', meaning: 'ดวงอาทิตย์' } },
  { id: 'en-c-16', symbol: 'T t', romanization: '/t/', thaiHint: 'ท (พ่นลม)', kind: 'consonant', ttsText: 'today', example: { word: 'today', reading: '/təˈdeɪ/', meaning: 'วันนี้' } },
  { id: 'en-c-17', symbol: 'V v', romanization: '/v/', thaiHint: 'ฟ สั่นเส้นเสียง (ฟันแตะปากล่าง)', kind: 'consonant', ttsText: 'voice', note: 'ต่างจาก W โดยต้องใช้ฟันบนแตะริมฝีปากล่างแล้วสั่นคอ', example: { word: 'voice', reading: '/vɔɪs/', meaning: 'เสียง' } },
  { id: 'en-c-18', symbol: 'W w', romanization: '/w/', thaiHint: 'ว (ห่อปากกลม)', kind: 'consonant', ttsText: 'water', example: { word: 'water', reading: '/ˈwɔː.tər/', meaning: 'น้ำ' } },
  { id: 'en-c-19', symbol: 'X x', romanization: '/ks/', thaiHint: 'คส (สะกด ก+ซ)', kind: 'consonant', ttsText: 'box', example: { word: 'box', reading: '/bɒks/', meaning: 'กล่อง' } },
  { id: 'en-c-20', symbol: 'Y y', romanization: '/j/ · /i/', thaiHint: 'ย (หรือสระ อี/ไอ ท้ายคำ)', kind: 'consonant', ttsText: 'yes, happy', example: { word: 'happy', reading: '/ˈhæp.i/', meaning: 'มีความสุข' } },
  { id: 'en-c-21', symbol: 'Z z', romanization: '/z/', thaiHint: 'ซ (สั่นเส้นเสียง)', kind: 'consonant', ttsText: 'zero', example: { word: 'zero', reading: '/ˈzɪr.oʊ/', meaning: 'ศูนย์' } },
];

const EN_PHONICS_FINALS: readonly AlphabetEntry[] = [
  { id: 'en-p-1', symbol: 'sh', romanization: '/ʃ/', thaiHint: 'ช (ลมพ่นยาว)', kind: 'combo', ttsText: 'ship, wash', example: { word: 'ship / wash', reading: '/ʃɪp/ · /wɒʃ/', meaning: 'เรือ / ล้าง' } },
  { id: 'en-p-2', symbol: 'ch', romanization: '/tʃ/', thaiHint: 'ช (สั้นชัด)', kind: 'combo', ttsText: 'chair, watch', example: { word: 'chair / watch', reading: '/tʃer/ · /wɒtʃ/', meaning: 'เก้าอี้ / นาฬิกา' } },
  { id: 'en-p-3', symbol: 'th (ไร้เสียง)', romanization: '/θ/', thaiHint: 'ธ/ซ (แลบลิ้นแตะฟันบน)', kind: 'combo', ttsText: 'think, thank', note: 'ไม่สั่นเส้นเสียง เช่น think, thank, bath', example: { word: 'think', reading: '/θɪŋk/', meaning: 'คิด' } },
  { id: 'en-p-4', symbol: 'th (ก้อง)', romanization: '/ð/', thaiHint: 'ด/ธ (แลบลิ้น สั่นคอ)', kind: 'combo', ttsText: 'this, that', note: 'สั่นเส้นเสียง เช่น this, that, mother', example: { word: 'this', reading: '/ðɪs/', meaning: 'นี่' } },
  { id: 'en-p-5', symbol: 'ph', romanization: '/f/', thaiHint: 'ฟ', kind: 'combo', ttsText: 'phone, photo', example: { word: 'phone', reading: '/foʊn/', meaning: 'โทรศัพท์' } },
  { id: 'en-p-6', symbol: '-ng', romanization: '/ŋ/', thaiHint: 'ง (ตัวสะกด)', kind: 'final', ttsText: 'song, morning', example: { word: 'morning', reading: '/ˈmɔːr.nɪŋ/', meaning: 'ตอนเช้า' } },
  { id: 'en-p-7', symbol: '-ck', romanization: '/k/', thaiHint: 'ค/ก (ตัวสะกดหลังสระสั้น)', kind: 'final', ttsText: 'back, clock', example: { word: 'clock', reading: '/klɒk/', meaning: 'นาฬิกา' } },
  { id: 'en-p-8', symbol: '-ed', romanization: '/t/ · /d/ · /ɪd/', thaiHint: 'ท · ด · อิด (ท้ายกริยาช่อง 2/3)', kind: 'final', ttsText: 'worked, played, wanted', note: 'หลังเสียงไม่ก้อง → /t/ (worked), หลังเสียงก้อง → /d/ (played), หลัง t/d → /ɪd/ (wanted)', example: { word: 'worked / played / wanted', reading: '/t/ · /d/ · /ɪd/', meaning: 'ทำงานแล้ว / เล่นแล้ว / ต้องการแล้ว' } },
  { id: 'en-p-9', symbol: '-s / -es', romanization: '/s/ · /z/ · /ɪz/', thaiHint: 'ส · ซ · อิซ (พหูพจน์)', kind: 'final', ttsText: 'books, dogs, watches', note: 'หลัง p/t/k/f → /s/, หลังเสียงก้อง → /z/, หลัง s/sh/ch/x/z → /ɪz/', example: { word: 'books / dogs / watches', reading: '/s/ · /z/ · /ɪz/', meaning: 'หนังสือ / สุนัข / นาฬิกา' } },
  { id: 'en-p-10', symbol: '-tion', romanization: '/ʃən/', thaiHint: 'เชิน (ลงท้ายคำนาม)', kind: 'final', ttsText: 'station, action', example: { word: 'station', reading: '/ˈsteɪ.ʃən/', meaning: 'สถานี' } },
];

export const EN_ALPHABET: LanguageAlphabetSystem = {
  languageId: 'en',
  title: 'ระบบอักษรและโฟนิกส์อังกฤษ (A–Z & Phonics)',
  subtitle: 'สระ 5 ตัว (เสียงสั้น/ยาว), พยัญชนะ 21 ตัว และตัวสะกด/เสียงควบสำคัญ (-ed, -s, th, sh, ch)',
  sections: [
    {
      id: 'en-vowels',
      title: 'สระพื้นฐาน 5 ตัว (A E I O U · เสียงสั้น & ยาว)',
      shortTitle: 'สระ A E I O U',
      description: 'สระแต่ละตัวในภาษาอังกฤษออกได้ทั้งเสียงสั้น (Short) และเสียงยาว (Long) คลิกเพื่อฟังเสียงเทียบ',
      columns: 5,
      entries: EN_VOWELS,
    },
    {
      id: 'en-consonants',
      title: 'พยัญชนะ 21 ตัว (B–Z)',
      shortTitle: 'พยัญชนะ A–Z',
      description: 'เสียงพยัญชนะพื้นฐานพร้อมจุดที่คนไทยมักสับสน (v vs w, l ท้ายคำ, s ท้ายคำ)',
      columns: 5,
      entries: EN_CONSONANTS,
    },
    {
      id: 'en-phonics',
      title: 'เสียงควบ & ตัวสะกดสำคัญ (Digraphs & Finals)',
      shortTitle: 'ตัวสะกด & เสียงควบ',
      description: 'ชุดเสียงที่เจอบ่อยที่สุดในการอ่านและฟังภาษาอังกฤษจริง (th, sh, ch, -ed, -s/-es, -tion)',
      columns: 4,
      entries: EN_PHONICS_FINALS,
    },
  ],
};
