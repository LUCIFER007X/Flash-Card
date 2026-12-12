import type { AlphabetEntry, LanguageAlphabetSystem } from '../types';

type JpRowTuple = readonly [
  hiragana: string,
  katakana: string,
  romaji: string,
  thai: string,
  kind: AlphabetEntry['kind'],
  note?: string,
  exWord?: string,
  exReading?: string,
  exMeaning?: string,
];

const HIRAGANA_BASE: readonly JpRowTuple[] = [
  // สระพื้นฐาน 5 ตัว (Vowels)
  ['あ', 'ア', 'a', 'อะ', 'vowel', 'สระพื้นฐานเสียง อะ (เปิดปากกว้าง)', 'あさ', 'asa', 'ตอนเช้า'],
  ['い', 'イ', 'i', 'อิ', 'vowel', 'สระพื้นฐานเสียง อิ (ยิ้มมุมปากเล็กน้อย)', 'いぬ', 'inu', 'สุนัข'],
  ['う', 'ウ', 'u', 'อุ', 'vowel', 'สระพื้นฐานเสียง อุ (ไม่ห่อปากมากเท่าภาษาไทย)', 'うみ', 'umi', 'ทะเล'],
  ['え', 'エ', 'e', 'เอะ', 'vowel', 'สระพื้นฐานเสียง เอะ', 'えき', 'eki', 'สถานีรถไฟ'],
  ['お', 'オ', 'o', 'โอะ', 'vowel', 'สระพื้นฐานเสียง โอะ', 'おちゃ', 'ocha', 'ชา'],
  // วรรค K
  ['か', 'カ', 'ka', 'คะ/กะ', 'syllable', undefined, 'かさ', 'kasa', 'ร่ม'],
  ['き', 'キ', 'ki', 'คิ/กิ', 'syllable', undefined, 'き', 'ki', 'ต้นไม้'],
  ['く', 'ク', 'ku', 'คุ/กุ', 'syllable', undefined, 'くつ', 'kutsu', 'รองเท้า'],
  ['け', 'ケ', 'ke', 'เคะ/เกะ', 'syllable', undefined, 'けさ', 'kesa', 'เช้านี้'],
  ['こ', 'コ', 'ko', 'โคะ/โกะ', 'syllable', undefined, 'こども', 'kodomo', 'เด็ก'],
  // วรรค S
  ['さ', 'サ', 'sa', 'ซะ', 'syllable', undefined, 'さかな', 'sakana', 'ปลา'],
  ['し', 'シ', 'shi', 'ชิ', 'syllable', 'ออกเสียง ชิ ไม่ใช่ ซิ', 'しろ', 'shiro', 'สีขาว'],
  ['す', 'ス', 'su', 'ซุ/สุ', 'syllable', undefined, 'すし', 'sushi', 'ซูชิ'],
  ['せ', 'セ', 'se', 'เซะ', 'syllable', undefined, 'せかい', 'sekai', 'โลก'],
  ['そ', 'ソ', 'so', 'โซะ', 'syllable', undefined, 'そら', 'sora', 'ท้องฟ้า'],
  // วรรค T
  ['た', 'タ', 'ta', 'ทะ/ตะ', 'syllable', undefined, 'たべる', 'taberu', 'กิน'],
  ['ち', 'チ', 'chi', 'จิ/ชิ', 'syllable', 'ออกเสียง จิ/ชิ ไม่ใช่ ติ', 'ちず', 'chizu', 'แผนที่'],
  ['つ', 'ツ', 'tsu', 'ซึ/สึ', 'syllable', 'ออกเสียง สึ กึ่ง ซึ ลิ้นแตะหลังฟัน', 'つき', 'tsuki', 'ดวงจันทร์'],
  ['て', 'テ', 'te', 'เทะ/เตะ', 'syllable', undefined, 'て', 'te', 'มือ'],
  ['と', 'ト', 'to', 'โทะ/โตะ', 'syllable', undefined, 'とり', 'tori', 'นก'],
  // วรรค N
  ['な', 'ナ', 'na', 'นะ', 'syllable', undefined, 'なつ', 'natsu', 'ฤดูร้อน'],
  ['に', 'ニ', 'ni', 'นิ', 'syllable', undefined, 'にく', 'niku', 'เนื้อ'],
  ['ぬ', 'ヌ', 'nu', 'นุ', 'syllable', undefined, 'ぬの', 'nuno', 'ผ้า'],
  ['ね', 'ネ', 'ne', 'เนะ', 'syllable', undefined, 'ねこ', 'neko', 'แมว'],
  ['の', 'ノ', 'no', 'โนะ', 'syllable', undefined, 'のむ', 'nomu', 'ดื่ม'],
  // วรรค H
  ['は', 'ハ', 'ha', 'ฮะ', 'syllable', 'เมื่อเป็นคำช่วยหัวเรื่องอ่านว่า wa (วะ)', 'はな', 'hana', 'ดอกไม้'],
  ['ひ', 'ヒ', 'hi', 'ฮิ', 'syllable', undefined, 'ひと', 'hito', 'คน'],
  ['ふ', 'フ', 'fu', 'ฟุ', 'syllable', 'เป่าลมเบาๆ ระหว่างริมฝีปาก ไม่กัดฟันล่าง', 'ふゆ', 'fuyu', 'ฤดูหนาว'],
  ['へ', 'ヘ', 'he', 'เฮะ', 'syllable', 'เมื่อเป็นคำช่วยทิศทางอ่านว่า e (เอะ)', 'へや', 'heya', 'ห้อง'],
  ['ほ', 'ホ', 'ho', 'โฮะ', 'syllable', undefined, 'ほん', 'hon', 'หนังสือ'],
  // วรรค M
  ['ま', 'マ', 'ma', 'มะ', 'syllable', undefined, 'まど', 'mado', 'หน้าต่าง'],
  ['み', 'ミ', 'mi', 'มิ', 'syllable', undefined, 'みず', 'mizu', 'น้ำ'],
  ['む', 'ム', 'mu', 'มุ', 'syllable', undefined, 'むし', 'mushi', 'แมลง'],
  ['め', 'メ', 'me', 'เมะ', 'syllable', undefined, 'め', 'me', 'ดวงตา'],
  ['も', 'モ', 'mo', 'โมะ', 'syllable', undefined, 'もり', 'mori', 'ป่า'],
  // วรรค Y
  ['や', 'ヤ', 'ya', 'ยะ', 'syllable', undefined, 'やま', 'yama', 'ภูเขา'],
  ['ゆ', 'ユ', 'yu', 'ยุ', 'syllable', undefined, 'ゆき', 'yuki', 'หิมะ'],
  ['よ', 'ヨ', 'yo', 'โยะ', 'syllable', undefined, 'よる', 'yoru', 'กลางคืน'],
  // วรรค R
  ['ら', 'ラ', 'ra', 'ระ/ละ', 'syllable', 'แตะลิ้นเบาๆ ระหว่าง ร กับ ล', 'らいねん', 'rainen', 'ปีหน้า'],
  ['り', 'リ', 'ri', 'ริ/ลิ', 'syllable', undefined, 'りんご', 'ringo', 'แอปเปิ้ล'],
  ['る', 'ル', 'ru', 'รุ/ลุ', 'syllable', undefined, 'るす', 'rusu', 'ไม่อยู่บ้าน'],
  ['れ', 'レ', 're', 'เระ/เละ', 'syllable', undefined, 'れい', 'rei', 'ตัวอย่าง'],
  ['ろ', 'ロ', 'ro', 'โระ/โละ', 'syllable', undefined, 'ろく', 'roku', 'เลขหก'],
  // วรรค W & ตัวสะกด
  ['わ', 'ワ', 'wa', 'วะ', 'syllable', undefined, 'わたし', 'watashi', 'ฉัน'],
  ['を', 'ヲ', 'wo (o)', 'โอะ', 'syllable', 'ใช้เป็นคำช่วยชี้กรรมตรง อ่านเหมือน お', 'みずをのむ', 'mizu o nomu', 'ดื่มน้ำ'],
  ['ん', 'ン', 'n / m / ng', 'น/ม/ง (ตัวสะกด)', 'final', 'ตัวสะกดตัวเดียวในภาษาญี่ปุ่น เปลี่ยนเสียงเป็น น/ม/ง ตามพยัญชนะถัดไป', 'にほん', 'nihon', 'ประเทศญี่ปุ่น'],
];

