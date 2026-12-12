import type { AlphabetEntry, LanguageAlphabetSystem } from '../types';

const KR_BASIC_CONSONANTS: readonly AlphabetEntry[] = [
  { id: 'kr-c-1', symbol: 'ㄱ', romanization: 'g / k', thaiHint: 'ค / ก (สะกด แม่กก)', kind: 'consonant', ttsText: '가', note: 'ต้นคำออกเสียง ค กึ่ง ก · กลางคำเป็น ก · ตัวสะกดออกเสียง ก', example: { word: '가방', reading: 'gabang', meaning: 'กระเป๋า' } },
  { id: 'kr-c-2', symbol: 'ㄴ', romanization: 'n', thaiHint: 'น (สะกด แม่กน)', kind: 'consonant', ttsText: '나', note: 'ออกเสียง น ทั้งต้นคำและตัวสะกด', example: { word: '나무', reading: 'namu', meaning: 'ต้นไม้' } },
  { id: 'kr-c-3', symbol: 'ㄷ', romanization: 'd / t', thaiHint: 'ท / ด (สะกด แม่กด)', kind: 'consonant', ttsText: '다', note: 'ต้นคำออกเสียง ท กึ่ง ด · ตัวสะกดออกเสียง ด', example: { word: '다리', reading: 'dari', meaning: 'สะพาน / ขา' } },
  { id: 'kr-c-4', symbol: 'ㄹ', romanization: 'r / l', thaiHint: 'ร / ล (สะกด แม่กล)', kind: 'consonant', ttsText: '라', note: 'ต้นพยางค์ออกเสียง ร/ล เบาๆ · ตัวสะกดออกเสียง ล (กระดกลิ้นแตะเพดาน)', example: { word: '라면', reading: 'ramyeon', meaning: 'ราเมง' } },
  { id: 'kr-c-5', symbol: 'ㅁ', romanization: 'm', thaiHint: 'ม (สะกด แม่กม)', kind: 'consonant', ttsText: '마', note: 'ออกเสียง ม ทั้งต้นคำและตัวสะกด', example: { word: '마음', reading: 'maeum', meaning: 'จิตใจ' } },
  { id: 'kr-c-6', symbol: 'ㅂ', romanization: 'b / p', thaiHint: 'พ / บ (สะกด แม่กบ)', kind: 'consonant', ttsText: '바', note: 'ต้นคำออกเสียง พ กึ่ง บ · ตัวสะกดออกเสียง บ', example: { word: '바다', reading: 'bada', meaning: 'ทะเล' } },
  { id: 'kr-c-7', symbol: 'ㅅ', romanization: 's / sh', thaiHint: 'ซ / ช (สะกด แม่กด)', kind: 'consonant', ttsText: '사', note: 'นำหน้า ㅣ ㅑ ㅕ ㅛ ㅠ ออกเสียง ช เบาๆ · ตัวสะกดออกเสียง ด', example: { word: '사람', reading: 'saram', meaning: 'คน' } },
  { id: 'kr-c-8', symbol: 'ㅇ', romanization: 'silent / ng', thaiHint: 'อ (ต้นคำเงียบ · สะกด ง)', kind: 'consonant', ttsText: '아', note: 'อยู่ต้นพยางค์ไม่ออกเสียง (เหมือน อ อ่าง) · อยู่ท้ายพยางค์ออกเสียง ง', example: { word: '아이', reading: 'ai', meaning: 'เด็ก' } },
  { id: 'kr-c-9', symbol: 'ㅈ', romanization: 'j / ch', thaiHint: 'ช / จ (สะกด แม่กด)', kind: 'consonant', ttsText: '자', note: 'ต้นคำออกเสียง ช กึ่ง จ · ตัวสะกดออกเสียง ด', example: { word: '자동차', reading: 'jadongcha', meaning: 'รถยนต์' } },
  { id: 'kr-c-10', symbol: 'ㅊ', romanization: 'ch', thaiHint: 'ช (พ่นลม · สะกด ด)', kind: 'consonant', ttsText: '차', note: 'ออกเสียง ช พ่นลมแรงกว่า ㅈ · ตัวสะกดออกเสียง ด', example: { word: '친구', reading: 'chingu', meaning: 'เพื่อน' } },
  { id: 'kr-c-11', symbol: 'ㅋ', romanization: 'k', thaiHint: 'ค (พ่นลม · สะกด ก)', kind: 'consonant', ttsText: '카', note: 'ออกเสียง ค พ่นลมชัดเจน · ตัวสะกดออกเสียง ก', example: { word: '커피', reading: 'keopi', meaning: 'กาแฟ' } },
  { id: 'kr-c-12', symbol: 'ㅌ', romanization: 't', thaiHint: 'ท (พ่นลม · สะกด ด)', kind: 'consonant', ttsText: '타', note: 'ออกเสียง ท พ่นลมชัดเจน · ตัวสะกดออกเสียง ด', example: { word: '토마토', reading: 'tomato', meaning: 'มะเขือเทศ' } },
  { id: 'kr-c-13', symbol: 'ㅍ', romanization: 'p', thaiHint: 'พ (พ่นลม · สะกด บ)', kind: 'consonant', ttsText: '파', note: 'ออกเสียง พ พ่นลมชัดเจน · ตัวสะกดออกเสียง บ', example: { word: '포도', reading: 'podo', meaning: 'องุ่น' } },
  { id: 'kr-c-14', symbol: 'ㅎ', romanization: 'h', thaiHint: 'ฮ (สะกด แม่กด)', kind: 'consonant', ttsText: '하', note: 'ออกเสียง ฮ · เมื่อเป็นตัวสะกดออกเสียง ด (หรือทำให้พยัญชนะถัดไปพ่นลม)', example: { word: '하늘', reading: 'haneul', meaning: 'ท้องฟ้า' } },
];

