/**
 * Curated CEFR A1–C1 English Grammar Curriculum (70 high-yield grammar points).
 * 14 points per level across en-a1, en-a2, en-b1, en-b2, en-c1.
 */

export const EN_GRAMMAR_CURRICULUM = {
  'en-a1': [
    {
      pattern: 'Verb "to be" (am / is / are)',
      formula: 'I am | He/She/It is | You/We/They are + Noun / Adj / Place',
      meaning: 'กริยา "เป็น อยู่ คือ" ในปัจจุบัน · Present state, identity, or location',
      explanation:
        'ใช้บอกตัวตน อาชีพ ลักษณะ และสถานที่ในปัจจุบัน รูปปฏิเสธเติม not (am not, isn\'t, aren\'t) และรูปคำถามสลับกริยา to be มาไว้หน้าประธาน (Are you ready?)',
      examples: [
        {
          sentence: 'She is an architect from Bangkok.',
          translation: 'เธอเป็นสถาปนิกจากกรุงเทพฯ',
        },
        {
          sentence: 'Are they at the train station right now?',
          translation: 'ตอนนี้พวกเขาอยู่ที่สถานีรถไฟใช่ไหม',
        },
      ],
      cloze: {
        prompt: 'My sister and I ___ ready for the trip.',
        answer: 'are',
        hint: 'ประธานพหูพจน์ (My sister and I = we)',
      },
    },
    {
      pattern: 'Present Simple (V1 / -s, -es)',
      formula: 'S + V1 (-s/-es for he/she/it) | Negative: S + do/does not + V1',
      meaning: 'ปัจจุบันกาลธรรมดา — กิจวัตรและข้อเท็จจริง · Habits, routines & general truths',
      explanation:
        'ใช้กับกิจวัตรประจำวัน นิสัย ตารางเวลา และข้อเท็จจริงทั่วไป เมื่อประธานเป็นเอกพจน์บุรุษที่ 3 (he/she/it) ต้องเติม -s/-es ที่กริยาหลัก และใช้ does/doesn\'t ในประโยคคำถามและปฏิเสธ (โดยตัด -s ออกจากกริยาหลัก)',
      examples: [
        {
          sentence: 'The coffee shop opens at seven every morning.',
          translation: 'ร้านกาแฟเปิดตอนเจ็ดโมงทุกเช้า',
        },
        {
          sentence: 'Does your brother play the guitar?',
          translation: 'พี่ชายของคุณเล่นกีตาร์ไหม',
        },
      ],
      cloze: {
        prompt: 'He usually ___ to work by subway.',
        answer: 'goes',
        hint: 'ประธาน He + กริยา go ใน Present Simple',
      },
    },
    {
      pattern: 'Present Continuous (be + V-ing)',
      formula: 'S + am / is / are + V-ing',
      meaning: 'กำลังกระทำอยู่ในขณะนี้หรือช่วงนี้ · Actions happening right now or around now',
      explanation:
        'ใช้บรรยายเหตุการณ์ที่กำลังเกิดขึ้น ณ ขณะที่พูด หรือสถานการณ์ชั่วคราวในช่วงนี้ เช่น now, at the moment, today มักไม่ใช้กับกริยาบอกสภาพ (stative verbs) เช่น know, like, believe',
      examples: [
        {
          sentence: 'I am preparing dinner in the kitchen right now.',
          translation: 'ตอนนี้ฉันกำลังเตรียมอาหารเย็นอยู่ในครัว',
        },
        {
          sentence: 'They are staying at a hotel near the beach this week.',
          translation: 'สัปดาห์นี้พวกเขาพักอยู่ที่โรงแรมใกล้ชายหาด',
        },
      ],
      cloze: {
        prompt: 'Please be quiet; the baby ___ sleeping.',
        answer: 'is',
        hint: 'Present Continuous กับประธานเอกพจน์ the baby',
      },
    },
    {
      pattern: 'Articles: a / an / the',
      formula: 'a + เสียงพยัญชนะ | an + เสียงสระ | the + คำนามเฉพาะเจาะจง',
      meaning: 'คำนำหน้านามไม่ชี้เฉพาะและชี้เฉพาะ · Indefinite (a/an) & definite (the) articles',
      explanation:
        'ใช้ a/an กับคำนามนับได้เอกพจน์เมื่อกล่าวถึงครั้งแรก (ดูที่ "เสียง" แรก เช่น an hour, a university) ใช้ the เมื่อผู้พูดและผู้ฟังรู้ตรงกันว่าหมายถึงสิ่งใด หรือสิ่งที่มีหนึ่งเดียว (the sun)',
      examples: [
        {
          sentence: 'I bought an umbrella because the sky looked dark.',
          translation: 'ฉันซื้อร่มมาหนึ่งคันเพราะท้องฟ้าดูมืดครึ้ม',
        },
        {
          sentence: 'She wants to study at a university in London.',
          translation: 'เธออยากไปเรียนที่มหาวิทยาลัยแห่งหนึ่งในลอนดอน',
        },
      ],
      cloze: {
        prompt: 'We waited for ___ hour outside the museum.',
        answer: 'an',
        hint: 'hour ออกเสียงขึ้นต้นด้วยเสียงสระ (/aʊər/)',
      },
    },
    {
      pattern: 'There is / There are',
      formula: 'There is + Singular / Uncountable N | There are + Plural N',
      meaning: 'มี...อยู่ (บอกการมีอยู่ของสิ่งของหรือสถานที่) · Stating existence',
      explanation:
        'ใช้แนะนำว่ามีสิ่งใดหรือใครอยู่ที่ไหน ไม่แปลว่า "ที่นั่น" เลือก is หรือ are ตามคำนามที่ตามหลังทันที หากเป็นปฏิเสธใช้ There isn\'t / There aren\'t',
      examples: [
        {
          sentence: 'There is a pharmacy across from the library.',
          translation: 'มีร้านขายยาอยู่ตรงข้ามห้องสมุด',
        },
        {
          sentence: 'There are three bedrooms on the second floor.',
          translation: 'มีห้องนอนสามห้องอยู่บนชั้นสอง',
        },
      ],
      cloze: {
        prompt: '___ are twenty students in our morning class.',
        answer: 'There',
        hint: 'โครงสร้างบอกการมีอยู่กับนามพหูพจน์',
      },
    },
    {
      pattern: 'Pronouns & Possessive Adjectives',
      formula: 'Subject (I/he/they) | Object (me/him/them) | Possessive (my/his/their + N)',
      meaning: 'สรรพนามรูปประธาน กรรม และคำแสดงความเป็นเจ้าของ · Subject, object & possessive forms',
      explanation:
        'สรรพนามรูปประธานวางหน้ากริยา (She calls) รูปกรรมวางหลังกริยาหรือบุพบท (call her, with them) ส่วนคำคุณศัพท์แสดงความเป็นเจ้าของต้องมีคำนามตามหลังเสมอ (her bag, their house)',
      examples: [
        {
          sentence: 'Can you help me carry these boxes?',
          translation: 'คุณช่วยฉันยกกล่องพวกนี้หน่อยได้ไหม',
        },
        {
          sentence: 'David forgot his wallet on our desk.',
          translation: 'เดวิดลืมกระเป๋าสตางค์ของเขาไว้บนโต๊ะของเรา',
        },
      ],
      cloze: {
        prompt: 'We invited Sarah and told ___ to arrive early.',
        answer: 'her',
        hint: 'สรรพนามรูปกรรมแทน Sarah',
      },
    },
    {
      pattern: 'Prepositions of Time (in / on / at)',
      formula: 'at + เวลาเฉพาะ | on + วัน/วันที่ | in + เดือน/ปี/ฤดู/ช่วงวัน',
      meaning: 'บุพบทบอกเวลา · Time prepositions (at, on, in)',
      explanation:
        'จำจากแคบไปกว้าง: at ใช้กับเวลาจุดเดียว (at 8:30, at noon, at night), on ใช้กับวันและวันที่ (on Monday, on May 5th), in ใช้กับช่วงเวลายาวกว่าวัน (in July, in 2026, in the morning)',
      examples: [
        {
          sentence: 'The flight departs at 6:45 on Friday morning.',
          translation: 'เที่ยวบินออกเดินทางเวลา 6:45 น. ในเช้าวันศุกร์',
        },
        {
          sentence: 'Cherry blossoms usually bloom in April.',
          translation: 'ดอกซากุระมักจะบานในเดือนเมษายน',
        },
      ],
      cloze: {
        prompt: 'My birthday party is ___ Saturday afternoon.',
        answer: 'on',
        hint: 'บุพบทที่ใช้กับวันในสัปดาห์',
      },
    },
    {
      pattern: 'Prepositions of Place (in / on / at / next to)',
      formula: 'in (ภายในพื้นที่ปิด) | on (บนพื้นผิว) | at (จุด/ตำแหน่งเฉพาะ)',
      meaning: 'บุพบทบอกสถานที่และตำแหน่ง · Place & position prepositions',
      explanation:
        'ใช้ in เมื่ออยู่ภายในกรอบหรือพื้นที่ (in a box, in Tokyo), on เมื่อสัมผัสพื้นผิว (on the table, on the wall), at เมื่อระบุจุดนัดพบหรือสถานที่ทำกิจกรรม (at the bus stop, at home)',
      examples: [
        {
          sentence: 'Your keys are on the kitchen counter next to the kettle.',
          translation: 'กุญแจของคุณอยู่บนเคาน์เตอร์ครัวข้างกาน้ำร้อน',
        },
        {
          sentence: 'Let us meet at the main entrance of the mall.',
          translation: 'เรามาเจอกันที่ทางเข้าหลักของห้างสรรพสินค้ากันเถอะ',
        },
      ],
      cloze: {
        prompt: 'Put the cold milk back ___ the refrigerator.',
        answer: 'in',
        hint: 'อยู่ภายในตู้เย็น (พื้นที่ปิด)',
      },
    },
    {
      pattern: 'Can / Can\'t (Ability & Polite Requests)',
      formula: 'S + can / can\'t + V1 (bare infinitive) | Can + S + V1?',
      meaning: 'สามารถ / ทำไม่ได้ และใช้ขอร้องอย่างสุภาพ · Ability, permission & requests',
      explanation:
        'can เป็น modal verb จึงไม่ผันตามประธาน (ไม่เติม -s) และตามด้วยกริยาช่อง 1 รูปเดิมเสมอ ใช้บอกความสามารถ ขออนุญาต หรือขอความช่วยเหลือแบบเป็นกันเอง',
      examples: [
        {
          sentence: 'Mina can speak three languages fluently.',
          translation: 'มินะสามารถพูดได้สามภาษาอย่างคล่องแคล่ว',
        },
        {
          sentence: 'Can you pass me the salt, please?',
          translation: 'ช่วยส่งเกลือให้ฉันหน่อยได้ไหมครับ',
        },
      ],
      cloze: {
        prompt: 'I am sorry, I ___ swim very well.',
        answer: "can't",
        hint: 'รูปปฏิเสธของ can (ว่ายน้ำไม่เก่ง)',
      },
    },
    {
      pattern: 'Past Simple of "be" (was / were)',
      formula: 'I/He/She/It was | You/We/They were',
      meaning: 'กริยา "เป็น อยู่ คือ" ในอดีต · Past states and locations',
      explanation:
        'ใช้บอกสภาพ ความรู้สึก หรือสถานที่ในอดีตที่จบลงแล้ว รูปปฏิเสธคือ wasn\'t / weren\'t และรูปคำถามสลับ was/were ไว้หน้าประธานโดยไม่ต้องใช้ did',
      examples: [
        {
          sentence: 'The weather was cool and windy yesterday.',
          translation: 'เมื่อวานนี้อากาศเย็นและมีลมแรง',
        },
        {
          sentence: 'Were you tired after the long hike?',
          translation: 'คุณเหนื่อยไหมหลังจากเดินป่าไกลขนาดนั้น',
        },
      ],
      cloze: {
        prompt: 'All the shops ___ closed last Sunday.',
        answer: 'were',
        hint: 'รูปอดีตของ are สำหรับประธานพหูพจน์ All the shops',
      },
    },
    {
      pattern: 'Past Simple (V2 / did)',
      formula: 'S + V2 (-ed or irregular) | Negative: S + didn\'t + V1 | Did + S + V1?',
      meaning: 'อดีตกาลธรรมดา — เหตุการณ์ที่เกิดและจบแล้วในอดีต · Completed past actions',
      explanation:
        'ใช้เล่าเหตุการณ์ที่เกิดขึ้นและสิ้นสุดแล้วในอดีต มักมีคำบอกเวลาชัดเจน เช่น yesterday, last week, two days ago ระวังว่าเมื่อใช้ did / didn\'t กริยาหลักต้องกลับเป็นช่อง 1 เสมอ',
      examples: [
        {
          sentence: 'We visited Kyoto and ate fresh ramen last autumn.',
          translation: 'ฤดูใบไม้ร่วงปีที่แล้วเราไปเที่ยวเกียวโตและกินราเมนสดใหม่',
        },
        {
          sentence: 'Did he finish his report before five?',
          translation: 'เขาทำรายงานเสร็จก่อนห้าโมงไหม',
        },
      ],
      cloze: {
        prompt: 'She ___ not see my message until this morning.',
        answer: 'did',
        hint: 'กริยาช่วยสร้างประโยคปฏิเสธใน Past Simple',
      },
    },
    {
      pattern: 'Countable vs Uncountable (some / any)',
      formula: 'some (บอกเล่า / เสนอให้) | any (ปฏิเสธ / คำถาม) + Plural or Uncountable N',
      meaning: 'คำนามนับได้-นับไม่ได้ กับ some และ any · Quantifying with some and any',
      explanation:
        'ใช้ some ในประโยคบอกเล่าและการเสนอ/ขออย่างสุภาพ (Would you like some tea?) ใช้ any ในประโยคปฏิเสธและคำถามทั่วไป คำนามนับไม่ได้เช่น water, rice, advice ไม่เติม -s',
      examples: [
        {
          sentence: 'There is some fresh bread on the table.',
          translation: 'มีขนมปังสดใหม่อยู่บ้างบนโต๊ะ',
        },
        {
          sentence: 'We do not have any sugar left for baking.',
          translation: 'เราไม่มีน้ำตาลเหลือสำหรับทำขนมเลย',
        },
      ],
      cloze: {
        prompt: 'Do you have ___ questions about the schedule?',
        answer: 'any',
        hint: 'ใช้ในประโยคคำถามกับคำนามพหูพจน์',
      },
    },
    {
      pattern: 'How much / How many',
      formula: 'How many + Plural Countable N | How much + Uncountable N / Price',
      meaning: 'ถามจำนวนและราคา ("มากแค่ไหน / กี่...") · Asking about quantity and price',
      explanation:
        'ใช้ How many ถามจำนวนคำนามนับได้พหูพจน์ (How many apples) และใช้ How much ถามปริมาณคำนามนับไม่ได้ (How much water) หรือถามราคา (How much is this jacket?)',
      examples: [
        {
          sentence: 'How many cups of coffee do you drink a day?',
          translation: 'คุณดื่มกาแฟวันละกี่แก้ว',
        },
        {
          sentence: 'How much time do we have before boarding?',
          translation: 'เรามีเวลาอีกเท่าไรก่อนขึ้นเครื่อง',
        },
      ],
      cloze: {
        prompt: 'How ___ luggage are you taking on the train?',
        answer: 'much',
        hint: 'luggage เป็นคำนามนับไม่ได้ (uncountable)',
      },
    },
    {
      pattern: 'Imperatives (Commands & Instructions)',
      formula: 'V1 (Base verb) + ... | Negative: Don\'t + V1 + ...',
      meaning: 'ประโยคคำสั่ง คำแนะนำ และข้อห้าม · Giving instructions, advice & warnings',
      explanation:
        'ขึ้นต้นด้วยกริยาช่อง 1 ทันทีโดยละประธาน you ไว้ในฐานที่เข้าใจ เติม please เพื่อความสุภาพ และใช้ Don\'t + V1 สำหรับข้อห้ามหรือคำเตือน',
      examples: [
        {
          sentence: 'Turn left at the traffic light and walk two blocks.',
          translation: 'เลี้ยวซ้ายที่ไฟแดงแล้วเดินไปอีกสองช่วงตึก',
        },
        {
          sentence: 'Please do not touch the paintings in the gallery.',
          translation: 'กรุณาอย่าสัมผัสภาพวาดในหอศิลป์',
        },
      ],
      cloze: {
        prompt: '___ forget to bring your passport tomorrow.',
        answer: "Don't",
        hint: 'ประโยคเตือนแบบปฏิเสธ (อย่าลืม...)',
      },
    },
  ],

  'en-a2': [
    {
      pattern: 'Be going to (Plans & Evidence)',
      formula: 'S + am / is / are + going to + V1',
      meaning: 'ตั้งใจจะ / กำลังจะ (แผนการที่คิดไว้แล้วหรือคาดการณ์จากหลักฐาน) · Future plans & evidence-based predictions',
      explanation:
        'ใช้พูดถึงแผนการหรือความตั้งใจที่ตัดสินใจไว้ก่อนพูดแล้ว และใช้คาดการณ์อนาคตอันใกล้เมื่อเห็นหลักฐานชัดเจนอยู่ตรงหน้า เช่น เมฆดำกำลังมา -> It\'s going to rain.',
      examples: [
        {
          sentence: 'We are going to renovate our kitchen next month.',
          translation: 'เดือนหน้าเราวางแผนจะปรับปรุงห้องครัวใหม่',
        },
        {
          sentence: 'Look at those dark clouds—it is going to pour soon.',
          translation: 'ดูเมฆดำพวกนั้นสิ ฝนกำลังจะตกหนักในไม่ช้าแน่',
        },
      ],
      cloze: {
        prompt: 'She is ___ to start her new job on Monday.',
        answer: 'going',
        hint: 'โครงสร้าง be going to + V1',
      },
    },
    {
      pattern: 'Will / Won\'t (Decisions & Promises)',
      formula: 'S + will / won\'t + V1',
      meaning: 'จะ... (ตัดสินใจทันที สัญญา เสนอช่วย หรือคาดเดา) · Instant decisions, promises & predictions',
      explanation:
        'ใช้เมื่อตัดสินใจในวินาทีที่พูด (I\'ll answer the phone), ให้คำสัญญา (I won\'t tell anyone), เสนอความช่วยเหลือ หรือคาดเดาอนาคตจากความคิดเห็นส่วนตัว',
      examples: [
        {
          sentence: 'That bag looks heavy; I will carry it for you.',
          translation: 'กระเป๋าใบนั้นดูหนักนะ เดี๋ยวฉันถือให้เอง',
        },
        {
          sentence: 'I promise I will not be late for the interview.',
          translation: 'ฉันสัญญาว่าจะไม่ไปสัมภาษณ์สาย',
        },
      ],
      cloze: {
        prompt: 'Wait here—I ___ bring you a glass of water.',
        answer: 'will',
        hint: 'เสนอความช่วยเหลือทันทีขณะพูด',
      },
    },
    {
      pattern: 'Past Continuous vs Past Simple',
      formula: 'While + S + was/were + V-ing, S + V2 | S + was/were + V-ing when S + V2',
      meaning: 'เหตุการณ์ที่กำลังดำเนินในอดีตแล้วมีอีกเหตุการณ์แทรก · Interrupted background actions in the past',
      explanation:
        'ใช้ Past Continuous (was/were + V-ing) เล่าฉากหลังหรือเหตุการณ์ที่กำลังทำต่อเนื่องอยู่ และใช้ Past Simple (V2) สำหรับเหตุการณ์สั้นๆ ที่เข้ามาแทรกกลางคัน',
      examples: [
        {
          sentence: 'I was walking home when it suddenly started to hail.',
          translation: 'ฉันกำลังเดินกลับบ้านอยู่ตอนที่ลูกเห็บตกลงมาอย่างกะทันหัน',
        },
        {
          sentence: 'While they were cooking dinner, the power went out.',
          translation: 'ขณะที่พวกเขากำลังทำอาหารเย็น ไฟก็ดับลง',
        },
      ],
      cloze: {
        prompt: 'She ___ reading a book when the phone rang.',
        answer: 'was',
        hint: 'Past Continuous ประธานเอกพจน์ She',
      },
    },
    {
      pattern: 'Present Perfect Simple (Experience)',
      formula: 'S + have / has + V3 (past participle)',
      meaning: 'เคย / ได้ทำไปแล้ว (ประสบการณ์ชีวิตและผลที่ส่งถึงปัจจุบัน) · Life experiences & recent results',
      explanation:
        'ใช้พูดถึงประสบการณ์ในชีวิตโดยไม่ระบุเวลาที่เกิดแน่ชัด (มักใช้คู่กับ ever, never, before) หรือเหตุการณ์ที่เพิ่งจบลงและยังมีผลต่อเนื่องมาถึงตอนนี้',
      examples: [
        {
          sentence: 'Have you ever tried making sushi from scratch?',
          translation: 'คุณเคยลองทำซูชิเองตั้งแต่ต้นไหม',
        },
        {
          sentence: 'He has never been to Europe, but he hopes to go soon.',
          translation: 'เขาไม่เคยไปยุโรปเลย แต่เขาหวังว่าจะได้ไปเร็วๆ นี้',
        },
      ],
      cloze: {
        prompt: 'I have never ___ such a breathtaking sunset.',
        answer: 'seen',
        hint: 'ช่อง 3 (V3) ของกริยา see',
      },
    },
    {
      pattern: 'Comparatives (-er than / more ... than)',
      formula: 'Short adj + -er + than | more + Long adj + than',
      meaning: 'การเปรียบเทียบขั้นกว่า · Comparing two people or things',
      explanation:
        'คำคุณศัพท์สั้น 1 พยางค์เติม -er (faster, taller) คำ 2 พยางค์ลงท้าย -y เปลี่ยนเป็น -ier (easier) คำยาว 2–3 พยางค์ขึ้นไปใช้ more + adj ส่วนคำพิเศษคือ good → better, bad → worse, far → farther/further',
      examples: [
        {
          sentence: 'Taking the express train is faster than driving during rush hour.',
          translation: 'การนั่งรถไฟด่วนเร็วกว่าการขับรถในช่วงชั่วโมงเร่งด่วน',
        },
        {
          sentence: 'This armchair is much more comfortable than the wooden bench.',
          translation: 'เก้าอี้นวมตัวนี้นั่งสบายกว่าม้านั่งไม้มาก',
        },
      ],
      cloze: {
        prompt: 'Today is much ___ than yesterday.',
        answer: 'colder',
        hint: 'ขั้นกว่าของคำคุณศัพท์สั้น cold',
      },
    },
    {
      pattern: 'Superlatives (the -est / the most ...)',
      formula: 'the + Short adj-est | the most + Long adj (+ in / of ...)',
      meaning: 'การเปรียบเทียบขั้นสูงสุด ("...ที่สุด") · Identifying the extreme in a group',
      explanation:
        'ใช้เปรียบเทียบตั้งแต่ 3 สิ่งขึ้นไป ต้องมี the นำหน้าเสมอ คำสั้นเติม -est คำยาวใช้ the most + adj รูปพิเศษคือ the best, the worst, the farthest/furthest',
      examples: [
        {
          sentence: 'That noodle stall serves the best broth in the neighborhood.',
          translation: 'ร้านก๋วยเตี๋ยวร้านนั้นเสิร์ฟน้ำซุปที่อร่อยที่สุดในย่านนี้',
        },
        {
          sentence: 'It was the most exciting match of the entire season.',
          translation: 'มันเป็นการแข่งขันที่น่าตื่นเต้นที่สุดของทั้งฤดูกาล',
        },
      ],
      cloze: {
        prompt: 'Mount Everest is the ___ mountain in the world.',
        answer: 'highest',
        hint: 'ขั้นสูงสุดของคำคุณศัพท์ high',
      },
    },
    {
      pattern: 'Should / Shouldn\'t (Advice)',
      formula: 'S + should / shouldn\'t + V1',
      meaning: 'ควรจะ / ไม่ควรจะ (ให้คำแนะนำหรือแสดงความเห็น) · Giving advice and recommendations',
      explanation:
        'ใช้ให้คำแนะนำที่นุ่มนวลกว่า must แสดงสิ่งที่เหมาะสมหรือเป็นประโยชน์ โดยตามด้วยกริยาช่อง 1 ไม่ผันรูป',
      examples: [
        {
          sentence: 'You should back up your photos before updating your phone.',
          translation: 'คุณควรสำรองรูปภาพไว้ก่อนอัปเดตโทรศัพท์นะ',
        },
        {
          sentence: 'He shouldn\'t drink espresso right before bedtime.',
          translation: 'เขาไม่ควรดื่มเอสเพรสโซก่อนเวลานอนทันที',
        },
      ],
      cloze: {
        prompt: 'You look exhausted; you ___ take a short break.',
        answer: 'should',
        hint: 'คำกริยาช่วยเพื่อให้คำแนะนำว่า "ควรจะ"',
      },
    },
    {
      pattern: 'Have to / Must / Mustn\'t',
      formula: 'S + must / have to + V1 | Prohibition: S + mustn\'t + V1 | No need: don\'t have to + V1',
      meaning: 'ความจำเป็น กฎระเบียบ และข้อห้าม · Obligation, prohibition & lack of necessity',
      explanation:
        'must และ have to ต่างแปลว่า "ต้อง" แต่ในรูปปฏิเสธความหมายต่างกันมาก: mustn\'t แปลว่า "ห้ามทำเด็ดขาด" ส่วน don\'t have to แปลว่า "ไม่จำเป็นต้องทำ (ทำก็ได้ไม่ทำก็ได้)"',
      examples: [
        {
          sentence: 'Passengers mustn\'t leave their bags unattended in the terminal.',
          translation: 'ผู้โดยสารห้ามวางกระเป๋าทิ้งไว้โดยไม่มีคนดูแลในอาคารผู้โดยสาร',
        },
        {
          sentence: 'You don\'t have to wear a tie on Casual Fridays.',
          translation: 'คุณไม่จำเป็นต้องผูกเนกไทในวันศุกร์แต่งกายสบายๆ',
        },
      ],
      cloze: {
        prompt: 'Entrance is free today, so you don\'t ___ to buy a ticket.',
        answer: 'have',
        hint: 'โครงสร้าง don\'t ___ to (ไม่จำเป็นต้อง)',
      },
    },
    {
      pattern: 'Too / Enough',
      formula: 'too + Adj/Adv (+ to V1) | Adj/Adv + enough | enough + Noun',
      meaning: 'มากเกินไป / เพียงพอ · Expressing excess and sufficiency',
      explanation:
        'too วางหน้าคำคุณศัพท์/กริยาวิเศษณ์เพื่อสื่อความหมายเชิงลบว่า "เกินพอดี" ส่วน enough วาง "หลัง" คำคุณศัพท์ (warm enough) แต่ "หน้า" คำนาม (enough money)',
      examples: [
        {
          sentence: 'The soup is too spicy for the children to eat.',
          translation: 'ซุปนี้เผ็ดเกินไปสำหรับเด็กๆ ที่จะกิน',
        },
        {
          sentence: 'Do we have enough chairs for all the guests?',
          translation: 'เรามีเก้าอี้เพียงพอสำหรับแขกทุกคนไหม',
        },
      ],
      cloze: {
        prompt: 'The suitcase is not big ___ to hold my winter coat.',
        answer: 'enough',
        hint: 'วางหลังคำคุณศัพท์ big เพื่อบอกว่า "เพียงพอ"',
      },
    },
    {
      pattern: 'Adverbs of Frequency & Word Order',
      formula: 'S + always/usually/often/sometimes/rarely/never + Main V | S + be + Adverb',
      meaning: 'กริยาวิเศษณ์บอกความถี่และตำแหน่งในประโยค · Frequency adverbs & placement',
      explanation:
        'คำบอกความถี่วาง "หน้า" กริยาหลัก (I rarely eat fast food) แต่ต้องวาง "หลัง" กริยา to be (She is always punctual) และวางหลังกริยาช่วยตัวแรก (I have never seen it)',
      examples: [
        {
          sentence: 'Our manager is always calm under pressure.',
          translation: 'ผู้จัดการของเราใจเย็นเสมอแม้อยู่ภายใต้ความกดดัน',
        },
        {
          sentence: 'They rarely go out on weekday evenings.',
          translation: 'พวกเขาไม่ค่อยออกไปข้างนอกในตอนเย็นวันธรรมดา',
        },
      ],
      cloze: {
        prompt: 'Ken ___ forgets his umbrella when it rains.',
        answer: 'never',
        hint: 'วางหน้ากริยาหลัก forgets เพื่อบอกว่า "ไม่เคย"',
      },
    },
    {
      pattern: 'Verb + Gerund (V-ing) vs to-Infinitive',
      formula: 'enjoy / finish / avoid + V-ing | decide / hope / want / plan + to V1',
      meaning: 'กริยาที่ตามด้วย V-ing เทียบกับ to + V1 · Common verb patterns',
      explanation:
        'กริยาบางกลุ่มต้องตามด้วย Gerund (enjoy, mind, suggest, finish, avoid) ขณะที่อีกกลุ่มต้องตามด้วย to-Infinitive (decide, promise, hope, expect, learn, refuse) ควรจำคู่กับกริยาหลัก',
      examples: [
        {
          sentence: 'She enjoys sketching buildings while traveling.',
          translation: 'เธอสนุกกับการสเก็ตช์ภาพอาคารระหว่างเดินทาง',
        },
        {
          sentence: 'We decided to postpone the picnic until next weekend.',
          translation: 'เราตัดสินใจเลื่อนการปิกนิกไปเป็นสุดสัปดาห์หน้า',
        },
      ],
      cloze: {
        prompt: 'Please avoid ___ loud phone calls in the quiet car.',
        answer: 'making',
        hint: 'avoid ตามด้วย V-ing (make -> ?)',
      },
    },
    {
      pattern: 'Quantifiers (a few / a little / much / many)',
      formula: 'a few / many + Plural Countable | a little / much + Uncountable',
      meaning: 'คำบอกปริมาณสำหรับนามนับได้และนับไม่ได้ · Expressing small & large quantities',
      explanation:
        'a few (สองสามชิ้น) และ many ใช้กับนามนับได้พหูพจน์ ส่วน a little (เล็กน้อย) และ much ใช้กับนามนับไม่ได้ หากไม่มี a (few / little) จะสื่อความหมายเชิงลบว่า "แทบไม่มีเลย"',
      examples: [
        {
          sentence: 'Only a few seats remained near the back of the theater.',
          translation: 'เหลือที่นั่งอยู่เพียงไม่กี่ที่แถวด้านหลังโรงละคร',
        },
        {
          sentence: 'Add a little lemon juice to brighten the sauce.',
          translation: 'เติมน้ำมะนาวลงไปเล็กน้อยเพื่อให้รสซอสสดชื่นขึ้น',
        },
      ],
      cloze: {
        prompt: 'We still have a ___ minutes before the show starts.',
        answer: 'few',
        hint: 'minutes เป็นคำนามนับได้พหูพจน์ (a ___)',
      },
    },
    {
      pattern: 'First Conditional (Real Future)',
      formula: 'If + S + Present Simple, S + will / can / may + V1',
      meaning: 'ประโยคเงื่อนไขแบบที่ 1 — เงื่อนไขที่เป็นไปได้จริงในอนาคต · Likely future conditions',
      explanation:
        'ใช้กับสถานการณ์ที่มีโอกาสเกิดขึ้นจริงในอนาคต ข้อควรระวังสำคัญคือในอนุประโยค If ต้องใช้ Present Simple ห้ามใช้ will (ใช้ If it rains ไม่ใช่ If it will rain)',
      examples: [
        {
          sentence: 'If you leave now, you will catch the earlier ferry.',
          translation: 'ถ้าคุณออกตอนนี้ คุณจะทันเรือเฟอร์รีรอบก่อนหน้า',
        },
        {
          sentence: 'We will eat indoors if the wind gets too strong.',
          translation: 'เราจะกินข้าวข้างในถ้าลมแรงเกินไป',
        },
      ],
      cloze: {
        prompt: 'If she ___ hard, she will pass the certification exam.',
        answer: 'studies',
        hint: 'ในประโยค If ของ First Conditional ใช้ Present Simple (study + ประธาน she)',
      },
    },
    {
      pattern: 'Zero Conditional (General Truths)',
      formula: 'If / When + S + Present Simple, S + Present Simple',
      meaning: 'ประโยคเงื่อนไขแบบที่ 0 — ความจริงที่เป็นกฎตายตัว · Scientific facts & automatic results',
      explanation:
        'ใช้กล่าวถึงกฎธรรมชาติ ข้อเท็จจริงทางวิทยาศาสตร์ หรือผลลัพธ์ที่เกิดขึ้นเป็นประจำทุกครั้งเมื่อเงื่อนไขเป็นจริง ทั้งสองฝั่งใช้ Present Simple',
      examples: [
        {
          sentence: 'If you heat ice to zero degrees Celsius, it melts.',
          translation: 'ถ้าคุณให้ความร้อนน้ำแข็งถึงศูนย์องศาเซลเซียส มันจะละลาย',
        },
        {
          sentence: 'Plants die if they do not get enough sunlight.',
          translation: 'ต้นไม้จะตายถ้าไม่ได้รับแสงแดดเพียงพอ',
        },
      ],
      cloze: {
        prompt: 'If you mix blue and yellow paint, you ___ green.',
        answer: 'get',
        hint: 'Zero Conditional ใช้ Present Simple ทั้งสองฝั่ง',
      },
    },
  ],

  'en-b1': [
    {
      pattern: 'Present Perfect (for / since / already / yet)',
      formula: 'S + have/has + V3 + for (ระยะเวลา) / since (จุดเริ่มต้น)',
      meaning: 'เหตุการณ์ที่เริ่มในอดีตและต่อเนื่องถึงปัจจุบัน · Duration & completion up to now',
      explanation:
        'ใช้ for กับช่วงเวลา (for five years, for two weeks) และ since กับจุดเริ่มเวลา (since 2021, since Monday) ส่วน already (แล้ว) ใช้ในบอกเล่า และ yet (หรือยัง/ยังไม่) ใช้ในคำถามและปฏิเสธ',
      examples: [
        {
          sentence: 'She has lived in Osaka since 2020.',
          translation: 'เธออาศัยอยู่ในโอซาก้ามาตั้งแต่ปี 2020',
        },
        {
          sentence: 'Have you submitted the application form yet?',
          translation: 'คุณส่งแบบฟอร์มสมัครไปแล้วหรือยัง',
        },
      ],
      cloze: {
        prompt: 'We have worked together ___ more than six years.',
        answer: 'for',
        hint: 'ตามด้วยช่วงระยะเวลา (more than six years)',
      },
    },
    {
      pattern: 'Present Perfect Continuous',
      formula: 'S + have / has + been + V-ing',
      meaning: 'ทำต่อเนื่องมาตั้งแต่ในอดีตจนถึงตอนนี้ (เน้นความต่อเนื่อง) · Ongoing actions & visible effects',
      explanation:
        'เน้นกระบวนการหรือความยาวนานของกิจกรรมที่ทำต่อเนื่องมาจนถึงปัจจุบัน หรือกิจกรรมที่เพิ่งหยุดไปแต่ทิ้งร่องรอยชัดเจน เช่น Your hands are covered in flour—have you been baking?',
      examples: [
        {
          sentence: 'It has been raining steadily all afternoon.',
          translation: 'ฝนตกต่อเนื่องมาตลอดทั้งบ่ายแล้ว',
        },
        {
          sentence: 'How long have you been learning Korean?',
          translation: 'คุณเรียนภาษาเกาหลีมานานแค่ไหนแล้ว',
        },
      ],
      cloze: {
        prompt: 'I have ___ waiting at this counter for twenty minutes.',
        answer: 'been',
        hint: 'โครงสร้าง have/has + ___ + V-ing',
      },
    },
    {
      pattern: 'Past Perfect Simple (had + V3)',
      formula: 'S + had + V3 (เกิดก่อน) ... S + V2 (เกิดทีหลัง)',
      meaning: 'อดีตสมบูรณ์ — เหตุการณ์ที่เกิดจบก่อนอีกเหตุการณ์ในอดีต · Earlier past action before another past event',
      explanation:
        'ใช้จัดลำดับเหตุการณ์สองอย่างในอดีตให้ชัดเจน เหตุการณ์ที่เกิดก่อนใช้ had + V3 และเหตุการณ์ที่เกิดตามมาทีหลังใช้ Past Simple (V2) มักพบกับ by the time, before, after, already',
      examples: [
        {
          sentence: 'By the time we reached the cinema, the film had already started.',
          translation: 'กว่าเราจะไปถึงโรงหนัง ภาพยนตร์ก็เริ่มฉายไปแล้ว',
        },
        {
          sentence: 'She realized she had left her badge in the car.',
          translation: 'เธอนึกขึ้นได้ว่าลืมบัตรพนักงานไว้ในรถ',
        },
      ],
      cloze: {
        prompt: 'When I arrived at the station, the last bus ___ already left.',
        answer: 'had',
        hint: 'เหตุการณ์ที่เกิดก่อนหน้าในอดีต (Past Perfect)',
      },
    },
    {
      pattern: 'Used to / Would (Past Habits)',
      formula: 'S + used to + V1 | S + didn\'t use to + V1 | S + would + V1 (action only)',
      meaning: 'เคยทำเป็นประจำในอดีตแต่ปัจจุบันไม่ทำแล้ว · Past habits & discontinued states',
      explanation:
        'used to ใช้ได้ทั้งกับกิจวัตรและสภาพในอดีต (used to live, used to be shy) ส่วน would ใช้เล่ากิจวัตรซ้ำๆ ในอดีตได้เฉพาะกริยาการกระทำเท่านั้น ห้ามใช้ would กับสภาพ (ใช้ would live ไม่ได้)',
      examples: [
        {
          sentence: 'There used to be a bookstore on this corner.',
          translation: 'ตรงหัวมุมนี้เคยมีร้านหนังสือมาก่อน',
        },
        {
          sentence: 'Every summer, my grandfather would tell stories on the porch.',
          translation: 'ทุกฤดูร้อน คุณตาจะเล่านิทานให้ฟังตรงระเบียงบ้าน',
        },
      ],
      cloze: {
        prompt: 'I didn\'t ___ to like black coffee, but now I love it.',
        answer: 'use',
        hint: 'หลัง didn\'t ต้องตัด -d ออกจาก used to',
      },
    },
    {
      pattern: 'Second Conditional (Unreal Present)',
      formula: 'If + S + Past Simple (were), S + would / could / might + V1',
      meaning: 'ประโยคเงื่อนไขแบบที่ 2 — สมมติสิ่งที่ไม่เป็นจริงในปัจจุบัน · Hypothetical present/future situations',
      explanation:
        'ใช้สมมติสถานการณ์ที่ตรงข้ามความจริงตอนนี้หรือมีโอกาสเกิดน้อยมาก แม้ใช้รูปอดีตหลัง If แต่ความหมายคือปัจจุบันหรืออนาคต ในภาษาทางการนิยมใช้ were กับทุกประธาน (If I were you)',
      examples: [
        {
          sentence: 'If I had a larger balcony, I would grow herbs and tomatoes.',
          translation: 'ถ้าฉันมีระเบียงใหญ่กว่านี้ ฉันจะปลูกสมุนไพรกับมะเขือเทศ',
        },
        {
          sentence: 'If I were you, I would compare two more quotes first.',
          translation: 'ถ้าฉันเป็นคุณ ฉันจะเปรียบเทียบใบเสนอราคาอีกสองเจ้าก่อน',
        },
      ],
      cloze: {
        prompt: 'If we lived closer to the office, we ___ walk to work.',
        answer: 'would',
        hint: 'กริยาช่วยในประโยคผลลัพธ์ของ Second Conditional',
      },
    },
    {
      pattern: 'Passive Voice (Present & Past)',
      formula: 'S + am/is/are / was/were + V3 (+ by Agent)',
      meaning: 'ประโยคถูกกระทำ (เน้นผู้รับผลหรือการกระทำมากกว่าผู้ทำ) · Focusing on the action or recipient',
      explanation:
        'ใช้เมื่อไม่ทราบผู้กระทำ ผู้กระทำไม่สำคัญ หรืออยากเน้นผลงาน/กระบวนการในงานเขียนและข่าวสาร ผันเฉพาะกริยา to be ตาม tense ส่วนกริยาหลักเป็น V3 เสมอ',
      examples: [
        {
          sentence: 'Green tea is grown across the hills of Shizuoka.',
          translation: 'ชาเขียวถูกปลูกทั่วเนินเขาในจังหวัดชิซึโอกะ',
        },
        {
          sentence: 'This bridge was designed by a local engineer in 1984.',
          translation: 'สะพานแห่งนี้ออกแบบโดยวิศวกรท้องถิ่นในปี 1984',
        },
      ],
      cloze: {
        prompt: 'The museum was ___ in 1925 after a major fire.',
        answer: 'rebuilt',
        hint: 'V3 ของ rebuild ในประโยค Passive Voice',
      },
    },
    {
      pattern: 'Defining Relative Clauses',
      formula: 'Noun + who (คน) / which (สิ่งของ) / that / where (สถานที่) / whose (เจ้าของ)',
      meaning: 'อนุประโยคขยายนามแบบชี้เฉพาะ · Essential clauses identifying a noun',
      explanation:
        'ใช้ระบุให้ชัดเจนว่าหมายถึงคนหรือสิ่งของชิ้นไหนโดยไม่ใส่เครื่องหมายจุลภาค (comma) สามารถละ who/which/that ได้เมื่อทำหน้าที่เป็นกรรมของอนุประโยค (the book [that] I bought)',
      examples: [
        {
          sentence: 'The colleague who fixed the server saved us hours of work.',
          translation: 'เพื่อนร่วมงานคนที่ซ่อมเซิร์ฟเวอร์ช่วยประหยัดเวลาทำงานของเราไปหลายชั่วโมง',
        },
        {
          sentence: 'That is the café where we first discussed the project.',
          translation: 'นั่นคือคาเฟ่ที่เราคุยเรื่องโปรเจกต์กันเป็นครั้งแรก',
        },
      ],
      cloze: {
        prompt: 'She is the designer ___ portfolio won the national award.',
        answer: 'whose',
        hint: 'คำเชื่อมแสดงความเป็นเจ้าของ (ผลงานของใคร)',
      },
    },
    {
      pattern: 'Reported Speech (Statements)',
      formula: 'S + said (that) / told + O + (that) + Tense Backshift',
      meaning: 'การนำคำพูดผู้อื่นมาเล่าต่อ · Reporting what someone said',
      explanation:
        'เมื่อกริยานำเป็นอดีต (said, told) มักถอย tense ของคำพูดเดิมลงหนึ่งขั้น (am -> was, will -> would, have -> had) และปรับสรรพนามกับคำบอกเวลา (tomorrow -> the next day) ระวัง tell ต้องมีกรรมตามหลังเสมอ',
      examples: [
        {
          sentence: 'Tom said that he was looking for a quieter apartment.',
          translation: 'ทอมบอกว่าเขากำลังมองหาอพาร์ตเมนต์ที่เงียบสงบกว่านี้',
        },
        {
          sentence: 'She told me that she would email the slides by noon.',
          translation: 'เธอบอกฉันว่าเธอจะส่งสไลด์ทางอีเมลภายในเที่ยง',
        },
      ],
      cloze: {
        prompt: 'He ___ me that the flight had been delayed.',
        answer: 'told',
        hint: 'กริยาเล่าต่อที่มีกรรม (me) ตามหลังโดยตรง',
      },
    },
    {
      pattern: 'Present Modals of Deduction',
      formula: 'S + must / might / could / can\'t + V1 (or be + V-ing)',
      meaning: 'การคาดเดาอย่างมีเหตุผลในปัจจุบัน (ต้องใช่แน่ / อาจจะ / เป็นไปไม่ได้) · Logical deduction in the present',
      explanation:
        'must แปลว่า "มั่นใจมากว่าจริง" (ไม่ใช่คำสั่ง), might/may/could แปลว่า "อาจเป็นไปได้", และรูปตรงข้ามของ must ในการคาดเดาคือ can\'t (เป็นไปไม่ได้) ห้ามใช้ mustn\'t เพื่อคาดเดา',
      examples: [
        {
          sentence: 'The lights are on and music is playing; someone must be home.',
          translation: 'ไฟเปิดอยู่และมีเสียงเพลงดัง ต้องมีใครอยู่บ้านแน่ๆ',
        },
        {
          sentence: 'That can\'t be Leo—he is in Singapore this week.',
          translation: 'นั่นไม่มีทางเป็นลีโอได้ สัปดาห์นี้เขาอยู่ที่สิงคโปร์',
        },
      ],
      cloze: {
        prompt: 'You have been driving for eight hours; you ___ be exhausted.',
        answer: 'must',
        hint: 'คาดเดาด้วยความมั่นใจสูงจากหลักฐาน',
      },
    },
    {
      pattern: 'Expressing Purpose (to / in order to / so that)',
      formula: 'to / in order to + V1 | so that + S + can / will / could + V1',
      meaning: 'การบอกจุดประสงค์ ("เพื่อที่จะ...") · Stating goals and reasons for actions',
      explanation:
        'to + V1 และ in order to + V1 ใช้เมื่อประธานของทั้งสองส่วนเป็นคนเดียวกัน (in order to สุภาพและทางการกว่า และทำปฏิเสธเป็น in order not to) ส่วน so that ตามด้วยอนุประโยคเต็มที่มีประธานและ modal',
      examples: [
        {
          sentence: 'She woke up at five in order to beat the morning traffic.',
          translation: 'เธอตื่นตีห้าเพื่อหนีรถติดตอนเช้า',
        },
        {
          sentence: 'I wrote down the address so that we would not get lost.',
          translation: 'ฉันจดที่อยู่ไว้เพื่อที่เราจะได้ไม่หลงทาง',
        },
      ],
      cloze: {
        prompt: 'Speak slowly ___ that everyone in the room can follow.',
        answer: 'so',
        hint: 'โครงสร้าง ___ that + S + can + V1',
      },
    },
    {
      pattern: 'Contrast: although / despite / in spite of',
      formula: 'Although / Even though + S + V | Despite / In spite of + Noun / V-ing',
      meaning: 'คำเชื่อมแสดงความขัดแย้ง ("ถึงแม้ว่า / ทั้งๆ ที่") · Expressing concession and contrast',
      explanation:
        'ความแตกต่างที่ข้อสอบชอบออกบ่อยคือชนิดคำที่ตามหลัง: although และ even though ต้องตามด้วยประโยค (S + V) ส่วน despite และ in spite of ตามด้วยคำนามหรือ V-ing เท่านั้น (ห้ามใส่ of หลัง despite)',
      examples: [
        {
          sentence: 'Although the trail was steep, everyone reached the summit safely.',
          translation: 'แม้เส้นทางจะชัน ทุกคนก็ขึ้นไปถึงยอดเขาได้อย่างปลอดภัย',
        },
        {
          sentence: 'Despite the heavy rain, the outdoor concert went ahead.',
          translation: 'ทั้งๆ ที่ฝนตกหนัก คอนเสิร์ตกลางแจ้งก็ยังคงดำเนินต่อไป',
        },
      ],
      cloze: {
        prompt: '___ feeling nervous, he delivered a clear presentation.',
        answer: 'Despite',
        hint: 'ตามด้วย V-ing (feeling nervous) คำเดียวไม่มี of',
      },
    },
    {
      pattern: 'Question Tags',
      formula: 'Positive statement, negative tag? | Negative statement, positive tag?',
      meaning: 'คำถามหางเสียงเพื่อยืนยันความเข้าใจ ("...ใช่ไหม") · Confirming information',
      explanation:
        'ประโยคหน้าบอกเล่า หางเสียงเป็นปฏิเสธ; ประโยคหน้าปฏิเสธ หางเสียงเป็นบอกเล่า โดยใช้กริยาช่วยและสรรพนามตัวเดียวกับประโยคหน้า ยกเว้น I am -> aren\'t I? และ Let\'s -> shall we?',
      examples: [
        {
          sentence: 'You have met our new lead developer, haven\'t you?',
          translation: 'คุณได้เจอกับหัวหน้าทีมพัฒนาคนใหม่ของเราแล้ว ใช่ไหม',
        },
        {
          sentence: 'She doesn\'t eat shellfish, does she?',
          translation: 'เธอไม่กินอาหารทะเลประเภทหอยปู ใช่ไหม',
        },
      ],
      cloze: {
        prompt: 'It was a memorable trip, ___ it?',
        answer: "wasn't",
        hint: 'ประโยคหน้าเป็นบอกเล่า (was) หางเสียงต้องเป็นปฏิเสธ',
      },
    },
    {
      pattern: 'Be used to / Get used to + V-ing',
      formula: 'S + be used to + N / V-ing (ชินแล้ว) | S + get used to + N / V-ing (กำลังปรับตัวให้ชิน)',
      meaning: 'คุ้นเคยกับ / กำลังปรับตัวให้ชินกับ · Being or becoming accustomed to something',
      explanation:
        'ต่างจาก used to + V1 (เคยทำในอดีต) เพราะในโครงสร้างนี้ to เป็นบุพบท จึงต้องตามด้วยคำนามหรือ V-ing เสมอ be used to คือชินแล้ว ส่วน get used to คือกระบวนการปรับตัว',
      examples: [
        {
          sentence: 'After two winters in Sapporo, he is used to shoveling snow.',
          translation: 'หลังผ่านหน้าหนาวสองปีในซัปโปโร เขาก็ชินกับการตักหิมะแล้ว',
        },
        {
          sentence: 'It took a few weeks to get used to driving on the left.',
          translation: 'ใช้เวลาสองสามสัปดาห์กว่าจะชินกับการขับรถชิดซ้าย',
        },
      ],
      cloze: {
        prompt: 'She is gradually getting used to ___ early for her shift.',
        answer: 'waking',
        hint: 'get used to ตามด้วย V-ing (wake -> ?)',
      },
    },
    {
      pattern: 'Future Continuous (will be + V-ing)',
      formula: 'S + will be + V-ing',
      meaning: 'กำลังจะทำสิ่งนั้นอยู่ ณ เวลาหนึ่งในอนาคต · Actions in progress at a future point',
      explanation:
        'ใช้บรรยายเหตุการณ์ที่จะกำลังดำเนินอยู่ ณ จุดเวลาที่ระบุในอนาคต (เช่น This time tomorrow) และยังใช้ถามแผนการของผู้อื่นอย่างสุภาพโดยไม่ดูเร่งรัด (Will you be using the car tonight?)',
      examples: [
        {
          sentence: 'This time tomorrow, we will be flying over the Pacific.',
          translation: 'เวลานี้ของพรุ่งนี้ พวกเราจะกำลังบินอยู่เหนือมหาสมุทรแปซิฟิก',
        },
        {
          sentence: 'Please don\'t call at eight; I will be putting the kids to bed.',
          translation: 'อย่าเพิ่งโทรมาตอนสองทุ่มนะ ฉันจะกำลังพาลูกๆ เข้านอนอยู่',
        },
      ],
      cloze: {
        prompt: 'At noon on Saturday, they will ___ celebrating their anniversary.',
        answer: 'be',
        hint: 'โครงสร้าง Future Continuous: will + ___ + V-ing',
      },
    },
  ],

  'en-b2': [
    {
      pattern: 'Third Conditional (Unreal Past)',
      formula: 'If + S + had + V3, S + would / could / might + have + V3',
      meaning: 'ประโยคเงื่อนไขแบบที่ 3 — สมมติสิ่งที่ตรงข้ามกับอดีตที่ผ่านมาแล้ว · Imaginary past situations & regrets',
      explanation:
        'ใช้จินตนาการว่าผลลัพธ์ในอดีตจะเปลี่ยนไปอย่างไรหากเกิดอีกอย่างขึ้น มักใช้แสดงความเสียดายหรือโล่งใจ เหตุการณ์จริงจบไปแล้วและแก้ไขไม่ได้',
      examples: [
        {
          sentence: 'If we had booked the seats earlier, we would have paid half the price.',
          translation: 'ถ้าเราจองที่นั่งเร็วกว่านี้ เราคงจ่ายแค่ครึ่งราคาไปแล้ว',
        },
        {
          sentence: 'She might have missed the connection if the guard hadn\'t helped her.',
          translation: 'เธออาจตกเครื่องต่อเที่ยวบินไปแล้วถ้าเจ้าหน้าที่ไม่ได้ช่วยไว้',
        },
      ],
      cloze: {
        prompt: 'If he had checked the map, he wouldn\'t ___ taken the wrong exit.',
        answer: 'have',
        hint: 'โครงสร้าง would/wouldn\'t + ___ + V3',
      },
    },
    {
      pattern: 'Mixed Conditionals',
      formula: 'If + S + had + V3 (อดีต), S + would + V1 (ผลในปัจจุบัน)',
      meaning: 'ประโยคเงื่อนไขแบบผสม — เหตุในอดีตส่งผลถึงปัจจุบัน · Past condition affecting present state',
      explanation:
        'เชื่อมเงื่อนไขที่ไม่จริงในอดีต (Third Conditional) เข้ากับผลลัพธ์ที่ยังคงเห็นอยู่ในปัจจุบัน (Second Conditional) เช่น ถ้าวันนั้นเรียนภาษาญี่ปุ่นไว้ วันนี้คงอ่านออกแล้ว',
      examples: [
        {
          sentence: 'If I had taken that scholarship, I would be living in Berlin now.',
          translation: 'ถ้าตอนนั้นฉันรับทุนนั้นไว้ ตอนนี้ฉันคงอาศัยอยู่ที่เบอร์ลินแล้ว',
        },
        {
          sentence: 'She wouldn\'t feel so stressed today if she had prepared last week.',
          translation: 'วันนี้เธอคงไม่เครียดขนาดนี้ถ้าเตรียมตัวไว้ตั้งแต่สัปดาห์ก่อน',
        },
      ],
      cloze: {
        prompt: 'If they had saved more money, they ___ own a house today.',
        answer: 'would',
        hint: 'ผลลัพธ์ในปัจจุบันของ Mixed Conditional',
      },
    },
    {
      pattern: 'Wish / If only (Present & Past Regrets)',
      formula: 'wish + Past Simple (อยากให้ปัจจุบันต่างไป) | wish + had + V3 (เสียดายอดีต)',
      meaning: 'ปรารถนาให้สิ่งต่างๆ แตกต่างจากความเป็นจริง · Expressing present wishes & past regrets',
      explanation:
        'ใช้ wish / If only + Past Simple เมื่ออยากให้สถานการณ์ปัจจุบันเปลี่ยนไป (I wish I spoke Japanese) และใช้ + had + V3 เมื่อเสียดายเรื่องที่ทำไปแล้วในอดีต ใช้ wish + would สำหรับพฤติกรรมของคนอื่นที่น่ารำคาญ',
      examples: [
        {
          sentence: 'I wish I had more free time to practice photography.',
          translation: 'ฉันอยากมีเวลาว่างมากกว่านี้เพื่อฝึกถ่ายภาพจัง',
        },
        {
          sentence: 'If only we had brought our raincoats on that hike!',
          translation: 'รู้อย่างนี้น่าจะเอาเสื้อกันฝนไปเดินป่าด้วยวันนั้น!',
        },
      ],
      cloze: {
        prompt: 'He wishes he ___ not spoken so harshly during the meeting.',
        answer: 'had',
        hint: 'แสดงความเสียดายต่อการกระทำในอดีต (wish + ___ + V3)',
      },
    },
    {
      pattern: 'Past Modals (must have / might have / should have)',
      formula: 'S + must / might / can\'t / should + have + V3',
      meaning: 'คาดเดาเหตุการณ์ในอดีตและตำหนิ/เสียดายในอดีต · Past deduction & criticism',
      explanation:
        'must have V3 = ต้องเกิดแบบนั้นแน่ๆ, might/could have V3 = อาจจะเคยเกิด, can\'t have V3 = ไม่มีทางเป็นไปได้ในอดีต ส่วน should have V3 แปลว่า "น่าจะทำ (แต่ไม่ได้ทำ)"',
      examples: [
        {
          sentence: 'The streets are soaked; it must have rained heavily overnight.',
          translation: 'ถนนเปียกโชกไปหมด เมื่อคืนฝนต้องตกหนักมากแน่ๆ',
        },
        {
          sentence: 'You should have told me about the deadline sooner.',
          translation: 'คุณน่าจะบอกฉันเรื่องกำหนดส่งให้เร็วกว่านี้นะ',
        },
      ],
      cloze: {
        prompt: 'I can\'t find my glasses; I might ___ left them at the café.',
        answer: 'have',
        hint: 'Past Modal: might + ___ + V3',
      },
    },
    {
      pattern: 'Non-Defining Relative Clauses',
      formula: 'Noun, who / which / whose / where ..., Main V',
      meaning: 'อนุประโยคขยายนามแบบให้ข้อมูลเสริม (มีจุลภาคคั่น) · Extra non-essential information',
      explanation:
        'ให้ข้อมูลเพิ่มเติมที่ตัดออกแล้วประโยคหลักยังคงสมบูรณ์ ต้องมีเครื่องหมาย comma คั่นหน้า-หลัง ห้ามใช้ that แทน who/which และห้ามละคำเชื่อม สามารถใช้ , which ขยายทั้งประโยคข้างหน้าได้ด้วย',
      examples: [
        {
          sentence: 'Kyoto, which was Japan\'s imperial capital, attracts millions of visitors.',
          translation: 'เกียวโตซึ่งเคยเป็นเมืองหลวงของจักรวรรดิญี่ปุ่นดึงดูดนักท่องเที่ยวหลายล้านคน',
        },
        {
          sentence: 'He finished the marathon in three hours, which amazed everyone.',
          translation: 'เขาวิ่งมาราธอนจบในสามชั่วโมง ซึ่งทำให้ทุกคนประหลาดใจมาก',
        },
      ],
      cloze: {
        prompt: 'My uncle, ___ runs a bakery in Chiang Mai, taught me this recipe.',
        answer: 'who',
        hint: 'Non-defining clause ขยายคน (ห้ามใช้ that)',
      },
    },
    {
      pattern: 'Causative: have / get something done',
      formula: 'S + have / get + Object + V3',
      meaning: 'ให้ช่างหรือผู้อื่นทำให้ (หรือประสบเหตุที่ถูกกระทำ) · Arranging a service or experiencing an event',
      explanation:
        'ใช้เมื่อเราไม่ได้ลงมือทำเองแต่จ้างหรือให้ผู้เชี่ยวชาญทำให้ (cut hair, repair car, translate document) get เป็นกันเองกว่า have และยังใช้เล่าเหตุการณ์ไม่พึงประสงค์ได้ด้วย (had his bike stolen)',
      examples: [
        {
          sentence: 'We need to have the air conditioner serviced before summer.',
          translation: 'เราต้องเรียกช่างมาล้างและตรวจเช็กแอร์ก่อนหน้าร้อน',
        },
        {
          sentence: 'She got her passport renewed in just three days.',
          translation: 'เธอไปทำเรื่องต่ออายุหนังสือเดินทางเสร็จภายในสามวันเท่านั้น',
        },
      ],
      cloze: {
        prompt: 'I am going to have my suit ___ before the wedding.',
        answer: 'cleaned',
        hint: 'โครงสร้าง have + Object + V3 (clean -> ?)',
      },
    },
    {
      pattern: 'Future Perfect (will have + V3)',
      formula: 'S + will have + V3 (+ by + Future Time)',
      meaning: 'จะทำเสร็จสิ้นสมบูรณ์แล้วก่อนจุดเวลาหนึ่งในอนาคต · Completed actions before a future deadline',
      explanation:
        'มองย้อนกลับมาจากจุดเวลาในอนาคตเพื่อบอกว่าสิ่งนั้นจะเสร็จสมบูรณ์แล้ว มักใช้คู่กับ by next month, by the time + Present Simple, by 2030',
      examples: [
        {
          sentence: 'By next Friday, the team will have completed all user tests.',
          translation: 'ภายในวันศุกร์หน้า ทีมงานจะทดสอบผู้ใช้ครบทั้งหมดแล้ว',
        },
        {
          sentence: 'Will you have finished reading the novel before book club?',
          translation: 'คุณจะอ่านนิยายเล่มนั้นจบก่อนถึงวันชมรมหนังสือไหม',
        },
      ],
      cloze: {
        prompt: 'By the end of this year, she will ___ saved enough for a deposit.',
        answer: 'have',
        hint: 'โครงสร้าง Future Perfect: will + ___ + V3',
      },
    },
    {
      pattern: 'Passive Reporting Structures',
      formula: 'It is said/believed that + Clause | S + is/are believed to + V1 / have V3',
      meaning: 'โครงสร้างรายงานความเชื่อหรือข่าวลืออย่างเป็นทางการ · Formal impersonal reporting',
      explanation:
        'พบบ่อยในข่าว บทความวิชาการ และรายงาน โดยไม่ระบุแหล่งข่าวตรงๆ หากเหตุการณ์เกิดก่อนเวลาที่รายงานให้ใช้ perfect infinitive (to have + V3)',
      examples: [
        {
          sentence: 'It is widely believed that sleep quality affects long-term memory.',
          translation: 'เป็นที่เชื่อกันอย่างกว้างขวางว่าคุณภาพการนอนส่งผลต่อความจำระยะยาว',
        },
        {
          sentence: 'The ancient temple is thought to have been built in the ninth century.',
          translation: 'เชื่อกันว่าวัดโบราณแห่งนี้ถูกสร้างขึ้นในศตวรรษที่เก้า',
        },
      ],
      cloze: {
        prompt: 'The new battery is expected ___ last twice as long.',
        answer: 'to',
        hint: 'โครงสร้าง S + is expected ___ + V1',
      },
    },
    {
      pattern: 'Participle Clauses (V-ing / V3)',
      formula: 'V-ing (กระทำเอง) / V3 (ถูกกระทำ) ..., Main S + V',
      meaning: 'อนุประโยคลดรูปด้วย Participle เพื่อความกระชับ · Concise adverbial & relative clauses',
      explanation:
        'ช่วยลดรูปประโยคที่ซ้ำประธานให้กระชับและสละสลวยขึ้น ใช้ V-ing เมื่อประธานหลักเป็นผู้กระทำ และใช้ V3 เมื่อประธานหลักเป็นผู้ถูกกระทำ ข้อควรระวังคือประธานของทั้งสองส่วนต้องเป็นตัวเดียวกัน',
      examples: [
        {
          sentence: 'Walking along the riverfront, we spotted a small jazz bar.',
          translation: 'ขณะเดินเลียบแม่น้ำ พวกเราก็สังเกตเห็นบาร์แจ๊สเล็กๆ แห่งหนึ่ง',
        },
        {
          sentence: 'Built entirely of cedar wood, the hall smells wonderfully fresh.',
          translation: 'ด้วยความที่สร้างจากไม้ซีดาร์ทั้งหมด หอประชุมจึงมีกลิ่นหอมสดชื่นมาก',
        },
      ],
      cloze: {
        prompt: '___ in 1960, the lighthouse still guides ships safely into port.',
        answer: 'Built',
        hint: 'ประภาคาร "ถูกสร้าง" ใช้ V3 ขึ้นต้นประโยค (build -> ?)',
      },
    },
    {
      pattern: 'Cleft Sentences for Emphasis',
      formula: 'It is/was + [Focus] + that/who + ... | What + S + V + is/was + [Focus]',
      meaning: 'ประโยคเน้นส่วนสำคัญ (It-cleft & What-cleft) · Highlighting key information',
      explanation:
        'ใช้ดึงความสนใจของผู้ฟังไปยังข้อมูลที่ต้องการเน้นเป็นพิเศษ เช่น เน้นบุคคล เวลา สาเหตุ หรือสิ่งที่ต้องการจริง ๆ ช่วยให้การพูดและเขียนโต้แย้งมีน้ำหนักมากขึ้น',
      examples: [
        {
          sentence: 'It was her calm attitude that kept the whole team focused.',
          translation: 'ทัศนคติที่ใจเย็นของเธอนั่นแหละที่ทำให้ทั้งทีมมีสมาธิ',
        },
        {
          sentence: 'What I appreciate most about this app is its clean layout.',
          translation: 'สิ่งที่ฉันชื่นชอบที่สุดในแอปนี้คือการจัดวางที่สะอาดตา',
        },
      ],
      cloze: {
        prompt: '___ we really need right now is a clear priority list.',
        answer: 'What',
        hint: 'โครงสร้าง What-cleft สำหรับเน้นสิ่งที่ต้องการ',
      },
    },
    {
      pattern: 'Had better / Would rather',
      formula: 'S + had better (not) + V1 | S + would rather (not) + V1 (than V1)',
      meaning: 'ควรรีบทำไม่งั้นจะเกิดผลเสีย / อยากเลือกทำมากกว่า · Urgent advice & personal preference',
      explanation:
        'had better (\'d better) ใช้เตือนอย่างจริงจังว่าถ้าไม่ทำจะเกิดปัญหา (ไม่ใช่เรื่องอดีต) ส่วน would rather (\'d rather) ใช้บอกความชอบหรือทางเลือกที่ต้องการมากกว่า หากมีประธานอื่นตามหลัง would rather ให้ใช้ Past Simple (I\'d rather you didn\'t smoke)',
      examples: [
        {
          sentence: 'We had better leave now, or we will miss the last ferry.',
          translation: 'เรารีบออกตอนนี้ดีกว่า ไม่งั้นจะตกเรือเฟอร์รีรอบสุดท้าย',
        },
        {
          sentence: 'I would rather cook at home than wait an hour for a table.',
          translation: 'ฉันยอมทำกับข้าวกินเองที่บ้านดีกว่ารอโต๊ะตั้งหนึ่งชั่วโมง',
        },
      ],
      cloze: {
        prompt: 'You had ___ not forget to attach the signed contract.',
        answer: 'better',
        hint: 'โครงสร้างคำเตือนเร่งด่วน had ___ (not) + V1',
      },
    },
    {
      pattern: 'Gerund vs Infinitive (Meaning Change)',
      formula: 'remember/forget/stop/try + V-ing (อดีต/หยุดทำ/ลองดู) vs + to V1 (หน้าที่/หยุดเพื่อ/พยายาม)',
      meaning: 'กริยาที่เปลี่ยนความหมายเมื่อตามด้วย V-ing หรือ to V1 · Verbs changing meaning by complement',
      explanation:
        'stop smoking = เลิกสูบ, stop to smoke = หยุดเดินเพื่อแวะสูบ; remember locking = จำได้ว่าล็อกแล้ว, remember to lock = อย่าลืมไปล็อก; try adding salt = ลองเติมเกลือดู, try to lift = พยายามยก',
      examples: [
        {
          sentence: 'She stopped to buy a bottle of water halfway up the trail.',
          translation: 'เธอหยุดพักระหว่างทางขึ้นเขาเพื่อซื้อน้ำหนึ่งขวด',
        },
        {
          sentence: 'I clearly remember locking the balcony door before we left.',
          translation: 'ฉันจำได้ชัดเจนว่าได้ล็อกประตูระเบียงแล้วก่อนเราออกมา',
        },
      ],
      cloze: {
        prompt: 'Please remember ___ turn off the oven when the timer rings.',
        answer: 'to',
        hint: 'เตือนไม่ให้ลืมทำสิ่งที่จะเกิดขึ้น (remember ___ V1)',
      },
    },
    {
      pattern: 'Reporting Verbs (suggest / deny / advise)',
      formula: 'suggest/deny/admit + V-ing | advise/remind/warn + O + to V1 | apologize for + V-ing',
      meaning: 'กริยารายงานคำพูดที่มีโครงสร้างเฉพาะ · Specific verb patterns in indirect speech',
      explanation:
        'แทนที่จะใช้ said ซ้ำๆ ภาษาอังกฤษระดับกลาง-สูงใช้กริยาที่สื่อน้ำเสียงชัด เช่น suggest, deny, insist, advise, warn โดยแต่ละตัวมีโครงสร้างตามหลังเฉพาะ (ระวัง: suggest ห้ามตามด้วย O + to V1)',
      examples: [
        {
          sentence: 'The guide advised us to bring waterproof shoes for the canyon.',
          translation: 'ไกด์แนะนำให้พวกเราเตรียมรองเท้ากันน้ำสำหรับเดินหุบเขา',
        },
        {
          sentence: 'He apologized for arriving twenty minutes behind schedule.',
          translation: 'เขาขอโทษที่มาถึงช้ากว่ากำหนดยี่สิบนาที',
        },
      ],
      cloze: {
        prompt: 'Maria suggested ___ a table by the window for lunch.',
        answer: 'booking',
        hint: 'suggest ตามด้วย V-ing (book -> ?)',
      },
    },
    {
      pattern: 'Condition & Result Linkers (unless / provided that)',
      formula: 'unless (= if not) | provided that / as long as (= only if) + Present Simple',
      meaning: 'คำเชื่อมเงื่อนไขขั้นสูง ("เว้นแต่ว่า / ตราบใดที่ / โดยมีเงื่อนไขว่า") · Precise conditional connectors',
      explanation:
        'unless มีความหมายปฏิเสธในตัว (= if ... not) จึงไม่ใช้คู่กับปฏิเสธซ้ำซ้อน ส่วน provided that และ as long as ใช้กำหนดเงื่อนไขที่เข้มงวดและชัดเจนกว่า if ธรรมดา',
      examples: [
        {
          sentence: 'We cannot ship the order unless the billing address is confirmed.',
          translation: 'เราไม่สามารถจัดส่งสินค้าได้เว้นแต่จะมีการยืนยันที่อยู่ออกบิลแล้ว',
        },
        {
          sentence: 'You may borrow my camera as long as you handle it carefully.',
          translation: 'คุณยืมกล้องของฉันได้ตราบใดที่คุณใช้งานอย่างระมัดระวัง',
        },
      ],
      cloze: {
        prompt: 'The outdoor market will stay open ___ a storm hits the coast.',
        answer: 'unless',
        hint: 'แปลว่า "เว้นแต่ว่า" (= if not)',
      },
    },
  ],

  'en-c1': [
    {
      pattern: 'Negative & Restrictive Inversion',
      formula: 'Never / Rarely / Seldom / Not only / Only after + Aux + S + Main V',
      meaning: 'การกลับลำดับคำหลังคำปฏิเสธหรือจำกัดเพื่อเน้นย้ำ · Emphatic subject-auxiliary inversion',
      explanation:
        'เมื่อยกคำวิเศษณ์เชิงปฏิเสธหรือจำกัด (Never, Seldom, Not only, No sooner ... than, Under no circumstances) มาขึ้นต้นประโยค ต้องสลับกริยาช่วยมาไว้หน้าประธานเหมือนประโยคคำถามเพื่อสร้างน้ำหนักแบบภาษาทางการและวรรณกรรม',
      examples: [
        {
          sentence: 'Never have I witnessed such remarkable teamwork under pressure.',
          translation: 'ฉันไม่เคยเห็นการทำงานเป็นทีมที่น่าทึ่งภายใต้ความกดดันขนาดนี้มาก่อน',
        },
        {
          sentence: 'Not only did she lead the research, but she also authored the policy brief.',
          translation: 'เธอไม่เพียงแต่เป็นผู้นำการวิจัย แต่ยังเป็นผู้เขียนสรุปเชิงนโยบายอีกด้วย',
        },
      ],
      cloze: {
        prompt: 'Rarely ___ we encounter a solution that is both simple and durable.',
        answer: 'do',
        hint: 'กริยาช่วย Present Simple ที่สลับมาหน้าประธาน we หลัง Rarely',
      },
    },
    {
      pattern: 'Inverted Conditionals (Had / Should / Were)',
      formula: 'Should + S + V1 (Type 1) | Were + S + to V1 (Type 2) | Had + S + V3 (Type 3)',
      meaning: 'ประโยคเงื่อนไขแบบละ If ด้วยการกลับลำดับคำ · Formal conditional inversion',
      explanation:
        'พบบ่อยในจดหมายธุรกิจ สัญญา และงานเขียนเชิงวิชาการ โดยตัด If ออกแล้วดึง Should, Were หรือ Had มาขึ้นต้นประโยค หากเป็นปฏิเสธวาง not หลังประธาน (Had he not intervened...) โดยห้ามย่อรูปเป็น Hadn\'t',
      examples: [
        {
          sentence: 'Should you require any further documentation, please contact our office.',
          translation: 'หากท่านต้องการเอกสารเพิ่มเติมประการใด กรุณาติดต่อสำนักงานของเรา',
        },
        {
          sentence: 'Had the engineers noticed the flaw earlier, the recall would have been avoided.',
          translation: 'หากวิศวกรสังเกตเห็นข้อบกพร่องเร็วกว่านี้ การเรียกคืนสินค้าคงหลีกเลี่ยงได้',
        },
      ],
      cloze: {
        prompt: '___ I to accept the transfer, my commute would double.',
        answer: 'Were',
        hint: 'Inverted Second Conditional: ___ + S + to V1',
      },
    },
    {
      pattern: 'Mandative Subjunctive Mood',
      formula: 'insist / recommend / demand / essential / vital + that + S + Base V (or not + Base V)',
      meaning: 'มาลาสมมติในภาษาทางการ (ใช้กริยารูปเดิมไม่ผัน) · Formal subjunctive after demands & urgency',
      explanation:
        'หลังคำกริยาหรือคำคุณศัพท์ที่แสดงข้อเรียกร้อง คำแนะนำ หรือความจำเป็นเร่งด่วน ใช้กริยาช่อง 1 รูปเดิม (base form) กับทุกประธานโดยไม่เติม -s และใช้ be แทน is/are รวมทั้งทำปฏิเสธด้วย not + Base V',
      examples: [
        {
          sentence: 'The committee recommended that every applicant submit a written sample.',
          translation: 'คณะกรรมการแนะนำให้ผู้สมัครทุกคนส่งตัวอย่างงานเขียน',
        },
        {
          sentence: 'It is imperative that the laboratory remain sterile at all times.',
          translation: 'เป็นเรื่องจำเป็นอย่างยิ่งที่ห้องปฏิบัติการจะต้องปลอดเชื้อตลอดเวลา',
        },
      ],
      cloze: {
        prompt: 'The lawyer insisted that the clause ___ revised before signing.',
        answer: 'be',
        hint: 'Passive subjunctive: that + S + ___ + V3',
      },
    },
    {
      pattern: 'Fronting & Prepositional Inversion',
      formula: 'Little did S know | On no account + Aux + S + V | Place Phrase + V + S',
      meaning: 'การย้ายส่วนขยายขึ้นต้นประโยคเพื่อจังหวะและการเน้น · Fronting for narrative or formal impact',
      explanation:
        'ใช้สร้างความเร้าใจในงานเล่าเรื่องหรือเน้นข้อห้ามเด็ดขาดในภาษาทางการ เช่น Little did they realize, Only when + clause + aux + S + V หรือการยกวลีบอกสถานที่ขึ้นต้นแล้วตามด้วยกริยา-ประธาน (At the summit stood a stone shrine)',
      examples: [
        {
          sentence: 'Little did they realize how much the city would transform in a decade.',
          translation: 'พวกเขาแทบไม่รู้เลยว่าเมืองนี้จะเปลี่ยนแปลงไปมากเพียงใดในหนึ่งทศวรรษ',
        },
        {
          sentence: 'On no account should confidential client files be stored on personal drives.',
          translation: 'ไม่ว่ากรณีใดๆ ห้ามเก็บไฟล์ความลับของลูกค้าไว้ในไดรฟ์ส่วนตัว',
        },
      ],
      cloze: {
        prompt: 'Only when the lights dimmed ___ the audience fall silent.',
        answer: 'did',
        hint: 'การกลับลำดับคำในอนุประโยคหลักหลัง Only when (Past Simple)',
      },
    },
    {
      pattern: 'Perfect Participle & Absolute Clauses',
      formula: 'Having + V3, S + V | [Noun + Participle/Adj], S + V',
      meaning: 'อนุประโยค Participle แสดงลำดับก่อนหลังและโครงสร้างอิสระ · Sequential & nominative absolute clauses',
      explanation:
        'Having + V3 เน้นว่าเหตุการณ์แรกเสร็จสมบูรณ์ก่อนเหตุการณ์หลัก ส่วน Nominative Absolute มีประธานของตัวเองแยกจากประโยคหลัก (Weather permitting, All things considered) ให้เสียงกระชับแบบงานเขียนระดับสูง',
      examples: [
        {
          sentence: 'Having analyzed the quarterly figures, the board revised its forecast.',
          translation: 'เมื่อวิเคราะห์ตัวเลขรายไตรมาสเสร็จแล้ว คณะกรรมการจึงปรับประมาณการใหม่',
        },
        {
          sentence: 'Weather permitting, the observatory will host a stargazing night.',
          translation: 'หากสภาพอากาศเอื้ออำนวย หอดูดาวจะจัดกิจกรรมดูดาวตอนกลางคืน',
        },
      ],
      cloze: {
        prompt: '___ spent a decade abroad, she adapted effortlessly to the new branch.',
        answer: 'Having',
        hint: 'Perfect Participle: ___ + V3 เพื่อบอกว่าเกิดเสร็จก่อน',
      },
    },
    {
      pattern: 'Advanced Concession (Much as / Albeit / Try as)',
      formula: 'Much as + S + V | Adj/Adv + as/though + S + V | albeit + Adj/Phrase',
      meaning: 'การแสดงความขัดแย้งอย่างประณีตในระดับสูง · Nuanced concession structures',
      explanation:
        'Much as (= Although very much) ใช้กับกริยาแสดงความรู้สึก เช่น admire, appreciate; รูป Adj + as + S + V (Exhausted as they were) ให้จังหวะกระชับ ส่วน albeit (= even though) ใช้กับวลีสั้นๆ โดยไม่ตามด้วยประโยคเต็ม',
      examples: [
        {
          sentence: 'Much as I admire his ambition, the timeline feels unrealistic.',
          translation: 'แม้ฉันจะชื่นชมความทะเยอทะยานของเขามาก แต่กรอบเวลานี้ดูไม่สมจริงนัก',
        },
        {
          sentence: 'The prototype performed reliably, albeit at a slightly slower speed.',
          translation: 'ต้นแบบทำงานได้อย่างน่าเชื่อถือ แม้จะมีความเร็วช้าลงเล็กน้อยก็ตาม',
        },
      ],
      cloze: {
        prompt: 'Try ___ she might, she could not recall the exact quotation.',
        answer: 'as',
        hint: 'สำนวนการยอมรับเชิงขัดแย้ง: Try ___ + S + might',
      },
    },
    {
      pattern: 'Advanced Modals (needn\'t have / might as well)',
      formula: 'needn\'t have + V3 (ทำไปแล้วโดยไม่จำเป็น) | might as well + V1 (ทำไปเลยก็ได้)',
      meaning: 'เฉดความหมายละเอียดของ Modal ในอดีตและคำแนะนำ · Subtle modal nuances',
      explanation:
        'needn\'t have V3 ต่างจาก didn\'t need to V1 ตรงที่ needn\'t have แปลว่า "ทำไปแล้วแต่เพิ่งรู้ว่าไม่จำเป็นต้องทำ" ส่วน might as well ใช้แนะนำสิ่งที่เป็นทางเลือกที่สมเหตุสมผลที่สุดในสถานการณ์นั้น',
      examples: [
        {
          sentence: 'You needn\'t have rushed—the presentation was pushed back an hour.',
          translation: 'คุณไม่จำเป็นต้องรีบขนาดนั้นเลย การนำเสนอถูกเลื่อนออกไปหนึ่งชั่วโมงแล้ว',
        },
        {
          sentence: 'Since the train is delayed, we might as well grab a coffee here.',
          translation: 'ในเมื่อรถไฟล่าช้า เราก็แวะจิบกาแฟตรงนี้ไปเลยละกัน',
        },
      ],
      cloze: {
        prompt: 'We brought three umbrellas, which we ___ have packed because it stayed sunny.',
        answer: "needn't",
        hint: 'แพ็กไปแล้วแต่ไม่ได้ใช้ (___ have + V3)',
      },
    },
    {
      pattern: 'Ellipsis & Substitution (do so / neither / ones)',
      formula: 'do so (แทนวลีกริยาก่อนหน้า) | so / neither + Aux + S | one / ones',
      meaning: 'การละคำและใช้คำแทนเพื่อหลีกเลี่ยงการใช้คำซ้ำ · Cohesion through ellipsis & substitution',
      explanation:
        'การเขียนระดับ C1 หลีกเลี่ยงการทวนกริยาวลีเดิมซ้ำๆ โดยใช้ do so (ทางการ), so/not หลัง think/hope/suppose และละคำซ้ำหลัง to (I wanted to join, but I wasn\'t able to)',
      examples: [
        {
          sentence: 'Several firms pledged to cut emissions, yet few have actually done so.',
          translation: 'หลายบริษัทให้คำมั่นว่าจะลดการปล่อยก๊าซ แต่มีเพียงไม่กี่แห่งที่ทำจริง',
        },
        {
          sentence: 'She did not attend the gala, nor did any of her partners.',
          translation: 'เธอไม่ได้เข้าร่วมงานกาล่า และหุ้นส่วนของเธอก็ไม่มีใครไปเช่นกัน',
        },
      ],
      cloze: {
        prompt: 'Applicants wishing to withdraw may ___ so before the final review.',
        answer: 'do',
        hint: 'คำแทนกริยาวลีก่อนหน้าแบบทางการ (___ so)',
      },
    },
    {
      pattern: 'Whatever / Whoever / However / No matter',
      formula: 'Whatever / Whoever / However (+ Adj/Adv) + S + V | No matter + Wh- + S + V',
      meaning: 'ไม่ว่าอะไร / ไม่ว่าใคร / ไม่ว่าจะมากแค่ไหน · Universal concessive clauses',
      explanation:
        'ใช้สร้างประโยคเงื่อนไขแบบเปิดกว้างว่าผลลัพธ์จะยังคงเดิมไม่ว่าจะเกิดอะไรขึ้น ระวังโครงสร้าง However ต้องตามด้วยคำคุณศัพท์หรือกริยาวิเศษณ์ทันที (However complex the issue may seem)',
      examples: [
        {
          sentence: 'However daunting the task may appear, break it into manageable milestones.',
          translation: 'ไม่ว่างานจะดูน่าหวั่นใจเพียงใด จงแบ่งมันออกเป็นเป้าหมายย่อยที่จัดการได้',
        },
        {
          sentence: 'No matter how busy her schedule gets, she never skips her morning run.',
          translation: 'ไม่ว่าตารางงานของเธอจะยุ่งแค่ไหน เธอไม่เคยข้ามการวิ่งตอนเช้าเลย',
        },
      ],
      cloze: {
        prompt: '___ difficult the negotiations become, both sides want a fair settlement.',
        answer: 'However',
        hint: 'ตามด้วยคำคุณศัพท์ difficult (= No matter how)',
      },
    },
    {
      pattern: 'Passive Gerunds & Passive Infinitives',
      formula: 'being + V3 | to be + V3 | to have been + V3',
      meaning: 'รูปถูกกระทำใน Gerund และ Infinitive · Passive verb complements',
      explanation:
        'ใช้เมื่อกรรมหรือประธานของกริยาหลักตกเป็นผู้ถูกกระทำในกริยาตัวที่สอง เช่น enjoy being praised, expect to be notified, seem to have been overlooked',
      examples: [
        {
          sentence: 'Nobody enjoys being interrupted in the middle of a thought.',
          translation: 'ไม่มีใครชอบการถูกขัดจังหวะกลางคันตอนกำลังคิด',
        },
        {
          sentence: 'Two crucial invoices appear to have been misplaced during the move.',
          translation: 'ใบแจ้งหนี้สำคัญสองฉบับดูเหมือนจะวางผิดที่ไประหว่างการย้ายสำนักงาน',
        },
      ],
      cloze: {
        prompt: 'The manuscript deserves ___ be published in a peer-reviewed journal.',
        answer: 'to',
        hint: 'Passive infinitive หลัง deserve: ___ be + V3',
      },
    },
    {
      pattern: 'Unreal Past (It\'s high time / As if / Suppose)',
      formula: 'It\'s (high/about) time + S + V2 | as if / as though + V2 / had V3',
      meaning: 'การใช้รูปอดีตเพื่อสื่อความสมมติหรือความเร่งด่วนในปัจจุบัน · Subjunctive-like unreal past',
      explanation:
        'It\'s high time + S + Past Simple แปลว่า "ถึงเวลาแล้วที่ควรทำเสียที (ทำช้าเกินไปแล้ว)" ส่วน as if / as though ตามด้วย Past Simple หรือ Past Perfect เมื่อเปรียบเทียบกับสิ่งที่ไม่เป็นจริง',
      examples: [
        {
          sentence: 'It is high time the city invested in safer cycling lanes.',
          translation: 'ถึงเวลาแล้วที่เมืองควรลงทุนสร้างเลนจักรยานที่ปลอดภัยกว่านี้เสียที',
        },
        {
          sentence: 'He spoke about the island as though he had grown up there.',
          translation: 'เขาเล่าเรื่องเกาะนั้นราวกับว่าเขาเติบโตที่นั่นมาตั้งแต่เด็ก',
        },
      ],
      cloze: {
        prompt: 'It is about time we ___ our legacy software to a modern stack.',
        answer: 'migrated',
        hint: 'หลัง It is about time + S ใช้ Past Simple (migrate -> ?)',
      },
    },
    {
      pattern: 'Academic Discourse Markers',
      formula: 'Conversely, ... | Insofar as + Clause | Be that as it may, ... | Notwithstanding + N',
      meaning: 'คำเชื่อมระดับวิชาการเพื่อความเชื่อมโยงและตรรกะ · Cohesion markers for formal writing',
      explanation:
        'ช่วยจัดระเบียบข้อโต้แย้งระดับสูง: Conversely (ในทางกลับกัน), Insofar as (ในขอบเขตเท่าที่), Be that as it may (แม้จะเป็นเช่นนั้นก็ตาม), Notwithstanding (ทั้งๆ ที่มี/แม้จะมี)',
      examples: [
        {
          sentence: 'Insofar as the survey reflects urban voters, its findings are compelling.',
          translation: 'ในขอบเขตเท่าที่ผลสำรวจสะท้อนผู้มีสิทธิเลือกตั้งในเมือง ข้อค้นพบถือว่าน่าเชื่อถือมาก',
        },
        {
          sentence: 'The initial costs are steep; be that as it may, long-term savings outweigh them.',
          translation: 'ต้นทุนเริ่มต้นค่อนข้างสูง แต่ถึงกระนั้น การประหยัดระยะยาวก็คุ้มค่ากว่ามาก',
        },
      ],
      cloze: {
        prompt: 'Urban density lowers transit costs; ___, it can strain housing supply.',
        answer: 'conversely',
        hint: 'คำเชื่อมแสดงมุมกลับตรงกันข้าม ("ในทางกลับกัน")',
      },
    },
    {
      pattern: 'Formal Preposition + Relative Pronoun',
      formula: 'Noun + in which / to whom / by which / of which + Clause',
      meaning: 'บุพบทวางหน้าคำเชื่อมประโยคในภาษาทางการ · Formal relative clauses with fronted prepositions',
      explanation:
        'แทนการวางบุพบทไว้ท้ายประโยคแบบภาษาพูด (the method we rely on) งานเขียนทางการจะยกบุพบทมาวางหน้า which หรือ whom (the method on which we rely) ข้อควรจำคือห้ามใช้ that หลังบุพบท',
      examples: [
        {
          sentence: 'The framework on which this study relies has been validated globally.',
          translation: 'กรอบแนวคิดที่การศึกษานี้อ้างอิงได้รับการตรวจสอบความถูกต้องในระดับสากลแล้ว',
        },
        {
          sentence: 'She thanked the mentors to whom she owed her early breakthroughs.',
          translation: 'เธอขอบคุณอาจารย์ที่ปรึกษาผู้ซึ่งเธอเป็นหนี้บุญคุณต่อความก้าวหน้าช่วงแรก',
        },
      ],
      cloze: {
        prompt: 'This is the exact mechanism by ___ heat escapes the chamber.',
        answer: 'which',
        hint: 'คำเชื่อมสิ่งของหลังบุพบท by (ห้ามใช้ that)',
      },
    },
    {
      pattern: 'Emphatic Auxiliary & All-Cleft',
      formula: 'S + do/does/did + V1 (เน้นย้ำ) | All (that) + S + V + is/was + (to) V1 / N',
      meaning: 'การใช้ do/did เน้นย้ำและโครงสร้าง All I want is · Rhetorical emphasis & focus',
      explanation:
        'เติม do/does/did หน้ากริยาหลักในประโยคบอกเล่าเพื่อยืนยันหรือโต้แย้งความเข้าใจผิด (I did send the email!) และใช้ All + clause + is เพื่อเน้นว่ามีเพียงสิ่งเดียวเท่านั้นที่สำคัญ',
      examples: [
        {
          sentence: 'Although the schedule was tight, we did complete every audit item.',
          translation: 'แม้ตารางเวลาจะแน่นมาก แต่เราก็ทำรายการตรวจสอบครบทุกข้อจริงๆ',
        },
        {
          sentence: 'All we ask is that feedback be shared constructively and on time.',
          translation: 'สิ่งเดียวที่เราขอคือให้แบ่งปันข้อเสนอแนะอย่างสร้างสรรค์และตรงเวลา',
        },
      ],
      cloze: {
        prompt: 'I know it seems unlikely, but I ___ lock the studio door last night.',
        answer: 'did',
        hint: 'กริยาช่วยเน้นย้ำในประโยคบอกเล่าอดีต (Past Simple)',
      },
    },
  ],
};