const DAKUTEN_ROWS: readonly JpRowTuple[] = [
  ['が', 'ガ', 'ga', 'งะ/กะ', 'syllable', undefined, 'がっこう', 'gakkou', 'โรงเรียน'],
  ['ぎ', 'ギ', 'gi', 'งิ/กิ', 'syllable', undefined, 'ぎんこう', 'ginkou', 'ธนาคาร'],
  ['ぐ', 'グ', 'gu', 'งุ/กุ', 'syllable', undefined, 'ぐあい', 'guai', 'สภาพร่างกาย'],
  ['げ', 'ゲ', 'ge', 'เงะ/เกะ', 'syllable', undefined, 'げんき', 'genki', 'แข็งแรง'],
  ['ご', 'ゴ', 'go', 'โงะ/โกะ', 'syllable', undefined, 'ごはん', 'gohan', 'ข้าว'],
  ['ざ', 'ザ', 'za', 'ซะ (สั่น)', 'syllable', undefined, 'ざっし', 'zasshi', 'นิตยสาร'],
  ['じ', 'ジ', 'ji', 'จิ', 'syllable', undefined, 'じかん', 'jikan', 'เวลา'],
  ['ず', 'ズ', 'zu', 'ซุ (สั่น)', 'syllable', undefined, 'ちず', 'chizu', 'แผนที่'],
  ['ぜ', 'ゼ', 'ze', 'เซะ (สั่น)', 'syllable', undefined, 'ぜんぶ', 'zenbu', 'ทั้งหมด'],
  ['ぞ', 'ゾ', 'zo', 'โซะ (สั่น)', 'syllable', undefined, 'かぞく', 'kazoku', 'ครอบครัว'],
  ['だ', 'ダ', 'da', 'ดะ', 'syllable', undefined, 'だいがく', 'daigaku', 'มหาวิทยาลัย'],
  ['ぢ', 'ヂ', 'ji (di)', 'จิ', 'syllable', 'ออกเสียงเหมือน じ ใช้ในคำผสมบางคำ', 'はなぢ', 'hanaji', 'เลือดกำเดา'],
  ['づ', 'ヅ', 'zu (du)', 'ซุ', 'syllable', 'ออกเสียงเหมือน ず ใช้ในคำผสมบางคำ', 'つづく', 'tsuzuku', 'ดำเนินต่อ'],
  ['で', 'デ', 'de', 'เดะ', 'syllable', undefined, 'でんわ', 'denwa', 'โทรศัพท์'],
  ['ど', 'ド', 'do', 'โดะ', 'syllable', undefined, 'どこ', 'doko', 'ที่ไหน'],
  ['ば', 'バ', 'ba', 'บะ', 'syllable', undefined, 'ばんごはん', 'bangohan', 'อาหารเย็น'],
  ['び', 'ビ', 'bi', 'บิ', 'syllable', undefined, 'びょういん', 'byouin', 'โรงพยาบาล'],
  ['ぶ', 'ブ', 'bu', 'บุ', 'syllable', undefined, 'ぶたにく', 'butaniku', 'เนื้อหมู'],
  ['べ', 'ベ', 'be', 'เบะ', 'syllable', undefined, 'べんきょう', 'benkyou', 'การเรียน'],
  ['ぼ', 'ボ', 'bo', 'โบะ', 'syllable', undefined, 'ぼうし', 'boushi', 'หมวก'],
  ['ぱ', 'パ', 'pa', 'ปะ', 'syllable', undefined, 'パン', 'pan', 'ขนมปัง'],
  ['ぴ', 'ピ', 'pi', 'ปิ', 'syllable', undefined, 'えんぴつ', 'enpitsu', 'ดินสอ'],
  ['ぷ', 'プ', 'pu', 'ปุ', 'syllable', undefined, 'てんぷら', 'tenpura', 'เทมปุระ'],
  ['ぺ', 'ペ', 'pe', 'เปะ', 'syllable', undefined, 'ペン', 'pen', 'ปากกา'],
  ['ぽ', 'ポ', 'po', 'โปะ', 'syllable', undefined, 'さんぽ', 'sanpo', 'เดินเล่น'],
];