const KR_DOUBLE_CONSONANTS: readonly AlphabetEntry[] = [
  { id: 'kr-dc-1', symbol: 'ㄲ', romanization: 'kk', thaiHint: 'ก (เสียงหนัก ไม่พ่นลม)', kind: 'consonant', ttsText: '까', note: 'เกร็งคอออกเสียง ก ชัดเจน ไม่มีลมออก · สะกดออกเสียง ก', example: { word: '꽃', reading: 'kkot', meaning: 'ดอกไม้' } },
  { id: 'kr-dc-2', symbol: 'ㄸ', romanization: 'tt', thaiHint: 'ต (เสียงหนัก ไม่พ่นลม)', kind: 'consonant', ttsText: '따', note: 'ออกเสียง ต ชัดเจน ไม่มีลมออก (ไม่ใช้เป็นตัวสะกด)', example: { word: '딸기', reading: 'ttalgi', meaning: 'สตรอว์เบอร์รี' } },
  { id: 'kr-dc-3', symbol: 'ㅃ', romanization: 'pp', thaiHint: 'ป (เสียงหนัก ไม่พ่นลม)', kind: 'consonant', ttsText: '빠', note: 'ออกเสียง ป ชัดเจน ไม่มีลมออก (ไม่ใช้เป็นตัวสะกด)', example: { word: '빵', reading: 'ppang', meaning: 'ขนมปัง' } },
  { id: 'kr-dc-4', symbol: 'ㅆ', romanization: 'ss', thaiHint: 'ซ (เสียงเน้นตึง)', kind: 'consonant', ttsText: '싸', note: 'ออกเสียง ซ หนักแน่นกว่า ㅅ · ตัวสะกดออกเสียง ด', example: { word: '쓰다', reading: 'sseuda', meaning: 'เขียน / ใช้' } },
  { id: 'kr-dc-5', symbol: 'ㅉ', romanization: 'jj', thaiHint: 'จ (เสียงหนัก ไม่พ่นลม)', kind: 'consonant', ttsText: '짜', note: 'ออกเสียง จ ชัดเจน ไม่มีลมออก (ไม่ใช้เป็นตัวสะกด)', example: { word: '짜다', reading: 'jjada', meaning: 'เค็ม' } },
];

