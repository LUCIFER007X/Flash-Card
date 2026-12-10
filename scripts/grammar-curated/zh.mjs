/**
 * Curated HSK 3.0 Lv.1–9 Chinese Grammar Curriculum (77 high-yield grammar points).
 * 11 points per level across zh-hsk1..zh-hsk7 (HSK 7–9).
 */

export const ZH_GRAMMAR_CURRICULUM = {
  'zh-hsk1': [
    {
      pattern: 'A 是 B',
      reading: 'A shì B',
      formula: 'S + 是 + Noun | ปฏิเสธ: S + 不是 + Noun',
      meaning: 'เป็น / คือ (เชื่อมคำนามสองตัว) · Copula "to be" linking nouns',
      explanation:
        'ใช้เชื่อมประธานกับคำนามเพื่อระบุตัวตน อาชีพ หรือสัญชาติ ข้อควรจำสำคัญคือไม่ใช้ 是 เชื่อมหน้าคำคุณศัพท์เดี่ยวๆ (ใช้ 我很忙 ไม่ใช่ 我是忙)',
      examples: [
        {
          sentence: '她是我们的中文老师。',
          reading: 'Tā shì wǒmen de Zhōngwén lǎoshī.',
          translation: 'เธอเป็นครูสอนภาษาจีนของพวกเรา',
        },
        {
          sentence: '我不是日本人，我是泰国人。',
          reading: 'Wǒ bú shì Rìběnrén, wǒ shì Tàiguórén.',
          translation: 'ฉันไม่ใช่คนญี่ปุ่น ฉันเป็นคนไทย',
        },
      ],
      cloze: {
        prompt: '这位先生___我大学时候的同学。',
        answer: '是',
        hint: 'คำกริยาเชื่อมคำนาม ("เป็น/คือ")',
      },
    },
    {
      pattern: '的 (定语)',
      reading: 'de',
      formula: 'ผู้ครอบครอง / ส่วนขยาย + 的 + คำนามหลัก',
      meaning: 'ของ... / ที่... (คำเชื่อมส่วนขยายนาม) · Possessive & attributive particle',
      explanation:
        'วางหน้าคำนามหลักเพื่อบอกความเป็นเจ้าของ (我的书) หรือขยายลักษณะ (很安静的咖啡馆) ในกรณีความสัมพันธ์ใกล้ชิดมากเช่นคนในครอบครัวอาจละ 的 ได้ (我妈妈)',
      examples: [
        {
          sentence: '这是我新买的字典。',
          reading: 'Zhè shì wǒ xīn mǎi de zìdiǎn.',
          translation: 'นี่คือพจนานุกรมที่ฉันเพิ่งซื้อมาใหม่',
        },
        {
          sentence: '桌子上放着一杯很热的茶。',
          reading: 'Zhuōzi shàng fàngzhe yì bēi hěn rè de chá.',
          translation: 'บนโต๊ะมีชาร้อนๆ วางอยู่หนึ่งแก้ว',
        },
      ],
      cloze: {
        prompt: '那辆蓝色___自行车是我哥哥的。',
        answer: '的',
        hint: 'คำช่วยเชื่อมส่วนขยายคำนาม ("ที่/ของ")',
      },
    },
    {
      pattern: '吗 / 呢',
      reading: 'ma / ne',
      formula: 'ประโยคบอกเล่า + 吗？(ถามใช่ไหม) | คำนาม/ประโยค + 呢？(แล้ว...ล่ะ)',
      meaning: 'คำลงท้ายคำถาม "ไหม" และ "ล่ะ" · Question particles ma & ne',
      explanation:
        'เติม 吗 ท้ายประโยคบอกเล่าเพื่อเปลี่ยนเป็นคำถามใช่/ไม่ใช่ทันที ส่วน 呢 ใช้ถามย้อนกลับ ("แล้วคุณล่ะ?" 你呢？) หรือถามหาตำแหน่งสิ่งของ ("มือถือฉันอยู่ไหนล่ะ?" 我的手机呢？)',
      examples: [
        {
          sentence: '你明天下午有时间吗？',
          reading: 'Nǐ míngtiān xiàwǔ yǒu shíjiān ma?',
          translation: 'พรุ่งนี้ตอนบ่ายคุณมีเวลาว่างไหม',
        },
        {
          sentence: '我喜欢喝绿茶，你呢？',
          reading: 'Wǒ xǐhuan hē lǜchá, nǐ ne?',
          translation: 'ฉันชอบดื่มชาเขียว แล้วคุณล่ะ',
        },
      ],
      cloze: {
        prompt: '这家餐厅的菜好吃___？',
        answer: '吗',
        hint: 'คำลงท้ายคำถามใช่/ไม่ใช่ ("ไหม")',
      },
    },
    {
      pattern: '不 vs 没',
      reading: 'bù vs méi',
      formula: '不 + V/Adj (ปัจจุบัน/อนาคต/ความตั้งใจ) | 没(有) + V (อดีต/ยังไม่เกิด/ปฏิเสธ 有)',
      meaning: 'การปฏิเสธด้วย 不 และ 没 · Present/habitual vs past/existence negation',
      explanation:
        '不 ใช้ปฏิเสธนิสัย ความตั้งใจ ปัจจุบัน และคำคุณศัพท์ ส่วน 没(有) ใช้ปฏิเสธเหตุการณ์ในอดีต ("ไม่ได้ทำ") และใช้คู่กับ 有 เสมอ (没有 ห้ามพูด 不有)',
      examples: [
        {
          sentence: '我平时不喝咖啡，只喝温水。',
          reading: 'Wǒ píngshí bù hē kāfēi, zhǐ hē wēnshuǐ.',
          translation: 'ปกติฉันไม่ดื่มกาแฟ ดื่มแต่น้ำอุ่น',
        },
        {
          sentence: '昨天太忙了，我没去看那场电影。',
          reading: 'Zuótiān tài máng le, wǒ méi qù kàn nà chǎng diànyǐng.',
          translation: 'เมื่อวานยุ่งเกินไป ฉันเลยไม่ได้ไปดูหนังเรื่องนั้น',
        },
      ],
      cloze: {
        prompt: '今天早上我起晚了，___吃早饭就出门了。',
        answer: '没',
        hint: 'ปฏิเสธเหตุการณ์ที่ไม่ได้เกิดขึ้นในอดีต',
      },
    },
    {
      pattern: '在 + 地方 + V',
      reading: 'zài + place + V',
      formula: 'S + 在 + สถานที่ (+ กริยา + กรรม)',
      meaning: 'อยู่ที่... / ทำกริยาที่สถานที่... · Location marker "at / in"',
      explanation:
        'จำลำดับคำให้แม่น! ในภาษาจีน "ที่ไหน" ต้องวางไว้ "หน้า" กริยา ต่างจากภาษาไทยและอังกฤษ (ใช้ 我在图书馆看书 ห้ามใช้ 我看书在图书馆)',
      examples: [
        {
          sentence: '我们周末在公园里散步。',
          reading: 'Wǒmen zhōumò zài gōngyuán lǐ sànbù.',
          translation: 'วันหยุดสุดสัปดาห์พวกเราเดินเล่นกันในสวนสาธารณะ',
        },
        {
          sentence: '她在北京的一家科技公司工作。',
          reading: 'Tā zài Běijīng de yì jiā kējì gōngsī gōngzuò.',
          translation: 'เธอทำงานอยู่ที่บริษัทเทคโนโลยีแห่งหนึ่งในปักกิ่ง',
        },
      ],
      cloze: {
        prompt: '弟弟每天晚上都___房间里练习写汉字。',
        answer: '在',
        hint: 'คำบุพบทบอกสถานที่หน้ากริยา ("ที่/ใน")',
      },
    },
    {
      pattern: '有 / 没有',
      reading: 'yǒu / méiyǒu',
      formula: 'คน + 有 + สิ่งของ (มี) | สถานที่ + 有 + สิ่งของ/คน (มี...อยู่)',
      meaning: 'มี / ไม่มี (แสดงความเป็นเจ้าของและการมีอยู่) · Possession & existence',
      explanation:
        'ใช้บอกทั้งความเป็นเจ้าของ (ฉันมีพี่สาวสองคน) และการมีอยู่ในสถานที่ (ข้างหน้ามีสถานีรถไฟใต้ดิน) รูปปฏิเสธต้องใช้ 没有 เสมอ และรูปคำถามใช้ 有没有',
      examples: [
        {
          sentence: '学校对面有一家很便宜的书店。',
          reading: 'Xuéxiào duìmiàn yǒu yì jiā hěn piányi de shūdiàn.',
          translation: 'ตรงข้ามโรงเรียนมีร้านหนังสือราคาประหยัดอยู่ร้านหนึ่ง',
        },
        {
          sentence: '你今天下午有没有课？',
          reading: 'Nǐ jīntiān xiàwǔ yǒu méiyǒu kè?',
          translation: 'บ่ายวันนี้คุณมีเรียนไหม',
        },
      ],
      cloze: {
        prompt: '我包里___带现金，可以用手机付款吗？',
        answer: '没有',
        hint: 'รูปปฏิเสธของ 有 ("ไม่มี")',
      },
    },
    {
      pattern: '数词 + 量词 + 名词',
      reading: 'shùcí + liàngcí + míngcí',
      formula: 'จำนวน / 这 / 那 / 几 + ลักษณนาม (个, 本, 杯, 张...) + คำนาม',
      meaning: 'จำนวน + ลักษณนาม + คำนาม · Number + measure word + noun',
      explanation:
        'ภาษาจีนต้องใส่ลักษณนามคั่นระหว่างตัวเลข (หรือ 这/那/哪) กับคำนามเสมอ และเมื่อใช้เลข 2 หน้าลักษณนามต้องเปลี่ยนจาก 二 เป็น 两 (两本书, 两个人)',
      examples: [
        {
          sentence: '我想买两本中文小说和三支笔。',
          reading: 'Wǒ xiǎng mǎi liǎng běn Zhōngwén xiǎoshuō hé sān zhī bǐ.',
          translation: 'ฉันอยากซื้อนิยายจีนสองเล่มกับปากกาสามด้าม',
        },
        {
          sentence: '请给我来一杯热美式咖啡。',
          reading: 'Qǐng gěi wǒ lái yì bēi rè Měishì kāfēi.',
          translation: 'ขออเมริกาโน่ร้อนหนึ่งแก้วครับ',
        },
      ],
      cloze: {
        prompt: '桌上有三___中文词典。',
        answer: '本',
        hint: 'ลักษณนามสำหรับหนังสือและพจนานุกรม',
      },
    },
    {
      pattern: '想 / 要 / 会 + V',
      reading: 'xiǎng / yào / huì + V',
      formula: 'S + 想 (อยาก) / 要 (จะ/ต้องการ) / 会 (ทำเป็น/จะ) + V',
      meaning: 'อยากจะ / ต้องการจะ / สามารถทำเป็น · Core modal verbs of desire & skill',
      explanation:
        '想 บอกความอยากแบบนุ่มนวล (I would like to), 要 บอกความตั้งใจแน่วแน่หรือความต้องการ (I want / am going to), ส่วน 会 บอกทักษะที่เรียนรู้มา (พูดภาษาจีนเป็น) หรือคาดการณ์อนาคต (明天会下雨)',
      examples: [
        {
          sentence: '今年秋天我想去上海看朋友。',
          reading: 'Jīnnián qiūtiān wǒ xiǎng qù Shànghǎi kàn péngyou.',
          translation: 'ฤดูใบไม้ร่วงปีนี้ฉันอยากไปเยี่ยมเพื่อนที่เซี่ยงไฮ้',
        },
        {
          sentence: '她会做很多道地道的四川菜。',
          reading: 'Tā huì zuò hěn duō dào dìdao de Sìchuān cài.',
          translation: 'เธอทำอาหารเสฉวนต้นตำรับเป็นหลายจานเลย',
        },
      ],
      cloze: {
        prompt: '我弟弟才六岁，就已经___骑自行车了。',
        answer: '会',
        hint: 'กริยาช่วยแสดงทักษะที่เรียนรู้จนทำเป็น',
      },
    },
    {
      pattern: '了 (完成 / 变化)',
      reading: 'le',
      formula: 'V + 了 + กรรม (ทำเสร็จแล้ว) | ประโยค + 了 (เกิดการเปลี่ยนแปลงสภาพ)',
      meaning: 'แล้ว (การกระทำสำเร็จหรือสภาพเปลี่ยนไป) · Completion & change-of-state particle',
      explanation:
        '了 หลังคำกริยาเน้นว่าทำเสร็จสิ้นแล้ว (买了一件衣服) ส่วน 了 ท้ายประโยคเน้นว่าสถานการณ์เปลี่ยนจากเดิม (下雨了 = ฝนตกแล้ว) และห้ามใช้ 了 คู่กับ 没 ในการปฏิเสธ',
      examples: [
        {
          sentence: '我上午给妈妈打了一个电话。',
          reading: 'Wǒ shàngwǔ gěi māma dǎ le yí gè diànhuà.',
          translation: 'เมื่อเช้าฉันโทรหาคุณแม่ไปหนึ่งสาย',
        },
        {
          sentence: '天气变凉了，出门记得穿外套。',
          reading: 'Tiānqì biàn liáng le, chūmén jìde chuān wàitào.',
          translation: 'อากาศเริ่มเย็นลงแล้ว ออกข้างนอกอย่าลืมใส่เสื้อคลุมนะ',
        },
      ],
      cloze: {
        prompt: '昨天晚上我写___两页日记。',
        answer: '了',
        hint: 'คำช่วยหลังกริยาเพื่อบอกว่าทำเสร็จสมบูรณ์แล้ว',
      },
    },
    {
      pattern: '太 + Adj + 了',
      reading: 'tài + Adj + le',
      formula: '太 + คำคุณศัพท์ + 了 | ปฏิเสธ: 不太 + คำคุณศัพท์ (ไม่ค่อย...)',
      meaning: '...เกินไป / ...เหลือเกิน (อุทานชื่นชมหรือบ่น) · Exclamation "too / so very"',
      explanation:
        'ใช้เน้นระดับที่สูงมากได้ทั้งเชิงบวก (太好了 = ดีมากเลย!, 太漂亮了 = สวยเหลือเกิน!) และเชิงลบ (太贵了 = แพงเกินไป!) ส่วนรูปปฏิเสธ 不太 แปลว่า "ไม่ค่อย..." และไม่ต้องใส่ 了',
      examples: [
        {
          sentence: '这里的风景太美了，真想多住几天！',
          reading: 'Zhèlǐ de fēngjǐng tài měi le, zhēn xiǎng duō zhù jǐ tiān!',
          translation: 'วิวที่นี่สวยเหลือเกิน อยากอยู่ต่ออีกสักหลายวันจัง!',
        },
        {
          sentence: '这件大衣有点儿太贵了，我们再看看别的吧。',
          reading: 'Zhè jiàn dàyī yǒudiǎnr tài guì le, wǒmen zài kànkan biéde ba.',
          translation: 'เสื้อโค้ตตัวนี้แพงเกินไปหน่อย เราไปดูตัวอื่นกันต่อเถอะ',
        },
      ],
      cloze: {
        prompt: '今天的考试___简单了，我半小时就写完了。',
        answer: '太',
        hint: 'โครงสร้าง ___ + Adj + 了',
      },
    },
    {
      pattern: 'S + 时间 + 地点 + V',
      reading: 'S + time + place + V',
      formula: 'ประธาน + เวลา + ในสถานที่ (在...) + วิธีการ + กริยา + กรรม',
      meaning: 'ลำดับคำพื้นฐานของประโยคภาษาจีน · Standard Chinese word order',
      explanation:
        'กฎทองของโครงสร้างประโยคจีนคือ "ประธาน -> เวลา -> สถานที่ -> กริยา" (เวลาสามารถวางหน้าประธานก็ได้เพื่อเน้น แต่สถานที่ต้องอยู่หน้ากริยาหลักเสมอ)',
      examples: [
        {
          sentence: '我明天早上八点在地铁口等你。',
          reading: 'Wǒ míngtiān zǎoshang bā diǎn zài dìtiěkǒu děng nǐ.',
          translation: 'พรุ่งนี้แปดโมงเช้าฉันจะรอคุณที่ทางออกรถไฟใต้ดิน',
        },
        {
          sentence: '他每天下班后在健身房锻炼一小时。',
          reading: 'Tā měitiān xiàbān hòu zài jiànshēnfáng duànliàn yì xiǎoshí.',
          translation: 'หลังเลิกงานทุกวันเขาออกกำลังกายที่ฟิตเนสหนึ่งชั่วโมง',
        },
      ],
      cloze: {
        prompt: '我们今天晚上七点___餐厅一起吃晚饭。',
        answer: '在',
        hint: 'วางบุพบทสถานที่หลังเวลาและหน้ากริยา',
      },
    },
  ],

  'zh-hsk2': [
    {
      pattern: '正在 / 在 + V (+ 呢)',
      reading: 'zhèngzài / zài + V (+ ne)',
      formula: 'S + 正在 / 在 + กริยา (+ กรรม) + 呢',
      meaning: 'กำลัง...อยู่ (การกระทำที่ดำเนินอยู่ขณะนี้) · Ongoing progressive action',
      explanation:
        'ใช้บอกเหตุการณ์ที่กำลังดำเนินอยู่ ณ จุดเวลาที่พูด สามารถใช้ 正, 在 หรือ 正在 หน้ากริยา และเติม 呢 ท้ายประโยคเพื่อให้น้ำเสียงนุ่มนวลเป็นธรรมชาติ รูปปฏิเสธคือ 没在 + V',
      examples: [
        {
          sentence: '别打扰他，他正在准备明天的演讲呢。',
          reading: 'Bié dǎrǎo tā, tā zhèngzài zhǔnbèi míngtiān de yǎnjiǎng ne.',
          translation: 'อย่ารบกวนเขานะ เขากำลังเตรียมสุนทรพจน์สำหรับพรุ่งนี้อยู่',
        },
        {
          sentence: '外面正在下大雨，你先在这里等一会儿吧。',
          reading: 'Wàimiàn zhèngzài xià dàyǔ, nǐ xiān zài zhèlǐ děng yíhuìr ba.',
          translation: 'ข้างนอกฝนกำลังตกหนัก คุณรออยู่ที่นี่สักครู่ก่อนนะ',
        },
      ],
      cloze: {
        prompt: '妈妈___厨房里包饺子呢。',
        answer: '正在',
        hint: 'คำวิเศษณ์บอกความต่อเนื่อง ("กำลัง...อยู่")',
      },
    },
    {
      pattern: 'V + 过',
      reading: 'V + guo',
      formula: 'S + V + 过 (+ กรรม) | ปฏิเสธ: 没(有) + V + 过',
      meaning: 'เคย... (ประสบการณ์ในอดีต) · Experiential aspect "have ever done"',
      explanation:
        'ต่างจาก 了 ตรงที่ 过 เน้นว่าเคยมีประสบการณ์นั้นมาก่อนในชีวิตและเหตุการณ์นั้นจบไปนานแล้ว (去过 = เคยไปมาแล้วและกลับมาแล้ว) รูปปฏิเสธยังคง 过 ไว้เสมอ (没去过)',
      examples: [
        {
          sentence: '你吃过正宗的北京烤鸭吗？',
          reading: 'Nǐ chīguo zhèngzōng de Běijīng kǎoyā ma?',
          translation: 'คุณเคยกินเป็ดปักกิ่งต้นตำรับไหม',
        },
        {
          sentence: '我以前学过两年钢琴，现在有点儿忘了。',
          reading: 'Wǒ yǐqián xuéguo liǎng nián gāngqín, xiànzài yǒudiǎnr wàng le.',
          translation: 'เมื่อก่อนฉันเคยเรียนเปียโนสองปี ตอนนี้ลืมไปบ้างแล้ว',
        },
      ],
      cloze: {
        prompt: '这本书我以前读___，内容非常有意思。',
        answer: '过',
        hint: 'คำช่วยหลังกริยาแสดงประสบการณ์ ("เคย")',
      },
    },
    {
      pattern: 'A 比 B + Adj',
      reading: 'A bǐ B + Adj',
      formula: 'A + 比 + B + Adj (+ 一点儿 / 得多 / 具体数字) | ปฏิเสธ: A 没有 B + (这么) Adj',
      meaning: 'A ...กว่า B (ประโยคเปรียบเทียบขั้นกว่า) · Comparative structure "more ... than"',
      explanation:
        'ห้ามใส่ 很 หรือ 非常 หน้าคำคุณศัพท์ในประโยค 比 (ห้ามพูด 比我很高!) หากต้องการบอกว่าต่างกันมากให้วาง 得多 / 多了 ไว้หลังคำคุณศัพท์ หรือวาง 更 ไว้หน้าคำคุณศัพท์',
      examples: [
        {
          sentence: '坐高铁比坐普通火车快得多。',
          reading: 'Zuò gāotiě bǐ zuò pǔtōng huǒchē kuài de duō.',
          translation: 'นั่งรถไฟความเร็วสูงเร็วกว่ารถไฟธรรมดามาก',
        },
        {
          sentence: '今天的气温比昨天低了五度。',
          reading: 'Jīntiān de qìwēn bǐ zuótiān dī le wǔ dù.',
          translation: 'อุณหภูมิวันนี้ต่ำกว่าเมื่อวานห้าองศา',
        },
      ],
      cloze: {
        prompt: '姐姐___我大三岁，她很照顾我。',
        answer: '比',
        hint: 'คำบุพบทเปรียบเทียบขั้นกว่า ("กว่า")',
      },
    },
    {
      pattern: '因为……，所以……',
      reading: 'yīnwèi..., suǒyǐ...',
      formula: '因为 + สาเหตุ，所以 + ผลลัพธ์',
      meaning: 'เพราะว่า... ดังนั้นจึง... · Cause and effect "because ... therefore ..."',
      explanation:
        'ต่างจากภาษาอังกฤษตรงที่ภาษาจีนนิยมใช้ 因为 และ 所以 คู่กันในประโยคเดียวกันได้ตามปกติ หากทั้งสองส่วนมีประธานเดียวกัน ให้วางประธานหน้า 因为 หรือหลัง 因为 ก็ได้',
      examples: [
        {
          sentence: '因为路上堵车，所以我们晚到了十分钟。',
          reading: 'Yīnwèi lùshang dǔchē, suǒyǐ wǒmen wǎn dào le shí fēnzhōng.',
          translation: 'เพราะบนถนนรถติด ดังนั้นพวกเราจึงมาถึงช้าไปสิบนาที',
        },
        {
          sentence: '因为她每天坚持练习口语，所以进步非常快。',
          reading: 'Yīnwèi tā měitiān jiānchí liànxí kǒuyǔ, suǒyǐ jìnbù fēicháng kuài.',
          translation: 'เพราะเธอฝึกพูดอย่างสม่ำเสมอทุกวัน จึงพัฒนาเร็วมาก',
        },
      ],
      cloze: {
        prompt: '因为手机没电了，___我没看到你的消息。',
        answer: '所以',
        hint: 'คำเชื่อมผลลัพธ์ที่คู่กับ 因为',
      },
    },
    {
      pattern: '虽然……，但是……',
      reading: 'suīrán..., dànshì...',
      formula: '虽然 + ข้อเท็จจริง/เงื่อนไข，但是 / 可是 + สิ่งที่ขัดแย้ง',
      meaning: 'ถึงแม้ว่า... แต่ว่า... · Concession "although ... yet ..."',
      explanation:
        'เช่นเดียวกับ 因为……所以…… ภาษาจีนใช้ 虽然 คู่กับ 但是 (หรือ 可是/却) ในประโยคเดียวกันได้เลย เป็นโครงสร้างที่พบบ่อยมากในข้อสอบ HSK ทุกระดับ',
      examples: [
        {
          sentence: '虽然这套房子面积不大，但是采光特别好。',
          reading: 'Suīrán zhè tào fángzi miànjī bú dà, dànshì cǎiguāng tèbié hǎo.',
          translation: 'ถึงแม้ห้องนี้พื้นที่ไม่ใหญ่ แต่แสงธรรมชาติเข้าดีมาก',
        },
        {
          sentence: '他虽然刚来中国半年，但是已经能听懂日常对话了。',
          reading: 'Tā suīrán gāng lái Zhōngguó bàn nián, dànshì yǐjīng néng tīngdǒng rìcháng duìhuà le.',
          translation: 'ถึงแม้เขาจะเพิ่งมาจีนได้ครึ่งปี แต่ก็ฟังบทสนทนาประจำวันรู้เรื่องแล้ว',
        },
      ],
      cloze: {
        prompt: '___外面下着小雪，但是屋子里很暖和。',
        answer: '虽然',
        hint: 'คำเชื่อมแสดงความขัดแย้งที่คู่กับ 但是',
      },
    },
    {
      pattern: '是……的',
      reading: 'shì... de',
      formula: 'S + 是 + [เวลา / สถานที่ / วิธีการ / ผู้กระทำ] + V + 的',
      meaning: 'เน้นรายละเอียด (เวลา สถานที่ วิธีการ) ของเรื่องที่เกิดไปแล้ว · Emphasizing details of a past event',
      explanation:
        'ใช้เมื่อทั้งผู้พูดและผู้ฟังรู้แล้วว่าเหตุการณ์เกิดขึ้นจริง แต่อยากเน้นว่า "เมื่อไร ที่ไหน อย่างไร หรือใครเป็นคนทำ" ส่วนที่ต้องการเน้นจะวางทันทีหลังคำว่า 是',
      examples: [
        {
          sentence: '我们是去年夏天在云南认识的。',
          reading: 'Wǒmen shì qùnián xiàtiān zài Yúnnán rènshi de.',
          translation: 'พวกเรารู้จักกันเมื่อฤดูร้อนปีที่แล้วที่ยูนนาน',
        },
        {
          sentence: '你是坐飞机还是坐高铁来广州的？',
          reading: 'Nǐ shì zuò fēijī háishi zuò gāotiě lái Guǎngzhōu de?',
          translation: 'คุณนั่งเครื่องบินหรือนั่งรถไฟความเร็วสูงมากว่างโจวเหรอ',
        },
      ],
      cloze: {
        prompt: '这幅画___我爷爷年轻的时候画的。',
        answer: '是',
        hint: 'โครงสร้างเน้นผู้กระทำในอดีต ___...的',
      },
    },
    {
      pattern: 'V + 得 + Adj',
      reading: 'V + de + Adj',
      formula: 'S + (V + O) + V + 得 + 很 / 非常 / 不太 + Adj',
      meaning: 'บทเสริมบอกระดับหรือลักษณะของการกระทำ · Complement of degree / manner',
      explanation:
        'ใช้บรรยายว่าทำกริยานั้นได้ดี เร็ว ชัด หรือมากน้อยแค่ไหน หากกริยามีกรรมต้องทวนกริยาอีกครั้งก่อน 得 (เช่น 说汉语说得很流利 หรือย้ายกรรมไว้หน้าสุด 汉语说得很流利)',
      examples: [
        {
          sentence: '他写汉字写得既工整又好看。',
          reading: 'Tā xiě Hànzì xiě de jì gōngzhěng yòu hǎokàn.',
          translation: 'เขาเขียนอักษรจีนได้ทั้งเป็นระเบียบและสวยงาม',
        },
        {
          sentence: '大家起得都很早，七点就出发了。',
          reading: 'Dàjiā qǐ de dōu hěn zǎo, qī diǎn jiù chūfā le.',
          translation: 'ทุกคนตื่นเช้ากันมาก เจ็ดโมงก็ออกเดินทางแล้ว',
        },
      ],
      cloze: {
        prompt: '这道菜你做___真香啊！',
        answer: '得',
        hint: 'คำช่วยคั่นระหว่างกริยากับส่วนขยายระดับการกระทำ',
      },
    },
    {
      pattern: '离 (距离)',
      reading: 'lí',
      formula: 'A + 离 + B + 很近 / 很远 / 有 + ระยะทาง',
      meaning: 'ห่างจาก... (บอกระยะห่างทั้งสถานที่และเวลา) · Distance between two points "away from"',
      explanation:
        'ใช้บอกระยะทางระหว่างสถานที่ A กับ B หรือระยะเวลาที่เหลืออยู่จนถึงกำหนดการ (离考试还有两周 = เหลืออีกสองสัปดาห์จะถึงวันสอบ)',
      examples: [
        {
          sentence: '我家离地铁站很近，走路只要五分钟。',
          reading: 'Wǒ jiā lí dìtiězhàn hěn jìn, zǒulù zhǐ yào wǔ fēnzhōng.',
          translation: 'บ้านฉันอยู่ใกล้สถานีรถไฟใต้ดินมาก เดินแค่ห้านาทีเอง',
        },
        {
          sentence: '离飞机起飞还有不到一个小时。',
          reading: 'Lí fēijī qǐfēi hái yǒu bú dào yí gè xiǎoshí.',
          translation: 'เหลือเวลาอีกไม่ถึงหนึ่งชั่วโมงก่อนเครื่องบินจะออก',
        },
      ],
      cloze: {
        prompt: '机场___市中心大概有三十公里。',
        answer: '离',
        hint: 'คำบุพบทบอกระยะห่างระหว่างสองสถานที่',
      },
    },
    {
      pattern: '快要 / 要……了',
      reading: 'kuàiyào / yào... le',
      formula: 'S + 快要 / 就要 / 快 + V/Adj + 了',
      meaning: 'กำลังจะ...แล้ว / ใกล้จะ...แล้ว · Imminent future "about to"',
      explanation:
        'ใช้บอกเหตุการณ์ที่กำลังจะเกิดขึ้นในอนาคตอันใกล้นี้ ข้อสังเกตสำคัญ: ถ้ามีคำระบุเวลาชัดเจนอยู่ข้างหน้า (เช่น 下个月) ให้ใช้ 就要……了 ห้ามใช้ 快要……了',
      examples: [
        {
          sentence: '天黑了，快要下雨了，快把衣服收进来吧。',
          reading: 'Tiān hēi le, kuàiyào xiàyǔ le, kuài bǎ yīfu shōu jìnlái ba.',
          translation: 'ฟ้ามืดแล้ว ฝนกำลังจะตกแล้ว รีบเก็บผ้าเข้ามาเร็ว',
        },
        {
          sentence: '下个星期我们就要放寒假了。',
          reading: 'Xià gè xīngqī wǒmen jiùyào fàng hánjià le.',
          translation: 'สัปดาห์หน้าพวกเราก็ใกล้จะปิดเทอมฤดูหนาวแล้ว',
        },
      ],
      cloze: {
        prompt: '火车___开了，请大家尽快上车。',
        answer: '快要',
        hint: 'กำลังจะออกแล้ว (___...了)',
      },
    },
    {
      pattern: '从……到……',
      reading: 'cóng... dào...',
      formula: '从 + จุดเริ่มต้น (เวลา/สถานที่) + 到 + จุดสิ้นสุด',
      meaning: 'ตั้งแต่...จนถึง... / จาก...ถึง... · Span of time or distance "from ... to ..."',
      explanation:
        'ใช้ระบุขอบเขตช่วงเวลา ช่วงสถานที่ หรือช่วงลำดับได้อย่างกระชับ สามารถวางหน้ากริยาหรือเป็นประธานของประโยคได้',
      examples: [
        {
          sentence: '图书馆从早上八点到晚上十点都开放。',
          reading: 'Túshūguǎn cóng zǎoshang bā diǎn dào wǎnshang shí diǎn dōu kāifàng.',
          translation: 'ห้องสมุดเปิดให้บริการตั้งแต่แปดโมงเช้าจนถึงสี่ทุ่ม',
        },
        {
          sentence: '从北京到杭州坐高铁大约需要四个半小时。',
          reading: 'Cóng Běijīng dào Hángzhōu zuò gāotiě dàyuē xūyào sì gè bàn xiǎoshí.',
          translation: 'จากปักกิ่งถึงหางโจวนั่งรถไฟความเร็วสูงใช้เวลาประมาณสี่ชั่วโมงครึ่ง',
        },
      ],
      cloze: {
        prompt: '我___周一到周五每天都要上班。',
        answer: '从',
        hint: 'โครงสร้าง ___...到... ("ตั้งแต่...ถึง...")',
      },
    },
    {
      pattern: '每……都……',
      reading: 'měi... dōu...',
      formula: '每 (+ ลักษณนาม) + N + 都 + V/Adj',
      meaning: 'ทุกๆ ...ล้วน... · Universal quantifier "every ... all ..."',
      explanation:
        'เมื่อใช้ 每 ระบุว่าทุกชิ้น/ทุกคน/ทุกวัน ภาษาจีนต้องใส่คำว่า 都 (ล้วน/ทั้งหมด) ไว้หน้ากริยาเพื่อรับความหมายให้ครบถ้วนและเป็นธรรมชาติ',
      examples: [
        {
          sentence: '这里的每一道甜点都很受顾客欢迎。',
          reading: 'Zhèlǐ de měi yí dào tiándiǎn dōu hěn shòu gùkè huānyíng.',
          translation: 'ของหวานทุกจานที่นี่ล้วนได้รับความนิยมจากลูกค้ามาก',
        },
        {
          sentence: '他每个星期天都会去河边慢跑。',
          reading: 'Tā měi gè xīngqītiān dōu huì qù hébiān mànpǎo.',
          translation: 'ทุกวันอาทิตย์เขามักจะไปวิ่งเหยาะๆ ริมแม่น้ำเสมอ',
        },
      ],
      cloze: {
        prompt: '她每天晚上睡前___会复习二十个新词。',
        answer: '都',
        hint: 'คำรับความหมายที่ต้องใช้คู่กับ 每',
      },
    },
  ],

  'zh-hsk3': [
    {
      pattern: '把字句',
      reading: 'bǎ-zìjù',
      formula: 'S + 把 + กรรมเจาะจง + V + ส่วนขยายผลลัพธ์ (了/完/在/给...)',
      meaning: 'ประโยค 把 (เน้นการจัดการกับกรรมจนเกิดผลหรือย้ายตำแหน่ง) · Disposal construction',
      explanation:
        'ใช้เมื่อต้องการเน้นว่าผู้กระทำ "จัดการ" กับกรรมที่ชี้เฉพาะจนเกิดผลลัพธ์หรือเปลี่ยนตำแหน่ง ข้อบังคับคือหลังกริยาต้องมีส่วนขยายเสมอ ห้ามจบด้วยกริยาเปลือยตัวเดียว (เช่น 把书放在桌上 ไม่ใช่ 把书放)',
      examples: [
        {
          sentence: '请你把桌上的资料整理好再下班。',
          reading: 'Qǐng nǐ bǎ zhuōshang de zīliào zhěnglǐ hǎo zài xiàbān.',
          translation: 'ช่วยจัดเอกสารบนโต๊ะให้เรียบร้อยก่อนเลิกงานด้วยนะ',
        },
        {
          sentence: '我不小心把雨伞忘在出租车上了。',
          reading: 'Wǒ bù xiǎoxīn bǎ yǔsǎn wàng zài chūzūchē shàng le.',
          translation: 'ฉันเผลอลืมร่มไว้บนรถแท็กซี่เสียแล้ว',
        },
      ],
      cloze: {
        prompt: '请___窗户关上，外面风太大了。',
        answer: '把',
        hint: 'คำนำหน้ากรรมในโครงสร้างการจัดการ (___ + O + V + 补语)',
      },
    },
    {
      pattern: '被字句',
      reading: 'bèi-zìjù',
      formula: 'ผู้ถูกกระทำ + 被 (+ ผู้กระทำ) + V + ส่วนขยาย (了/完/走...)',
      meaning: 'ประโยคถูกกระทำ ("ถูก... / โดน...") · Passive voice construction',
      explanation:
        'ใช้เน้นผู้ที่ได้รับผลกระทบ (มักเป็นเรื่องไม่พึงประสงค์หรือเหตุการณ์สำคัญ) สามารถละผู้กระทำหลัง 被 ได้ ในภาษาพูดบางครั้งใช้ 叫 หรือ 让 แทน 被 (แต่ต้องระบุผู้กระทำเสมอ)',
      examples: [
        {
          sentence: '我的自行车停在楼下，昨天竟然被人骑走了。',
          reading: 'Wǒ de zìxíngchē tíng zài lóuxià, zuótiān jìngrán bèi rén qízǒu le.',
          translation: 'จักรยานฉันจอดไว้ข้างล่าง เมื่อวานกลับถูกคนขี่เอาไปเฉยเลย',
        },
        {
          sentence: '这个建议很快就被大家一致通过了。',
          reading: 'Zhège jiànyì hěn kuài jiù bèi dàjiā yízhì tōngguò le.',
          translation: 'ข้อเสนอนี้ได้รับมติเห็นชอบอย่างเป็นเอกฉันท์จากทุกคนอย่างรวดเร็ว',
        },
      ],
      cloze: {
        prompt: '蛋糕放在冰箱里，已经___弟弟吃光了。',
        answer: '被',
        hint: 'คำบุพบทประโยคถูกกระทำ ("ถูก/โดน")',
      },
    },
    {
      pattern: 'V + 着',
      reading: 'V + zhe',
      formula: 'V + 着 (คงสภาพอยู่) | V1 + 着 + V2 (ทำ V2 ในสภาพ V1)',
      meaning: 'กำลัง...ค้างสภาพอยู่ / พร้อมกับ... · Continuous state & accompanying manner',
      explanation:
        'ต่างจาก 正在 ตรงที่ 着 เน้น "สภาพที่คงอยู่ต่อเนื่อง" เช่น ประตูเปิดค้างอยู่ (门开着), สวมเสื้อสีแดงอยู่ (穿着红衣服) หรือกิริยาประกอบ (笑着说 = พูดไปยิ้มไป)',
      examples: [
        {
          sentence: '墙上挂着一幅很有意思的油画。',
          reading: 'Qiángshang guàzhe yì fú hěn yǒu yìsi de yóuhuà.',
          translation: 'บนผนังมีภาพสีน้ำมันที่น่าสนใจแขวนอยู่หนึ่งภาพ',
        },
        {
          sentence: '她手里拿着一杯奶茶，笑着向我走过来。',
          reading: 'Tā shǒulǐ názhe yì bēi nǎichá, xiàozhe xiàng wǒ zǒu guòlái.',
          translation: 'ในมือเธอถือชานมหนึ่งแก้ว เดินยิ้มตรงเข้ามาหาฉัน',
        },
      ],
      cloze: {
        prompt: '外面很冷，门还开___呢，快关上吧。',
        answer: '着',
        hint: 'คำช่วยหลังกริยาบอกสภาพที่ค้างอยู่ต่อเนื่อง',
      },
    },
    {
      pattern: '一……就……',
      reading: 'yī... jiù...',
      formula: 'S + 一 + V1，就 + V2 (ทันทีที่...ก็... / พอ...ก็...)',
      meaning: 'พอ...ก็...ทันที / ทันทีที่...ก็... · "As soon as ... then ..."',
      explanation:
        'แสดงเหตุการณ์สองอย่างที่เกิดขึ้นติดกันแทบไม่มีช่วงเว้น หรือเงื่อนไขที่ส่งผลตามมาอัตโนมัติ (เช่น พอถึงหน้าหนาวก็เป็นหวัด, พอถึงบ้านก็รีบอาบน้ำ)',
      examples: [
        {
          sentence: '他一回到家就打开电脑查邮件。',
          reading: 'Tā yì huídào jiā jiù dǎkāi diànnǎo chá yóujiàn.',
          translation: 'พอกลับถึงบ้านเขาก็เปิดคอมพิวเตอร์เช็กอีเมลทันที',
        },
        {
          sentence: '我一喝冰水胃就会不舒服。',
          reading: 'Wǒ yì hē bīngshuǐ wèi jiù huì bù shūfu.',
          translation: 'พอฉันดื่มน้ำเย็นจัดทีไรท้องก็จะไม่สบายทุกที',
        },
      ],
      cloze: {
        prompt: '她一听到这个好消息，___高兴得跳了起来。',
        answer: '就',
        hint: 'คำเชื่อมส่วนหลังของโครงสร้าง 一……___……',
      },
    },
    {
      pattern: '越……越……',
      reading: 'yuè... yuè...',
      formula: '越 + V1/Adj1，越 + V2/Adj2 | 越来越 + Adj/V (ยิ่งนานยิ่ง...)',
      meaning: 'ยิ่ง...ก็ยิ่ง... · Correlative degree "the more ..., the more ..."',
      explanation:
        'แสดงความเปลี่ยนแปลงที่ทวีระดับตามกันไป หากเปลี่ยนไปตามกาลเวลาโดยมีปัจจัยเดียวให้ใช้ 越来越 + Adj (例如：中文说得越来越流利)',
      examples: [
        {
          sentence: '雨越下越大，我们还是先打车回去吧。',
          reading: 'Yǔ yuè xià yuè dà, wǒmen háishi xiān dǎchē huíqù ba.',
          translation: 'ฝนยิ่งตกยิ่งหนัก พวกเรานั่งแท็กซี่กลับกันก่อนดีกว่า',
        },
        {
          sentence: '你越紧张，就越容易忘记自己准备好的词。',
          reading: 'Nǐ yuè jǐnzhāng, jiù yuè róngyì wàngjì zìjǐ zhǔnbèi hǎo de cí.',
          translation: 'คุณยิ่งตื่นเต้น ก็ยิ่งลืมบทที่เตรียมมาได้ง่ายขึ้น',
        },
      ],
      cloze: {
        prompt: '随着练习时间增加，她的发音___来越标准了。',
        answer: '越',
        hint: 'โครงสร้าง ___来越 + Adj ("ยิ่งนานยิ่ง...")',
      },
    },
    {
      pattern: '除了……以外，还 / 都……',
      reading: 'chúle... yǐwài, hái / dōu...',
      formula: '除了 X 以外，还/也 Y (นอกจาก X แล้ว ยังมี Y) | 除了 X 以外，都 Y (ยกเว้น X ที่เหลือล้วน Y)',
      meaning: 'นอกจาก...แล้ว ยัง... / ยกเว้น... ที่เหลือล้วน... · "Besides ... also" vs "Except for ... all"',
      explanation:
        'สังเกตคำในประโยคหลังให้ดี! ถ้าตามด้วย 还 หรือ 也 จะรวม X เข้าไปด้วย ("นอกจาก A แล้ว ยังมี B ด้วย") แต่ถ้าตามด้วย 都 จะตัด X ออก ("ยกเว้น A ที่เหลือทั้งหมด...")',
      examples: [
        {
          sentence: '除了学习中文以外，她还在学画水彩画。',
          reading: 'Chúle xuéxí Zhōngwén yǐwài, tā hái zài xué huà shuǐcǎihuà.',
          translation: 'นอกจากเรียนภาษาจีนแล้ว เธอยังเรียนวาดภาพสีน้ำอีกด้วย',
        },
        {
          sentence: '除了小王以外，其他同事都已经到齐了。',
          reading: 'Chúle Xiǎo Wáng yǐwài, qítā tóngshì dōu yǐjīng dàoqí le.',
          translation: 'ยกเว้นเสี่ยวหวัง เพื่อนร่วมงานคนอื่นๆ มากันครบหมดแล้ว',
        },
      ],
      cloze: {
        prompt: '___星期天以外，我每天都很忙。',
        answer: '除了',
        hint: 'โครงสร้าง ___...以外 ("ยกเว้น...")',
      },
    },
    {
      pattern: '如果……，就……',
      reading: 'rúguǒ..., jiù...',
      formula: '如果 / 要是 + เงื่อนไข，(S) + 就 + ผลลัพธ์',
      meaning: 'ถ้าหาก... ก็จะ... · Conditional "if ... then ..."',
      explanation:
        'โครงสร้างเงื่อนไขมาตรฐานในภาษาจีน ตำแหน่งของ 就 ต้องวาง "หลัง" ประธานของประโยคหลังเสมอ (เช่น 如果你不去，我就也不去 -> 如果你不去，我就不去)',
      examples: [
        {
          sentence: '如果明天天气晴朗，我们就去爬香山。',
          reading: 'Rúguǒ míngtiān tiānqì qínglǎng, wǒmen jiù qù pá Xiāngshān.',
          translation: 'ถ้าพรุ่งนี้อากาศแจ่มใส พวกเราก็จะไปปีนเขาเซียงซานกัน',
        },
        {
          sentence: '如果你对合同有疑问，就随时打电话问我。',
          reading: 'Rúguǒ nǐ duì hétong yǒu yíwèn, jiù suíshí dǎ diànhuà wèn wǒ.',
          translation: 'ถ้าคุณมีข้อสงสัยเรื่องสัญญา ก็โทรมาถามฉันได้ตลอดเวลาเลย',
        },
      ],
      cloze: {
        prompt: '___提前预订机票，价格通常会便宜很多。',
        answer: '如果',
        hint: 'คำเชื่อมเงื่อนไข ("ถ้าหาก")',
      },
    },
    {
      pattern: '先……，再 / 然后……',
      reading: 'xiān..., zài / ránhòu...',
      formula: '先 + การกระทำที่ 1，再 (ยังไม่เกิด) / 然后 + การกระทำที่ 2',
      meaning: 'ทำ...ก่อน แล้วค่อย / จากนั้นจึง... · Sequential steps "first ..., then ..."',
      explanation:
        'ใช้เรียงลำดับขั้นตอนได้ชัดเจน โดย 再 มักใช้กับแผนการหรือคำแนะนำที่ยังไม่เกิดขึ้น ส่วน 然后 ใช้ได้ทั้งกับอดีตและอนาคต',
      examples: [
        {
          sentence: '我们先喝杯茶休息一下，然后再讨论细节吧。',
          reading: 'Wǒmen xiān hē bēi chá xiūxi yíxià, ránhòu zài tǎolùn xìjié ba.',
          translation: 'พวกเราดื่มชาพักสักครู่ก่อน แล้วค่อยมาคุยรายละเอียดกันนะ',
        },
        {
          sentence: '请你先填写报名表，再把照片贴在右上角。',
          reading: 'Qǐng nǐ xiān tiánxiě bàomíngbiǎo, zài bǎ zhàopiàn tiē zài yòushàngjiǎo.',
          translation: 'กรุณากรอกใบสมัครก่อน แล้วค่อยติดรูปถ่ายที่มุมขวาบน',
        },
      ],
      cloze: {
        prompt: '回家以后，我___洗了澡，然后才开始做晚饭。',
        answer: '先',
        hint: 'โครงสร้างเรียงลำดับ ___...然后... ("ทำ...ก่อน")',
      },
    },
    {
      pattern: 'V + 完 / 到 / 见 / 懂 (结果补语)',
      reading: 'V + wán / dào / jiàn / dǒng',
      formula: 'V + บทเสริมผลลัพธ์ (完 เสร็จ / 到 ได้รับ-ถึง / 见 เห็น-ได้ยิน / 懂 เข้าใจ / 好 เรียบร้อย)',
      meaning: 'บทเสริมผลลัพธ์หลังคำกริยา · Resultative verb complements',
      explanation:
        'ภาษาจีนแยก "การทำ" ออกจาก "ผลลัพธ์" เช่น 看 = มอง/อ่าน แต่ 看见 = มองเห็น, 看懂 = อ่านเข้าใจ, 看完 = อ่านจบ รูปปฏิเสธเติม 没 ไว้หน้ากริยา (没听懂 = ฟังไม่เข้าใจ)',
      examples: [
        {
          sentence: '我终于找到那本绝版的参考书了！',
          reading: 'Wǒ zhōngyú zhǎodào nà běn juébǎn de cānkǎoshū le!',
          translation: 'ในที่สุดฉันก็หาหนังสืออ้างอิงฉบับพิมพ์หายากเล่มนั้นเจอแล้ว!',
        },
        {
          sentence: '刚才教授讲得太快，最后一段我没听懂。',
          reading: 'Gāngcái jiàoshòu jiǎng de tài kuài, zuìhòu yí duàn wǒ méi tīngdǒng.',
          translation: 'เมื่อกี้อาจารย์พูดเร็วเกินไป ช่วงสุดท้ายฉันฟังไม่เข้าใจเลย',
        },
      ],
      cloze: {
        prompt: '这么多作业，你今天晚上能写___吗？',
        answer: '完',
        hint: 'บทเสริมผลลัพธ์แปลว่า "เสร็จ/จบ"',
      },
    },
    {
      pattern: '一边……，一边……',
      reading: 'yìbiān..., yìbiān...',
      formula: 'S + 一边 + V1，一边 + V2',
      meaning: 'ทำ...ไปพร้อมๆ กับทำ... · Simultaneous actions "while doing X, doing Y"',
      explanation:
        'ใช้เมื่อประธานคนเดียวกันทำสองกิจกรรมพร้อมกันในเวลาเดียวกัน ในภาษาพูดมักย่อสั้นลงเป็น 边……边…… (เช่น 边走边聊)',
      examples: [
        {
          sentence: '他喜欢一边听播客，一边做晚饭。',
          reading: 'Tā xǐhuan yìbiān tīng bōkè, yìbiān zuò wǎnfàn.',
          translation: 'เขาชอบฟังพอดแคสต์ไปพร้อมๆ กับทำอาหารเย็น',
        },
        {
          sentence: '大家一边吃点心，一边分享旅行的照片。',
          reading: 'Dàjiā yìbiān chī diǎnxin, yìbiān fēnxiǎng lǚxíng de zhàopiàn.',
          translation: 'ทุกคนกินขนมไปพลางแชร์รูปเที่ยวกันไปพลาง',
        },
      ],
      cloze: {
        prompt: '开车的时候千万不要___看手机，一边开车。',
        answer: '一边',
        hint: 'โครงสร้างทำสองอย่างพร้อมกัน ___...一边...',
      },
    },
    {
      pattern: '又 + Adj1 + 又 + Adj2',
      reading: 'yòu + Adj1 + yòu + Adj2',
      formula: 'S + 又 + Adj1/V1 + 又 + Adj2/V2',
      meaning: 'ทั้ง...และก็... (คุณสมบัติสองอย่างเกิดร่วมกัน) · Coexisting qualities "both ... and ..."',
      explanation:
        'ใช้รวมคุณสมบัติสองด้านที่มีทิศทางเดียวกัน (บวก+บวก เช่น 又便宜又好吃 หรือ ลบ+ลบ เช่น 又累又饿) ห้ามใช้กับลักษณะที่ขัดแย้งกันเอง',
      examples: [
        {
          sentence: '这家面包店的可颂又香又脆。',
          reading: 'Zhè jiā miànbāodiàn de kěsòng yòu xiāng yòu cuì.',
          translation: 'ครัวซองต์ของร้านเบเกอรี่นี้ทั้งหอมและกรอบ',
        },
        {
          sentence: '忙了一整天，我现在又渴又饿。',
          reading: 'Máng le yì zhěng tiān, wǒ xiànzài yòu kě yòu è.',
          translation: 'ยุ่งมาทั้งวัน ตอนนี้ฉันทั้งกระหายน้ำทั้งหิวเลย',
        },
      ],
      cloze: {
        prompt: '这个背包___轻便又结实，很适合短途旅行。',
        answer: '又',
        hint: 'โครงสร้าง ___ + Adj1 + 又 + Adj2',
      },
    },
  ],

  'zh-hsk4': [
    {
      pattern: '不但……，而且……',
      reading: 'búdàn..., érqiě...',
      formula: '不但 + A，而且 + B (ประธานเดียวกัน: วางประธานหน้า 不但; ต่างประธาน: วางหลัง 不但)',
      meaning: 'ไม่เพียงแต่... แต่ยัง...อีกด้วย · Progressive "not only ... but also ..."',
      explanation:
        'ยกระดับข้อมูลในประโยคหลังให้เข้มข้นหรือสำคัญกว่าประโยคแรก ข้อควรจำเรื่องตำแหน่งประธานในข้อสอบ HSK4: ประธานเดียวกันวางหน้า 不但, คนละประธานวางหลัง 不但',
      examples: [
        {
          sentence: '这座古镇不但保留了传统建筑，而且交通也很方便。',
          reading: 'Zhè zuò gǔzhèn búdàn bǎoliú le chuántǒng jiànzhù, érqiě jiāotōng yě hěn fāngbiàn.',
          translation: 'เมืองโบราณแห่งนี้ไม่เพียงอนุรักษ์สถาปัตยกรรมดั้งเดิมไว้ แต่การเดินทางก็สะดวกมากด้วย',
        },
        {
          sentence: '不但我喜欢这部纪录片，而且我父母也看得津津有味。',
          reading: 'Búdàn wǒ xǐhuan zhè bù jìlùpiàn, érqiě wǒ fùmǔ yě kàn de jīnjīnyǒuwèi.',
          translation: 'ไม่เพียงแต่ฉันที่ชอบสารคดีเรื่องนี้ แต่พ่อแม่ของฉันก็ดูอย่างเพลิดเพลินด้วย',
        },
      ],
      cloze: {
        prompt: '这款软件不但界面简洁，___支持离线使用。',
        answer: '而且',
        hint: 'คำเชื่อมส่วนหลังคู่กับ 不但',
      },
    },
    {
      pattern: '只要……，就……',
      reading: 'zhǐyào..., jiù...',
      formula: '只要 + เงื่อนไขที่เพียงพอ，(S) + 就 + ผลลัพธ์',
      meaning: 'ขอเพียงแค่... ก็จะ... · Sufficient condition "as long as ... then ..."',
      explanation:
        'ระบุว่าเงื่อนไขหน้าเป็นสิ่งที่ "เพียงพอแล้ว" ที่จะทำให้เกิดผลลัพธ์หลัง (อาจมีวิธีอื่นอีกก็ได้ แต่แค่นี้ก็พอแล้ว) ต่างจาก 只有……才…… ที่เข้มงวดกว่า',
      examples: [
        {
          sentence: '只要你每天坚持复习十五分钟，词汇量就会稳步提升。',
          reading: 'Zhǐyào nǐ měitiān jiānchí fùxí shíwǔ fēnzhōng, cíhuìliàng jiù huì wěnbù tíshēng.',
          translation: 'ขอเพียงคุณทบทวนสม่ำเสมอวันละสิบห้านาที คลังคำศัพท์ก็จะเพิ่มขึ้นอย่างมั่นคง',
        },
        {
          sentence: '只要出示学生证，就能享受半价优惠。',
          reading: 'Zhǐyào chūshì xuéshengzhèng, jiù néng xiǎngshòu bànjià yōuhuì.',
          translation: 'ขอเพียงแสดงบัตรนักเรียน ก็สามารถรับส่วนลดครึ่งราคาได้ทันที',
        },
      ],
      cloze: {
        prompt: '___有空，我就会陪奶奶去公园下棋。',
        answer: '只要',
        hint: 'โครงสร้างเงื่อนไขเพียงพอ ___...就...',
      },
    },
    {
      pattern: '只有……，才……',
      reading: 'zhǐyǒu..., cái...',
      formula: '只有 + เงื่อนไขจำเป็นเพียงหนึ่งเดียว，(S) + 才 + ผลลัพธ์',
      meaning: 'มีเพียง...เท่านั้น จึงจะ... · Necessary condition "only if ... will ..."',
      explanation:
        'เน้นเงื่อนไขที่ขาดไม่ได้เลย หากไม่มีเงื่อนไขนี้ ผลลัพธ์ในประโยคหลังจะไม่มีวันเกิดขึ้น (ต้องจับคู่ 只有 กับ 才 ห้ามสลับเป็น 就)',
      examples: [
        {
          sentence: '只有深入了解用户需求，才能设计出真正好用的产品。',
          reading: 'Zhǐyǒu shēnrù liǎojiě yònghù xūqiú, cái néng shèjì chū zhēnzhèng hǎoyòng de chǎnpǐn.',
          translation: 'มีเพียงการเข้าใจความต้องการของผู้ใช้อย่างลึกซึ้งเท่านั้น จึงจะออกแบบผลิตภัณฑ์ที่ใช้ดีจริงได้',
        },
        {
          sentence: '只有亲自试过之后，你才会明白其中的难点。',
          reading: 'Zhǐyǒu qīnzì shìguo zhīhòu, nǐ cái huì míngbai qízhōng de nándiǎn.',
          translation: 'ต่อเมื่อได้ลองทำด้วยตัวเองแล้วเท่านั้น คุณจึงจะเข้าใจจุดยากของมัน',
        },
      ],
      cloze: {
        prompt: '只有保持充足的睡眠，白天___能集中注意力。',
        answer: '才',
        hint: 'คำเชื่อมส่วนหลังที่ต้องคู่กับ 只有 เสมอ',
      },
    },
    {
      pattern: '不管 / 无论……，都……',
      reading: 'bùguǎn / wúlùn..., dōu...',
      formula: '不管 / 无论 + [A 还是 B / 什么 / 怎么 / 多么]，都 / 也 + ผลคงเดิม',
      meaning: 'ไม่ว่าจะ...ก็ตาม ล้วน... · Unconditional "no matter ... still ..."',
      explanation:
        'หลัง 不管 (ภาษาพูด) หรือ 无论 (ทางการกว่า) ต้องเป็นคำถามเปิด (什么, 谁, 怎么, 多么) หรือทางเลือก (A 还是 B) ห้ามตามด้วยเงื่อนไขตายตัวข้อเดียว และประโยคหลังต้องมี 都 หรือ 也',
      examples: [
        {
          sentence: '无论遇到什么困难，我们都要冷静分析原因。',
          reading: 'Wúlùn yùdào shénme kùnnan, wǒmen dōu yào lěngjìng fēnxī yuányīn.',
          translation: 'ไม่ว่าจะเจออุปสรรคอะไร พวกเราก็ต้องใจเย็นวิเคราะห์สาเหตุ',
        },
        {
          sentence: '不管刮风还是下雨，他每天早上都按时晨跑。',
          reading: 'Bùguǎn guāfēng háishi xiàyǔ, tā měitiān zǎoshang dōu ànshí chénpǎo.',
          translation: 'ไม่ว่าลมจะพัดหรือฝนจะตก เขาก็วิ่งตอนเช้าตรงเวลาทุกวัน',
        },
      ],
      cloze: {
        prompt: '无论结果怎么样，大家___为你感到骄傲。',
        answer: '都',
        hint: 'คำรับความหมายที่คู่กับ 无论 / 不管',
      },
    },
    {
      pattern: '既然……，就……',
      reading: 'jìrán..., jiù...',
      formula: '既然 + ข้อเท็จจริงที่เกิดขึ้นแล้ว，(S) + 就 + ข้อสรุป/คำแนะนำ',
      meaning: 'ในเมื่อ...แล้ว ก็ควร... · Premise & deduction "since / now that ..., then ..."',
      explanation:
        'ต่างจาก 因为 ตรงที่ 既然 ยกข้อเท็จจริงที่ทั้งสองฝ่ายรู้อยู่แล้วขึ้นมาเป็นฐาน แล้วสรุปข้อเสนอแนะ คำสั่ง หรือคำถามย้อนตามมาในประโยคหลัง',
      examples: [
        {
          sentence: '既然大家都已经达成一致，我们就马上开始执行吧。',
          reading: 'Jìrán dàjiā dōu yǐjīng dáchéng yízhì, wǒmen jiù mǎshàng kāishǐ zhíxíng ba.',
          translation: 'ในเมื่อทุกคนเห็นพ้องตรงกันแล้ว พวกเราก็เริ่มลงมือทำทันทีเลยเถอะ',
        },
        {
          sentence: '既然你答应了别人，就一定要信守承诺。',
          reading: 'Jìrán nǐ dāying le biérén, jiù yídìng yào xìnshǒu chéngnuò.',
          translation: 'ในเมื่อคุณรับปากคนอื่นไว้แล้ว ก็ต้องรักษาสัญญาให้ได้',
        },
      ],
      cloze: {
        prompt: '___时间已经不早了，你今晚就住在这里吧。',
        answer: '既然',
        hint: 'โครงสร้าง ___...就... ("ในเมื่อ...แล้ว")',
      },
    },
    {
      pattern: '即使……，也……',
      reading: 'jíshǐ..., yě...',
      formula: '即使 + เงื่อนไขสมมติที่ขัดแย้ง，(S) + 也 + ผลที่ยังคงเดิม',
      meaning: 'ถึงแม้ว่า... ก็ยัง... (เงื่อนไขสมมติ) · Hypothetical concession "even if ..., still ..."',
      explanation:
        'ต่างจาก 虽然……但是…… (ข้อเท็จจริงที่เกิดแล้ว) ตรงที่ 即使……也…… ใช้กับเงื่อนไขที่ "สมมติขึ้น" หรือยังไม่เกิดขึ้นจริง เพื่อเน้นว่าผลลัพธ์จะไม่เปลี่ยน',
      examples: [
        {
          sentence: '即使这次比赛没有获奖，这段经历也非常宝贵。',
          reading: 'Jíshǐ zhè cì bǐsài méiyǒu huòjiǎng, zhè duàn jīnglì yě fēicháng bǎoguì.',
          translation: 'ถึงแม้การแข่งขันครั้งนี้จะไม่ได้รางวัล แต่ประสบการณ์นี้ก็ล้ำค่ามาก',
        },
        {
          sentence: '即使工作再忙，他也会抽出时间陪伴家人。',
          reading: 'Jíshǐ gōngzuò zài máng, tā yě huì chōuchū shíjiān péibàn jiārén.',
          translation: 'ถึงแม้งานจะยุ่งแค่ไหน เขาก็ยังแบ่งเวลาอยู่กับครอบครัวเสมอ',
        },
      ],
      cloze: {
        prompt: '即使遇到一点儿挫折，我们___不能轻易放弃。',
        answer: '也',
        hint: 'คำรับความหมายที่ต้องคู่กับ 即使',
      },
    },
    {
      pattern: '连……也 / 都……',
      reading: 'lián... yě / dōu...',
      formula: '连 + กรณีที่คาดไม่ถึงที่สุด + 也 / 都 + V/Adj',
      meaning: 'แม้กระทั่ง...ก็ยัง... · Emphatic inclusion "even ..."',
      explanation:
        'ยกตัวอย่างกรณีที่เบาที่สุดหรือคาดไม่ถึงที่สุดขึ้นมาเน้น (เช่น ยุ่งมากจนแม้แต่ข้าวก็ไม่ได้กิน หรือดังมากจนแม้แต่เด็กเล็กก็รู้จัก)',
      examples: [
        {
          sentence: '他专注地写代码，连午饭都忘了吃。',
          reading: 'Tā zhuānzhù de xiě dàimǎ, lián wǔfàn dōu wàng le chī.',
          translation: 'เขาจดจ่อกับการเขียนโค้ดจนแม้แต่ข้าวกลางวันก็ลืมกิน',
        },
        {
          sentence: '这道题太难了，连班里成绩最好的同学也没做出来。',
          reading: 'Zhè dào tí tài nán le, lián bānlǐ chéngjì zuì hǎo de tóngxué yě méi zuò chūlái.',
          translation: 'โจทย์ข้อนี้ยากเกินไป แม้แต่นักเรียนที่เก่งที่สุดในห้องก็ยังทำไม่ได้',
        },
      ],
      cloze: {
        prompt: '她刚搬到这座城市，___附近的超市在哪儿都不知道。',
        answer: '连',
        hint: 'โครงสร้างเน้นย้ำ ___...都/也... ("แม้กระทั่ง...")',
      },
    },
    {
      pattern: '难道……吗？',
      reading: 'nándào... ma?',
      formula: '难道 + ประโยค (+ 吗)？',
      meaning: 'หรือว่า...อย่างนั้นเหรอ? (คำถามเชิงวาทศิลป์) · Rhetorical question "could it be that ...?"',
      explanation:
        'ไม่ได้ต้องการคำตอบ แต่ใช้เน้นน้ำเสียงประหลาดใจหรือยืนยันความเห็นตรงข้าม หากเป็นประโยคบอกเล่าใน 难道 จะสื่อความปฏิเสธ และหากมี 不/没 จะสื่อความยืนยันหนักแน่น',
      examples: [
        {
          sentence: '这件事大家都知道了，难道你还没听说吗？',
          reading: 'Zhè jiàn shì dàjiā dōu zhīdào le, nándào nǐ hái méi tīngshuō ma?',
          translation: 'เรื่องนี้ทุกคนรู้กันหมดแล้ว หรือว่าคุณยังไม่เคยได้ยินเหรอ',
        },
        {
          sentence: '努力了这么久，难道我们要在最后一步放弃吗？',
          reading: 'Nǔlì le zhème jiǔ, nándào wǒmen yào zài zuìhòu yí bù fàngqì ma?',
          translation: 'พยายามมาตั้งนานขนาดนี้ หรือว่าเราจะยอมแพ้เอาในก้าวสุดท้ายอย่างนั้นเหรอ',
        },
      ],
      cloze: {
        prompt: '你穿得这么薄，___不觉得冷吗？',
        answer: '难道',
        hint: 'คำถามเชิงย้อนถามแสดงความประหลาดใจ ("หรือว่า...")',
      },
    },
    {
      pattern: 'V + 得 / 不 + 补语 (可能补语)',
      reading: 'V + de / bu + complement',
      formula: 'ทำได้: V + 得 + 完/懂/到/起/了 | ทำไม่ได้: V + 不 + 完/懂/到/起/了',
      meaning: 'บทเสริมความเป็นไปได้ ("ทำ...ได้ / ทำ...ไม่ไหว") · Potential verb complements',
      explanation:
        'แทรก 得 หรือ 不 ระหว่างกริยากับบทเสริมผลลัพธ์/ทิศทางเพื่อบอกความเป็นไปได้ตามเงื่อนไขจริง เช่น 买得起 (ซื้อไหว), 听不懂 (ฟังไม่รู้เรื่อง), 吃不完 (กินไม่หมด), 进不去 (เข้าไปไม่ได้)',
      examples: [
        {
          sentence: '这么多菜，我们两个人肯定吃不完。',
          reading: 'Zhème duō cài, wǒmen liǎng gè rén kěndìng chī bu wán.',
          translation: 'กับข้าวเยอะขนาดนี้ พวกเราสองคนกินไม่หมดแน่นอน',
        },
        {
          sentence: '只要你声音再大一点儿，后排就能听得清。',
          reading: 'Zhǐyào nǐ shēngyīn zài dà yìdiǎnr, hòupái jiù néng tīng de qīng.',
          translation: 'ขอเพียงคุณพูดเสียงดังขึ้นอีกนิด แถวหลังก็จะฟังได้ชัดเจน',
        },
      ],
      cloze: {
        prompt: '车厢里太挤了，我根本挤___上去。',
        answer: '不',
        hint: 'บทเสริมความเป็นไปได้เชิงปฏิเสธ (挤___上去 = เบียดขึ้นไปไม่ได้)',
      },
    },
    {
      pattern: '随着 + N/V，……',
      reading: 'suízhe + N/V, ...',
      formula: '随着 + การเปลี่ยนแปลง/พัฒนาการ，ประโยคหลักที่เปลี่ยนตาม',
      meaning: 'ไปพร้อมกับการที่... / เมื่อ...เปลี่ยนแปลงไป · "Along with / as ... develops"',
      explanation:
        'ใช้เกริ่นแนวโน้มใหญ่ทางสังคม เศรษฐกิจ เวลา หรือเทคโนโลยีที่ส่งผลให้เกิดการเปลี่ยนแปลงในประโยคหลัง เป็นคำเปิดประโยคยอดนิยมในข้อสอบเขียน HSK4–6',
      examples: [
        {
          sentence: '随着人工智能的普及，许多行业的工作方式正在改变。',
          reading: 'Suízhe réngōng zhìnéng de pǔjí, xǔduō hángyè de gōngzuò fāngshì zhèngzài gǎibiàn.',
          translation: 'พร้อมกับการแพร่หลายของปัญญาประดิษฐ์ รูปแบบการทำงานในหลายอุตสาหกรรมกำลังเปลี่ยนแปลงไป',
        },
        {
          sentence: '随着年龄的增长，我越来越重视家人的健康。',
          reading: 'Suízhe niánlíng de zēngzhǎng, wǒ yuèláiyuè zhòngshì jiārén de jiànkāng.',
          translation: 'เมื่ออายุมากขึ้น ฉันก็ยิ่งให้ความสำคัญกับสุขภาพของคนในครอบครัวมากขึ้น',
        },
      ],
      cloze: {
        prompt: '___季节的变化，山上的树叶逐渐变成了金黄色。',
        answer: '随着',
        hint: 'คำบุพบทบอกการเปลี่ยนแปลงที่ดำเนินควบคู่กัน ("เมื่อ/ไปพร้อมกับ")',
      },
    },
    {
      pattern: '对 / 对于……来说',
      reading: 'duì / duìyú... lái shuō',
      formula: '对 / 对于 + บุคคล / กลุ่ม / ด้าน + 来说，……',
      meaning: 'สำหรับ...แล้ว / ในมุมมองของ... · "As for / from the perspective of"',
      explanation:
        'จำกัดขอบเขตความคิดเห็นหรือการประเมินว่ากล่าวในมุมมองของใครหรือสิ่งใด 对于 จะฟังดูเป็นทางการและใช้ในภาษาเขียนมากกว่า 对',
      examples: [
        {
          sentence: '对于初学者来说，每天听十分钟原声材料非常有帮助。',
          reading: 'Duìyú chūxuézhě lái shuō, měitiān tīng shí fēnzhōng yuánshēng cáiliào fēicháng yǒu bāngzhù.',
          translation: 'สำหรับผู้เริ่มต้นแล้ว การฟังเสียงเจ้าของภาษาวันละสิบนาทีมีประโยชน์มาก',
        },
        {
          sentence: '对我来说，这份工作最大的收获是结识了许多优秀的伙伴。',
          reading: 'Duì wǒ lái shuō, zhè fèn gōngzuò zuì dà de shōuhuò shì jiéshí le xǔduō yōuxiù de huǒbàn.',
          translation: 'สำหรับฉัน สิ่งที่ได้รับมากที่สุดจากงานนี้คือการได้รู้จักเพื่อนร่วมงานเก่งๆ หลายคน',
        },
      ],
      cloze: {
        prompt: '对一名运动员___，规律的训练和恢复同样重要。',
        answer: '来说',
        hint: 'โครงสร้าง 对……___ ("สำหรับ...แล้ว")',
      },
    },
  ],

  'zh-hsk5': [
    {
      pattern: '宁可……，也不……',
      reading: 'nìngkě..., yě bù...',
      formula: 'S + 宁可 + ทางเลือกที่ยอมรับ，也不 + ทางเลือกที่ปฏิเสธเด็ดขาด',
      meaning: 'ยอม...เสียดีกว่าที่จะ... · Strong preference "would rather X than Y"',
      explanation:
        'ใช้เมื่อเปรียบเทียบสองทางเลือกที่ไม่ค่อยน่าอภิรมย์นัก แล้วตัดสินใจเด็ดขาดว่าจะยอมเลือกอันแรกมากกว่ายอมทำอันที่สองอย่างแน่นอน',
      examples: [
        {
          sentence: '他宁可自己多花时间核对数据，也不愿交出一份粗糙的报告。',
          reading: 'Tā nìngkě zìjǐ duō huā shíjiān héduì shùjù, yě bú yuàn jiāochū yí fèn cūcāo de bàogào.',
          translation: 'เขายอมเสียเวลาตรวจทานข้อมูลเองมากขึ้น ดีกว่าจะส่งรายงานที่หยาบๆ ออกไป',
        },
        {
          sentence: '我宁可多走十分钟路，也不想在高峰期挤地铁。',
          reading: 'Wǒ nìngkě duō zǒu shí fēnzhōng lù, yě bù xiǎng zài gāofēngqī jǐ dìtiě.',
          translation: 'ฉันยอมเดินเพิ่มอีกสิบนาที ดีกว่าไปเบียดรถไฟใต้ดินในช่วงชั่วโมงเร่งด่วน',
        },
      ],
      cloze: {
        prompt: '她___少赚一点儿，也不愿意降低原料的品质。',
        answer: '宁可',
        hint: 'โครงสร้างตัดสินใจเด็ดขาด ___...也不...',
      },
    },
    {
      pattern: '与其……，不如……',
      reading: 'yǔqí..., bùrú...',
      formula: '与其 + ทางเลือกที่ไม่คุ้ม，不如 + ทางเลือกที่ดีกว่า',
      meaning: 'แทนที่จะ... สู้...จะดีกว่า · Comparative choice "rather than X, better to Y"',
      explanation:
        'ใช้ให้คำแนะนำหรือประเมินอย่างมีเหตุผลว่าทางเลือกที่สองคุ้มค่าและเหมาะสมกว่าทางเลือกแรกมาก นุ่มนวลและเป็นเหตุเป็นผลกว่า 宁可',
      examples: [
        {
          sentence: '与其在这里干着急，不如赶紧想办法联系客服。',
          reading: 'Yǔqí zài zhèlǐ gān zháojí, bùrú gǎnjǐn xiǎng bànfǎ liánxì kèfú.',
          translation: 'แทนที่จะมานั่งร้อนใจอยู่ตรงนี้ สู้รีบหาทางติดต่อฝ่ายบริการลูกค้าจะดีกว่า',
        },
        {
          sentence: '与其熬夜死记硬背，不如把知识点整理成思维导图。',
          reading: 'Yǔqí áoyè sǐjìyìngbèi, bùrú bǎ zhīshidiǎn zhěnglǐ chéng sīwéi dǎotú.',
          translation: 'แทนที่จะอดนอนท่องจำแบบนกแก้วนกขุนทอง สู้จัดระเบียบความรู้เป็นแผนผังความคิดดีกว่า',
        },
      ],
      cloze: {
        prompt: '与其抱怨环境不好，___先从自己能改变的小事做起。',
        answer: '不如',
        hint: 'คำเชื่อมส่วนหลังคู่กับ 与其 ("สู้...ดีกว่า")',
      },
    },
    {
      pattern: '之所以……，是因为……',
      reading: 'zhīsuǒyǐ..., shì yīnwèi...',
      formula: 'S + 之所以 + ผลลัพธ์，是因为 / 是由于 + สาเหตุ',
      meaning: 'เหตุผลที่... เป็นเพราะว่า... · Result-first causation "the reason why X is because Y"',
      explanation:
        'วาง "ผลลัพธ์" ขึ้นต้นก่อนแล้วค่อยเฉลย "สาเหตุ" ทีหลัง ช่วยดึงความสนใจไปยังเหตุผลที่แท้จริง นิยมอย่างมากในบทความวิเคราะห์และเรียงความ HSK5–6',
      examples: [
        {
          sentence: '这家老字号之所以能经营百年，是因为始终坚持手工制作。',
          reading: 'Zhè jiā lǎozìhào zhīsuǒyǐ néng jīngyíng bǎinián, shì yīnwèi shǐzhōng jiānchí shǒugōng zhìzuò.',
          translation: 'เหตุผลที่ร้านเก่าแก่แห่งนี้ดำเนินกิจการได้นับร้อยปี เป็นเพราะยึดมั่นในงานทำมือมาโดยตลอด',
        },
        {
          sentence: '我之所以推迟出发，是因为想避开早上的暴雨。',
          reading: 'Wǒ zhīsuǒyǐ tuīchí chūfā, shì yīnwèi xiǎng bìkāi zǎoshang de bàoyǔ.',
          translation: 'สาเหตุที่ฉันเลื่อนเวลาออกเดินทาง เป็นเพราะอยากหลีกเลี่ยงพายุฝนตอนเช้า',
        },
      ],
      cloze: {
        prompt: '这个方案___获得批准，是因为它的预算十分合理。',
        answer: '之所以',
        hint: 'โครงสร้างนำผลขึ้นก่อนเหตุ ___...是因为...',
      },
    },
    {
      pattern: '哪怕……，也……',
      reading: 'nǎpà..., yě...',
      formula: '哪怕 + เงื่อนไขสมมติขั้นสุด，(S) + 也 + ผลคงเดิม',
      meaning: 'ต่อให้...ก็ตาม ก็ยัง... · Extreme hypothetical concession "even if"',
      explanation:
        'มีความหมายใกล้เคียงกับ 即使……也…… แต่เน้นระดับการสมมติที่หนักหน่วงหรือเป็นไปได้ยากยิ่งกว่า เพื่อแสดงความมุ่งมั่นอย่างแรงกล้า',
      examples: [
        {
          sentence: '哪怕只剩百分之一的希望，团队也决定全力一搏。',
          reading: 'Nǎpà zhǐ shèng bǎifēnzhīyī de xīwàng, tuánduì yě juédìng quánlì yì bó.',
          translation: 'ต่อให้เหลือความหวังเพียงหนึ่งเปอร์เซ็นต์ ทีมก็ตัดสินใจทุ่มสุดตัว',
        },
        {
          sentence: '哪怕路途再遥远，他每年春节也要赶回老家团聚。',
          reading: 'Nǎpà lùtú zài yáoyuǎn, tā měinián Chūnjié yě yào gǎnhuí lǎojiā tuánjù.',
          translation: 'ต่อให้ระยะทางจะห่างไกลเพียงใด ทุกตรุษจีนเขาก็ต้องรีบกลับบ้านเกิดไปพร้อมหน้าครอบครัว',
        },
      ],
      cloze: {
        prompt: '___只学十分钟，每天坚持下来也会有惊人的积累。',
        answer: '哪怕',
        hint: 'คำเชื่อมสมมติขั้นสุด ("ต่อให้...ก็ตาม")',
      },
    },
    {
      pattern: '一旦……，就……',
      reading: 'yídàn..., jiù...',
      formula: '一旦 + เหตุการณ์จุดเปลี่ยน，就 + ผลกระทบสำคัญ',
      meaning: 'ทันทีที่...เกิดขึ้นแล้ว ก็จะ... · "Once X happens, then Y follows"',
      explanation:
        'เน้นช่วงเวลาสำคัญที่เป็นจุดพลิกผัน (มักใช้กับเหตุการณ์ที่มีผลตามมาชัดเจนและย้อนกลับยาก เช่น ทันทีที่สูญเสียความเชื่อใจ ทันทีที่สัญญาลงนามแล้ว)',
      examples: [
        {
          sentence: '生态平衡一旦遭到破坏，恢复起来往往需要几十年。',
          reading: 'Shēngtài pínghéng yídàn zāodào pòhuài, huīfù qǐlái wǎngwǎng xūyào jǐshí nián.',
          translation: 'เมื่อสมดุลระบบนิเวศถูกทำลายลงแล้ว การฟื้นฟูมักต้องใช้เวลาหลายสิบปี',
        },
        {
          sentence: '一旦确定了出发日期，我就立刻通知大家订票。',
          reading: 'Yídàn quèdìng le chūfā rìqī, wǒ jiù lìkè tōngzhī dàjiā dìngpiào.',
          translation: 'ทันทีที่ยืนยันวันออกเดินทางแล้ว ฉันจะรีบแจ้งให้ทุกคนจองตั๋วทันที',
        },
      ],
      cloze: {
        prompt: '好习惯___养成，就会让你受益终身。',
        answer: '一旦',
        hint: 'คำเชื่อมจุดเปลี่ยนสำคัญ ___...就... ("เมื่อ...แล้ว")',
      },
    },
    {
      pattern: '免得 / 以免',
      reading: 'miǎnde / yǐmiǎn',
      formula: 'มาตรการป้องกัน，免得 (ภาษาพูด) / 以免 (ทางการ) + ผลเสียที่อยากเลี่ยง',
      meaning: 'เพื่อป้องกันไม่ให้... / เกรงว่าจะ... · "Lest / so as to avoid"',
      explanation:
        'วางหน้าประโยคหลังเพื่อบอกผลเสียที่ต้องการป้องกันไว้ก่อน 免得 ใช้บ่อยในบทสนทนาประจำวัน ส่วน 以免 นิยมในป้ายประกาศ คู่มือ และเอกสารทางการ',
      examples: [
        {
          sentence: '请提前二十分钟出发，免得在路口遇上拥堵。',
          reading: 'Qǐng tíqián èrshí fēnzhōng chūfā, miǎnde zài lùkǒu yùshàng yōngdǔ.',
          translation: 'กรุณาออกเดินทางก่อนล่วงหน้ายี่สิบนาที เพื่อจะได้ไม่ไปเจอรถติดตรงทางแยก',
        },
        {
          sentence: '操作前请务必备份数据，以免发生意外丢失。',
          reading: 'Cāozuò qián qǐng wùbì bèifèn shùjù, yǐmiǎn fāshēng yìwài diūshī.',
          translation: 'ก่อนดำเนินการกรุณาสำรองข้อมูลทุกครั้ง เพื่อป้องกันการสูญหายโดยไม่คาดคิด',
        },
      ],
      cloze: {
        prompt: '把重要证件复印一份带着，___弄丢了不好补办。',
        answer: '免得',
        hint: 'แปลว่า "เพื่อไม่ให้ / กันพลาดว่า" (免得 หรือ 以免)',
      },
    },
    {
      pattern: '万一……，就……',
      reading: 'wànyī..., jiù...',
      formula: '万一 + เหตุการณ์ไม่คาดฝัน (โอกาสน้อย)，就 + แผนสำรอง',
      meaning: 'เผื่อว่า... / หากบังเอิญเกิด...ขึ้น · Contingency "just in case"',
      explanation:
        'ใช้กับเหตุการณ์ที่มีโอกาสเกิดขึ้นน้อยมาก (หนึ่งส่วนหมื่น) แต่มักเป็นเรื่องไม่พึงประสงค์ จึงต้องวางแผนรับมือสำรองเอาไว้',
      examples: [
        {
          sentence: '多带一件毛衣吧，万一山上下雪就能派上用场。',
          reading: 'Duō dài yí jiàn máoyī ba, wànyī shānshàng xiàxuě jiù néng pàishàng yòngchǎng.',
          translation: 'เอาเสื้อไหมพรมติดไปเพิ่มอีกตัวเถอะ เผื่อบนเขามีหิมะตกจะได้หยิบมาใช้ได้',
        },
        {
          sentence: '我们准备了两套演示设备，万一主电脑死机就立刻切换。',
          reading: 'Wǒmen zhǔnbèi le liǎng tào yǎnshì shèbèi, wànyī zhǔ diànnǎo sǐjī jiù lìkè qiēhuàn.',
          translation: 'เราเตรียมชุดอุปกรณ์นำเสนอไว้สองชุด เผื่อเครื่องหลักค้างจะได้สลับทันที',
        },
      ],
      cloze: {
        prompt: '把我的备用号码存下来，___联系不上我就打这个。',
        answer: '万一',
        hint: 'คำเชื่อมกรณีฉุกเฉินที่มีโอกาสน้อย ("เผื่อว่า/หากบังเอิญ")',
      },
    },
    {
      pattern: '凡是……，都……',
      reading: 'fánshì..., dōu...',
      formula: '凡是 + ขอบเขต/คุณสมบัติ，都 + ข้อกำหนดที่ใช้ร่วมกันทั้งหมด',
      meaning: 'ทุกสิ่ง/ทุกคนที่... ล้วน... (ไม่มีข้อยกเว้น) · Inclusive "every / any ... without exception"',
      explanation:
        'ครอบคลุมสมาชิกทุกหน่วยภายในขอบเขตที่กำหนดโดยไม่มีข้อยกเว้น มักพบในระเบียบข้อบังคับ ประกาศทางการ และบทความสรุปหลักการ',
      examples: [
        {
          sentence: '凡是报名参加本次志愿活动的同学，都可获得服务证书。',
          reading: 'Fánshì bàomíng cānjiā běncì zhìyuàn huódòng de tóngxué, dōu kě huòdé fúwù zhèngshū.',
          translation: 'นักศึกษาทุกคนที่ลงทะเบียนเข้าร่วมกิจกรรมจิตอาสาครั้งนี้ ล้วนได้รับเกียรติบัตรรับรอง',
        },
        {
          sentence: '凡是涉及个人隐私的文件，都必须加密保存。',
          reading: 'Fánshì shèjí gèrén yǐnsī de wénjiàn, dōu bìxū jiāmì bǎocún.',
          translation: 'เอกสารทุกฉบับที่เกี่ยวข้องกับความเป็นส่วนตัวส่วนบุคคล ล้วนต้องเข้ารหัสก่อนจัดเก็บ',
        },
      ],
      cloze: {
        prompt: '___在本月内购买的新机，都可以免费延长一年保修。',
        answer: '凡是',
        hint: 'โครงสร้างประกาศครอบคลุมทั้งหมด ___...都...',
      },
    },
    {
      pattern: '以……为主 / 以……为基础',
      reading: 'yǐ... wéi zhǔ / yǐ... wéi jīchǔ',
      formula: '以 + องค์ประกอบหลัก + 为主 (เป็นหลัก) / 为基础 (เป็นพื้นฐาน) / 为目标 (เป็นเป้าหมาย)',
      meaning: 'ยึด...เป็นหลัก / ใช้...เป็นพื้นฐาน · "Taking X as the main focus / foundation"',
      explanation:
        'แม่แบบทางการที่ยืดหยุ่นและทรงพลังมาก ใช้สรุปจุดเน้นของแผนงาน โครงสร้าง หรือหลักเกณฑ์ต่างๆ ได้อย่างกระชับและเป็นธรรมชาติในภาษาเขียน',
      examples: [
        {
          sentence: '这家餐厅的菜单以清淡的粤菜为主。',
          reading: 'Zhè jiā cāntīng de càidān yǐ qīngdàn de Yuècài wéi zhǔ.',
          translation: 'เมนูของร้านอาหารนี้เน้นอาหารกวางตุ้งรสกลมกล่อมเป็นหลัก',
        },
        {
          sentence: '双方的合作应当以互信和平等为基础。',
          reading: 'Shuāngfāng de hézuò yīngdāng yǐ hùxìn hé píngděng wéi jīchǔ.',
          translation: 'ความร่วมมือของทั้งสองฝ่ายควรตั้งอยู่บนพื้นฐานของความไว้วางใจและความเท่าเทียม',
        },
      ],
      cloze: {
        prompt: '本次培训___实战演练为主，理论讲解为辅。',
        answer: '以',
        hint: 'โครงสร้าง ___...为主 ("เน้น...เป็นหลัก")',
      },
    },
    {
      pattern: '不仅如此，……',
      reading: 'bùjǐn rúcǐ, ...',
      formula: 'ประโยคที่ 1。不仅如此，ประโยคที่ 2 (ขยายความเพิ่มเติมอีกระดับ)',
      meaning: 'ไม่เพียงเท่านั้น ยัง...อีกด้วย · Discourse linker "not only that, moreover"',
      explanation:
        'วางต้นประโยคใหม่เพื่อต่อยอดข้อดีหรือผลกระทบที่กล่าวมาในประโยคก่อนหน้าให้ลึกซึ้งและน่าเชื่อถือขึ้น เหมาะมากสำหรับเชื่อมย่อหน้าในงานเขียน',
      examples: [
        {
          sentence: '这种新材料重量很轻。不仅如此，它还可以完全回收利用。',
          reading: 'Zhè zhǒng xīn cáiliào zhòngliàng hěn qīng. Bùjǐn rúcǐ, tā hái kěyǐ wánquán huíshōu lìyòng.',
          translation: 'วัสดุใหม่ชนิดนี้มีน้ำหนักเบามาก ไม่เพียงเท่านั้น ยังสามารถนำกลับมารีไซเคิลได้ทั้งหมดอีกด้วย',
        },
        {
          sentence: '阅读能帮我们拓宽视野。不仅如此，它还能有效缓解焦虑情绪。',
          reading: 'Yuèdú néng bāng wǒmen tuòkuān shìyě. Bùjǐn rúcǐ, tā hái néng yǒuxiào huǎnjiě jiāolǜ qíngxù.',
          translation: 'การอ่านช่วยเปิดโลกทัศน์ให้กว้างขึ้น ไม่เพียงเท่านั้น ยังช่วยบรรเทาความวิตกกังวลได้อย่างมีประสิทธิภาพ',
        },
      ],
      cloze: {
        prompt: '新地铁线缩短了通勤时间。___如此，沿线商圈也变得更加热闹。',
        answer: '不仅',
        hint: 'คำเชื่อมประโยคระดับกลาง-สูง ("ไม่เพียงเท่านั้น")',
      },
    },
    {
      pattern: '加以 + 双音节动词',
      reading: 'jiāyǐ + disyllabic V',
      formula: '对 / 把 + กรรม + 加以 + กริยา 2 พยางค์ (解决 / 改进 / 说明 / 分析)',
      meaning: 'ดำเนินการ...ต่อสิ่งนั้น (ภาษาทางการ) · Formal verb introducer "apply / subject to"',
      explanation:
        'ใช้ในภาษาเขียน รายงาน และข่าว เพื่อยกระดับน้ำเสียงให้เป็นทางการ โดยกรรมจะถูกยกมาวางไว้ข้างหน้า (หลัง 对 หรือเป็นประธาน) และหลัง 加以 ต้องเป็นกริยา 2 พยางค์ที่ไม่รับกรรมตามหลังอีก',
      examples: [
        {
          sentence: '对于用户反馈的漏洞，开发团队已及时加以修复。',
          reading: 'Duìyú yònghù fǎnkuì de lòudòng, kāifā tuánduì yǐ jíshí jiāyǐ xiūfù.',
          translation: 'สำหรับช่องโหว่ที่ผู้ใช้แจ้งเข้ามา ทีมพัฒนาได้ดำเนินการแก้ไขอย่างทันท่วงทีแล้ว',
        },
        {
          sentence: '这些问题如果不及早加以重视，日后可能会演变成大麻烦。',
          reading: 'Zhèxiē wèntí rúguǒ bù jízǎo jiāyǐ zhòngshì, rìhòu kěnéng huì yǎnbiàn chéng dà máfan.',
          translation: 'หากไม่รีบให้ความสำคัญกับปัญหาเหล่านี้ตั้งแต่เนิ่นๆ วันหน้าอาจลุกลามเป็นเรื่องใหญ่ได้',
        },
      ],
      cloze: {
        prompt: '这项制度在实施过程中还需要不断___完善。',
        answer: '加以',
        hint: 'คำทางการวางหน้ากริยา 2 พยางค์ 完善',
      },
    },
  ],

  'zh-hsk6': [
    {
      pattern: '固然……，但是……',
      reading: 'gùrán..., dànshì...',
      formula: 'A + 固然 + ข้อดี/ความจริงที่ยอมรับ，但是 / 然而 + ประเด็นที่สำคัญกว่า',
      meaning: 'ก็จริงอยู่ที่... ทว่า... · Formal concession "admittedly ..., however ..."',
      explanation:
        'เป็นรูปภาษาเขียนชั้นสูงของ 虽然……但是…… ยอมรับความถูกต้องหรือคุณค่าของส่วนแรกอย่างตรงไปตรงมา ก่อนจะหักมุมชี้จุดที่สำคัญกว่าในส่วนหลัง',
      examples: [
        {
          sentence: '天赋固然重要，但决定最终高度的往往是长期的自律。',
          reading: 'Tiānfù gùrán zhòngyào, dàn juédìng zuìzhōng gāodù de wǎngwǎng shì chángqī de zìlǜ.',
          translation: 'พรสวรรค์ก็สำคัญจริงอยู่ แต่สิ่งที่กำหนดจุดสูงสุดมักเป็นวินัยระยะยาว',
        },
        {
          sentence: '压缩成本固然能提升短期利润，然而过度削减会损害品牌口碑。',
          reading: 'Yāsuō chéngběn gùrán néng tíshēng duǎnqī lìrùn, rán\'ér guòdù xuējiǎn huì sǔnhài pǐnpái kǒubēi.',
          translation: 'การลดต้นทุนช่วยเพิ่มกำไรระยะสั้นได้จริงอยู่ ทว่าการตัดลดเกินพอดีจะทำลายชื่อเสียงแบรนด์',
        },
      ],
      cloze: {
        prompt: '速度___可贵，但确保安全永远应当排在第一位。',
        answer: '固然',
        hint: 'คำเชื่อมยอมรับเชิงภาษาเขียน ("ก็จริงอยู่ที่...")',
      },
    },
    {
      pattern: '纵然……，也……',
      reading: 'zòngrán..., yě...',
      formula: '纵然 + เงื่อนไขสมมติขั้นสูง，也 + ผลไม่เปลี่ยนแปลง',
      meaning: 'แม้ว่า...ก็ตาม (ภาษาเขียนวรรณกรรม) · Literary "even though / even if"',
      explanation:
        'เทียบเท่า 即使 ในระดับภาษาหนังสือและสุนทรพจน์ ช่วยให้ประโยคมีจังหวะหนักแน่นและสละสลวยมากขึ้น',
      examples: [
        {
          sentence: '纵然前路布满荆棘，科研人员依然没有停下探索的脚步。',
          reading: 'Zòngrán qiánlù bùmǎn jīngjí, kēyán rényuán yīrán méiyǒu tíngxià tànsuǒ de jiǎobù.',
          translation: 'แม้หนทางข้างหน้าจะเต็มไปด้วยขวากหนาม เหล่านักวิจัยก็ยังคงไม่หยุดก้าวแห่งการสำรวจ',
        },
        {
          sentence: '纵然相隔万里，真挚的友谊也不会随时间褪色。',
          reading: 'Zòngrán xiānggé wànlǐ, zhēnzhì de yǒuyì yě bú huì suí shíjiān tuìsè.',
          translation: 'แม้จะอยู่ห่างกันนับหมื่นลี้ มิตรภาพอันจริงใจก็จะไม่จางหายไปตามกาลเวลา',
        },
      ],
      cloze: {
        prompt: '___外界质疑声不断，她依然坚定地推进自己的计划。',
        answer: '纵然',
        hint: 'คำเชื่อมสมมติระดับวรรณกรรมคู่กับ 依然/也',
      },
    },
    {
      pattern: '非但……，反而……',
      reading: 'fēidàn..., fǎn\'ér...',
      formula: '非但 + ไม่เป็นไปตามคาด (มักมี 没/不)，反而 + กลับตรงกันข้าม',
      meaning: 'ไม่เพียงไม่... ตรงกันข้ามกลับ... · "Not only not X, on the contrary Y"',
      explanation:
        'ใช้เมื่อผลลัพธ์จริงสวนทางกับความคาดหมายอย่างสิ้นเชิง ประโยคแรกมักมีรูปปฏิเสธ (非但没下降) แล้วประโยคหลังหักกลับด้วย 反而 (กลับพุ่งสูงขึ้น)',
      examples: [
        {
          sentence: '连续熬夜非但没有提高效率，反而导致失误频频发生。',
          reading: 'Liánxù áoyè fēidàn méiyǒu tígāo xiàolǜ, fǎn\'ér dǎozhì shīwù pínpín fāshēng.',
          translation: 'การอดนอนติดกันไม่เพียงไม่ได้เพิ่มประสิทธิภาพ ตรงกันข้ามกลับทำให้เกิดความผิดพลาดบ่อยครั้ง',
        },
        {
          sentence: '这场争论非但没影响合作，反而让彼此的思路更加清晰。',
          reading: 'Zhè chǎng zhēnglùn fēidàn méi yǐngxiǎng hézuò, fǎn\'ér ràng bǐcǐ de sīlù gèngjiā qīngxī.',
          translation: 'การถกเถียงครั้งนี้ไม่เพียงไม่กระทบความร่วมมือ ตรงกันข้ามกลับทำให้แนวคิดของทั้งสองฝ่ายชัดเจนขึ้น',
        },
      ],
      cloze: {
        prompt: '降价促销___没带来客流，反而让顾客怀疑产品质量。',
        answer: '非但',
        hint: 'โครงสร้างสวนทางความคาดหมาย ___...反而...',
      },
    },
    {
      pattern: '况且 / 何况',
      reading: 'kuàngqiě / hékuàng',
      formula: 'เหตุผลหลัก，况且 + เหตุผลเสริม | กรณีทั่วไป，何况 + กรณีที่ชัดยิ่งกว่า (มักเป็นคำถามย้อน)',
      meaning: 'ยิ่งไปกว่านั้น / นับประสาอะไรกับ... · "Moreover" & "let alone"',
      explanation:
        '况且 ใช้เติมเหตุผลสนับสนุนเพิ่มเติม (Besides / Moreover) ส่วน 何况 ใช้เปรียบเทียบขั้นกว่าว่าขนาดเรื่องง่ายกว่ายังเป็นแบบนั้น นับประสาอะไรกับเรื่องนี้ (Let alone)',
      examples: [
        {
          sentence: '今天风太大，不适合出海，况且天气预报说下午还有雷雨。',
          reading: 'Jīntiān fēng tài dà, bú shìhé chūhǎi, kuàngqiě tiānqì yùbào shuō xiàwǔ hái yǒu léiyǔ.',
          translation: 'วันนี้ลมแรงเกินไปไม่เหมาะออกทะเล ยิ่งไปกว่านั้นพยากรณ์อากาศยังบอกว่าบ่ายนี้มีพายุฝนฟ้าคะนองด้วย',
        },
        {
          sentence: '经验丰富的老工程师都觉得棘手，何况刚入职的新人呢？',
          reading: 'Jīngyàn fēngfù de lǎo gōngchéngshī dōu juéde jíshǒu, hékuàng gāng rùzhí de xīnrén ne?',
          translation: 'ขนาดวิศวกรอาวุโสผู้มากประสบการณ์ยังรู้สึกว่ายาก นับประสาอะไรกับน้องใหม่ที่เพิ่งเข้าทำงานล่ะ',
        },
      ],
      cloze: {
        prompt: '大人走这段山路都很吃力，___年幼的孩子呢？',
        answer: '何况',
        hint: 'คำเชื่อมเปรียบเทียบขั้นกว่า ("นับประสาอะไรกับ...")',
      },
    },
    {
      pattern: '鉴于……，……',
      reading: 'jiànyú..., ...',
      formula: '鉴于 + สถานการณ์หรือหลักฐานที่เป็นทางการ，การตัดสินใจ / มาตรการ',
      meaning: 'เมื่อพิจารณาจาก... / ด้วยเหตุที่... · Formal "in view of / given that"',
      explanation:
        'ใช้เปิดประโยคในหนังสือราชการ ประกาศบริษัท และบทวิเคราะห์เพื่ออ้างอิงข้อเท็จจริงหรือสถานการณ์ปัจจุบันที่เป็นฐานในการตัดสินใจ',
      examples: [
        {
          sentence: '鉴于近期流感高发，校方建议师生在密闭空间佩戴口罩。',
          reading: 'Jiànyú jìnqī liúgǎn gāofā, xiàofāng jiànyì shīshēng zài mìbì kōngjiān pèidài kǒuzhào.',
          translation: 'เมื่อพิจารณาจากการระบาดของไข้หวัดใหญ่ในช่วงนี้ ทางโรงเรียนจึงแนะนำให้ครูและนักเรียนสวมหน้ากากในพื้นที่ปิด',
        },
        {
          sentence: '鉴于双方存在较大分歧，本次谈判决定延期至下周举行。',
          reading: 'Jiànyú shuāngfāng cúnzài jiàodà fēnqí, běncì tánpàn juédìng yánqī zhì xiàzhōu jǔxíng.',
          translation: 'เนื่องจากทั้งสองฝ่ายยังมีข้อเห็นต่างค่อนข้างมาก การเจรจาครั้งนี้จึงมีมติเลื่อนไปจัดในสัปดาห์หน้า',
        },
      ],
      cloze: {
        prompt: '___当前原材料供应紧张，公司决定提前锁定季度库存。',
        answer: '鉴于',
        hint: 'คำบุพบททางการ ("เมื่อพิจารณาจาก/เนื่องจาก")',
      },
    },
    {
      pattern: '无非 (是)……',
      reading: 'wúfēi (shì)...',
      formula: 'S + 无非 (是) + สิ่งที่สรุปลดทอนให้เรียบง่าย (+ 罢了 / 而已)',
      meaning: 'ก็เป็นเพียงแค่...เท่านั้นเอง · "Nothing more than / merely"',
      explanation:
        'ใช้สรุปประเด็นที่ดูซับซ้อนให้เห็นแก่นแท้ว่าจริงๆ แล้วไม่ได้มีอะไรมากไปกว่านี้ มักจบประโยคคู่กับ 罢了 หรือ 而已 เพื่อเสริมน้ำเสียง',
      examples: [
        {
          sentence: '大家争论了半天，核心分歧无非是预算分配的问题罢了。',
          reading: 'Dàjiā zhēnglùn le bàntiān, héxīn fēnqí wúfēi shì yùsuàn fēnpèi de wèntí bàle.',
          translation: 'ทุกคนถกเถียงกันตั้งนาน ประเด็นขัดแย้งหลักก็เป็นเพียงแค่เรื่องการจัดสรรงบประมาณเท่านั้นเอง',
        },
        {
          sentence: '他频繁加班，无非是想尽早把项目顺利上线。',
          reading: 'Tā pínfán jiābān, wúfēi shì xiǎng jìnzǎo bǎ xiàngmù shùnlì shàngxiàn.',
          translation: 'ที่เขาทำโอทีบ่อยๆ ก็เพียงแค่อยากผลักดันให้โปรเจกต์เปิดตัวได้อย่างราบรื่นโดยเร็วที่สุด',
        },
      ],
      cloze: {
        prompt: '学习一门外语的秘诀，___就是多听、多说、多用而已。',
        answer: '无非',
        hint: 'แปลว่า "ก็เป็นเพียงแค่...เท่านั้นเอง"',
      },
    },
    {
      pattern: '不免 / 难免',
      reading: 'bùmiǎn / nánmiǎn',
      formula: 'S + 难免 / 不免 + (会) V/Adj (ผลที่เลี่ยงไม่ได้)',
      meaning: 'ย่อมหลีกเลี่ยงไม่ได้ที่จะ... / อดไม่ได้ที่จะ... · "Inevitably / hard to avoid"',
      explanation:
        '难免 เน้นผลลัพธ์เชิงภววิสัยที่เกิดขึ้นได้เป็นธรรมดา (เช่น มือใหม่ย่อมเลี่ยงความผิดพลาดไม่ได้) ส่วน 不免 มักโน้มไปทางอารมณ์ความรู้สึกที่อดรู้สึกไม่ได้ (อดเป็นห่วงไม่ได้)',
      examples: [
        {
          sentence: '初次独立负责大型活动，难免会遇到一些突发状况。',
          reading: 'Chūcì dúlì fùzé dàxíng huódòng, nánmiǎn huì yùdào yìxiē tūfā zhuàngkuàng.',
          translation: 'การรับผิดชอบจัดงานใหญ่ด้วยตัวเองครั้งแรก ย่อมหลีกเลี่ยงไม่ได้ที่จะเจอเหตุการณ์เฉพาะหน้าบ้าง',
        },
        {
          sentence: '看到老照片里熟悉的面孔，他心中不免泛起一阵感慨。',
          reading: 'Kàndào lǎo zhàopiàn lǐ shúxī de miànkǒng, tā xīnzhōng bùmiǎn fànqǐ yí zhèn gǎnkǎi.',
          translation: 'เมื่อเห็นใบหน้าที่คุ้นเคยในรูปถ่ายเก่า ในใจเขาก็อดไม่ได้ที่จะรู้สึกซาบซึ้งสะท้อนใจ',
        },
      ],
      cloze: {
        prompt: '长期缺乏沟通，团队成员之间___会产生误解。',
        answer: '难免',
        hint: 'แปลว่า "ย่อมหลีกเลี่ยงไม่ได้ที่จะ..." (难免 หรือ 不免)',
      },
    },
    {
      pattern: '乃至',
      reading: 'nǎizhì',
      formula: 'ขอบเขตเล็ก + 乃至 + ขอบเขตใหญ่กว่า/ระดับสูงกว่า',
      meaning: 'กระทั่งถึง... / ตลอดจนถึง... · Escalating scope "and even / all the way up to"',
      explanation:
        'ใช้เชื่อมคำนามหรือวลีโดยขยายขอบเขตจากระดับเล็กไปสู่ระดับที่ใหญ่กว่า กว้างกว่า หรือลึกซึ้งกว่า (เช่น เมือง -> ประเทศ -> ทั่วโลก) เป็นคำเชื่อมที่สง่างามในภาษาเขียน',
      examples: [
        {
          sentence: '这项技术突破将深刻影响本地乃至全球的清洁能源格局。',
          reading: 'Zhè xiàng jìshù tūpò jiāng shēnkè yǐngxiǎng běndì nǎizhì quánqiú de qīngjié néngyuán géjú.',
          translation: 'ความก้าวหน้าทางเทคโนโลยีนี้จะส่งผลลึกซึ้งต่อโครงสร้างพลังงานสะอาดในท้องถิ่นตลอดจนทั่วโลก',
        },
        {
          sentence: '良好的睡眠习惯有益于记忆力、专注力乃至整体免疫力。',
          reading: 'Liánghǎo de shuìmián xíguàn yǒuyì yú jìyìlì, zhuānzhùlì nǎizhì zhěngtǐ miǎnyìlì.',
          translation: 'นิสัยการนอนที่ดีส่งผลดีต่อความจำ สมาธิ ตลอดจนภูมิคุ้มกันโดยรวม',
        },
      ],
      cloze: {
        prompt: '气候变化关系到个人生活、区域经济___人类的未来。',
        answer: '乃至',
        hint: 'คำเชื่อมขยายขอบเขตจากเล็กไปใหญ่ ("ตลอดจน/กระทั่งถึง")',
      },
    },
    {
      pattern: '尚且……，何况……',
      reading: 'shàngqiě..., hékuàng...',
      formula: 'A + 尚且 + ผลลัพธ์，何况 + B (ที่ยิ่งกว่านั้น) 呢？',
      meaning: 'ขนาด...ยัง... นับประสาอะไรกับ... · "Even X is/does ..., let alone Y"',
      explanation:
        'โครงสร้างอ้างเหตุผลแบบเทียบเคียงระดับสูง โดยยกตัวอย่างที่เหนือกว่าหรือเด่นกว่ามาคู่กับ 尚且 แล้วตอกย้ำกรณีหลังด้วย 何况 (มักลงท้ายด้วย 呢？)',
      examples: [
        {
          sentence: '专业选手赛前尚且需要反复热身，何况我们这些业余爱好者呢？',
          reading: 'Zhuānyè xuǎnshǒu sàiqián shàngqiě xūyào fǎnfù rèshēn, hékuàng wǒmen zhèxiē yèyú àihàozhě ne?',
          translation: 'ขนาดนักกีฬามืออาชีพก่อนแข่งยังต้องอบอุ่นร่างกายซ้ำแล้วซ้ำเล่า นับประสาอะไรกับมือสมัครเล่นอย่างพวกเราล่ะ',
        },
        {
          sentence: '母语者尚且偶尔写错生僻字，何况正在学习中的外国人？',
          reading: 'Mǔyǔzhě shàngqiě ǒu\'ěr xiěcuò shēngpìzì, hékuàng zhèngzài xuéxí zhōng de wàiguórén?',
          translation: 'ขนาดเจ้าของภาษายังเขียนอักษรหายากผิดเป็นบางครั้ง นับประสาอะไรกับชาวต่างชาติที่กำลังเรียนอยู่',
        },
      ],
      cloze: {
        prompt: '大企业___面临转型压力，何况资金有限的中小商户呢？',
        answer: '尚且',
        hint: 'คำเชื่อมส่วนหน้าคู่กับ 何况 ("ขนาด...ยัง...")',
      },
    },
    {
      pattern: '一味 (地) + V',
      reading: 'yíwèi (de) + V',
      formula: 'S + 一味 (地) + กริยา (มักสื่อความหมายเชิงวิจารณ์ว่าทำด้านเดียวโดยไม่คิดหน้าคิดหลัง)',
      meaning: 'เอาแต่...อย่างเดียว (โดยไม่คำนึงถึงด้านอื่น) · "Blindly / stubbornly doing only X"',
      explanation:
        'ใช้ตำหนิหรือเตือนสติถึงพฤติกรรมที่มุ่งทำสิ่งเดียวแบบสุดโต่งโดยไม่ปรับตัวหรือมองผลกระทบด้านอื่น เช่น เอาแต่เลียนแบบ, เอาแต่เร่งความเร็ว, เอาแต่ตามใจ',
      examples: [
        {
          sentence: '创新不能一味模仿他人，必须结合自身优势形成特色。',
          reading: 'Chuàngxīn bù néng yíwèi mófǎng tārén, bìxū jiéhé zìshēn yōushì xíngchéng tèsè.',
          translation: 'การสร้างนวัตกรรมจะเอาแต่เลียนแบบผู้อื่นอย่างเดียวไม่ได้ ต้องผสานจุดแข็งของตนเองสร้างเอกลักษณ์',
        },
        {
          sentence: '一味追求低价往往会牺牲产品的耐用性和售后服务。',
          reading: 'Yíwèi zhuīqiú dījià wǎngwǎng huì xīshēng chǎnpǐn de nàiyòngxìng hé shòuhòu fúwù.',
          translation: 'การมุ่งเน้นแต่ราคาถูกอย่างเดียวมักต้องแลกด้วยความทนทานและบริการหลังการขายของสินค้า',
        },
      ],
      cloze: {
        prompt: '面对分歧时，___指责对方并不能推动问题解决。',
        answer: '一味',
        hint: 'คำวิเศษณ์เชิงวิจารณ์ ("เอาแต่...อย่างเดียวโดยไม่คิด")',
      },
    },
    {
      pattern: '从而',
      reading: 'cóng\'ér',
      formula: 'วิธีการ / สาเหตุ，从而 + ผลลัพธ์หรือเป้าหมายที่บรรลุ',
      meaning: 'อันส่งผลให้... / ด้วยเหตุนี้จึง... · Formal resultative connector "thereby / thus"',
      explanation:
        'เชื่อมการกระทำหรือมาตรการในประโยคหน้าเข้ากับผลลัพธ์ที่เป็นขั้นตอนถัดไปอย่างเป็นเหตุเป็นผล (ต่างจาก 因此 ตรงที่ 从而 เน้นความเชื่อมโยงเชิงกระบวนการและเป้าหมาย ไม่วางหน้าประธานใหม่)',
      examples: [
        {
          sentence: '新算法大幅降低了能耗，从而显著延长了设备的续航时间。',
          reading: 'Xīn suànfǎ dàfú jiàngdī le nénghào, cóng\'ér xiǎnzhù yáncháng le shèbèi de xùháng shíjiān.',
          translation: 'อัลกอริทึมใหม่ลดการใช้พลังงานลงอย่างมาก อันส่งผลให้ระยะเวลาการใช้งานแบตเตอรี่ของอุปกรณ์ยาวนานขึ้นอย่างเห็นได้ชัด',
        },
        {
          sentence: '通过建立透明的反馈机制，团队消除了信息壁垒，从而提升了协作效率。',
          reading: 'Tōngguò jiànlì tòumíng de fǎnkuì jīzhì, tuánduì xiāochú le xìnxī bìlěi, cóng\'ér tíshēng le xiézuò xiàolǜ.',
          translation: 'ด้วยการสร้างกลไกข้อเสนอแนะที่โปร่งใส ทีมจึงทลายกำแพงข้อมูล อันส่งผลให้ประสิทธิภาพการทำงานร่วมกันสูงขึ้น',
        },
      ],
      cloze: {
        prompt: '社区增设了夜间照明设施，___大大提高了居民出行的安全感。',
        answer: '从而',
        hint: 'คำเชื่อมผลลัพธ์ทางการ ("อันส่งผลให้/จึงทำให้")',
      },
    },
  ],

  'zh-hsk7': [
    {
      pattern: '诚然……，然而……',
      reading: 'chéngrán..., rán\'ér...',
      formula: '诚然，ประโยคยอมรับข้อเท็จจริง；然而，ข้อโต้แย้งหลัก',
      meaning: 'จริงแท้แน่นอนว่า... ทว่า... (ระดับวิชาการ) · Academic concession "indeed ..., yet ..."',
      explanation:
        'ยกระดับจาก 固然……但是…… ขึ้นเป็นสำนวนการโต้แย้งระดับวิชาการและบทบรรณาธิการชั้นสูง ใช้ยอมรับน้ำหนักของฝ่ายตรงข้ามอย่างสง่างามก่อนเสนอข้อสรุปที่คมคายกว่า',
      examples: [
        {
          sentence: '诚然，自动化技术取代了部分重复性岗位；然而，它同时也催生了大量新兴职业。',
          reading: 'Chéngrán, zìdònghuà jìshù qǔdài le bùfen chóngfùxìng gǎngwèi; rán\'ér, tā tóngshí yě cuīshēng le dàliàng xīnxīng zhíyè.',
          translation: 'จริงอยู่ที่เทคโนโลยีอัตโนมัติเข้ามาแทนที่งานซ้ำซากบางส่วน ทว่าในขณะเดียวกันมันก็ได้ก่อให้เกิดอาชีพใหม่จำนวนมากเช่นกัน',
        },
        {
          sentence: '诚然，量化指标便于横向对比，然而过度依赖数据容易忽视人文温度。',
          reading: 'Chéngrán, liànghuà zhǐbiāo biànyú héngxiàng duìbǐ, rán\'ér guòdù yīlài shùjù róngyì hūshì rénwén wēndù.',
          translation: 'จริงแท้ว่าตัวชี้วัดเชิงปริมาณช่วยให้เปรียบเทียบได้ง่าย ทว่าการพึ่งพาตัวเลขมากเกินไปย่อมละเลยมิติความเป็นมนุษย์ได้ง่าย',
        },
      ],
      cloze: {
        prompt: '___，短期补贴能迅速拉动消费，然而产业升级仍需依靠核心技术。',
        answer: '诚然',
        hint: 'คำเชื่อมยอมรับระดับวิชาการคู่กับ 然而',
      },
    },
    {
      pattern: '倘若……，则……',
      reading: 'tǎngruò..., zé...',
      formula: '倘若 + เงื่อนไขสมมติ，则 + ผลลัพธ์ที่ตามมา',
      meaning: 'หากแม้ว่า... ก็ย่อม... (ภาษาเขียนเชิงวรรณศิลป์/กฎหมาย) · Formal conditional "supposing ..., then ..."',
      explanation:
        'เป็นรูปทางการและกระชับกึ่งโบราณของ 如果……就…… ใช้มากในข้อกฎหมาย นโยบาย บทความวิจัย และข้อสอบ HSK 7–9 เพื่อสร้างน้ำเสียงสุขุมน่าเชื่อถือ',
      examples: [
        {
          sentence: '倘若忽视基础教育的均衡发展，则难以实现真正的社会流动。',
          reading: 'Tǎngruò hūshì jīchǔ jiàoyù de jūnhéng fāzhǎn, zé nányǐ shíxiàn zhēnzhèng de shèhuì liúdòng.',
          translation: 'หากละเลยการพัฒนาการศึกษาขั้นพื้นฐานอย่างสมดุล ก็ย่อมยากที่จะบรรลุการเลื่อนชั้นทางสังคมอย่างแท้จริง',
        },
        {
          sentence: '倘若合同条款存在歧义，则应以双方签字确认的补充协议为准。',
          reading: 'Tǎngruò hétong tiáokuǎn cúnzài qíyì, zé yīng yǐ shuāngfāng qiānzì quèrèn de bǔchōng xiéyì wéi zhǔn.',
          translation: 'หากข้อสัญญาเกิดความคลุมเครือ ก็ให้ยึดตามข้อตกลงเพิ่มเติมที่ทั้งสองฝ่ายลงนามรับรองเป็นสำคัญ',
        },
      ],
      cloze: {
        prompt: '___缺乏有效监管，市场秩序则极易陷入无序竞争。',
        answer: '倘若',
        hint: 'คำเชื่อมเงื่อนไขทางการคู่กับ 则 ("หากแม้ว่า")',
      },
    },
    {
      pattern: '抑或',
      reading: 'yìhuò',
      formula: 'A，抑或 B (หรือว่า / หรือไม่ก็ ในระดับภาษาเขียน)',
      meaning: 'หรือว่า / หรือไม่ก็ (เชื่อมทางเลือกระดับสูง) · Literary & formal "or / or else"',
      explanation:
        'ใช้แทน 还是 และ 或者 ในงานเขียนวิชาการ บทวิจารณ์ และวรรณกรรม เพื่อให้ประโยคดูสละสลวยและเน้นน้ำหนักทางเลือกที่ทัดเทียมกัน',
      examples: [
        {
          sentence: '决定历史走向的，究竟是杰出人物的抉择，抑或是时代浪潮的推动？',
          reading: 'Juédìng lìshǐ zǒuxiàng de, jiūjìng shì jiéchū rénwù de juézé, yìhuò shì shídài làngcháo de tuīdòng?',
          translation: 'สิ่งที่กำหนดทิศทางประวัติศาสตร์นั้น แท้จริงคือการตัดสินใจของบุคคลผู้ยิ่งใหญ่ หรือว่าแรงผลักดันของกระแสยุคสมัยกันแน่',
        },
        {
          sentence: '无论是严谨的学术专著，抑或轻松的随笔散文，都能给人以启发。',
          reading: 'Wúlùn shì yánjǐn de xuéshù zhuānzhù, yìhuò qīngsōng de suíbǐ sǎnwén, dōu néng gěi rén yǐ qǐfā.',
          translation: 'ไม่ว่าจะเป็นตำราวิชาการอันเคร่งครัด หรือบทความเรียงความสบายๆ ล้วนมอบแรงบันดาลใจให้ผู้อ่านได้ทั้งสิ้น',
        },
      ],
      cloze: {
        prompt: '这场改革究竟会带来短暂阵痛，___开启全新的增长周期，仍有待观察。',
        answer: '抑或',
        hint: 'คำเชื่อมทางเลือกระดับสูงแทน 还是 ("หรือว่า")',
      },
    },
    {
      pattern: '究其原因 / 归根结底',
      reading: 'jiū qí yuányīn / guīgēnjiédǐ',
      formula: 'ปรากฏการณ์。究其原因，…… (สืบหาต้นตอ) | 归根结底，…… (กล่าวโดยแก่นแท้ที่สุด)',
      meaning: 'เมื่อสืบหาต้นตอแล้ว / กล่าวโดยแก่นแท้ที่สุดแล้ว · Analytical signposts "tracing the root cause / fundamentally"',
      explanation:
        'สองสำนวนหลักในการเขียนเรียงความวิเคราะห์ HSK 7–9: 究其原因 ใช้เจาะลึกสาเหตุเบื้องหลังปรากฏการณ์ ส่วน 归根结底 ใช้สรุปแก่นแท้รวบยอดในย่อหน้าสุดท้าย',
      examples: [
        {
          sentence: '部分传统手艺面临失传。究其原因，除了市场萎缩外，学徒周期长也是重要因素。',
          reading: 'Bùfen chuántǒng shǒuyì miànlín shīchuán. Jiū qí yuányīn, chúle shìchǎng wěisuō wài, xuétú zhōuqī cháng yě shì zhòngyào yīnsù.',
          translation: 'งานหัตถกรรมดั้งเดิมบางส่วนเสี่ยงสูญหาย เมื่อสืบหาสาเหตุแล้ว นอกจากตลาดหดตัว ระยะเวลาฝึกฝนที่ยาวนานก็เป็นปัจจัยสำคัญเช่นกัน',
        },
        {
          sentence: '技术工具如何演进，归根结底都要服务于人的福祉与尊严。',
          reading: 'Jìshù gōngjù rúhé yǎnjìn, guīgēnjiédǐ dōu yào fúwù yú rén de fúzhǐ yǔ zūnyán.',
          translation: 'ไม่ว่าเครื่องมือเทคโนโลยีจะวิวัฒนาการไปอย่างไร กล่าวโดยแก่นแท้ที่สุดแล้วล้วนต้องรับใช้ความผาสุกและศักดิ์ศรีของมนุษย์',
        },
      ],
      cloze: {
        prompt: '城市竞争的较量，___还是人才储备与创新生态的较量。',
        answer: '归根结底',
        hint: 'สำนวนสรุปแก่นแท้ ("กล่าวโดยแก่นแท้ที่สุดแล้ว")',
      },
    },
    {
      pattern: '不啻 (于)',
      reading: 'búchì (yú)',
      formula: 'A + 不啻 (于) + B (ไม่ต่างไปจาก / เทียบเท่ากับ)',
      meaning: 'ไม่ยิ่งหย่อนไปกว่า / แทบไม่ต่างไปจาก... · Formal "no less than / tantamount to"',
      explanation:
        'ใช้เปรียบเปรยเชิงอุปมาในภาษาเขียนระดับสูงเพื่อเน้นว่าเหตุการณ์หนึ่งส่งผลรุนแรงหรือมีคุณค่าเทียบเท่ากับอีกสิ่งหนึ่งอย่างมาก',
      examples: [
        {
          sentence: '在企业陷入危机之际，这笔及时到账的融资不啻于雪中送炭。',
          reading: 'Zài qǐyè xiànrù wēijī zhī jì, zhè bǐ jíshí dàozhàng de róngzī búchì yú xuězhōngsòngtàn.',
          translation: 'ในยามที่องค์กรตกอยู่ในวิกฤต เงินทุนที่เข้าบัญชีอย่างทันท่วงทีนี้ไม่ต่างอะไรกับการส่งถ่านไฟกลางหิมะ',
        },
        {
          sentence: '对依赖海洋渔业的岛民而言，持续海水升温不啻一场生存考验。',
          reading: 'Duì yīlài hǎiyáng yúyè de dǎomín ér yán, chíxù hǎishuǐ shēngwēn búchì yì chǎng shēngcún kǎoyàn.',
          translation: 'สำหรับชาวเกาะที่พึ่งพาประมงทะเล อุณหภูมิน้ำทะเลที่สูงขึ้นต่อเนื่องแทบไม่ต่างจากบททดสอบแห่งการอยู่รอด',
        },
      ],
      cloze: {
        prompt: '这一发现对古生物学界而言，___于打开了一扇通往远古时代的大门。',
        answer: '不啻',
        hint: 'คำอุปมาระดับสูง ("ไม่ต่างไปจาก/เทียบเท่ากับ")',
      },
    },
    {
      pattern: '莫过于',
      reading: 'mòguòyú',
      formula: '最 + Adj + 的，莫过于 + สิ่งที่เป็นที่สุด',
      meaning: 'ไม่มีสิ่งใดจะ...ยิ่งไปกว่า... · Superlative "nothing surpasses / nothing is more ... than"',
      explanation:
        'โครงสร้างกึ่งวรรณคดีที่ใช้เน้นระดับสูงสุดอย่างทรงพลัง โดยมักวาง 最……的 ไว้ในส่วนหน้า แล้วเฉลยสิ่งที่โดดเด่นที่สุดหลัง 莫过于',
      examples: [
        {
          sentence: '人生中最令人欣慰的事，莫过于多年耕耘终于迎来丰收的时刻。',
          reading: 'Rénshēng zhōng zuì lìng rén xīnwèi de shì, mòguòyú duōnián gēngyún zhōngyú yínglái fēngshōu de shíkè.',
          translation: 'เรื่องที่น่าปลื้มใจที่สุดในชีวิต ไม่มีสิ่งใดเกินไปกว่าช่วงเวลาที่ความเพียรพยายามยาวนานได้ผลิดอกออกผลเสียที',
        },
        {
          sentence: '跨文化交流中最容易引发误解的，莫过于忽视语境差异。',
          reading: 'Kuàwénhuà jiāoliú zhōng zuì róngyì yǐnfā wùjiě de, mòguòyú hūshì yǔjìng chāyì.',
          translation: 'สิ่งที่ก่อให้เกิดความเข้าใจผิดได้ง่ายที่สุดในการสื่อสารข้ามวัฒนธรรม ไม่มีสิ่งใดเกินไปกว่าการละเลยความต่างของบริบท',
        },
      ],
      cloze: {
        prompt: '旅途中最难忘的体验，___与当地人围炉夜话的那个夜晚。',
        answer: '莫过于',
        hint: 'โครงสร้างขั้นสูงสุดระดับสูง ("ไม่มีอะไรยิ่งไปกว่า...")',
      },
    },
    {
      pattern: '得以 + V',
      reading: 'déyǐ + V',
      formula: 'เงื่อนไข/การสนับสนุน，使 / 让 S + 得以 + กริยา (ผลลัพธ์ที่สำเร็จได้)',
      meaning: 'จึงสามารถ...ได้สำเร็จ / จึงได้มีโอกาส... · Formal outcome "be enabled to / manage to"',
      explanation:
        'ใช้แสดงว่าด้วยเงื่อนไขหรือความพยายามก่อนหน้า ทำให้สิ่งสำคัญในประโยคหลังสามารถเกิดขึ้นหรือบรรลุผลได้สำเร็จ มักตามด้วยกริยา 2 พยางค์เชิงบวก (保存, 缓解, 顺利实施)',
      examples: [
        {
          sentence: '多亏各方通力协作，这座濒危古桥才得以完整保留下来。',
          reading: 'Duōkuī gèfāng tōnglì xiézuò, zhè zuò bīnwēi gǔqiáo cái déyǐ wánzhěng bǎoliú xiàlái.',
          translation: 'ต้องขอบคุณความร่วมมือของทุกภาคส่วน สะพานโบราณใกล้พังแห่งนี้จึงสามารถอนุรักษ์ไว้ได้อย่างสมบูรณ์',
        },
        {
          sentence: '随着交通瓶颈的打通，山区特色农产品得以迅速销往全国各地。',
          reading: 'Suízhe jiāotōng píngjǐng de dǎtōng, shānqū tèsè nóngchǎnpǐn déyǐ xùnsù xiāowǎng quánguó gèdì.',
          translation: 'เมื่อคลี่คลายคอขวดด้านคมนาคมแล้ว ผลิตผลเกษตรขึ้นชื่อจากเขตภูเขาจึงสามารถกระจายขายไปทั่วประเทศได้อย่างรวดเร็ว',
        },
      ],
      cloze: {
        prompt: '经过长达半年的调解，这起复杂的版权纠纷终于___妥善解决。',
        answer: '得以',
        hint: 'คำกริยาช่วยทางการ ("จึงสามารถ...ได้สำเร็จ")',
      },
    },
    {
      pattern: '势必 + V',
      reading: 'shìbì + V',
      formula: 'แนวโน้ม / เหตุปัจจัย + 势必 + (会) ผลลัพธ์ที่หลีกเลี่ยงไม่ได้',
      meaning: 'ย่อมส่งผลให้...อย่างหลีกเลี่ยงไม่ได้ · Strong forecast "inevitably / bound to"',
      explanation:
        'คาดการณ์ผลลัพธ์ในอนาคตด้วยความมั่นใจสูงจากแนวโน้มหรือกฎเกณฑ์ที่เป็นอยู่ มักพบในบทวิเคราะห์เศรษฐกิจ นโยบาย และบทความเชิงวิชาการ',
      examples: [
        {
          sentence: '老龄化程度持续加深，势必对社会保障与医疗体系提出更高要求。',
          reading: 'Lǎolínghuà chéngdù chíxù jiāshēn, shìbì duì shèhuì bǎozhàng yǔ yīliáo tǐxì tíchū gèng gāo yāoqiú.',
          translation: 'สังคมสูงวัยที่เข้มข้นขึ้นต่อเนื่องย่อมสร้างข้อเรียกร้องที่สูงขึ้นต่อระบบสวัสดิการและการแพทย์อย่างหลีกเลี่ยงไม่ได้',
        },
        {
          sentence: '若不及时调整商业模式，传统零售商势必面临更大的市场挤压。',
          reading: 'Ruò bù jíshí tiáozhěng shāngyè móshì, chuántǒng língshòushāng shìbì miànlín gèng dà de shìchǎng jǐyā.',
          translation: 'หากไม่เร่งปรับรูปแบบธุรกิจ ผู้ค้าปลีกดั้งเดิมย่อมต้องเผชิญแรงกดดันจากตลาดมากขึ้นอย่างหลีกเลี่ยงไม่ได้',
        },
      ],
      cloze: {
        prompt: '低成本航线的开通，___会进一步带动周边旅游业的发展。',
        answer: '势必',
        hint: 'คำวิเศษณ์คาดการณ์หนักแน่น ("ย่อม...อย่างแน่นอน")',
      },
    },
    {
      pattern: '与其说……，倒不如说……',
      reading: 'yǔqí shuō..., dàobùrú shuō...',
      formula: '与其说 + คำนิยาม A，(倒)不如说 + คำนิยาม B ที่แม่นยำกว่า',
      meaning: 'แทนที่จะเรียกว่า... พูดว่า...จะตรงกว่า · Nuanced reframing "rather than saying X, it is more accurate to say Y"',
      explanation:
        'ใช้ปรับกรอบมุมมองหรือคำจำกัดความให้เฉียบคมขึ้น โดยไม่ได้ปฏิเสธ A ทั้งหมด แต่ชี้ว่า B สะท้อนแก่นแท้ได้ถูกต้องยิ่งกว่า',
      examples: [
        {
          sentence: '与其说这是一次技术升级，倒不如说是一场组织文化的深层重塑。',
          reading: 'Yǔqí shuō zhè shì yí cì jìshù shēngjí, dàobùrú shuō shì yì chǎng zǔzhī wénhuà de shēncéng chóngsù.',
          translation: 'แทนที่จะเรียกว่านี่คือการอัปเกรดเทคโนโลยี พูดว่าเป็นการปรับโฉมวัฒนธรรมองค์กรเชิงลึกจะตรงกว่า',
        },
        {
          sentence: '与其说他运气好，倒不如说他早已为这一刻做好了充分准备。',
          reading: 'Yǔqí shuō tā yùnqì hǎo, dàobùrú shuō tā zǎoyǐ wèi zhè yí kè zuòhǎo le chōngfèn zhǔnbèi.',
          translation: 'แทนที่จะบอกว่าเขาโชคดี พูดว่าเขาเตรียมพร้อมสำหรับวินาทีนี้มานานแล้วจะถูกต้องกว่า',
        },
      ],
      cloze: {
        prompt: '___说她是在批评你，倒不如说她是在提醒你避开陷阱。',
        answer: '与其',
        hint: 'โครงสร้างปรับกรอบมุมมอง ___说...倒不如说...',
      },
    },
    {
      pattern: '殊不知',
      reading: 'shūbùzhī',
      formula: 'ความเข้าใจผิด / การกระทำ，殊不知 + ความจริงที่ตรงข้ามโดยสิ้นเชิง',
      meaning: 'หารู้ไม่ว่า... / โดยไม่รู้เลยว่าความจริงคือ... · Literary twist "little did one know / yet in fact"',
      explanation:
        'ใช้เปิดเผยความจริงที่หักมุมจากความเชื่อหรือท่าทีในประโยคแรกอย่างเฉียบขาด มักพบในบทความวิจารณ์สังคม ประวัติศาสตร์ และวรรณกรรม',
      examples: [
        {
          sentence: '不少人以为多喝功能饮料就能提神，殊不知过量摄入咖啡因反而加重疲劳。',
          reading: 'Bùshǎo rén yǐwéi duō hē gōngnéng yǐnliào jiù néng tíshén, shūbùzhī guòliàng shèrù kāfēiyīn fǎn\'ér jiāzhòng píláo.',
          translation: 'หลายคนคิดว่าดื่มเครื่องดื่มชูกำลังเยอะๆ จะช่วยให้ตื่นตัว หารู้ไม่ว่าการรับคาเฟอีนเกินขนาดกลับยิ่งทำให้ล้าหนักกว่าเดิม',
        },
        {
          sentence: '他自以为方案万无一失，殊不知对手早已察觉其中的关键漏洞。',
          reading: 'Tā zìyǐwéi fāng\'àn wànwúyìshī, shūbùzhī duìshǒu zǎoyǐ chájué qízhōng de guānjiàn lòudòng.',
          translation: 'เขาหลงคิดว่าแผนการไร้ช่องโหว่ หารู้ไม่ว่าคู่แข่งสังเกตเห็นจุดอ่อนสำคัญมานานแล้ว',
        },
      ],
      cloze: {
        prompt: '有些家长替孩子包办一切，___这样做反而剥夺了孩子独立成长的机会。',
        answer: '殊不知',
        hint: 'คำเชื่อมหักมุมระดับสูง ("หารู้ไม่ว่า...")',
      },
    },
    {
      pattern: '惟其……，方能……',
      reading: 'wéiqí..., fāngnéng...',
      formula: '惟其 + เงื่อนไข/เหตุผลสำคัญยิ่ง，方能 + ผลสำเร็จอันทรงคุณค่า',
      meaning: 'ก็เพราะ...เช่นนี้แล จึงจะสามารถ...ได้ · Elevated "precisely because X, only then can Y"',
      explanation:
        'สำนวนระดับเชี่ยวชาญที่มีกลิ่นอายภาษาจีนโบราณ (文言) ใช้ย้ำเหตุผลอันลึกซึ้งที่นำไปสู่ความสำเร็จอันยิ่งใหญ่ นิยมมากในสุนทรพจน์และบทสรุปเรียงความระดับ 9',
      examples: [
        {
          sentence: '惟其艰难，才更显勇毅；惟其笃行，方能致远。',
          reading: 'Wéiqí jiānnán, cái gèng xiǎn yǒngyì; wéiqí dǔxíng, fāngnéng zhìyuǎn.',
          translation: 'ก็เพราะความยากลำบาก จึงยิ่งฉายชัดถึงความกล้าหาญ และก็เพราะลงมือปฏิบัติอย่างมั่นคง จึงจะก้าวไปได้ไกล',
        },
        {
          sentence: '惟其保持开放包容的心态，不同文明之间方能互学互鉴、共同繁荣。',
          reading: 'Wéiqí bǎochí kāifàng bāoróng de xīntài, bùtóng wénmíng zhījiān fāngnéng hùxué hùjiàn, gòngtóng fánróng.',
          translation: 'ก็เพราะรักษาจิตใจที่เปิดกว้างและโอบรับความต่าง อารยธรรมทั้งหลายจึงจะเรียนรู้ซึ่งกันและกันและรุ่งเรืองไปด้วยกันได้',
        },
      ],
      cloze: {
        prompt: '___坚守学术诚信，科研成果方能经得起时间的检验。',
        answer: '惟其',
        hint: 'โครงสร้างระดับเชี่ยวชาญ ___...方能... ("ก็เพราะ...จึงจะสามารถ...")',
      },
    },
  ],
};