const SPECIAL_AND_YOON: readonly JpRowTuple[] = [
  ['っ', 'ッ', 'ตัวสะกดกักเสียง (Sokuon)', 'หยุดจังหวะ 1 จังหวะ', 'final', 'ซ้ำเสียงพยัญชนะตัวถัดไป คล้ายตัวสะกดแม่กก/กด/กบ เช่น きって (kit-te)', 'きって', 'kitte', 'แสตมป์'],
  ['ん', 'ン', 'n / m / ng', 'ตัวสะกด น/ม/ง', 'final', 'ก่อน p/b/m อ่าน ม, ก่อน k/g อ่าน ง, ทั่วไปอ่าน น', 'しんぶん', 'shinbun', 'หนังสือพิมพ์'],
  ['ー', 'ー', 'Chouonpu (ลากเสียงยาว)', 'ลากสระยาว +1 จังหวะ', 'vowel', 'ใช้กับคาตาคานะเพื่อลากเสียงสระให้ยาวขึ้นเป็น 2 จังหวะ', 'コーヒー', 'koohii', 'กาแฟ'],
  ['きゃ', 'キャ', 'kya', 'เคียะ', 'combo', undefined, 'きゃく', 'kyaku', 'แขก/ลูกค้า'],
  ['きゅ', 'キュ', 'kyu', 'คิว', 'combo', undefined, 'ぎゅうにゅう', 'gyuunyuu', 'นมวัว'],
  ['きょ', 'キョ', 'kyo', 'เคียว', 'combo', undefined, 'きょう', 'kyou', 'วันนี้'],
  ['しゃ', 'シャ', 'sha', 'ชะ', 'combo', undefined, 'しゃしん', 'shashin', 'รูปถ่าย'],
  ['しゅ', 'シュ', 'shu', 'ชุ', 'combo', undefined, 'しゅみ', 'shumi', 'งานอดิเรก'],
  ['しょ', 'ショ', 'sho', 'โชะ', 'combo', undefined, 'しょくどう', 'shokudou', 'โรงอาหาร'],
  ['ちゃ', 'チャ', 'cha', 'จะ/ชะ', 'combo', undefined, 'おちゃ', 'ocha', 'ชา'],
  ['ちゅ', 'チュ', 'chu', 'จุ/ชุ', 'combo', undefined, 'ちゅうごく', 'chuugoku', 'ประเทศจีน'],
  ['ちょ', 'チョ', 'cho', 'โจะ/โชะ', 'combo', undefined, 'ちょっと', 'chotto', 'นิดหน่อย'],
  ['にゃ', 'ニャ', 'nya', 'เนียะ', 'combo', undefined, 'にゃんこ', 'nyanko', 'เจ้าเหมียว'],
  ['にゅ', 'ニュ', 'nyu', 'นิว', 'combo', undefined, 'ニュース', 'nyuusu', 'ข่าว'],
  ['にょ', 'ニョ', 'nyo', 'เนียว', 'combo', undefined, 'びょういん', 'byouin', 'โรงพยาบาล'],
  ['りゃ', 'リャ', 'rya', 'เรียะ', 'combo', undefined, 'りょこう', 'ryokou', 'ท่องเที่ยว'],
  ['りゅ', 'リュ', 'ryu', 'ริว', 'combo', undefined, 'りゅうがく', 'ryuugaku', 'เรียนต่อต่างประเทศ'],
  ['りょ', 'リョ', 'ryo', 'เรียว', 'combo', undefined, 'りょうり', 'ryouri', 'อาหาร/การทำอาหาร'],
];