const KR_BASIC_VOWELS: readonly AlphabetEntry[] = [
  { id: 'kr-v-1', symbol: 'ㅏ', romanization: 'a', thaiHint: 'อา', kind: 'vowel', ttsText: '아', note: 'ขีดสั้นชี้ไปทางขวา · อ้าปากกว้างออกเสียง อา', example: { word: '아침', reading: 'achim', meaning: 'ตอนเช้า' } },
  { id: 'kr-v-2', symbol: 'ㅑ', romanization: 'ya', thaiHint: 'ยา', kind: 'vowel', ttsText: '야', note: 'เพิ่มขีดสั้นเป็น 2 ขีด = เติมเสียง ย นำหน้า (อา → ยา)', example: { word: '야구', reading: 'yagu', meaning: 'เบสบอล' } },
  { id: 'kr-v-3', symbol: 'ㅓ', romanization: 'eo', thaiHint: 'ออ (ปากเปิด)', kind: 'vowel', ttsText: '어', note: 'ขีดสั้นชี้ไปทางซ้าย · ออกเสียง ออ แต่ไม่ห่อปาก', example: { word: '어머니', reading: 'eomeoni', meaning: 'คุณแม่' } },
  { id: 'kr-v-4', symbol: 'ㅕ', romanization: 'yeo', thaiHint: 'ยอ', kind: 'vowel', ttsText: '여', note: 'เติมเสียง ย นำหน้า ㅓ (ออ → ยอ)', example: { word: '여름', reading: 'yeoreum', meaning: 'ฤดูร้อน' } },
  { id: 'kr-v-5', symbol: 'ㅗ', romanization: 'o', thaiHint: 'โอ', kind: 'vowel', ttsText: '오', note: 'ขีดสั้นชี้ขึ้นบน · ห่อปากกลมออกเสียง โอ', example: { word: '오늘', reading: 'oneul', meaning: 'วันนี้' } },
  { id: 'kr-v-6', symbol: 'ㅛ', romanization: 'yo', thaiHint: 'โย', kind: 'vowel', ttsText: '요', note: 'เติมเสียง ย นำหน้า ㅗ (โอ → โย)', example: { word: '요리', reading: 'yori', meaning: 'การทำอาหาร' } },
  { id: 'kr-v-7', symbol: 'ㅜ', romanization: 'u', thaiHint: 'อู', kind: 'vowel', ttsText: '우', note: 'ขีดสั้นชี้ลงล่าง · ห่อปากออกเสียง อู', example: { word: '우유', reading: 'uyu', meaning: 'นม' } },
  { id: 'kr-v-8', symbol: 'ㅠ', romanization: 'yu', thaiHint: 'ยู', kind: 'vowel', ttsText: '유', note: 'เติมเสียง ย นำหน้า ㅜ (อู → ยู)', example: { word: '유리', reading: 'yuri', meaning: 'แก้ว / กระจก' } },
  { id: 'kr-v-9', symbol: 'ㅡ', romanization: 'eu', thaiHint: 'อือ', kind: 'vowel', ttsText: '으', note: 'เส้นแนวนอน · ฉีกยิ้มกว้างแล้วออกเสียง อือ', example: { word: '음식', reading: 'eumsik', meaning: 'อาหาร' } },
  { id: 'kr-v-10', symbol: 'ㅣ', romanization: 'i', thaiHint: 'อี', kind: 'vowel', ttsText: '이', note: 'เส้นแนวตั้ง · ออกเสียง อี ชัดเจน', example: { word: '이름', reading: 'ireum', meaning: 'ชื่อ' } },
];

