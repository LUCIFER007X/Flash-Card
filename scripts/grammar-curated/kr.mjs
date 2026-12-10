/**
 * Curated TOPIK Lv.1–6 Korean Grammar Curriculum (72 high-yield grammar points).
 * 12 points per level across kr-t1, kr-t2, kr-t3, kr-t4, kr-t5, kr-t6.
 */

export const KR_GRAMMAR_CURRICULUM = {
  'kr-t1': [
    {
      pattern: '-은/는',
      reading: '-eun / -neun',
      formula: 'N (มีตัวสะกด/받침) + 은 | N (ไม่มีตัวสะกด) + 는',
      meaning: 'คำชี้หัวข้อและเปรียบเทียบ · Topic & contrast marker',
      explanation:
        'วางหลังคำนามเพื่อระบุหัวข้อหลักของประโยค (As for...) หรือใช้เปรียบเทียบสองสิ่งตรงกันข้าม (เช่น ฉันชอบกาแฟ แต่ชาไม่ค่อยชอบ)',
      examples: [
        {
          sentence: '저는 태국에서 온 대학생입니다.',
          reading: 'Jeoneun Taegugeseo on daehaksaengimnida.',
          translation: 'ฉันเป็นนักศึกษามหาวิทยาลัยที่มาจากประเทศไทยครับ',
        },
        {
          sentence: '여름은 덥지만 겨울은 추워요.',
          reading: 'Yeoreumeun deopjiman gyeoureun chuwoyo.',
          translation: 'ฤดูร้อนอากาศร้อน แต่ฤดูหนาวอากาศหนาว',
        },
      ],
      cloze: {
        prompt: '한국어___ 재미있지만 조금 어려워요.',
        answer: '는',
        hint: 'คำนาม 한국어 ไม่มีตัวสะกด (받침)',
      },
    },
    {
      pattern: '-이/가',
      reading: '-i / -ga',
      formula: 'N (มีตัวสะกด) + 이 | N (ไม่มีตัวสะกด) + 가',
      meaning: 'คำชี้ประธานของประโยค · Subject marker',
      explanation:
        'ชี้ผู้กระทำหรือสิ่งที่เป็นประธานของกริยาและคำคุณศัพท์ มักใช้เมื่อแนะนำข้อมูลใหม่หรือเน้นว่า "ใคร/อะไร" เป็นผู้ทำ (คู่กับ 있다/없다, 아니다, 되다)',
      examples: [
        {
          sentence: '오늘 아침부터 비가 많이 와요.',
          reading: 'Oneul achimbuteo biga mani wayo.',
          translation: 'ฝนตกหนักตั้งแต่เช้าวันนี้เลย',
        },
        {
          sentence: '교실에 학생이 열 명 있어요.',
          reading: 'Gyosire haksaengi yeol myeong isseoyo.',
          translation: 'ในห้องเรียนมีนักเรียนอยู่สิบคน',
        },
      ],
      cloze: {
        prompt: '이 식당은 김치찌개___ 정말 맛있어요.',
        answer: '가',
        hint: 'คำนาม 김치찌개 ไม่มีตัวสะกด',
      },
    },
    {
      pattern: '-을/를',
      reading: '-eul / -reul',
      formula: 'N (มีตัวสะกด) + 을 | N (ไม่มีตัวสะกด) + 를',
      meaning: 'คำชี้กรรมตรงของกริยา · Direct object marker',
      explanation:
        'วางหลังคำนามที่เป็นกรรมถูกกระทำโดยกริยาสกรรม (transitive verb) เช่น กิน อ่าน ดื่ม ซื้อ ในภาษาพูดอาจละได้บ้างแต่ในข้อสอบ TOPIK ควรใช้ให้ถูกต้องเสมอ',
      examples: [
        {
          sentence: '아침마다 따뜻한 커피를 마셔요.',
          reading: 'Achimmada ttatteutan keopireul masyeoyo.',
          translation: 'ทุกเช้าฉันดื่มกาแฟอุ่นๆ',
        },
        {
          sentence: '도서관에서 한국 역사 책을 빌렸어요.',
          reading: 'Doseogwaneseo Hanguk yeoksa chaegeul billyeosseoyo.',
          translation: 'ฉันยืมหนังสือประวัติศาสตร์เกาหลีจากห้องสมุด',
        },
      ],
      cloze: {
        prompt: '주말에 친구와 함께 영화___ 봤어요.',
        answer: '를',
        hint: 'คำนาม 영화 ไม่มีตัวสะกด',
      },
    },
    {
      pattern: '-이에요/예요',
      reading: '-ieyo / -yeyo',
      formula: 'N (มีตัวสะกด) + 이에요 | N (ไม่มีตัวสะกด) + 예요',
      meaning: 'เป็น / คือ (รูปสุภาพ) · Polite copula "to be"',
      explanation:
        'รูปผันสุภาพของ -이다 ใช้บอกว่าประธานเป็นหรือคืออะไร รูปปฏิเสธคือ -이/가 아니에요 (ไม่ใช่...) ส่วนรูปทางการคือ -입니다',
      examples: [
        {
          sentence: '이분은 우리 회사의 새 팀장님이에요.',
          reading: 'Ibuneun uri hoesaui sae timjangnimieyo.',
          translation: 'ท่านนี้คือหัวหน้าทีมคนใหม่ของบริษัทเราค่ะ',
        },
        {
          sentence: '여기가 서울에서 가장 오래된 서점이에요.',
          reading: 'Yeogiga Seoureseo gajang oraedoen seojeomieyo.',
          translation: 'ที่นี่คือร้านหนังสือที่เก่าแก่ที่สุดในโซล',
        },
      ],
      cloze: {
        prompt: '제 취미는 사진 찍기___ .',
        answer: '예요',
        hint: 'คำนาม 찍기 ไม่มีตัวสะกด',
      },
    },
    {
      pattern: '-아/어요',
      reading: '-a / -eoyo',
      formula: 'สระ ㅏ/ㅗ + 아요 | สระอื่น + 어요 | 하다 -> 해요',
      meaning: 'ลงท้ายประโยคปัจจุบันแบบสุภาพ · Polite informal present ending',
      explanation:
        'รูปลงท้ายที่ใช้บ่อยที่สุดในชีวิตประจำวันของเกาหลี ใช้ได้ทั้งประโยคบอกเล่า คำถาม (ขึ้นเสียงสูง) และคำชวน ต้องระวังกริยาผันไม่ปกติ เช่น ㅂ, ㄷ, 르, ㅡ',
      examples: [
        {
          sentence: '매일 저녁 공원에서 삼십 분씩 걸어요.',
          reading: 'Maeil jeonyeok gongwoneseo samsip bunssik georeoyo.',
          translation: 'ทุกเย็นฉันเดินออกกำลังกายที่สวนสาธารณะวันละสามสิบนาที',
        },
        {
          sentence: '요즘 날씨가 아주 맑고 시원해요.',
          reading: 'Yojeum nalssiga aju malkgo siwonhaeyo.',
          translation: 'ช่วงนี้อากาศแจ่มใสและเย็นสบายมาก',
        },
      ],
      cloze: {
        prompt: '저는 매일 밤 열한 시에 ___ . (자다)',
        answer: '자요',
        hint: 'ผันกริยา 자다 เป็นรูปสุภาพ -아/어요',
      },
    },
    {
      pattern: '-에',
      reading: '-e',
      formula: 'สถานที่/เวลา + 에 (ใช้คู่กับ 있다, 없다, 가다, 오다, 살다)',
      meaning: 'ที่ / ไปยัง / ณ เวลา · Static location, destination & time marker',
      explanation:
        'ใช้บอกตำแหน่งที่ตั้งอยู่นิ่งๆ (책상 위에 있어요), จุดหมายปลายทางของการเคลื่อนที่ (학교에 가요), และระบุเวลาที่ชัดเจน (월요일에, 3시에) แต่ไม่ใช้กับ 오늘, 내일, 어제',
      examples: [
        {
          sentence: '내일 오전 아홉 시에 회의가 있어요.',
          reading: 'Naeil ojeon ahop sie hoeuiga isseoyo.',
          translation: 'พรุ่งนี้เก้าโมงเช้ามีการประชุม',
        },
        {
          sentence: '이번 방학에 제주도에 갈 예정이에요.',
          reading: 'Ibeon banghage Jejudoe gal yejeongieyo.',
          translation: 'ปิดเทอมนี้วางแผนว่าจะไปเกาะเชจู',
        },
      ],
      cloze: {
        prompt: '고양이가 소파 아래___ 자고 있어요.',
        answer: '에',
        hint: 'คำชี้ตำแหน่งที่ตั้ง (아래___)',
      },
    },
    {
      pattern: '-에서',
      reading: '-eseo',
      formula: 'สถานที่ + 에서 + กริยาการกระทำ | จุดเริ่มต้น + 에서',
      meaning: 'ที่ (สถานที่เกิดการกระทำ) / จาก · Location of action or starting point',
      explanation:
        'ต่างจาก -에 ตรงที่ -에서 ใช้กับสถานที่ที่มี "การกระทำ" เกิดขึ้น (กิน เรียน ทำงาน พบกัน) และยังแปลว่า "จาก..." เมื่อบอกจุดเริ่มต้นหรือประเทศที่มา',
      examples: [
        {
          sentence: '카페에서 친구를 기다리면서 책을 읽었어요.',
          reading: 'Kapeeseo chingureul gidarimyeonseo chaegeul ilgeosseoyo.',
          translation: 'ฉันอ่านหนังสือระหว่างรอเพื่อนอยู่ที่คาเฟ่',
        },
        {
          sentence: '집에서 지하철역까지 걸어서 오 분 걸려요.',
          reading: 'Jibeseo jihacheollyeokkkaji georeoseo o bun geollyeoyo.',
          translation: 'จากบ้านถึงสถานีรถไฟใต้ดินเดินใช้เวลาห้านาที',
        },
      ],
      cloze: {
        prompt: '오늘 점심은 회사 근처 식당___ 먹었어요.',
        answer: '에서',
        hint: 'สถานที่ที่มีการกระทำ (먹다)',
      },
    },
    {
      pattern: '-았/었어요',
      reading: '-at / -eosseoyo',
      formula: 'สระ ㅏ/ㅗ + 았어요 | สระอื่น + 었어요 | 하다 -> 했어요',
      meaning: 'อดีตกาลแบบสุภาพ · Polite past tense',
      explanation:
        'ใช้เล่าเหตุการณ์ที่เกิดขึ้นและเสร็จสิ้นแล้วในอดีต หลักการเลือก 았 หรือ 었 เหมือนการผัน -아/어요 ทุกประการ (เช่น 가다 -> 갔어요, 먹다 -> 먹었어요, 공부하다 -> 공부했어요)',
      examples: [
        {
          sentence: '어제 저녁에 가족과 함께 불고기를 만들었어요.',
          reading: 'Eoje jeonyeoge gajokgwa hamkke bulgogireul mandeureosseoyo.',
          translation: 'เมื่อเย็นวานฉันทำบุลโกกิร่วมกับครอบครัว',
        },
        {
          sentence: '지난주에 새로 나온 전시회를 구경했어요.',
          reading: 'Jinanjue saero naon jeonsihoereul gugyeonghaesseoyo.',
          translation: 'สัปดาห์ที่แล้วฉันไปชมนิทรรศการที่เพิ่งเปิดใหม่',
        },
      ],
      cloze: {
        prompt: '어젯밤에 너무 피곤해서 일찍 ___ . (자다)',
        answer: '잤어요',
        hint: 'ผัน 자다 เป็นอดีตกาลสุภาพ',
      },
    },
    {
      pattern: '-고',
      reading: '-go',
      formula: 'V / A stem + 고',
      meaning: 'และ / แล้วก็ (เชื่อมลักษณะหรือลำดับการกระทำ) · Listing & sequential "and"',
      explanation:
        'ใช้เชื่อมสองประโยคที่กล่าวถึงลักษณะคู่กัน (สูงและใจดี) หรือการกระทำสองอย่างตามลำดับเวลา (ล้างมือแล้วกินข้าว) โดยมักใส่กาลอดีต/อนาคตไว้ที่กริยาตัวท้ายสุด',
      examples: [
        {
          sentence: '이 가방은 가볍고 색깔도 예뻐요.',
          reading: 'I gabangeun gabyeopgo saekkkaldo yeppeoyo.',
          translation: 'กระเป๋าใบนี้เบาและสีก็สวยด้วย',
        },
        {
          sentence: '손을 씻고 저녁을 먹으러 내려갔어요.',
          reading: 'Soneul ssitgo jeonyeogeul meogeureo naeryeogasseoyo.',
          translation: 'ล้างมือแล้วก็ลงไปกินข้าวเย็น',
        },
      ],
      cloze: {
        prompt: '아침에 일어나서 세수하___ 밥을 먹어요.',
        answer: '고',
        hint: 'คำเชื่อมลำดับการกระทำ "แล้วก็"',
      },
    },
    {
      pattern: '-고 싶다',
      reading: '-go sipda',
      formula: 'V stem + 고 싶다 (ประธานบุรุษที่ 1/2) | V stem + 고 싶어하다 (บุรุษที่ 3)',
      meaning: 'อยากจะ... · Expressing desire "want to"',
      explanation:
        'ใช้กับคำกริยาเพื่อบอกความปรารถนาของผู้พูด (I want to) หรือถามผู้ฟัง (Do you want to?) หากพูดถึงความอยากของบุคคลที่ 3 (เขา/เธอ) ต้องเปลี่ยนเป็น -고 싶어하다',
      examples: [
        {
          sentence: '올해 겨울에는 눈이 많이 오는 곳에 가고 싶어요.',
          reading: 'Olhae gyeoureneun nuni mani oneun gose gago sipeoyo.',
          translation: 'หน้าหนาวปีนี้ฉันอยากไปที่ที่มีหิมะตกเยอะๆ',
        },
        {
          sentence: '동생은 유학 가서 디자인을 배우고 싶어해요.',
          reading: 'Dongsaengeun yuhak gaseo dijaineul baeugo sipeohaeyo.',
          translation: 'น้องอยากไปเรียนต่อต่างประเทศเพื่อเรียนดีไซน์',
        },
      ],
      cloze: {
        prompt: '한국에 가면 꼭 전통 시장을 구경하___ 싶어요.',
        answer: '고',
        hint: 'โครงสร้าง V + ___ 싶다',
      },
    },
    {
      pattern: '-(으)세요',
      reading: '-(eu)seyo',
      formula: 'V/A (มีตัวสะกด) + 으세요 | (ไม่มีตัวสะกด / ㄹ) + 세요',
      meaning: 'กรุณา... / รูปยกย่องสุภาพ · Polite imperative & subject honorific',
      explanation:
        'ใช้ได้ 2 หน้าที่หลัก: 1) ขอร้องหรือสั่งอย่างสุภาพ ("กรุณานั่งลงค่ะ") 2) แสดงความเคารพต่อประธานที่เป็นผู้ใหญ่ (할머니께서 주무세요) กริยาราก ㄹ เช่น 만들다 ตัด ㄹ ออกเป็น 만드세요',
      examples: [
        {
          sentence: '여기에 성함과 연락처를 적어 주세요.',
          reading: 'Yeogie seonghamgwa yeollakcheoreul jeogeo juseyo.',
          translation: 'กรุณาเขียนชื่อ-นามสกุลและเบอร์ติดต่อตรงนี้ครับ',
        },
        {
          sentence: '선생님께서는 매일 아침 신문을 읽으세요.',
          reading: 'Seonsaengnimkkeseoneun maeil achim sinmuneul ilgeuseyo.',
          translation: 'คุณครูอ่านหนังสือพิมพ์ทุกเช้า',
        },
      ],
      cloze: {
        prompt: '잠시만 여기에서 기다리___ .',
        answer: '세요',
        hint: '기다리다 ไม่มีตัวสะกด เติมรูปขอร้องสุภาพ',
      },
    },
    {
      pattern: '안 + V/A · -지 않다',
      reading: 'an + V/A · -ji anta',
      formula: '안 + V/A (วางหน้า하다 -> 공부 안 해요) | V/A stem + 지 않아요',
      meaning: 'ไม่... (ปฏิเสธทั่วไป) · General negation "do not / is not"',
      explanation:
        'ทั้งสองรูปแปลว่า "ไม่" โดย 안 นิยมในภาษาพูดและวางหน้ากริยา (สำหรับ N+하다 ต้องวางระหว่าง N กับ 하다 เช่น 운동을 안 해요) ส่วน -지 않다 ฟังดูสุภาพและเป็นทางการกว่า',
      examples: [
        {
          sentence: '저는 매운 음식을 잘 안 먹어요.',
          reading: 'Jeoneun maeun eumsigeul jal an meogeoyo.',
          translation: 'ฉันไม่ค่อยกินอาหารเผ็ดค่ะ',
        },
        {
          sentence: '오늘 시험 문제가 생각보다 어렵지 않았어요.',
          reading: 'Oneul siheom munjega saenggakboda eoryeopji anasseoyo.',
          translation: 'ข้อสอบวันนี้ไม่ได้ยากอย่างที่คิดไว้',
        },
      ],
      cloze: {
        prompt: '이 옷은 가격에 비해 품질이 나쁘___ 않아요.',
        answer: '지',
        hint: 'รูปปฏิเสธ V/A + ___ 않다',
      },
    },
  ],

  'kr-t2': [
    {
      pattern: '-(으)ㄹ 거예요',
      reading: '-(eu)l geoyeyo',
      formula: 'V (มีตัวสะกด) + 을 거예요 | V (ไม่มีตัวสะกด/ㄹ) + ㄹ 거예요',
      meaning: 'จะ... (แผนการในอนาคตหรือการคาดเดา) · Future plan or supposition',
      explanation:
        'เมื่อประธานเป็นฉัน/เรา ใช้บอกความตั้งใจหรือแผนในอนาคต (I will / am going to) เมื่อประธานเป็นสิ่งอื่นหรือคนอื่น ใช้บอกการคาดเดาอย่างมีเหตุผล (It will probably...)',
      examples: [
        {
          sentence: '다음 달부터 수영을 다시 시작할 거예요.',
          reading: 'Daeum dalbuteo suyeongeul dasi sijakhal geoyeyo.',
          translation: 'ตั้งแต่เดือนหน้าฉันจะกลับมาเริ่มว่ายน้ำอีกครั้ง',
        },
        {
          sentence: '지금 출발하면 길이 많이 막힐 거예요.',
          reading: 'Jigeum chulbalhamyeon giri mani makhil geoyeyo.',
          translation: 'ถ้าออกเดินทางตอนนี้รถน่าจะติดมากแน่ๆ',
        },
      ],
      cloze: {
        prompt: '이번 주말에는 집에서 푹 ___ 거예요. (쉬다)',
        answer: '쉴',
        hint: '쉬다 ไม่มีตัวสะกด + ㄹ',
      },
    },
    {
      pattern: '-(으)ㄹ 수 있다/없다',
      reading: '-(eu)l su itda / eopda',
      formula: 'V (มีตัวสะกด) + 을 수 있다/없다 | V (ไม่มีตัวสะกด/ㄹ) + ㄹ 수 있다/없다',
      meaning: 'สามารถ...ได้ / ไม่สามารถ...ได้ · Ability & possibility "can / cannot"',
      explanation:
        'ใช้บอกความสามารถที่ฝึกฝนมา (ว่ายน้ำได้ พูดเกาหลีได้) หรือความเป็นไปได้ตามสถานการณ์ (วันนี้ไปได้/ไปไม่ได้) รูปปฏิเสธคือ -(으)ㄹ 수 없다 ซึ่งมีความหมายใกล้เคียงกับ 못 + V',
      examples: [
        {
          sentence: '이 앱을 쓰면 오프라인에서도 단어를 복습할 수 있어요.',
          reading: 'I aebeul sseumyeon opeuraineseodo daneoreul bokseuphal su isseoyo.',
          translation: 'ถ้าใช้แอปนี้ก็สามารถทบทวนคำศัพท์ได้แม้ตอนออฟไลน์',
        },
        {
          sentence: '다리를 다쳐서 당분간 등산을 할 수 없어요.',
          reading: 'Darireul dachyeoseo dangbungan deungsaneul hal su eopseoyo.',
          translation: 'เพราะขาเจ็บ ช่วงนี้เลยไม่สามารถปีนเขาได้',
        },
      ],
      cloze: {
        prompt: '예약을 안 해서 오늘은 식당에 들어___ 수 없었어요. (가다)',
        answer: '갈',
        hint: '들어가다 + ㄹ 수 없다',
      },
    },
    {
      pattern: '-아/어서',
      reading: '-a / -eoseo',
      formula: 'V/A stem + 아서 / 어서 (ห้ามใส่รูปอดีต -았/었- ข้างหน้า!)',
      meaning: 'เพราะว่า... / ทำ...แล้วจึง... · Cause/reason & closely connected sequence',
      explanation:
        'ใช้บอกเหตุผลทั่วไปหรือการกระทำสองอย่างที่ต่อเนื่องกันโดยตรง ข้อห้ามสำคัญมาก: 1) ห้ามเติม -았/었- หน้า -아서 2) ประโยคหลังห้ามเป็นคำสั่ง (-(으)세요) หรือชักชวน (-(으)ㅂ시다)',
      examples: [
        {
          sentence: '차가 너무 막혀서 약속 시간에 십 분 늦었어요.',
          reading: 'Chaga neomu makhyeoseo yaksok sigane sip bun neujeosseoyo.',
          translation: 'เพราะรถติดมาก เลยไปถึงเวลานัดสายไปสิบนาที',
        },
        {
          sentence: '시장에 가서 신선한 과일을 사 왔어요.',
          reading: 'Sijange gaseo sinseonhan gwaireul sa wasseoyo.',
          translation: 'ไปตลาดแล้วซื้อผลไม้สดกลับมา',
        },
      ],
      cloze: {
        prompt: '날씨가 너무 추___ 따뜻한 국물이 먹고 싶어요. (춥다)',
        answer: '워서',
        hint: '춥다 ผันแบบ ㅂ 불규칙 + 어서 -> 추워서',
      },
    },
    {
      pattern: '-(으)니까',
      reading: '-(eu)nikka',
      formula: 'V/A (มีตัวสะกด) + 으니까 | (ไม่มีตัวสะกด/ㄹ) + 니까 (ใช้รูปอดีตข้างหน้าได้)',
      meaning: 'ในเมื่อ... / เพราะว่า... (ใช้กับคำสั่งและคำชวนได้) · Reason supporting imperatives/suggestions',
      explanation:
        'ต่างจาก -아/어서 ตรงที่ -(으)니까 ใช้ได้เมื่อประโยคหลังเป็นคำสั่ง (-(으)세요), คำชวน (-(으)ㄹ까요?), หรือคำแนะนำ (-는 게 좋아요) และสามารถใส่รูปอดีต -았/었으니까 ได้ด้วย',
      examples: [
        {
          sentence: '비가 올 것 같으니까 우산을 챙겨 가세요.',
          reading: 'Biga ol geot gateunikka usaneul chaenggyeo gaseyo.',
          translation: 'ดูเหมือนฝนจะตก เอาพกร่มติดตัวไปด้วยนะคะ',
        },
        {
          sentence: '벌써 늦었으니까 오늘은 택시를 타고 갑시다.',
          reading: 'Beolsseo neujeosseunikka oneureun taeksireul tago gapsida.',
          translation: 'ดึกมากแล้ว วันนี้เรานั่งแท็กซี่กลับกันเถอะ',
        },
      ],
      cloze: {
        prompt: '시간이 많이 없___ 서둘러 출발합시다. (없다)',
        answer: '으니까',
        hint: '없다 มีตัวสะกด เติมคำเชื่อมเหตุผลที่ใช้กับคำชวนได้',
      },
    },
    {
      pattern: '-지만',
      reading: '-jiman',
      formula: 'V/A stem + 지만 | N + (이)지만',
      meaning: 'แต่ว่า... / ถึงแม้...แต่ · Contrast "but / although"',
      explanation:
        'ใช้เชื่อมสองประโยคที่มีความหมายขัดแย้งกันอย่างชัดเจน สามารถใช้รูปอดีต -았/었지만 และรูปอนาคต -겠지만 ข้างหน้าได้ตามปกติ',
      examples: [
        {
          sentence: '이 아파트는 역에서 조금 멀지만 아주 조용해요.',
          reading: 'I apateuneun yeogeseo jogeum meoljiman aju joyonghaeyo.',
          translation: 'อพาร์ตเมนต์นี้อยู่ไกลจากสถานีนิดหน่อยแต่เงียบสงบมาก',
        },
        {
          sentence: '어제 밤새 공부했지만 시험이 생각보다 까다로웠어요.',
          reading: 'Eoje bamsae gongbuhaetjiman siheomi saenggakboda kkadarowosseoyo.',
          translation: 'เมื่อคืนอ่านหนังสือทั้งคืน แต่ข้อสอบยากกว่าที่คิด',
        },
      ],
      cloze: {
        prompt: '가격은 비싸___ 디자인이 정말 마음에 들어요.',
        answer: '지만',
        hint: 'คำเชื่อมแสดงความขัดแย้ง "แต่ว่า"',
      },
    },
    {
      pattern: '-(으)려고 하다',
      reading: '-(eu)ryeogo hada',
      formula: 'V (มีตัวสะกด) + 으려고 하다 | V (ไม่มีตัวสะกด/ㄹ) + 려고 하다',
      meaning: 'ตั้งใจว่าจะ... / กำลังจะ... · Intention & plan "intend to"',
      explanation:
        'ใช้แสดงความตั้งใจหรือแผนการที่คิดไว้ในใจ (V stem ลงท้าย ㄹ เช่น 만들다 จะใช้ 만들려고 ไม่ตัด ㄹ ออก) ใช้ได้เฉพาะกับคำกริยาเท่านั้น',
      examples: [
        {
          sentence: '내년에는 한국어능력시험 4급에 도전하려고 해요.',
          reading: 'Naenyeoneneun Hangugeoneungnyeoksiheom sageube dojeonharyeogo haeyo.',
          translation: 'ปีหน้าตั้งใจว่าจะลองสอบ TOPIK ระดับ 4 ดูครับ',
        },
        {
          sentence: '집을 나서려고 할 때 갑자기 전화가 왔어요.',
          reading: 'Jibeul naseoryeogo hal ttae gapjagi jeonhwaga wasseoyo.',
          translation: 'ตอนที่กำลังจะก้าวออกจากบ้าน จู่ๆ ก็มีโทรศัพท์เข้ามา',
        },
      ],
      cloze: {
        prompt: '방학 동안 운전면허를 따___ 해요.',
        answer: '려고',
        hint: '따다 ไม่มีตัวสะกด + โครงสร้างความตั้งใจ',
      },
    },
    {
      pattern: '-아/어야 되다/하다',
      reading: '-a / -eoya doeda / hada',
      formula: 'V/A stem + 아야 / 어야 되다 (ภาษาพูด) หรือ 하다 (เป็นทางการกว่า)',
      meaning: 'ต้อง... / จำเป็นต้อง... · Obligation & necessity "must / have to"',
      explanation:
        'ใช้บอกหน้าที่ กฎเกณฑ์ หรือเงื่อนไขที่จำเป็นต้องทำ ทั้ง 되다 และ 하다 แทนกันได้เกือบทั้งหมด โดย 하다 จะเน้นความรับผิดชอบและใช้บ่อยในภาษาเขียน',
      examples: [
        {
          sentence: '금요일 오후 다섯 시까지 보고서를 제출해야 합니다.',
          reading: 'Geumyoil ohu daseot sikkaji bogoseoreul jechulhaeya hamnida.',
          translation: 'ต้องส่งรายงานภายในห้าโมงเย็นวันศุกร์ครับ',
        },
        {
          sentence: '감기가 심하니까 며칠 동안 푹 쉬어야 돼요.',
          reading: 'Gamgiga simhanikka myeochil dongan puk swieoya dwaeyo.',
          translation: 'เพราะเป็นหวัดหนัก จึงต้องพักผ่อนให้เต็มที่สักสองสามวัน',
        },
      ],
      cloze: {
        prompt: '비행기를 타려면 여권을 꼭 챙겨___ 해요.',
        answer: '야',
        hint: 'โครงสร้าง 챙기다 -> 챙겨___ 해요 (ต้อง...)',
      },
    },
    {
      pattern: '-(으)면',
      reading: '-(eu)myeon',
      formula: 'V/A (มีตัวสะกด) + 으면 | (ไม่มีตัวสะกด/ㄹ) + 면 | N + (이)면',
      meaning: 'ถ้า... / เมื่อ... · Conditional "if / when"',
      explanation:
        'ใช้ตั้งเงื่อนไขสมมติ (ถ้าฝนตก...) หรือบอกเหตุการณ์ที่เกิดซ้ำตามเงื่อนไข (พอถึงฤดูใบไม้ผลิ ดอกไม้ก็บาน) มักใช้คู่กับ 만약 เพื่อเน้นความเป็นเงื่อนไข',
      examples: [
        {
          sentence: '궁금한 점이 있으면 언제든지 메시지 보내세요.',
          reading: 'Gunggeumhan jeomi isseumyeon eonjedeunji mesiji bonaeseyo.',
          translation: 'ถ้ามีข้อสงสัย ส่งข้อความมาได้ทุกเมื่อเลยนะคะ',
        },
        {
          sentence: '봄이 되면 강변에 벚꽃이 활짝 펴요.',
          reading: 'Bomi doemyeon gangbyeone beotkkosi hwaljjak pyeoyo.',
          translation: 'พอถึงฤดูใบไม้ผลิ ดอกซากุระริมแม่น้ำก็จะบานสะพรั่ง',
        },
      ],
      cloze: {
        prompt: '시간이 남___ 근처 박물관에도 들를게요. (남다)',
        answer: '으면',
        hint: '남다 มีตัวสะกด เติมรูปเงื่อนไข "ถ้า..."',
      },
    },
    {
      pattern: '-고 있다',
      reading: '-go itda',
      formula: 'V stem + 고 있다',
      meaning: 'กำลัง...อยู่ (หรือคงสภาพการสวมใส่อยู่) · Present/past progressive & resultant state',
      explanation:
        'บอกการกระทำที่กำลังดำเนินอยู่ (กำลังกิน กำลังเรียน) และเมื่อใช้กับกริยาสวมใส่ (입다, 쓰다, 신다) จะแปลว่า "สวมใส่อยู่" (안경을 쓰고 있어요 = ใส่แว่นอยู่)',
      examples: [
        {
          sentence: '지금 주방에서 저녁 식사를 준비하고 있어요.',
          reading: 'Jigeum jubangeseo jeonyeok siksareul junbihago isseoyo.',
          translation: 'ตอนนี้กำลังเตรียมอาหารเย็นอยู่ในครัวค่ะ',
        },
        {
          sentence: '파란 코트를 입고 있는 사람이 제 선배예요.',
          reading: 'Paran koteureul ipgo inneun sarami je seonbaeyeyo.',
          translation: 'คนที่สวมโค้ตสีน้ำเงินอยู่คือรุ่นพี่ของฉันเอง',
        },
      ],
      cloze: {
        prompt: '동생은 방에서 이어폰을 끼고 음악을 듣___ 있어요.',
        answer: '고',
        hint: 'โครงสร้างกำลังกระทำ V + ___ 있다',
      },
    },
    {
      pattern: '-(으)ㄹ 때',
      reading: '-(eu)l ttae',
      formula: 'V/A (มีตัวสะกด) + 을 때 | (ไม่มีตัวสะกด/ㄹ) + ㄹ 때 | N + 때',
      meaning: 'ตอนที่... / เมื่อเวลา... · Expressing time "when / during"',
      explanation:
        'ระบุช่วงเวลาที่เกิดเหตุการณ์หนึ่งๆ ถ้าเหตุการณ์จบไปแล้วสามารถใช้ -았/었을 때 เพื่อเน้นว่าเป็นช่วงอดีตได้ เช่น 어렸을 때 (ตอนเป็นเด็ก)',
      examples: [
        {
          sentence: '기분이 우울할 때 따뜻한 차를 마시면 한결 나아져요.',
          reading: 'Gibuni uulhal ttae ttatteutan chareul masimyeon hangyeol naajyeoyo.',
          translation: 'เวลาอารมณ์หม่นหมอง พอได้ดื่มชาอุ่นๆ ก็จะรู้สึกดีขึ้นมาก',
        },
        {
          sentence: '부산에 여행 갔을 때 광안리 바다를 처음 봤어요.',
          reading: 'Busane yeohaeng gasseul ttae Gwangalli badareul cheoeum bwasseoyo.',
          translation: 'ตอนที่ไปเที่ยวปูซาน ฉันได้เห็นทะเลควังอัลลีเป็นครั้งแรก',
        },
      ],
      cloze: {
        prompt: '길을 건___ 때 좌우를 꼭 확인하세요. (건너다)',
        answer: '널',
        hint: '건너다 ไม่มีตัวสะกด + ㄹ (건너 + ㄹ -> 건널)',
      },
    },
    {
      pattern: '-아/어 보다',
      reading: '-a / -eo boda',
      formula: 'V stem + 아/어 보다 (ลองทำ) | -아/어 봤어요 (เคยลองแล้ว)',
      meaning: 'ลอง...ดู / เคยลอง... · Trying something & past experience',
      explanation:
        'ใช้ชวนหรือบอกว่าจะลองทำสิ่งใดดู และเมื่อผันเป็นอดีต (-아/어 봤어요) จะสื่อว่ามีประสบการณ์เคยทำสิ่งนั้นมาแล้ว (เช่น อาหารนี้เคยลองกินแล้ว)',
      examples: [
        {
          sentence: '이 구두가 편한지 한번 신어 봐도 될까요?',
          reading: 'I guduga pyeonhanji hanbeon sineo bwado doelkkayo?',
          translation: 'ขอลองสวมรองเท้าคู่นี้ดูว่าใส่สบายไหมได้ไหมคะ',
        },
        {
          sentence: '전주에 가서 한복을 입고 걸어 봤어요.',
          reading: 'Jeonjue gaseo hanbogeul ipgo georeo bwasseoyo.',
          translation: 'ฉันไปชอนจูแล้วเคยลองใส่ชุดฮันบกเดินเที่ยวมาแล้ว',
        },
      ],
      cloze: {
        prompt: '아직 안 드셔 보셨으면 이 떡볶이를 꼭 먹어 ___ . (보다 - สุภาพ)',
        answer: '보세요',
        hint: 'ชวนให้ลองกินอย่างสุภาพ (보다 + -(으)세요)',
      },
    },
    {
      pattern: '-(으)면서',
      reading: '-(eu)myeonseo',
      formula: 'V (มีตัวสะกด) + 으면서 | V (ไม่มีตัวสะกด/ㄹ) + 면서',
      meaning: 'พร้อมกับ... / ในขณะที่... · Simultaneous actions "while"',
      explanation:
        'ใช้เมื่อประธานคนเดียวกันทำสองกิจกรรมพร้อมกันในเวลาเดียวกัน เช่น เดินไปฟังเพลงไป ข้อสำคัญคือประธานของทั้งสองฝั่งต้องเป็นคนเดียวกัน',
      examples: [
        {
          sentence: '아침에 뉴스를 들으면서 출근 준비를 해요.',
          reading: 'Achime nyuseureul deureumyeonseo chulgeun junbireul haeyo.',
          translation: 'ตอนเช้าฉันเตรียมตัวไปทำงานไปพร้อมกับฟังข่าว',
        },
        {
          sentence: '친구와 커피를 마시면서 여행 계획을 세웠어요.',
          reading: 'Chinguwa keopireul masimyeonseo yeohaeng gyehoegeul sewosseoyo.',
          translation: 'ฉันวางแผนเที่ยวไปพร้อมกับดื่มกาแฟกับเพื่อน',
        },
      ],
      cloze: {
        prompt: '음악을 들___ 산책하는 것을 좋아해요. (듣다)',
        answer: '으면서',
        hint: '듣다 ผันแบบ ㄷ 불규칙 -> 들 + 으면서',
      },
    },
  ],

  'kr-t3': [
    {
      pattern: '-(으)ㄴ/는데',
      reading: '-(eu)n / -neunde',
      formula: 'V + 는데 | A + (으)ㄴ데 | N + 인데 | Past: -았/었는데',
      meaning: 'ปูบริบทเบื้องหลัง หรือขัดแย้งอ่อนๆ · Background context & soft contrast',
      explanation:
        'ไวยากรณ์หัวใจของภาษาเกาหลีระดับกลาง ใช้เกริ่นสถานการณ์ก่อนถาม/ขอร้อง/เสนอแนะ หรือแสดงความขัดแย้งแบบนุ่มนวลกว่า -지만',
      examples: [
        {
          sentence: '밖이 좀 추운데 창문을 닫아도 될까요?',
          reading: 'Bakki jom chuunde changmuneul dadado doelkkayo?',
          translation: 'ข้างนอกค่อนข้างหนาว ขอปิดหน้าต่างได้ไหมคะ',
        },
        {
          sentence: '어제 그 식당에 갔는데 사람이 너무 많아서 그냥 나왔어요.',
          reading: 'Eoje geu sikdange ganneunde sarami neomu manaseo geunyang nawasseoyo.',
          translation: 'เมื่อวานไปร้านนั้นมาแต่คนเยอะเกินไปเลยเดินออกมาเฉยๆ',
        },
      ],
      cloze: {
        prompt: '한국어로 발표를 해야 하___ 좀 긴장돼요.',
        answer: '는데',
        hint: 'คำกริยา 하다 + 는데 สำหรับเกริ่นบริบท',
      },
    },
    {
      pattern: '-(으)ㄴ/는 것 같다',
      reading: '-(eu)n / -neun geot gatda',
      formula: 'V ปัจจุบัน: -는 것 같다 | V อดีต / A: -(으)ㄴ 것 같다 | อนาคต: -(으)ㄹ 것 같다',
      meaning: 'ดูเหมือนว่า... / คิดว่าน่าจะ... · Supposition & softening opinions',
      explanation:
        'ใช้คาดเดาจากสิ่งที่เห็นหรือแสดงความคิดเห็นอย่างนุ่มนวลไม่ฟันธงเกินไป ควรจำการแบ่ง tense ให้แม่น: ปัจจุบัน (-는), อดีต/คุณศัพท์ (-(으)ㄴ), อนาคต (-(으)ㄹ)',
      examples: [
        {
          sentence: '구름이 잔뜩 낀 걸 보니 곧 소나기가 올 것 같아요.',
          reading: 'Gureumi jantteuk kkin geol boni got sonagiga ol geot gatayo.',
          translation: 'ดูจากเมฆที่ครึ้มเต็มฟ้าแล้ว อีกเดี๋ยวฝนน่าจะตกลงมา',
        },
        {
          sentence: '이 방법은 초보자에게는 조금 복잡한 것 같아요.',
          reading: 'I bangbeobeun chobojageneun jogeum bokjaphan geot gatayo.',
          translation: 'ฉันคิดว่าวิธีนี้อาจจะซับซ้อนไปหน่อยสำหรับมือใหม่',
        },
      ],
      cloze: {
        prompt: '민수 씨가 벌써 집에 도착___ 것 같아요. (도착하다 - อดีต)',
        answer: '한',
        hint: 'กริยาอดีต 도착하다 + ㄴ 것 같아요',
      },
    },
    {
      pattern: '-기 때문에',
      reading: '-gi ttaemune',
      formula: 'V/A stem + 기 때문에 | N + 때문에',
      meaning: 'เนื่องจาก... / เพราะว่า... · Explicit formal reason "because"',
      explanation:
        'บอกเหตุผลชัดเจนและเป็นทางการกว่า -아/어서 นิยมใช้ในงานเขียน การนำเสนอ และข้อสอบ TOPIK II หากเป็นคำนามใช้ N 때문에 โดยไม่ใส่ 기 และประโยคหลังไม่ใช้คำสั่ง/คำชวน',
      examples: [
        {
          sentence: '대중교통이 편리하기 때문에 출퇴근이 편합니다.',
          reading: 'Daejunggyotongi pyeollihagi ttaemune chultoegeuni pyeonhamnida.',
          translation: 'เนื่องจากระบบขนส่งสาธารณะสะดวก การเดินทางไปกลับที่ทำงานจึงสบาย',
        },
        {
          sentence: '갑작스러운 폭설 때문에 항공편이 지연되었습니다.',
          reading: 'Gapjakseureoun pokseol ttaemune hanggongpyeoni jiyeondoeeotseumnida.',
          translation: 'เนื่องจากหิมะตกหนักกะทันหัน เที่ยวบินจึงล่าช้า',
        },
      ],
      cloze: {
        prompt: '건강을 유지하___ 때문에 매일 아침 스트레칭을 합니다.',
        answer: '기',
        hint: 'โครงสร้าง V/A + ___ 때문에',
      },
    },
    {
      pattern: '-(으)ㄹ 뿐만 아니라',
      reading: '-(eu)l ppunman anira',
      formula: 'V/A + (으)ㄹ 뿐만 아니라 | N + 뿐만 아니라',
      meaning: 'ไม่เพียงแต่...แต่ยัง...อีกด้วย · "Not only ... but also"',
      explanation:
        'ใช้เพิ่มข้อมูลหรือคุณสมบัติที่ไปในทิศทางเดียวกัน (บวก+บวก หรือ ลบ+ลบ) ประโยคหลังมักมีคำช่วย 도 (ก็...ด้วย) เพื่อเสริมความหมาย',
      examples: [
        {
          sentence: '그녀는 영어를 잘할 뿐만 아니라 일본어도 유창해요.',
          reading: 'Geunyeoneun Yeongeoreul jalhal ppunman anira Ilboneodo yuchanghaeyo.',
          translation: 'เธอไม่เพียงแต่เก่งภาษาอังกฤษ แต่ยังพูดภาษาญี่ปุ่นได้คล่องอีกด้วย',
        },
        {
          sentence: '이 도시는 경치가 아름다울 뿐만 아니라 음식도 훌륭합니다.',
          reading: 'I dosineun gyeongchiga areumdaul ppunman anira eumsikdo hullyunghamnida.',
          translation: 'เมืองนี้ไม่เพียงแต่มีทิวทัศน์งดงาม แต่อาหารก็ยอดเยี่ยมด้วย',
        },
      ],
      cloze: {
        prompt: '이 카페는 커피가 맛있___ 뿐만 아니라 분위기도 조용해요. (맛있다)',
        answer: '을',
        hint: '맛있다 มีตัวสะกด + 을 뿐만 아니라',
      },
    },
    {
      pattern: '-게 되다',
      reading: '-ge doeda',
      formula: 'V stem + 게 되다',
      meaning: 'ได้กลายมาเป็น... / เกิดเหตุให้ต้อง... · Come to / end up (external shift)',
      explanation:
        'เน้นการเปลี่ยนแปลงของสถานการณ์หรือความสามารถที่เกิดขึ้นจากปัจจัยภายนอกหรือตามกาลเวลา ไม่ใช่การบังคับตั้งใจทำเองโดยตรง (เช่น ได้มาทำงานที่เกาหลี, เริ่มชอบกินอาหารเผ็ด)',
      examples: [
        {
          sentence: '우연히 친구 소개로 이 회사에서 일하게 되었어요.',
          reading: 'Uyeonhi chingu sogaero i hoesaeseo ilhage doeeosseoyo.',
          translation: 'บังเอิญเพื่อนแนะนำเลยได้มาทำงานที่บริษัทนี้',
        },
        {
          sentence: '매일 꾸준히 연습하니까 자연스럽게 발음이 좋아지게 됐어요.',
          reading: 'Maeil kkujunhi yeonseuphanikka jayeonseureopge bareumi joajige dwaesseoyo.',
          translation: 'พอฝึกสม่ำเสมอทุกวัน การออกเสียงก็ค่อยๆ ดีขึ้นเองโดยธรรมชาติ',
        },
      ],
      cloze: {
        prompt: '유학을 가면서 처음으로 혼자 살___ 되었어요.',
        answer: '게',
        hint: 'โครงสร้าง V + ___ 되다',
      },
    },
    {
      pattern: '-(으)ㄴ 적이 있다/없다',
      reading: '-(eu)n jeogi itda / eopda',
      formula: 'V (มีตัวสะกด) + 은 적이 있다/없다 | V (ไม่มีตัวสะกด/ㄹ) + ㄴ 적이 있다/없다',
      meaning: 'เคย... / ไม่เคย... (ประสบการณ์ในอดีต) · Having or lacking past experience',
      explanation:
        'ใช้ถามหรือเล่าประสบการณ์ชีวิตที่เคยเกิดหรือไม่เคยเกิดขึ้นเลย ใช้เฉพาะกับคำกริยาเท่านั้น หากพูดว่าไม่เคยเลยมักใส่ 한 번도 ไว้ข้างหน้า',
      examples: [
        {
          sentence: '한국에서 한옥에 묵어 본 적이 있어요?',
          reading: 'Hangugeseo hanoge mugeo bon jeogi isseoyo?',
          translation: 'คุณเคยลองพักบ้านฮันอกที่เกาหลีไหมคะ',
        },
        {
          sentence: '저는 아직 스키를 타 본 적이 한 번도 없어요.',
          reading: 'Jeoneun ajik seukireul ta bon jeogi han beondo eopseoyo.',
          translation: 'ฉันยังไม่เคยลองเล่นสกีเลยสักครั้ง',
        },
      ],
      cloze: {
        prompt: '이렇게 맑은 밤하늘을 ___ 적이 없어요. (보다)',
        answer: '본',
        hint: '보다 ไม่มีตัวสะกด + ㄴ 적이 없다',
      },
    },
    {
      pattern: '-기 전에 · -(으)ㄴ 후에',
      reading: '-gi jeone · -(eu)n hue',
      formula: 'V + 기 전에 (ก่อน...) | V + (으)ㄴ 후에 (หลังจาก...) | N + 전에 / 후에',
      meaning: 'ก่อนที่จะ... / หลังจากที่... · Temporal order "before / after"',
      explanation:
        'ช่วยเรียงลำดับเหตุการณ์อย่างชัดเจน ระวังความต่างของรูปเชื่อม: 전에 ใช้ -기 전에 (ไม่ผันตามตัวสะกด) ส่วน 후에 ใช้ -(으)ㄴ 후에 (รูปอดีตขยายนาม) และหลังคำนามใช้ตรงๆ เช่น 식사 후에',
      examples: [
        {
          sentence: '잠들기 전에 휴대폰을 멀리 두고 책을 읽어요.',
          reading: 'Jamdeulgi jeone hyudaeponerul meolli dugo chaegeul ilgeoyo.',
          translation: 'ก่อนนอนฉันวางมือถือไว้ห่างๆ แล้วอ่านหนังสือ',
        },
        {
          sentence: '발표를 마친 후에 질의응답 시간을 가졌습니다.',
          reading: 'Balpyoreul machin hue jiruieungdap siganeul gajyeotseumnida.',
          translation: 'หลังจากจบการนำเสนอ ก็ได้มีช่วงถาม-ตอบ',
        },
      ],
      cloze: {
        prompt: '서류를 제출하___ 전에 오타가 없는지 확인하세요.',
        answer: '기',
        hint: 'โครงสร้าง V + ___ 전에',
      },
    },
    {
      pattern: '-아/어지다',
      reading: '-a / -eojida',
      formula: 'Adj stem + 아/어지다',
      meaning: 'ค่อยๆ กลายเป็น...มากขึ้น · Gradual change of state "become + Adj"',
      explanation:
        'เปลี่ยนคำคุณศัพท์ให้กลายเป็นคำกริยาที่สื่อถึงการเปลี่ยนแปลงสภาพอย่างต่อเนื่อง เช่น 춥다 (หนาว) -> 추워지다 (เริ่มหนาวขึ้น), 건강하다 -> 건강해지다 (แข็งแรงขึ้น)',
      examples: [
        {
          sentence: '가을이 되니 아침저녁으로 공기가 쌀쌀해졌어요.',
          reading: 'Gaeuri doeni achimjeonyeogeuro gonggiga ssalssalhaejyeosseoyo.',
          translation: 'พอเข้าฤดูใบไม้ร่วง อากาศช่วงเช้าและเย็นก็เย็นยะเยือกขึ้น',
        },
        {
          sentence: '지하철 노선이 늘어나서 이동이 훨씬 편해졌습니다.',
          reading: 'Jihacheol noseoni neureonaseo idongi hwolssin pyeonhaejyeotseumnida.',
          translation: 'เพราะสายรถไฟใต้ดินเพิ่มขึ้น การเดินทางจึงสะดวกขึ้นมาก',
        },
      ],
      cloze: {
        prompt: '꾸준히 운동했더니 체력이 많이 좋아___ . (좋아지다 - อดีตสุภาพ)',
        answer: '졌어요',
        hint: 'ผัน 지다 เป็นอดีตสุภาพ (-졌어요)',
      },
    },
    {
      pattern: '-(으)ㄹ 줄 알다/모르다',
      reading: '-(eu)l jul alda / moreuda',
      formula: 'V + (으)ㄹ 줄 알다/모르다 (ทำเป็น/ไม่เป็น) | Past: -(으)ㄹ 줄 알았다 (นึกว่า...)',
      meaning: 'รู้วิธีทำ / ทำไม่เป็น (และรูปอดีตแปลว่า "นึกว่า...") · Knowing how to & mistaken assumption',
      explanation:
        'ในรูปปัจจุบันใช้บอกทักษะที่เรียนรู้มา (ขับรถเป็น ทำอาหารไม่เป็น) แต่เมื่อใช้รูปอดีต 알았다/몰랐다 จะเปลี่ยนความหมายเป็น "นึกว่า...เสียอีก / ไม่นึกเลยว่า..."',
      examples: [
        {
          sentence: '어릴 때 배워서 피아노를 조금 칠 줄 알아요.',
          reading: 'Eoril ttae baewoseo pianoreul jogeum chil jul arayo.',
          translation: 'เพราะเรียนตอนเด็ก เลยพอเล่นเปียโนเป็นนิดหน่อย',
        },
        {
          sentence: '오늘 비가 이렇게 많이 올 줄 몰랐어요.',
          reading: 'Oneul biga ireoke mani ol jul mollasseoyo.',
          translation: 'ไม่นึกเลยว่าวันนี้ฝนจะตกหนักขนาดนี้',
        },
      ],
      cloze: {
        prompt: '저는 아직 김치를 담___ 줄 몰라요. (담그다)',
        answer: '글',
        hint: '담그다 ไม่มีตัวสะกด + ㄹ (담그 + ㄹ -> 담글)',
      },
    },
    {
      pattern: '-도록',
      reading: '-dorok',
      formula: 'V stem + 도록',
      meaning: 'เพื่อที่จะให้... / จนกระทั่งถึงระดับ... · Purpose "so that" or extent "until"',
      explanation:
        'ใช้บอกจุดประสงค์หรือเป้าหมายของการกระทำ (พูดช้าๆ เพื่อที่ทุกคนจะได้เข้าใจ) และใช้บอกขอบเขตหรือระดับความเข้มข้น (ทำงานจนดึกดื่น 밤늦도록)',
      examples: [
        {
          sentence: '뒷자리에 앉은 사람도 잘 들을 수 있도록 크게 말해 주세요.',
          reading: 'Dwitjarie anjeun saramdo jal deureul su itdorok keuge malhae juseyo.',
          translation: 'กรุณาพูดเสียงดังเพื่อให้คนที่นั่งแถวหลังได้ยินชัดเจนด้วยครับ',
        },
        {
          sentence: '어젯밤에는 밤이 깊도록 친구와 이야기를 나눴어요.',
          reading: 'Eojetbameneun bami gipdorok chinguwa iyagireul nanwosseoyo.',
          translation: 'เมื่อคืนฉันคุยกับเพื่อนจนดึกดื่นเลย',
        },
      ],
      cloze: {
        prompt: '감기에 걸리지 않___ 따뜻하게 입고 나가세요.',
        answer: '도록',
        hint: 'โครงสร้างเพื่อจุดประสงค์ V + ___ ("เพื่อที่จะไม่...")',
      },
    },
    {
      pattern: '-거나',
      reading: '-geona',
      formula: 'V/A stem + 거나',
      meaning: 'หรือ / ไม่ก็... (เลือกอย่างใดอย่างหนึ่ง) · Choice between actions or states "or"',
      explanation:
        'ใช้เชื่อมกริยาหรือคำคุณศัพท์เพื่อระบุทางเลือก (สำหรับคำนามใช้ -(이)나 แทน) สามารถใช้ซ้ำในสองกริยาเพื่อบอกว่า "ไม่ว่าจะทำ A หรือ B"',
      examples: [
        {
          sentence: '주말에는 주로 영화를 보거나 카페에서 책을 읽어요.',
          reading: 'Jumareneun juro yeonghwareul bogeona kapeeseo chaegeul ilgeoyo.',
          translation: 'วันหยุดสุดสัปดาห์ส่วนใหญ่ฉันจะดูหนังหรือไม่ก็อ่านหนังสือที่คาเฟ่',
        },
        {
          sentence: '문제가 생기거나 도움이 필요하면 바로 연락해 주세요.',
          reading: 'Munjega saenggigeona doumi piryohamyeon baro yeollakhae juseyo.',
          translation: 'ถ้าเกิดปัญหาหรือต้องการความช่วยเหลือ ติดต่อมาทันทีเลยนะครับ',
        },
      ],
      cloze: {
        prompt: '스트레스를 받으면 음악을 듣___ 산책을 해요.',
        answer: '거나',
        hint: 'คำเชื่อมทางเลือกระหว่างสองกริยา ("หรือ")',
      },
    },
    {
      pattern: '-아/어도 되다',
      reading: '-a / -eodo doeda',
      formula: 'V/A stem + 아/어도 되다 | ห้ามทำ: -(으)면 안 되다',
      meaning: 'ทำ...ก็ได้ / ขออนุญาตทำ... · Asking & granting permission "may / it is okay to"',
      explanation:
        'ใช้ขออนุญาตอย่างสุภาพ (-아/어도 될까요?) หรืออนุญาตให้ทำได้ (-아/어도 돼요) รูปปฏิเสธว่า "ไม่จำเป็นต้องทำก็ได้" คือ -지 않아도 되다 ส่วน "ห้ามทำ" คือ -(으)면 안 되다',
      examples: [
        {
          sentence: '박물관 안에서 플래시 없이 사진을 찍어도 되나요?',
          reading: 'Bangmulgwan aneseo peullaesi eopsi sajineul jjigeodo doenayo?',
          translation: 'ในพิพิธภัณฑ์ถ่ายรูปโดยไม่เปิดแฟลชได้ไหมคะ',
        },
        {
          sentence: '오늘은 일찍 끝났으니 먼저 퇴근해도 돼요.',
          reading: 'Oneureun iljjik kkeunnasseuni meonjeo toegeunhaedo dwaeyo.',
          translation: 'วันนี้เสร็จงานเร็ว กลับบ้านก่อนได้เลยครับ',
        },
      ],
      cloze: {
        prompt: '잠시 여기에 짐을 두어___ 될까요?',
        answer: '도',
        hint: 'โครงสร้างขออนุญาต -아/어___ 되다',
      },
    },
  ],

  'kr-t4': [
    {
      pattern: '-는 바람에',
      reading: '-neun barame',
      formula: 'V stem + 는 바람에 (ประโยคหลังเป็นผลลบ/ไม่คาดคิดในอดีต)',
      meaning: 'เพราะดันเกิด...ขึ้น (จึงเกิดผลเสียตามมาโดยไม่ตั้งใจ) · Unintended negative cause',
      explanation:
        'ใช้เมื่อสาเหตุที่เกิดขึ้นกะทันหันทำให้เกิดผลลัพธ์เชิงลบหรือไม่ได้คาดคิด ประโยคหลังมักเป็นรูปอดีตและไม่ใช้กับคำสั่ง/คำชวน (เช่น เพราะฝนเทลงมาเลยเปียกหมด)',
      examples: [
        {
          sentence: '갑자기 정전이 되는 바람에 작성하던 파일을 저장 못 했어요.',
          reading: 'Gapjagi jeongjeoni doeneun barame jakseonghadeon paireul jeojang mot haesseoyo.',
          translation: 'เพราะไฟดับกะทันหัน เลยบันทึกไฟล์ที่กำลังพิมพ์อยู่ไม่ทัน',
        },
        {
          sentence: '알람을 못 듣고 늦잠을 자는 바람에 첫차를 놓쳤어요.',
          reading: 'Allameul mot deutgo neutjameul janeun barame cheotchareul nochyeosseoyo.',
          translation: 'เพราะไม่ได้ยินนาฬิกาปลุกจนตื่นสาย เลยตกรถเที่ยวแรก',
        },
      ],
      cloze: {
        prompt: '지하철이 고장 나___ 바람에 면접에 늦고 말았어요.',
        answer: '는',
        hint: 'โครงสร้าง V + ___ 바람에',
      },
    },
    {
      pattern: '-는 덕분에',
      reading: '-neun deokbune',
      formula: 'V + 는 / (으)ㄴ 덕분에 | N + 덕분에 (ผลลัพธ์เชิงบวก)',
      meaning: 'ต้องขอบคุณ... / เพราะได้รับอานิสงส์จาก... · Positive cause "thanks to"',
      explanation:
        'ตรงข้ามกับ -는 바람에 โดยใช้เมื่อผลลัพธ์ในประโยคหลังเป็นเรื่องดีหรือน่าขอบคุณเท่านั้น (ใช้กับผลเสียไม่ได้ เว้นแต่ประชดในภาษาพูด)',
      examples: [
        {
          sentence: '선배가 꼼꼼히 도와준 덕분에 첫 프로젝트를 무사히 마쳤어요.',
          reading: 'Seonbaega kkomkkomhi dowajun deokbune cheot peurojekteureul musahi machyeosseoyo.',
          translation: 'ต้องขอบคุณรุ่นพี่ที่ช่วยดูให้อย่างละเอียด โปรเจกต์แรกเลยจบลงอย่างราบรื่น',
        },
        {
          sentence: '매일 꾸준히 단어장을 복습한 덕분에 읽기 속도가 빨라졌어요.',
          reading: 'Maeil kkujunhi daneojangeul bokseuphan deokbune ilkgi sokdoga ppallajyeosseoyo.',
          translation: 'เพราะทบทวนสมุดคำศัพท์สม่ำเสมอทุกวัน ความเร็วในการอ่านเลยเพิ่มขึ้น',
        },
      ],
      cloze: {
        prompt: '미리 예매해 둔 ___ 좋은 자리에서 공연을 봤어요.',
        answer: '덕분에',
        hint: 'แปลว่า "ต้องขอบคุณ / เพราะได้..." สำหรับผลลัพธ์เชิงบวก',
      },
    },
    {
      pattern: '-(으)ㄹ 뻔하다',
      reading: '-(eu)l ppeonhada',
      formula: 'V (มีตัวสะกด) + 을 뻔했다 | V (ไม่มีตัวสะกด/ㄹ) + ㄹ 뻔했다',
      meaning: 'เกือบจะ...ไปแล้ว (แต่รอดมาได้) · Narrow escape "almost happened"',
      explanation:
        'ใช้เล่าเหตุการณ์เฉียดฉิวที่เกือบจะเกิดขึ้นจริงแต่สุดท้ายไม่ได้เกิด มักผันเป็นอดีต -(으)ㄹ 뻔했다 และมักใช้คู่กับ 큰일 날 뻔했어요 (เกือบแย่แล้ว!)',
      examples: [
        {
          sentence: '길이 빙판이라서 계단에서 미끄러질 뻔했어요.',
          reading: 'Giri bingpaniraseo gyedaneseo mikkeureojil ppeonhaesseoyo.',
          translation: 'เพราะทางเป็นน้ำแข็ง ฉันเลยเกือบจะลื่นล้มตรงบันไดไปแล้ว',
        },
        {
          sentence: '여권을 집에 두고 공항에 갈 뻔했습니다.',
          reading: 'Yeogwoneul jibe dugo gonghange gal ppeonhaetseumnida.',
          translation: 'เกือบจะลืมพาสปอร์ตไว้ที่บ้านแล้วไปสนามบินเสียแล้ว',
        },
      ],
      cloze: {
        prompt: '조금만 늦었으면 마지막 기차를 놓___ 뻔했어요. (놓치다)',
        answer: '칠',
        hint: '놓치다 ไม่มีตัวสะกด + ㄹ 뻔했어요',
      },
    },
    {
      pattern: '-아/어 버리다',
      reading: '-a / -eo beorida',
      formula: 'V stem + 아/어 버리다',
      meaning: 'ทำ...ไปเสียหมด / เสร็จสิ้นสมบูรณ์ (สื่อความเสียดายหรือโล่งใจ) · Completion with regret or relief',
      explanation:
        'สื่อว่าการกระทำจบลงอย่างสมบูรณ์แบบโดยย้อนกลับไม่ได้ พร้อมน้ำเสียงอารมณ์ของผู้พูด: เสียดาย/ตกใจ (ทำหายไปเสียแล้ว) หรือโล่งอก (ทำงานเสร็จหมดเกลี้ยงสักที)',
      examples: [
        {
          sentence: '너무 배가 고파서 혼자 피자 한 판을 다 먹어 버렸어요.',
          reading: 'Neomu baega gopaseo honja pija han paneul da meogeo beoryeosseoyo.',
          translation: 'หิวมากจนกินพิซซ่าคนเดียวหมดถาดไปเสียแล้ว',
        },
        {
          sentence: '미루던 청소를 오늘 아침에 다 끝내 버렸더니 속이 시원해요.',
          reading: 'Mirudeon cheongsoreul oneul achime da kkeunnae beoryeotdeoni sogi siwonhaeyo.',
          translation: 'พอจัดการทำความสะอาดที่ผัดวันมาตลอดจนเสร็จเกลี้ยงเมื่อเช้าก็โล่งใจมาก',
        },
      ],
      cloze: {
        prompt: '아끼던 머그컵을 실수로 떨어뜨려서 깨뜨려 ___ . (버리다 - อดีตสุภาพ)',
        answer: '버렸어요',
        hint: 'ผัน 버리다 เป็นอดีตสุภาพ',
      },
    },
    {
      pattern: '-기는 하지만',
      reading: '-gineun hajiman',
      formula: 'V/A stem + 기는 하지만 (ภาษาพูดย่อเป็น -긴 하지만)',
      meaning: 'ก็จริงอยู่ที่...แต่ว่า... · Partial concession "admittedly ..., yet ..."',
      explanation:
        'ยอมรับข้อเท็จจริงในส่วนแรกก่อน แล้วจึงยกประเด็นขัดแย้งหรือข้อจำกัดสำคัญกว่าในส่วนหลัง ให้ความรู้สึกสุภาพและรอบคอบกว่า -지만 ธรรมดา',
      examples: [
        {
          sentence: '그 노트북이 가볍기는 하지만 배터리가 빨리 닳아요.',
          reading: 'Geu noteubugi gabyeopgineun hajiman baeteorigha ppalli darayo.',
          translation: 'โน้ตบุ๊กเครื่องนั้นเบาก็จริง แต่แบตเตอรี่หมดเร็ว',
        },
        {
          sentence: '열심히 설명을 듣기는 했지만 아직 완전히 이해되지는 않아요.',
          reading: 'Yeolsimhi seolmyeongeul deutgineun haetjiman ajik wanjeonhi ihaedoejineun anayo.',
          translation: 'ก็ตั้งใจฟังคำอธิบายแล้วนะ แต่ก็ยังไม่เข้าใจทั้งหมดอยู่ดี',
        },
      ],
      cloze: {
        prompt: '집이 조금 좁___ 하지만 채광이 좋아서 만족해요.',
        answer: '기는',
        hint: 'โครงสร้างยอมรับบางส่วน A + ___ 하지만',
      },
    },
    {
      pattern: '-는 길에',
      reading: '-neun gire',
      formula: 'กริยาการเดินทาง (가다/오다/나가다/퇴근하다) + 는 길에',
      meaning: 'ระหว่างทางที่กำลังไป/กลับ... · On the way to / from',
      explanation:
        'ใช้เมื่อแวะทำกิจกรรมอีกอย่างระหว่างเดินทางจากจุดหนึ่งไปอีกจุดหนึ่ง ใช้เฉพาะกับกริยาแสดงการเคลื่อนที่เท่านั้น',
      examples: [
        {
          sentence: '퇴근하는 길에 마트에 들러서 우유와 달걀을 샀어요.',
          reading: 'Toegeunhaneun gire mateue deulleoseo uyuwah dalgyareul sasseoyo.',
          translation: 'ระหว่างทางกลับจากที่ทำงาน ฉันแวะซูเปอร์มาร์เก็ตซื้อนมกับไข่',
        },
        {
          sentence: '공항으로 가는 길에 우연히 대학 동기를 만났어요.',
          reading: 'Gonghangeuro ganeun gire uyeonhi daehak donggireul mannasseoyo.',
          translation: 'ระหว่างทางไปสนามบิน บังเอิญเจอเพื่อนรุ่นเดียวกันสมัยมหาลัย',
        },
      ],
      cloze: {
        prompt: '학교에 가___ 길에 우체국에 편지를 부쳤어요.',
        answer: '는',
        hint: 'โครงสร้าง กริยาเคลื่อนที่ + ___ 길에',
      },
    },
    {
      pattern: '-는 편이다',
      reading: '-neun pyeonida',
      formula: 'V + 는 편이다 | A + (으)ㄴ 편이다',
      meaning: 'ค่อนข้างจะ... / จัดอยู่ในกลุ่มที่... · Tend to be / relatively on the ... side',
      explanation:
        'ใช้ประเมินลักษณะหรือพฤติกรรมแบบไม่สุดโต่ง (เช่น ไม่ได้เก่งที่สุดแต่ก็ถือว่าค่อนข้างดี) ช่วยให้ภาษาเกาหลีฟังดูเป็นธรรมชาติและถ่อมตนมาก',
      examples: [
        {
          sentence: '저는 평소 약속 시간을 잘 지키는 편이에요.',
          reading: 'Jeoneun pyeongso yaksok siganeul jal jikineun pyeonieyo.',
          translation: 'ปกติฉันเป็นคนค่อนข้างตรงต่อเวลานัดค่ะ',
        },
        {
          sentence: '이 동네는 중심가보다 집값이 비교적 저렴한 편입니다.',
          reading: 'I dongneneun jungsimgaboda jipgapsi bigyojeok jeoryeomhan pyeonimnida.',
          translation: 'ย่านนี้ค่าเช่าบ้านถือว่าค่อนข้างประหยัดเมื่อเทียบกับใจกลางเมือง',
        },
      ],
      cloze: {
        prompt: '우리 팀 분위기는 전반적으로 자유로___ 편이에요. (자유롭다)',
        answer: '운',
        hint: '자유롭다 ผันแบบ ㅂ 불규칙 + ㄴ -> 자유로운',
      },
    },
    {
      pattern: '-다고 하다 / -냐고 하다',
      reading: '-dago hada / -nyago hada',
      formula: 'บอกเล่า: V -ㄴ/는다고, A -다고, N -(이)라고 | คำถาม: -(으/느)냐고 | คำสั่ง: -(으)라고',
      meaning: 'ประโยคอ้างอิงคำพูดทางอ้อม ("บอกว่า... / ถามว่า...") · Indirect quotation',
      explanation:
        'ไวยากรณ์สำคัญมากใน TOPIK II ใช้เล่าต่อคำพูด ข่าวสาร หรือคำถามของผู้อื่น ในภาษาพูดนิยมย่อเป็น -대요, -냬요, -래요, -재요',
      examples: [
        {
          sentence: '일기예보에서 내일 오후부터 기온이 크게 떨어진다고 했어요.',
          reading: 'Ilgiyeboseo naeil ohubuteo gioni keuge tteoreojindago haesseoyo.',
          translation: 'พยากรณ์อากาศบอกว่าตั้งแต่พรุ่งนี้บ่ายอุณหภูมิจะลดลงมาก',
        },
        {
          sentence: '직원이 저에게 회원 카드가 있느냐고 물었어요.',
          reading: 'Jigwoni jeoege hoewon kadeuga inneunyago mureosseoyo.',
          translation: 'พนักงานถามฉันว่ามีบัตรสมาชิกไหม',
        },
      ],
      cloze: {
        prompt: '선배가 이번 주 회의는 온라인으로 진행한___ 했어요.',
        answer: '다고',
        hint: 'บอกเล่ากริยาปัจจุบัน 진행하다 -> 진행한___ 하다',
      },
    },
    {
      pattern: '-(으)ㄴ/는 척하다',
      reading: '-(eu)n / -neun cheokhada',
      formula: 'V ปัจจุบัน: -는 척하다 | V อดีต / A: -(으)ㄴ 척하다 | N + 인 척하다',
      meaning: 'แกล้งทำเป็น... / แสร้งทำเป็น... · Pretending to do or be',
      explanation:
        'ใช้เมื่อแสร้งทำท่าทีให้ตรงข้ามกับความจริง เช่น แกล้งหลับ แกล้งไม่รู้ หรือแกล้งทำเป็นไม่เป็นไร ทั้งที่จริงแล้วรู้สึกอีกอย่าง',
      examples: [
        {
          sentence: '모르는 내용인데도 당황해서 아는 척했어요.',
          reading: 'Moreuneun naeyongindedo danghwanghaeseo aneun cheokhaesseoyo.',
          translation: 'ทั้งที่เป็นเนื้อหาที่ไม่รู้แต่เพราะทำตัวไม่ถูกเลยแกล้งทำเป็นรู้ไป',
        },
        {
          sentence: '그 아이는 혼날까 봐 자는 척하고 이불을 뒤집어썼어요.',
          reading: 'Geu aineun honnalkka bwa janeun cheokhago ibureul dwijibeosseosseoyo.',
          translation: 'เด็กคนนั้นกลัวถูกดุเลยแกล้งหลับแล้วดึงผ้าห่มคลุมโปง',
        },
      ],
      cloze: {
        prompt: '실은 많이 아팠지만 부모님이 걱정하실까 봐 괜찮은 ___ 했어요.',
        answer: '척',
        hint: 'โครงสร้างแกล้งทำเป็น -(으)ㄴ ___ 하다',
      },
    },
    {
      pattern: '-아/어 놓다',
      reading: '-a / -eo nota',
      formula: 'V stem + 아/어 놓다 (ใกล้เคียงกับ -아/어 두다)',
      meaning: 'ทำเตรียมไว้ล่วงหน้า / ทำค้างสภาพนั้นไว้ · Doing in advance & maintaining the state',
      explanation:
        'เน้นว่าได้ทำกริยานั้นเตรียมพร้อมไว้สำหรับอนาคต หรือผลของการกระทำยังคงอยู่ต่อเนื่อง เช่น เปิดหน้าต่างทิ้งไว้ จองตั๋วไว้ล่วงหน้าแล้ว',
      examples: [
        {
          sentence: '손님이 오시기 전에 거실을 깨끗이 치워 놓았어요.',
          reading: 'Sonnimi osigi jeone geosireul kkaekkeusi chiwo noasseoyo.',
          translation: 'ฉันเก็บกวาดห้องนั่งเล่นเตรียมไว้ให้สะอาดก่อนแขกจะมาถึงแล้ว',
        },
        {
          sentence: '환기가 되도록 창문을 조금 열어 놓았습니다.',
          reading: 'Hwangiga doedorok changmuneul jogeum yeoreo noatseumnida.',
          translation: 'เปิดหน้าต่างแง้มทิ้งไว้เพื่อให้อากาศถ่ายเท',
        },
      ],
      cloze: {
        prompt: '내일 일찍 출발해야 하니까 오늘 밤에 짐을 미리 싸 ___ . (놓다 - รูปชวน/บอกเล่าสุภาพ)',
        answer: '놓아요',
        hint: 'ผัน 놓다 เป็นรูปสุภาพ -아요',
      },
    },
    {
      pattern: '-(으)ㄹ 수밖에 없다',
      reading: '-(eu)l subakke eopda',
      formula: 'V/A (มีตัวสะกด) + 을 수밖에 없다 | (ไม่มีตัวสะกด/ㄹ) + ㄹ 수밖에 없다',
      meaning: 'ไม่มีทางเลือกอื่นนอกจากต้อง... · Having no choice but to',
      explanation:
        'สื่อว่าในสถานการณ์นั้นไม่มีวิธีอื่นเหลือแล้ว จำเป็นต้องทำหรือเกิดผลเช่นนั้นอย่างหลีกเลี่ยงไม่ได้',
      examples: [
        {
          sentence: '기상 악화로 배가 뜨지 않아 일정을 하루 미룰 수밖에 없었어요.',
          reading: 'Gisang akhwaro baega tteuji ana iljeongeul haru mirul subakke eopseosseoyo.',
          translation: 'เพราะสภาพอากาศเลวร้ายเรือออกไม่ได้ เลยไม่มีทางเลือกอื่นนอกจากเลื่อนกำหนดการไปหนึ่งวัน',
        },
        {
          sentence: '원자재 가격이 계속 오르면 제품 가격도 오를 수밖에 없습니다.',
          reading: 'Wonjajae gagyeogi gyesok oreumyeon jepum gagyeokdo oreul subakke eopseumnida.',
          translation: 'หากราคาวัตถุดิบพุ่งขึ้นเรื่อยๆ ราคาสินค้าก็ย่อมต้องปรับขึ้นอย่างเลี่ยงไม่ได้',
        },
      ],
      cloze: {
        prompt: '막차를 놓쳐서 택시를 ___ 수밖에 없었어요. (타다)',
        answer: '탈',
        hint: '타다 ไม่มีตัวสะกด + ㄹ',
      },
    },
    {
      pattern: '-는 데 (시간/돈이) 걸리다/들다',
      reading: '-neun de geollida / deulda',
      formula: 'V stem + 는 데 + เวลา/ค่าใช้จ่าย/ความพยายาม + 걸리다 / 들다 / 필요하다',
      meaning: 'ในการทำ...ต้องใช้เวลา/เงิน/ความพยายาม... · Resources required to do something',
      explanation:
        'ระวังการเว้นวรรค! "-는 데" (เว้นวรรคก่อน 데) หมายถึง "ในการทำสิ่งนั้น" ใช้บอกเวลา เงิน หรือความพยายามที่ต้องทุ่มลงไป (เวลาใช้ 걸리다, เงินและแรงใช้ 들다)',
      examples: [
        {
          sentence: '새로운 프로그램에 익숙해지는 데 약 두 달이 걸렸어요.',
          reading: 'Saeroun peurogeuraeme iksukhaejineun de yak du dari geollyeosseoyo.',
          translation: 'ในการปรับตัวให้คุ้นเคยกับโปรแกรมใหม่ใช้เวลาประมาณสองเดือน',
        },
        {
          sentence: '오래된 주택을 수리하는 데 예상보다 비용이 많이 들었습니다.',
          reading: 'Oraedoen jutaegal surihaneun de yesangboda biyongi mani deureotseumnida.',
          translation: 'ในการซ่อมแซมบ้านเก่าต้องใช้ค่าใช้จ่ายมากกว่าที่คาดไว้มาก',
        },
      ],
      cloze: {
        prompt: '이 논문을 완성하___ 데 꼬박 일 년이 걸렸습니다.',
        answer: '는',
        hint: 'โครงสร้าง V + ___ 데 (เวลา) 걸리다',
      },
    },
  ],

  'kr-t5': [
    {
      pattern: '-는 탓에',
      reading: '-neun tase',
      formula: 'V + 는 / (으)ㄴ 탓에 | A + (으)ㄴ 탓에 | N + 탓에',
      meaning: 'เป็นเพราะความผิด/ข้อบกพร่องของ...จึงเกิดผลเสีย · Attributing a negative outcome to a cause',
      explanation:
        'ใช้ตำหนิหรือชี้สาเหตุของผลลัพธ์ด้านลบ (ตรงข้ามกับ 덕분에 และเป็นทางการกว่า 바람에) นิยมใช้ทั้งในบทความข่าวและข้อสอบเขียน TOPIK II ข้อ 54',
      examples: [
        {
          sentence: '오랜 가뭄이 지속된 탓에 올해 농작물 수확량이 크게 줄었다.',
          reading: 'Oraen gamumi jisokdoen tase olhae nongjangmul suhwangnyangi keuge jureotda.',
          translation: 'เป็นเพราะภัยแล้งยืดเยื้อมานาน ผลผลิตทางการเกษตรปีนี้จึงลดลงอย่างมาก',
        },
        {
          sentence: '사전 점검을 소홀히 한 탓에 시스템 오류가 발생했다.',
          reading: 'Sajeon jeomgeomeul soholhi han tase siseutem oryuga balsaenghaetda.',
          translation: 'เป็นเพราะละเลยการตรวจสอบล่วงหน้า จึงเกิดข้อผิดพลาดของระบบขึ้น',
        },
      ],
      cloze: {
        prompt: '무리하게 야근을 계속한 ___ 건강이 급격히 나빠졌다.',
        answer: '탓에',
        hint: 'คำเชื่อมสาเหตุเชิงลบ ("เป็นเพราะความบกพร่องของ...")',
      },
    },
    {
      pattern: '-(으)ㄴ/는 반면(에)',
      reading: '-(eu)n / -neun banmyeon(e)',
      formula: 'V + 는 반면에 | A + (으)ㄴ 반면에 | N + 인 반면에',
      meaning: 'ในทางตรงกันข้าม / ขณะที่อีกด้านหนึ่ง... · Formal contrast "whereas / on the other hand"',
      explanation:
        'ใช้เปรียบเทียบด้านตรงข้ามสองด้านของสิ่งเดียวกัน หรือเปรียบเทียบสองกลุ่มที่แตกต่างกันชัดเจน เป็นไวยากรณ์คู่บุญของข้อสอบเขียนกราฟ TOPIK II ข้อ 53',
      examples: [
        {
          sentence: '온라인 쇼핑은 시간 제약이 없는 반면에 실물을 직접 확인하기 어렵다.',
          reading: 'Onlain syopingeun sigan jeyagi eomneun banmyeone silmureul jikjeop hwaginhagi eoryeopda.',
          translation: 'การช้อปปิ้งออนไลน์ไม่มีข้อจำกัดเรื่องเวลา แต่ในทางกลับกันก็ตรวจสอบของจริงได้ยาก',
        },
        {
          sentence: '청년층의 이용률은 급증한 반면 고령층의 이용률은 정체되었다.',
          reading: 'Cheongnyeoncheungui iyongnyureun geupjeunghan banmyeon goryeongcheungui iyongnyureun jeongchedoeeotda.',
          translation: 'อัตราการใช้งานในกลุ่มคนรุ่นใหม่พุ่งสูงขึ้น ขณะที่กลุ่มผู้สูงอายุยังคงทรงตัว',
        },
      ],
      cloze: {
        prompt: '도시 생활은 편리___ 반면에 주거 비용이 매우 높다. (편리하다)',
        answer: '한',
        hint: '편리하다 (Adj) + -(으)ㄴ 반면에 -> 편리한',
      },
    },
    {
      pattern: '-는 통에',
      reading: '-neun tonge',
      formula: 'V stem + 는 통에 | N + 통에',
      meaning: 'ท่ามกลางความวุ่นวายของ...จนทำให้... · Amidst commotion/disruption causing a negative result',
      explanation:
        'ใช้เมื่อสถานการณ์รอบข้างวุ่นวาย อึกทึก หรือโกลาหลมาก จนส่งผลกระทบเชิงลบตามมา มักใช้กับเหตุการณ์ที่มีเสียงดัง ฝูงชน หรือความชุลมุน',
      examples: [
        {
          sentence: '옆 건물에서 하루 종일 공사를 하는 통에 도저히 집중할 수 없었다.',
          reading: 'Yeop geonmureseo haru jongil gongsareul haneun tonge dojeohi jipjunghal su eopseotda.',
          translation: 'เพราะตึกข้างๆ ก่อสร้างเสียงดังตลอดทั้งวัน เลยไม่มีสมาธิเลยแม้แต่นิดเดียว',
        },
        {
          sentence: '아이들이 거실에서 뛰어노는 통에 전화 목소리가 잘 안 들렸다.',
          reading: 'Aideuri geosireseo ttwieononeun tonge jeonhwa moksoriga jal an deullyeotda.',
          translation: 'ท่ามกลางเสียงเด็กๆ วิ่งเล่นในห้องนั่งเล่น ทำให้ได้ยินเสียงในสายไม่ชัด',
        },
      ],
      cloze: {
        prompt: '관객들이 한꺼번에 쏟아져 나오___ 통에 일행과 헤어지고 말았다.',
        answer: '는',
        hint: 'โครงสร้าง V + ___ 통에',
      },
    },
    {
      pattern: '-기 마련이다',
      reading: '-gi maryeonida',
      formula: 'V/A stem + 기 마련이다',
      meaning: 'ย่อมเป็นธรรมดาที่จะ... / เป็นเรื่องที่หลีกเลี่ยงไม่ได้ · Bound to / naturally expected',
      explanation:
        'กล่าวถึงกฎเกณฑ์ธรรมชาติหรือความจริงทั่วไปในชีวิตที่ย่อมต้องเป็นไปเช่นนั้นตามเหตุและผล นิยมใช้ในบทความแสดงทัศนะและการให้กำลังใจ',
      examples: [
        {
          sentence: '누구나 처음 해 보는 일 앞에서는 실수하기 마련이다.',
          reading: 'Nuguna cheoeum hae boneun il apeseoneun silsuhagi maryeonida.',
          translation: 'ใครๆ ก็ย่อมทำพลาดได้เป็นธรรมดาเมื่อต้องเผชิญงานที่ทำเป็นครั้งแรก',
        },
        {
          sentence: '과도한 욕심을 부리면 결국 탈이 나기 마련입니다.',
          reading: 'Gwadohan yoksimeul burimyeon gyeolguk tari nagi maryeonimnida.',
          translation: 'หากโลภมากเกินพอดี สุดท้ายก็ย่อมเกิดปัญหาตามมาเป็นธรรมดา',
        },
      ],
      cloze: {
        prompt: '노력 없이 얻은 성과는 오래가지 못하___ 마련이다.',
        answer: '기',
        hint: 'โครงสร้าง V/A + ___ 마련이다',
      },
    },
    {
      pattern: '-(으)ㄹ 정도로',
      reading: '-(eu)l jeongdoro',
      formula: 'V/A + (으)ㄹ 정도로 | N + 정도로',
      meaning: 'ถึงขนาดที่ว่า... / ในระดับที่... · To the extent that',
      explanation:
        'ใช้ยกตัวอย่างเปรียบเทียบเพื่อให้เห็นระดับความเข้มข้นของอาการหรือสถานการณ์ในประโยคหลัง (เช่น เหนื่อยจนลืมตาไม่ขึ้น, อร่อยจนลืมเวลา)',
      examples: [
        {
          sentence: '목소리가 쉬어서 말을 못 할 정도로 목감기가 심했다.',
          reading: 'Moksoriga swieoseo mareul mot hal jeongdoro mokgamgiga simhaetda.',
          translation: 'เจ็บคอหนักมากถึงขนาดที่เสียงแหบจนพูดแทบไม่ได้',
        },
        {
          sentence: '그는 한국어 소설을 번역할 정도로 어휘력이 뛰어나다.',
          reading: 'Geuneun Hangugeo soseoreul beonyeokhal jeongdoro eohwiryeogi ttwieonada.',
          translation: 'เขามีคลังคำศัพท์ยอดเยี่ยมถึงระดับที่แปลนิยายภาษาเกาหลีได้',
        },
      ],
      cloze: {
        prompt: '눈을 뜰 수 없___ 정도로 햇빛이 강하게 내리쬈다. (없다)',
        answer: '을',
        hint: '없다 มีตัวสะกด + 을 정도로',
      },
    },
    {
      pattern: '-(으)ㄴ/는 셈이다',
      reading: '-(eu)n / -neun semida',
      formula: 'V อดีต / A: -(으)ㄴ 셈이다 | V ปัจจุบัน: -는 셈이다 | N + 인 셈이다',
      meaning: 'ถือว่าเท่ากับ... / เรียกได้ว่า... · Practically / virtually amounts to',
      explanation:
        'ใช้สรุปประเมินว่าเมื่อคำนวณหรือพิจารณาภาพรวมแล้ว สิ่งหนึ่งแทบจะเทียบเท่ากับอีกสิ่งหนึ่ง (เช่น จ่ายราคานี้ได้ทั้งสองชิ้นก็ถือว่าได้ฟรีหนึ่งชิ้น)',
      examples: [
        {
          sentence: '할인 쿠폰을 적용하니 정가의 절반 값에 산 셈이다.',
          reading: 'Harin kuponeul jeokyonghani jeonggaui jeolban gapse san semida.',
          translation: 'พอใช้คูปองส่วนลดแล้วก็ถือว่าซื้อมาในราคาครึ่งเดียวของราคาเต็ม',
        },
        {
          sentence: '기초 설계가 끝났으니 전체 공정의 절반은 마친 셈입니다.',
          reading: 'Gicho seolgyega kkeunnasseuni jeonche gongjeongui jeolbaneun machin semimnida.',
          translation: 'ในเมื่อออกแบบโครงสร้างพื้นฐานเสร็จแล้ว ก็ถือว่างานคืบหน้าไปครึ่งทางแล้ว',
        },
      ],
      cloze: {
        prompt: '십 년 넘게 이 동네에 살았으니 거의 고향이나 다름없___ 셈이다.',
        answer: '는',
        hint: '다름없다 ใช้รูปขยายนามปัจจุบัน -는 셈이다',
      },
    },
    {
      pattern: '-다시피 하다',
      reading: '-dasipi hada',
      formula: 'V stem + 다시피 하다 | ดูเพิ่มเติม: 알다시피 / 보다시피 (อย่างที่รู้/เห็น)',
      meaning: 'แทบจะเรียกได้ว่า... / ทำจนเกือบเหมือน... · Virtually / practically doing',
      explanation:
        'ใช้เกินจริงเล็กน้อยเพื่อเน้นว่ากริยานั้นเกิดขึ้นบ่อยมากหรือเกือบสมบูรณ์ 100% เช่น แทบจะกินนอนที่ห้องสมุด (도서관에서 살다시피 하다)',
      examples: [
        {
          sentence: '시험 기간에는 도서관에서 살다시피 하며 공부했다.',
          reading: 'Siheom giganeneun doseogwaneseo saldasipi hamyeo gongbuhaetda.',
          translation: 'ช่วงสอบฉันอ่านหนังสือจนแทบจะกินนอนอยู่ที่ห้องสมุดเลย',
        },
        {
          sentence: '일주일 내내 야근하느라 집에는 잠만 자러 들어가다시피 했다.',
          reading: 'Iljuil naenae yageunhaneura jibeneun jamman jareo deureogadasipi haetda.',
          translation: 'ทำโอทีตลอดทั้งสัปดาห์จนแทบจะกลับบ้านแค่เพื่อไปนอนเท่านั้น',
        },
      ],
      cloze: {
        prompt: '그 영화가 너무 좋아서 대사를 거의 외우___ 했어요.',
        answer: '다시피',
        hint: 'โครงสร้าง V + ___ 하다 ("แทบจะท่องจำได้")',
      },
    },
    {
      pattern: '-(으)ㅁ으로써',
      reading: '-(eu)meurosseo',
      formula: 'V (มีตัวสะกด) + 음으로써 | V (ไม่มีตัวสะกด/ㄹ) + ㅁ으로써',
      meaning: 'โดยการ... / ด้วยวิธีการ... (ภาษาทางการ) · By means of / through doing',
      explanation:
        'เชื่อมวิธีการหรือเครื่องมือเข้ากับผลลัพธ์เชิงบวกหรือเป้าหมายสำคัญ นิยมอย่างสูงในบทความวิชาการ แถลงการณ์ และเรียงความ TOPIK ระดับ 5–6',
      examples: [
        {
          sentence: '일회용품 사용을 줄임으로써 환경 보호에 동참할 수 있다.',
          reading: 'Ilhoeyongpum sayongeul jurimeurosseo hwangyeong bohoe dongchamhal su itda.',
          translation: 'เราสามารถมีส่วนร่วมในการปกป้องสิ่งแวดล้อมได้โดยการลดใช้พลาสติกแบบใช้ครั้งเดียว',
        },
        {
          sentence: '서로의 입장을 경청함으로써 갈등을 원만히 해결하였다.',
          reading: 'Seoroui ipjangeul gyeongcheonghameurosseo galdeungeul wonmanhi haegyeolhayeotda.',
          translation: 'คลี่คลายความขัดแย้งได้อย่างราบรื่นด้วยการตั้งใจรับฟังมุมมองของกันและกัน',
        },
      ],
      cloze: {
        prompt: '지속적인 연구 투자를 확대___ 기술 경쟁력을 확보했다. (확대하다)',
        answer: '함으로써',
        hint: '확대하다 + -(으)ㅁ으로써 -> 확대함으로써',
      },
    },
    {
      pattern: '-는가 하면',
      reading: '-neunga hamyeon',
      formula: 'V + 는가 하면 | A + (으)ㄴ가 하면 | N + 인가 하면',
      meaning: 'ในขณะที่มีบางส่วน...อีกส่วนหนึ่งก็... · While on one hand ..., on the other ...',
      explanation:
        'ใช้ยกสองกรณีหรือสองลักษณะที่แตกต่างกัน (หรือตรงข้ามกัน) ซึ่งเกิดขึ้นควบคู่กันไปภายในกลุ่มเดียวกันหรือสถานการณ์เดียวกัน',
      examples: [
        {
          sentence: '혼자 여행하는 것을 즐기는 사람이 있는가 하면 단체 여행을 선호하는 사람도 있다.',
          reading: 'Honja yeohaenghaneun geoseul jeulgineun sarami inneunga hamyeon danche yeohaengeul seonhohaneun saramdo itda.',
          translation: 'ในขณะที่มีคนชอบเที่ยวคนเดียว ก็มีคนที่นิยมเที่ยวแบบเป็นกลุ่มเช่นกัน',
        },
        {
          sentence: '아침에는 맑은가 하면 오후에는 갑자기 소나기가 쏟아지곤 했다.',
          reading: 'Achimeneun malgeunga hamyeon ohueneun gapjagi sonagiga ssodajigon haetda.',
          translation: 'ตอนเช้าอากาศยังแจ่มใสอยู่ดีๆ พอตกบ่ายก็มักมีฝนไล่ช้างเทลงมากะทันหัน',
        },
      ],
      cloze: {
        prompt: '찬성하는 의견이 많___ 하면 우려를 표하는 목소리도 적지 않다. (많다)',
        answer: '은가',
        hint: '많다 (Adj มีตัวสะกด) + 은가 하면',
      },
    },
    {
      pattern: '-느라고',
      reading: '-neurago',
      formula: 'V stem + 느라고 (ประธานทั้งสองฝั่งต้องเหมือนกัน)',
      meaning: 'มัวแต่ทำ...อยู่เลยทำให้... · Because one was busy doing X (often negative result)',
      explanation:
        'ใช้บอกสาเหตุว่าผู้กระทำทุ่มเทหรือมัวแต่ทำกริยาหน้าอยู่ จึงไม่สามารถทำอีกอย่างได้หรือเกิดผลเสียตามมา ประโยคหน้าห้ามใช้รูปอดีต และประธานต้องเป็นสิ่งมีชีวิตเดียวกันทั้งสองฝั่ง',
      examples: [
        {
          sentence: '밤새 발표 자료를 수정하느라고 한숨도 못 잤어요.',
          reading: 'Bamsae balpyo jaryoreul sujeonghaneurago hansumdo mot jasseoyo.',
          translation: 'มัวแต่แก้เอกสารนำเสนอทั้งคืนเลยไม่ได้นอนสักงีบ',
        },
        {
          sentence: '밀린 이메일에 답장하느라고 점심시간을 놓쳐 버렸다.',
          reading: 'Millin imeire dapjanghaneurago jeomsimsiganul nochyeo beoryeotda.',
          translation: 'มัวแต่ตอบอีเมลที่ค้างไว้เลยพลาดเวลาพักกลางวันไป',
        },
      ],
      cloze: {
        prompt: '아이들을 돌보___ 정신이 하나도 없었어요.',
        answer: '느라고',
        hint: 'โครงสร้าง V + ___ ("มัวแต่ดูแลลูกๆ อยู่เลย...")',
      },
    },
    {
      pattern: '-(으)ㄹ지라도',
      reading: '-(eu)ljirado',
      formula: 'V/A + (으)ㄹ지라도 | N + (이)ㄹ지라도',
      meaning: 'ถึงแม้ว่าจะ...ก็ตาม (สมมติขั้นสุด) · Even if / even though (emphatic formal)',
      explanation:
        'ให้ความหมายยอมรับเงื่อนไขแบบเด็ดเดี่ยวและเป็นทางการกว่า -아/어도 มักใช้คู่กับ 아무리 หรือ 비록 เพื่อเน้นว่าผลลัพธ์ในประโยคหลังจะไม่มีวันเปลี่ยนแปลง',
      examples: [
        {
          sentence: '비록 지금은 실패할지라도 그 경험이 훗날 큰 자산이 될 것이다.',
          reading: 'Birok jigeumeun silpaehaljirado geu gyeongheomi hunnal keun jasani doel geosida.',
          translation: 'ถึงแม้ตอนนี้จะล้มเหลว แต่ประสบการณ์นั้นจะกลายเป็นทรัพย์สินอันล้ำค่าในวันหน้า',
        },
        {
          sentence: '아무리 바쁠지라도 가족과 식사할 시간만큼은 꼭 지키려 한다.',
          reading: 'Amuri bappeuljirado gajokgwa siksahal siganmankeumeun kkok jikiryeo handa.',
          translation: 'ไม่ว่าจะยุ่งแค่ไหนก็ตาม ฉันก็ตั้งใจจะรักษาเวลาทานข้าวกับครอบครัวไว้ให้ได้',
        },
      ],
      cloze: {
        prompt: '비용이 다소 많이 ___ 지라도 안전 기준을 타협할 수는 없다. (들다)',
        answer: '들',
        hint: '들다 ราก ㄹ ใช้ 들지라도 (เติม 들)',
      },
    },
    {
      pattern: '-고서야',
      reading: '-goseoya',
      formula: 'V stem + 고서야',
      meaning: 'ต่อเมื่อได้ทำ...แล้วเท่านั้นจึงค่อย... · Only after doing X did Y finally happen',
      explanation:
        'เน้นว่าเหตุการณ์ในประโยคหลังไม่เคยเกิดขึ้นเลยจนกระทั่งผ่านเหตุการณ์ในประโยคหน้าไปแล้ว (มักสื่อว่าเพิ่งมารู้ตัวหรือเพิ่งได้ผลหลังผ่านจุดสำคัญ)',
      examples: [
        {
          sentence: '건강을 잃고서야 평소의 생활 습관이 얼마나 중요한지 깨달았다.',
          reading: 'Geongangeul ilkoseoya pyeongsoui saenghwal seupgwani eolmana jungyohanji kkaedaratda.',
          translation: 'ต่อเมื่อสูญเสียสุขภาพไปแล้วเท่านั้น จึงค่อยตระหนักว่านิสัยประจำวันสำคัญเพียงใด',
        },
        {
          sentence: '직접 현장을 방문하고서야 주민들의 고충을 온전히 이해하게 되었다.',
          reading: 'Jikjeop hyeonjangeul bangmunhagoseoya jumindeurui gochungeul onjeonhi ihaehage doeeotda.',
          translation: 'ต่อเมื่อได้ลงพื้นที่จริงแล้วเท่านั้น จึงค่อยเข้าใจความลำบากของชาวบ้านอย่างแท้จริง',
        },
      ],
      cloze: {
        prompt: '부모가 되___ 비로소 어머니의 마음을 헤아리게 되었다.',
        answer: '고서야',
        hint: 'โครงสร้าง V + ___ ("ต่อเมื่อได้เป็นพ่อแม่แล้วเท่านั้นจึง...")',
      },
    },
  ],

  'kr-t6': [
    {
      pattern: '-(으)ㄹ 따름이다',
      reading: '-(eu)l ttareumida',
      formula: 'V/A (มีตัวสะกด) + 을 따름이다 | (ไม่มีตัวสะกด/ㄹ) + ㄹ 따름이다',
      meaning: 'ทำได้เพียงแค่...เท่านั้น / เพียงแต่... · Can only / merely (formal)',
      explanation:
        'เป็นรูปทางการและสละสลวยของ -(으)ㄹ 뿐이다 ใช้แสดงความรู้สึกถ่อมตน ขอบคุณอย่างลึกซึ้ง หรือความจำยอมว่าทำอะไรไปมากกว่านี้ไม่ได้แล้ว',
      examples: [
        {
          sentence: '어려운 시기에 도움의 손길을 내밀어 준 분들께 감사할 따름입니다.',
          reading: 'Eoryeoun sigie doumui songireul naemireo jun bundeulkke gamsahal ttareumimnida.',
          translation: 'ผมทำได้เพียงรู้สึกซาบซึ้งขอบคุณทุกท่านที่ยื่นมือเข้าช่วยเหลือในยามยากลำบากครับ',
        },
        {
          sentence: '최선을 다했으니 이제는 차분히 결과를 기다릴 따름이다.',
          reading: 'Choeseoneul dahaesseuni ijeneun chabunhi gyeolgwareul gidaril ttareumida.',
          translation: 'ในเมื่อทุ่มเทเต็มที่แล้ว ตอนนี้ก็ทำได้เพียงรอฟังผลอย่างสงบเท่านั้น',
        },
      ],
      cloze: {
        prompt: '저는 제게 맡겨진 책임을 다했을 ___ 입니다.',
        answer: '따름',
        hint: 'โครงสร้าง -(으)ㄹ ___ 이다 ("เพียงแค่...เท่านั้น")',
      },
    },
    {
      pattern: '-기 일쑤이다',
      reading: '-gi ilssuida',
      formula: 'V stem + 기 일쑤이다',
      meaning: 'มักจะเกิด...เป็นประจำ (เรื่องที่ไม่พึงประสงค์) · Prone to / frequently happening (negative)',
      explanation:
        'ใช้บรรยายนิสัยเสียหรือข้อผิดพลาดที่เกิดขึ้นซ้ำแล้วซ้ำเล่าอย่างหลีกเลี่ยงไม่ได้ มักใช้ในบริบทวิจารณ์หรือเตือนสติ (ห้ามใช้กับเรื่องดี)',
      examples: [
        {
          sentence: '검토 없이 급하게 문서를 보내면 중요한 숫자를 빠뜨리기 일쑤다.',
          reading: 'Geomto eopsi geuphage munseoreul bonaemyeon jungyohan sutjareul ppatteurigi ilssuda.',
          translation: 'ถ้าส่งเอกสารอย่างรีบร้อนโดยไม่ตรวจทาน ก็มักจะตกหล่นตัวเลขสำคัญอยู่เป็นประจำ',
        },
        {
          sentence: '그는 바쁘다는 핑계로 식사를 거르기 일쑤였다.',
          reading: 'Geuneun bappeudaneun pinggyero siksareul georeugi ilssuyeotda.',
          translation: 'เขามักจะอดข้าวอยู่เป็นประจำโดยอ้างว่ายุ่ง',
        },
      ],
      cloze: {
        prompt: '준비 운동을 생략하면 근육을 다치___ 일쑤이다.',
        answer: '기',
        hint: 'โครงสร้าง V + ___ 일쑤이다',
      },
    },
    {
      pattern: '-는 법이다',
      reading: '-neun beopida',
      formula: 'V + 는 법이다 | A + (으)ㄴ 법이다',
      meaning: 'เป็นกฎธรรมดาโลกที่จะ... / ย่อมเป็นเช่นนั้นเอง · Universal truth / inevitable law',
      explanation:
        'ใกล้เคียงกับ -기 마련이다 แต่มีน้ำเสียงหนักแน่นและเป็นสัจธรรมหรือคำสอนมากกว่า มักใช้ในสุภาษิต บทบรรณาธิการ และสุนทรพจน์',
      examples: [
        {
          sentence: '신뢰는 쌓는 데 오랜 시간이 걸리지만 무너지는 것은 한순간인 법이다.',
          reading: 'Silloeneun ssanneun de oraen sigani geollijiman muneojineun geoseun hansunganin beopida.',
          translation: 'ความไว้วางใจใช้เวลานานในการสร้าง แต่การพังทลายลงนั้นเกิดขึ้นได้ในชั่วพริบตาเป็นธรรมดา',
        },
        {
          sentence: '위기가 찾아올수록 기본에 충실해야 해법이 보이는 법이다.',
          reading: 'Wigiga chajaolsurok gibone chungsilhaeya haebeobi boineun beopida.',
          translation: 'ยิ่งวิกฤตเข้ามา ยิ่งต้องยึดมั่นในพื้นฐานจึงจะมองเห็นทางออกเป็นธรรมดา',
        },
      ],
      cloze: {
        prompt: '무엇이든 과하면 오히려 해가 되___ 법이다.',
        answer: '는',
        hint: 'โครงสร้าง V + ___ 법이다',
      },
    },
    {
      pattern: '-(으)ㄴ/는 바',
      reading: '-(eu)n / -neun ba',
      formula: 'V ปัจจุบัน: -는 바 | V อดีต/A: -(으)ㄴ 바 (ใช้เป็นคำเชื่อม หรือคำนามไม่อิสระ "สิ่งที่")',
      meaning: 'สิ่งที่... / ในเมื่อ... (ภาษาทางการและเอกสาร) · Formal "what / the fact that / since"',
      explanation:
        'มี 2 การใช้งานหลักในภาษาเอกสารและข่าว: 1) นามไม่อิสระแทน "สิ่งที่..." (아는 바가 없다 = ไม่มีสิ่งที่รู้) 2) คำเชื่อมบอกบริบทเหตุผล (검토한 바, ... = เมื่อได้ตรวจสอบแล้วพบว่า...)',
      examples: [
        {
          sentence: '위원회가 정밀 조사를 실시한 바, 설계 결함은 없는 것으로 밝혀졌다.',
          reading: 'Wiwonhoega jeongmil josareul silsihan ba, seolgye gyeolhameun eomneun geoseuro balkyeojyeotda.',
          translation: 'จากการที่คณะกรรมการได้ตรวจสอบอย่างละเอียด พบว่าไม่มีข้อบกพร่องด้านการออกแบบ',
        },
        {
          sentence: '이 사안에 대해 본인이 직접 경험한 바를 솔직히 진술하였다.',
          reading: 'I saane daehae bonini jikjeop gyeongheomhan bareul soljikhi jinsulhayeotda.',
          translation: 'ให้การอย่างตรงไปตรงมาถึงสิ่งที่ตนเองได้ประสบมาโดยตรงเกี่ยวกับกรณีนี้',
        },
      ],
      cloze: {
        prompt: '그 문제에 관해서는 제가 아는 ___ 가 전혀 없습니다.',
        answer: '바',
        hint: 'คำนามไม่อิสระทางการหมายถึง "สิ่งที่..." (아는 ___)',
      },
    },
    {
      pattern: '-기에 망정이지',
      reading: '-gie mangjeongiji',
      formula: 'V/A + 기에 망정이지 (หรือ -았/었기에 망정이지)',
      meaning: 'ยังดีที่...ไม่งั้นคงแย่ไปแล้ว · Thankfully / it is a good thing that, otherwise...',
      explanation:
        'แสดงความโล่งใจอย่างมากว่าเพราะมีปัจจัยในประโยคหน้าช่วยไว้ จึงรอดพ้นจากเหตุร้ายที่สมมติไว้ในประโยคหลัง (มักจบประโยคหลังด้วย -(으)ㄹ 뻔했다)',
      examples: [
        {
          sentence: '비상 전원이 즉시 작동했기에 망정이지 큰 사고로 이어질 뻔했다.',
          reading: 'Bisang jeonwoni jeuksi jakdonghaetgie mangjeongiji keun sagoro ieojil ppeonhaetda.',
          translation: 'ยังดีที่ไฟสำรองทำงานทันที ไม่อย่างนั้นคงลุกลามเป็นอุบัติเหตุใหญ่ไปแล้ว',
        },
        {
          sentence: '자료 원본을 클라우드에 백업해 두었기에 망정이지 몇 달 치 작업을 날릴 뻔했다.',
          reading: 'Jaryo wonboneul keullaudeue baegeophae dueotgie mangjeongiji myeot dal chi jageobeul nallil ppeonhaetda.',
          translation: 'ยังดีที่สำรองไฟล์ต้นฉบับไว้บนคลาวด์ ไม่งั้นงานที่ทำมาหลายเดือนคงหายวับไปหมดแล้ว',
        },
      ],
      cloze: {
        prompt: '지나가던 행인이 빨리 신고했___ 망정이지 불이 크게 번질 뻔했다.',
        answer: '기에',
        hint: 'โครงสร้าง -았/었___ 망정이지',
      },
    },
    {
      pattern: '-노라면',
      reading: '-noramyeon',
      formula: 'V stem + 노라면',
      meaning: 'หากทำ...ไปเรื่อยๆ สักวันก็จะ... · If one keeps doing X, eventually Y happens',
      explanation:
        'สื่อถึงกระบวนการที่ต้องใช้ความอดทนต่อเนื่อง แล้ววันหนึ่งจะเกิดความเปลี่ยนแปลงหรือเข้าใจขึ้นมาเองโดยธรรมชาติ นิยมใช้ในบทความและคำแนะนำชีวิต',
      examples: [
        {
          sentence: '매일 원서를 한 쪽씩 읽노라면 어느새 독해 실력이 부쩍 늘어 있을 것이다.',
          reading: 'Maeil wonseoreul han jjokssik ingnoramyeon eoneusae dokhae sillyeogi butjjeok neureo isseul geosida.',
          translation: 'หากอ่านหนังสือต้นฉบับวันละหน้าไปเรื่อยๆ ไม่ทันรู้ตัวทักษะการอ่านก็จะก้าวกระโดดขึ้นมาเอง',
        },
        {
          sentence: '오랜 세월을 함께 살노라면 말하지 않아도 서로의 마음을 알게 된다.',
          reading: 'Oraen seworeul hamkke salnoramyeon malhaji anado seoroui maeumeul alge doenda.',
          translation: 'หากใช้ชีวิตร่วมกันมาเนิ่นนาน แม้ไม่ต้องเอ่ยปากก็จะเข้าใจใจของกันและกันเอง',
        },
      ],
      cloze: {
        prompt: '한 분야에서 묵묵히 실력을 쌓___ 반드시 기회가 찾아온다.',
        answer: '노라면',
        hint: 'โครงสร้าง V + ___ ("หากสั่งสมไปเรื่อยๆ...")',
      },
    },
    {
      pattern: '-(으)ㄹ 바에야',
      reading: '-(eu)l baeya',
      formula: 'V (มีตัวสะกด) + 을 바에야 | V (ไม่มีตัวสะกด/ㄹ) + ㄹ 바에야',
      meaning: 'แทนที่จะยอมทำ...สู้ทำอีกอย่างดีกว่า · Rather than doing X, one might as well Y',
      explanation:
        'แสดงความไม่พอใจต่อทางเลือกแรกอย่างแรง แล้วเลือกทางเลือกที่สองแทน (มักใช้คู่กับ 차라리 = สู้...เสียดีกว่า)',
      examples: [
        {
          sentence: '완성도 낮은 제품을 서둘러 출시할 바에야 차라리 일정을 연기하는 편이 낫다.',
          reading: 'Wanseongdo najeun jepumeul seodulleo chulsihal baeya charari iljeongeul yeongihaneun pyeoni natda.',
          translation: 'แทนที่จะรีบเปิดตัวสินค้าที่คุณภาพยังไม่สมบูรณ์ สู้เลื่อนกำหนดการออกไปจะดีกว่า',
        },
        {
          sentence: '이토록 비싼 수수료를 낼 바에야 직접 처리하는 게 낫겠어요.',
          reading: 'Itorok bissan susuryoreul nael baeya jikjeop cheorihaneun ge natgesseoyo.',
          translation: 'แทนที่จะจ่ายค่าธรรมเนียมแพงขนาดนี้ สู้จัดการเองเลยดีกว่าค่ะ',
        },
      ],
      cloze: {
        prompt: '남의 눈치를 보며 억지로 버___ 바에야 과감히 새 출발을 하겠다. (버티다)',
        answer: '틸',
        hint: '버티다 ไม่มีตัวสะกด + ㄹ 바에야',
      },
    },
    {
      pattern: '-고자',
      reading: '-goja',
      formula: 'V stem + 고자 (มักตามด้วย 하다 หรือประโยคแสดงการกระทำเพื่อเป้าหมาย)',
      meaning: 'เพื่อที่จะ... / ด้วยความมุ่งหมายที่จะ... · Formal intention "in order to / wishing to"',
      explanation:
        'เป็นรูปทางการสูงของ -(으)려고 พบทุกครั้งในประกาศ คำนำหนังสือ ข่าวสาร และเรียงความวิชาการ (ห้ามใช้ในประโยคคำสั่งหรือชักชวน)',
      examples: [
        {
          sentence: '지역 경제 활성화를 도모하고자 새로운 문화 축제를 기획하였다.',
          reading: 'Jiyeok gyeongje hwalseonghwareul domohagoja saeroun munhwa chukjereul gihoekhayeotda.',
          translation: 'ได้จัดวางแผนเทศกาลวัฒนธรรมใหม่ขึ้นเพื่อมุ่งกระตุ้นเศรษฐกิจท้องถิ่น',
        },
        {
          sentence: '본 연구는 기후 변화가 농업 생태계에 미치는 영향을 규명하고자 한다.',
          reading: 'Bon yeonguneun gihu byeonhwaga nongeop saengtaegyee michineun yeonghyangeul gyumyeonghagoja handa.',
          translation: 'งานวิจัยฉบับนี้มุ่งหมายที่จะไขความกระจ่างถึงผลกระทบของการเปลี่ยนแปลงสภาพภูมิอากาศต่อระบบนิเวศเกษตร',
        },
      ],
      cloze: {
        prompt: '에너지 효율을 높이___ 노후 설비를 전면 교체하였다.',
        answer: '고자',
        hint: 'คำเชื่อมจุดประสงค์ระดับทางการ V + ___',
      },
    },
    {
      pattern: '-(으)ㄴ/는 가운데',
      reading: '-(eu)n / -neun gaunde',
      formula: 'V + 는 가운데 | A/Past + (으)ㄴ 가운데 | N + 가운데',
      meaning: 'ท่ามกลางสถานการณ์ที่... · Amidst / in the middle of (formal/news)',
      explanation:
        'ใช้เกริ่นสภาพแวดล้อมหรือบรรยากาศที่กำลังดำเนินอยู่ขณะที่เหตุการณ์หลักเกิดขึ้น เป็นสำนวนมาตรฐานของข่าวโทรทัศน์และหนังสือพิมพ์เกาหลี',
      examples: [
        {
          sentence: '세계 경제의 불확실성이 커지는 가운데 수출 기업들이 대응책 마련에 나섰다.',
          reading: 'Segye gyeongjeui bulhwaksilseongi keojineun gaunde suchul gieopdeuri daeeungchaek maryeone naseotda.',
          translation: 'ท่ามกลางความไม่แน่นอนของเศรษฐกิจโลกที่ทวีความรุนแรง บริษัทส่งออกต่างเร่งจัดหามาตรการรับมือ',
        },
        {
          sentence: '수많은 시민의 환호 가운데 기념식이 성대하게 막을 올렸다.',
          reading: 'Sumaneun siminui hwanho gaunde ginyeomsigi seongdaehage mageul ollyeotda.',
          translation: 'พิธีรำลึกได้เปิดฉากขึ้นอย่างยิ่งใหญ่ท่ามกลางเสียงโห่ร้องยินดีของประชาชนจำนวนมาก',
        },
      ],
      cloze: {
        prompt: '양측의 의견이 팽팽히 맞서___ 가운데 협상이 자정을 넘겼다.',
        answer: '는',
        hint: 'โครงสร้างข่าวสาร V + ___ 가운데',
      },
    },
    {
      pattern: '-다 못해',
      reading: '-da motae',
      formula: 'V/A stem + 다 못해',
      meaning: 'ทน...ต่อไปไม่ไหวจนในที่สุดต้อง... · Unable to continue/bear any longer, ended up...',
      explanation:
        'สื่อว่าอดทนหรือกระทำสิ่งแรกจนถึงขีดสุดแล้วไม่สามารถไปต่อได้อีก จึงระเบิดออกหรือเปลี่ยนไปทำอีกอย่างในประโยคหลัง (มักพบในนิยายและบทความ)',
      examples: [
        {
          sentence: '계속되는 층간 소음을 참다 못해 결국 관리사무소에 도움을 요청했다.',
          reading: 'Gyesokdoeneun cheunggan soeumeul chamda motae gyeolguk gwallisamusoee doumeul yocheonghaetda.',
          translation: 'ทนเสียงรบกวนจากชั้นบนที่ดังไม่หยุดไม่ไหวอีกต่อไป สุดท้ายจึงขอความช่วยเหลือจากนิติบุคคล',
        },
        {
          sentence: '기다리다 못해 직접 전화해 보니 주소가 잘못 적혀 있었다.',
          reading: 'Gidarida motae jikjeop jeonhwahae boni jusoga jalmot jeokyeo isseotda.',
          translation: 'รอจนไม่ไหวแล้วจึงโทรไปถามด้วยตัวเอง ปรากฏว่าที่อยู่ถูกจดผิดไว้',
        },
      ],
      cloze: {
        prompt: '지독한 두통을 견디___ 못해 조퇴하고 병원에 다녀왔다.',
        answer: '다',
        hint: 'โครงสร้าง V + ___ 못해 ("ทนไม่ไหวจน...")',
      },
    },
    {
      pattern: '-(으)ㄹ지언정',
      reading: '-(eu)ljieonjeong',
      formula: 'V/A + (으)ㄹ지언정 | N + (이)ㄹ지언정',
      meaning: 'ถึงยอม...แต่จะไม่มีวัน... · Even if it means X, never Y (strong resolve)',
      explanation:
        'แสดงอุดมการณ์หรือความแน่วแน่อย่างแรงกล้าว่า ยอมรับผลเสียในส่วนแรกได้ แต่จะไม่มีวันยอมทำสิ่งในส่วนหลังเด็ดขาด',
      examples: [
        {
          sentence: '잠시 손해를 볼지언정 고객과의 신뢰를 저버릴 수는 없다.',
          reading: 'Jamsi sonhaereul boljieonjeong gogaekgwaui silloereul jeobeoril suneun eopda.',
          translation: 'ถึงแม้จะต้องยอมขาดทุนในระยะสั้น แต่จะไม่มีวันทำลายความไว้วางใจของลูกค้าเด็ดขาด',
        },
        {
          sentence: '속도가 다소 더딜지언정 정직한 절차로 성과를 내야 한다.',
          reading: 'Sokdoga daso deodiljieonjeong jeongjikhan jeolcharo seonggwareul naeya handa.',
          translation: 'ถึงแม้ความเร็วจะช้าลงบ้าง แต่ก็ต้องสร้างผลงานด้วยกระบวนการที่ซื่อตรง',
        },
      ],
      cloze: {
        prompt: '가난하게 ___ 지언정 양심을 팔며 살지는 않겠다. (살다)',
        answer: '살',
        hint: '살다 ราก ㄹ ใช้ 살지언정 (เติม 살)',
      },
    },
    {
      pattern: '-는 한이 있더라도',
      reading: '-neun hani itdeorado',
      formula: 'V stem + 는 한이 있더라도',
      meaning: 'ต่อให้ต้องแลกด้วย...ก็ตาม · Even at the cost of / even if one has to',
      explanation:
        'ยกระดับความตั้งใจสูงสุดว่า แม้ต้องเผชิญสถานการณ์เลวร้ายหรือเสียสละมากเพียงใด ก็จะเดินหน้าทำตามปณิธานในประโยคหลังให้สำเร็จ',
      examples: [
        {
          sentence: '밤을 새우는 한이 있더라도 내일 아침까지 이 오류를 해결하겠다.',
          reading: 'Bameul saeuneun hani itdeorado naeil achimkkaji i oryureul haegyeolhagetda.',
          translation: 'ต่อให้ต้องโต้รุ่งทั้งคืน ฉันก็จะแก้ข้อผิดพลาดนี้ให้เสร็จก่อนเช้าพรุ่งนี้ให้ได้',
        },
        {
          sentence: '처음부터 다시 시작하는 한이 있더라도 완성도를 포기할 수 없다.',
          reading: 'Cheoeumbuteo dasi sijakhaneun hani itdeorado wanseongdoreul pogihal su eopda.',
          translation: 'ต่อให้ต้องรื้อเริ่มใหม่ตั้งแต่ต้น ก็จะไม่ยอมลดทอนความสมบูรณ์แบบลงเด็ดขาด',
        },
      ],
      cloze: {
        prompt: '모든 재산을 잃___ 한이 있더라도 그 약속만큼은 지키겠다.',
        answer: '는',
        hint: 'โครงสร้าง V + ___ 한이 있더라도',
      },
    },
  ],
};