function mapJp(prefix: string, rows: readonly JpRowTuple[], useKatakana = false): AlphabetEntry[] {
  return rows.map(([hira, kata, romaji, thai, kind, note, exWord, exReading, exMeaning], idx) => {
    const sym = useKatakana ? kata : hira;
    const sec = useKatakana ? hira : kata;
    return {
      id: `${prefix}-${idx + 1}`,
      symbol: sym,
      secondarySymbol: sec !== sym ? sec : undefined,
      romanization: romaji,
      thaiHint: thai,
      kind,
      ttsText: kind === 'final' || sym === 'ー' ? (exWord ?? sym) : sym,
      note,
      example: exWord
        ? { word: exWord, reading: exReading ?? '', meaning: exMeaning ?? '' }
        : undefined,
    };
  });
}

export const JP_ALPHABET: LanguageAlphabetSystem = {
  languageId: 'jp',
  title: 'ระบบอักษรญี่ปุ่น (Kana)',
  subtitle: 'สระ 5 ตัว, ฮิรางานะ 46 ตัว, คาตาคานะ 46 ตัว, เสียงขุ่น และตัวสะกดพิเศษ (ん・っ)',
  sections: [
    {
      id: 'jp-hiragana',
      title: 'สระพื้นฐาน & ฮิรางานะ (46 ตัว)',
      shortTitle: 'ฮิรางานะ',
      description: '5 ตัวแรกคือสระหลัก (あ い う え お) และตัวสุดท้ายคือตัวสะกด ん กดที่ตัวอักษรเพื่อฟังเสียงจริง',
      columns: 5,
      entries: mapJp('jp-hira', HIRAGANA_BASE, false),
    },
    {
      id: 'jp-katakana',
      title: 'คาตาคานะ (46 ตัว)',
      shortTitle: 'คาตาคานะ',
      description: 'ใช้เขียนคำทับศัพท์ต่างประเทศและชื่อเฉพาะ ออกเสียงเหมือนฮิรางานะทุกวรรค',
      columns: 5,
      entries: mapJp('jp-kata', HIRAGANA_BASE, true),
    },
    {
      id: 'jp-dakuten',
      title: 'เสียงขุ่น & เสียงกึ่งขุ่น (25 ตัว)',
      shortTitle: 'เสียงขุ่น',
      description: 'เติมเครื่องหมาย ゛(เท็นเท็น) หรือ ゜(มารุ) เพื่อเปลี่ยนเป็นเสียง g, z, d, b, p',
      columns: 5,
      entries: mapJp('jp-dak', DAKUTEN_ROWS, false),
    },
    {
      id: 'jp-special',
      title: 'ตัวสะกดพิเศษ & เสียงควบ (っ・ん・Yoon)',
      shortTitle: 'ตัวสะกด & ควบ',
      description: 'ตัวสะกดกักเสียง っ, ตัวสะกด ん, ลากเสียงยาว ー และเสียงควบกับ ゃ ゅ ょ',
      columns: 4,
      entries: mapJp('jp-sp', SPECIAL_AND_YOON, false),
    },
  ],
};