const KR_COMPOUND_VOWELS: readonly AlphabetEntry[] = [
  { id: 'kr-cv-1', symbol: 'ㅐ', romanization: 'ae', thaiHint: 'แอ', kind: 'vowel', ttsText: '애', note: 'ㅏ + ㅣ · ออกเสียง แอ', example: { word: '개', reading: 'gae', meaning: 'สุนัข' } },
  { id: 'kr-cv-2', symbol: 'ㅒ', romanization: 'yae', thaiHint: 'แย', kind: 'vowel', ttsText: '얘', note: 'ㅑ + ㅣ · ออกเสียง แย', example: { word: '얘기', reading: 'yaegi', meaning: 'เรื่องเล่า' } },
  { id: 'kr-cv-3', symbol: 'ㅔ', romanization: 'e', thaiHint: 'เอ', kind: 'vowel', ttsText: '에', note: 'ㅓ + ㅣ · ออกเสียง เอ (ปัจจุบันออกเสียงใกล้เคียง ㅐ มาก)', example: { word: '세상', reading: 'sesang', meaning: 'โลก' } },
  { id: 'kr-cv-4', symbol: 'ㅖ', romanization: 'ye', thaiHint: 'เย', kind: 'vowel', ttsText: '예', note: 'ㅕ + ㅣ · ออกเสียง เย', example: { word: '예쁘다', reading: 'yeppeuda', meaning: 'สวย' } },
  { id: 'kr-cv-5', symbol: 'ㅘ', romanization: 'wa', thaiHint: 'วา', kind: 'vowel', ttsText: '와', note: 'ㅗ + ㅏ · ควบเสียง โอ+อา → วา', example: { word: '과일', reading: 'gwail', meaning: 'ผลไม้' } },
  { id: 'kr-cv-6', symbol: 'ㅙ', romanization: 'wae', thaiHint: 'แว', kind: 'vowel', ttsText: '왜', note: 'ㅗ + ㅐ · ออกเสียง แว', example: { word: '왜', reading: 'wae', meaning: 'ทำไม' } },
  { id: 'kr-cv-7', symbol: 'ㅚ', romanization: 'oe / we', thaiHint: 'เว', kind: 'vowel', ttsText: '외', note: 'ㅗ + ㅣ · ปัจจุบันออกเสียงคล้าย เว (we)', example: { word: '외국', reading: 'oeguk', meaning: 'ต่างประเทศ' } },
  { id: 'kr-cv-8', symbol: 'ㅝ', romanization: 'wo', thaiHint: 'วอ', kind: 'vowel', ttsText: '워', note: 'ㅜ + ㅓ · ควบเสียง อู+ออ → วอ', example: { word: '원', reading: 'won', meaning: 'วอน (สกุลเงิน)' } },
  { id: 'kr-cv-9', symbol: 'ㅞ', romanization: 'we', thaiHint: 'เว', kind: 'vowel', ttsText: '웨', note: 'ㅜ + ㅔ · ออกเสียง เว', example: { word: '웨딩', reading: 'weding', meaning: 'งานแต่งงาน' } },
  { id: 'kr-cv-10', symbol: 'ㅟ', romanization: 'wi', thaiHint: 'วี', kind: 'vowel', ttsText: '위', note: 'ㅜ + ㅣ · ออกเสียง วี', example: { word: '위', reading: 'wi', meaning: 'ด้านบน' } },
  { id: 'kr-cv-11', symbol: 'ㅢ', romanization: 'ui', thaiHint: 'อึย / อี', kind: 'vowel', ttsText: '의', note: 'ㅡ + ㅣ · ต้นคำอ่าน อึย · คำช่วยแสดงความเป็นเจ้าของอ่าน เอ', example: { word: '의사', reading: 'uisa', meaning: 'แพทย์' } },
];

const KR_BATCHIM: readonly AlphabetEntry[] = [
  { id: 'kr-b-1', symbol: 'ㄱ · ㅋ · ㄲ', romanization: '-k (แม่กก)', thaiHint: 'สะกด ก', kind: 'final', ttsText: '책', note: 'ไม่ว่าจะสะกดด้วย ㄱ, ㅋ หรือ ㄲ ท้ายพยางค์จะออกเสียงกักเป็น แม่กก (-k) ทั้งหมด', example: { word: '책 / 부엌 / 밖', reading: 'chaek / bueok / bak', meaning: 'หนังสือ / ครัว / ข้างนอก' } },
  { id: 'kr-b-2', symbol: 'ㄴ', romanization: '-n (แม่กน)', thaiHint: 'สะกด น', kind: 'final', ttsText: '산', note: 'ตัวสะกดแม่กน เสียง น ชัดเจน', example: { word: '산 / 눈', reading: 'san / nun', meaning: 'ภูเขา / หิมะ' } },
  { id: 'kr-b-3', symbol: 'ㄷ·ㅌ·ㅅ·ㅆ·ㅈ·ㅊ·ㅎ', romanization: '-t (แม่กด)', thaiHint: 'สะกด ด/ต', kind: 'final', ttsText: '옷', note: 'พยัญชนะ 7 ตัวนี้เมื่อเป็นตัวสะกดท้ายคำจะรวมเหลือเสียงเดียวคือ แม่กด (-t)', example: { word: '옷 / 꽃 / 낮', reading: 'ot / kkot / nat', meaning: 'เสื้อผ้า / ดอกไม้ / กลางวัน' } },
  { id: 'kr-b-4', symbol: 'ㄹ', romanization: '-l (แม่กล)', thaiHint: 'สะกด ล', kind: 'final', ttsText: '물', note: 'ปลายลิ้นแตะหลังปุ่มเหงือก ออกเสียง -l (ไม่ใช่ น แบบไทย)', example: { word: '물 / 달', reading: 'mul / dal', meaning: 'น้ำ / ดวงจันทร์' } },
  { id: 'kr-b-5', symbol: 'ㅁ', romanization: ' -m (แม่กม)', thaiHint: 'สะกด ม', kind: 'final', ttsText: '밤', note: 'ปิดริมฝีปากสนิท ออกเสียงแม่กม (-m)', example: { word: '밤 / 감', reading: 'bam / gam', meaning: 'กลางคืน / ลูกพลับ' } },
  { id: 'kr-b-6', symbol: 'ㅂ · ㅍ', romanization: '-p (แม่กบ)', thaiHint: 'สะกด บ/ป', kind: 'final', ttsText: '집', note: 'ทั้ง ㅂ และ ㅍ เมื่อเป็นตัวสะกดจะปิดริมฝีปากเป็นเสียงแม่กบ (-p)', example: { word: '집 / 앞', reading: 'jip / ap', meaning: 'บ้าน / ด้านหน้า' } },
  { id: 'kr-b-7', symbol: 'ㅇ', romanization: '-ng (แม่กง)', thaiHint: 'สะกด ง', kind: 'final', ttsText: '방', note: 'ㅇ ต้นคำเงียบ แต่เมื่ออยู่ล่างสุดเป็นตัวสะกดจะออกเสียง ง (แม่กง)', example: { word: '방 / 강', reading: 'bang / gang', meaning: 'ห้อง / แม่น้ำ' } },
  // ตัวสะกดคู่ (Double Batchim / 겹받침 — 11 ตัว)
  { id: 'kr-db-1', symbol: 'ㄳ', romanization: '-k (ออกเสียงหน้า ㄱ)', thaiHint: 'สะกด ก', kind: 'final', ttsText: '넋', note: 'ตัวสะกดคู่ 겹받침 ออกเสียงตัวหน้า ㄱ (แม่กก)', example: { word: '몫', reading: 'mok', meaning: 'ส่วนแบ่ง' } },
  { id: 'kr-db-2', symbol: 'ㄵ', romanization: '-n (ออกเสียงหน้า ㄴ)', thaiHint: 'สะกด น', kind: 'final', ttsText: '앉다', note: 'ออกเสียงตัวหน้า ㄴ (แม่กน) หากตามด้วยสระ ㅈ จะเชื่อมเสียงไปพยางค์หลัง', example: { word: '앉다', reading: 'anta', meaning: 'นั่ง' } },
  { id: 'kr-db-3', symbol: 'ㄶ', romanization: '-n (ออกเสียงหน้า ㄴ)', thaiHint: 'สะกด น', kind: 'final', ttsText: '많다', note: 'ออกเสียงตัวหน้า ㄴ และ ㅎ ทำให้พยัญชนะถัดไปพ่นลม', example: { word: '많다', reading: 'manta', meaning: 'มาก' } },
  { id: 'kr-db-4', symbol: 'ㄺ', romanization: '-k (ออกเสียงหลัง ㄱ)', thaiHint: 'สะกด ก', kind: 'final', ttsText: '닭', note: 'ปกติออกเสียงตัวหลัง ㄱ (แม่กก) เช่น 닭 (tak), 읽다 (ikta)', example: { word: '읽다 / 닭', reading: 'ikta / tak', meaning: 'อ่าน / ไก่' } },
  { id: 'kr-db-5', symbol: 'ㄻ', romanization: '-m (ออกเสียงหลัง ㅁ)', thaiHint: 'สะกด ม', kind: 'final', ttsText: '삶', note: 'ออกเสียงตัวหลัง ㅁ (แม่กม)', example: { word: '삶 / 젊다', reading: 'sam / jeomta', meaning: 'ชีวิต / หนุ่มสาว' } },
  { id: 'kr-db-6', symbol: 'ㄼ', romanization: '-l (ออกเสียงหน้า ㄹ)', thaiHint: 'สะกด ล', kind: 'final', ttsText: '여덟', note: 'ส่วนใหญ่ออกเสียงตัวหน้า ㄹ (แม่กล) ยกเว้น 밟다 อ่าน บับตา', example: { word: '여덟 / 넓다', reading: 'yeodeol / neolta', meaning: 'แปด / กว้าง' } },
  { id: 'kr-db-7', symbol: 'ㄽ', romanization: '-l (ออกเสียงหน้า ㄹ)', thaiHint: 'สะกด ล', kind: 'final', ttsText: '외곬', note: 'ออกเสียงตัวหน้า ㄹ (แม่กล)', example: { word: '외곬', reading: 'oegol', meaning: 'มุ่งมั่นทางเดียว' } },
  { id: 'kr-db-8', symbol: 'ㄾ', romanization: '-l (ออกเสียงหน้า ㄹ)', thaiHint: 'สะกด ล', kind: 'final', ttsText: '핥다', note: 'ออกเสียงตัวหน้า ㄹ (แม่กล)', example: { word: '핥다', reading: 'halta', meaning: 'เลีย' } },
  { id: 'kr-db-9', symbol: 'ㄿ', romanization: '-p (ออกเสียงหลัง ㅍ)', thaiHint: 'สะกด บ/ป', kind: 'final', ttsText: '읊다', note: 'ออกเสียงตัวหลัง ㅍ เป็นเสียงแม่กบ (-p)', example: { word: '읊다', reading: 'eupta', meaning: 'ท่องบทกวี' } },
  { id: 'kr-db-10', symbol: 'ㅀ', romanization: '-l (ออกเสียงหน้า ㄹ)', thaiHint: 'สะกด ล', kind: 'final', ttsText: '싫다', note: 'ออกเสียงตัวหน้า ㄹ และ ㅎ ทำให้พยัญชนะถัดไปพ่นลม', example: { word: '싫다', reading: 'silta', meaning: 'ไม่ชอบ' } },
  { id: 'kr-db-11', symbol: 'ㅄ', romanization: '-p (ออกเสียงหน้า ㅂ)', thaiHint: 'สะกด บ/ป', kind: 'final', ttsText: '없다', note: 'ออกเสียงตัวหน้า ㅂ (แม่กบ) เช่น 없다 (eopta), 값 (kap)', example: { word: '없다 / 값', reading: 'eopta / kap', meaning: 'ไม่มี / ราคา' } },
];

export const KR_ALPHABET: LanguageAlphabetSystem = {
  languageId: 'kr',
  title: 'ระบบอักษรเกาหลี (ฮันกึล Hangul)',
  subtitle: 'พยัญชนะ 19 ตัว (เดี่ยว 14 + ซ้อน 5), สระ 21 ตัว (เดี่ยว 10 + ผสม 11) และตัวสะกดพัทชิมครบ 7 มาตรา + ตัวสะกดคู่ 11 ตัว',
  sections: [
    {
      id: 'kr-consonants',
      title: 'พยัญชนะเดี่ยว (14 ตัว)',
      shortTitle: 'พยัญชนะเดี่ยว',
      description: 'พยัญชนะพื้นฐานของฮันกึล คลิกเพื่อฟังเสียงอ่านพร้อมวิธีออกเสียงทั้งต้นคำและตัวสะกด',
      columns: 5,
      entries: KR_BASIC_CONSONANTS,
    },
    {
      id: 'kr-double',
      title: 'พยัญชนะซ้อน (5 ตัว)',
      shortTitle: 'พยัญชนะซ้อน',
      description: 'ออกเสียงหนักแน่นและไม่พ่นลม (ก ต ป ซ จ)',
      columns: 5,
      entries: KR_DOUBLE_CONSONANTS,
    },
    {
      id: 'kr-vowels',
      title: 'สระเดี่ยวพื้นฐาน (10 ตัว)',
      shortTitle: 'สระเดี่ยว',
      description: 'จำทิศทางขีดสั้น: ขวา=อา, ซ้าย=ออ, บน=โอ, ล่าง=อู (2 ขีดเพิ่มเสียง ย)',
      columns: 5,
      entries: KR_BASIC_VOWELS,
    },
    {
      id: 'kr-compound-vowels',
      title: 'สระผสม (11 ตัว)',
      shortTitle: 'สระผสม',
      description: 'เกิดจากการนำสระเดี่ยว 2 ตัวมาผสมกันเป็นเสียง แอ เอ วา เว วอ วี อึย',
      columns: 4,
      entries: KR_COMPOUND_VOWELS,
    },
    {
      id: 'kr-batchim',
      title: 'ตัวสะกด พัทชิม (7 มาตราเสียง + ตัวสะกดคู่ 11 ตัว)',
      shortTitle: 'ตัวสะกด (พัทชิม)',
      description: '7 มาตราเสียงหลัก + ตัวสะกดคู่ 겹받침 11 ตัว พร้อมกฎว่าตัวไหนออกเสียงตัวหน้าหรือตัวหลัง',
      columns: 4,
      entries: KR_BATCHIM,
    },
  ],
};
