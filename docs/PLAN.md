# Implementation Plan & Architecture — Flash-Card

เอกสารสถาปัตยกรรม โครงสร้างโค้ด และแนวทางการพัฒนาสำหรับ Session สร้างเว็บจริง

---

## 1. Locked Technical Decisions
| หัวข้อ | การตัดสินใจที่ตกลงกันแล้ว |
|---|---|
| **App Type** | Personal Multi-Language Flashcard Web App (0 บาทถาวร, Local-First, Offline PWA) |
| **Tech Stack** | Vite + React + TypeScript (strict) + Tailwind CSS + Dexie.js (IndexedDB) + `ts-fsrs` + Vitest + `vite-plugin-pwa` |
| **Visual System** | โครงสร้าง **Mono Studio** + สลับธีม **Kanso Paper (Light)** / **Mono Studio (Dark)** + โหมดพิมพ์ตอบ **Active Recall** จาก **Warm Tactile** |
| **Starter Languages** | Japanese (`JLPT N5–N1`), English (`CEFR A1–C1`), Korean (`TOPIK I–II: Lv.1–6`) + รองรับเพิ่มภาษาเอง |
| **Learning Model** | Self-Paced **Day Packs** (10 คำ/Day, ไม่ซ้ำข้ามชุด) + **FSRS** + **Daily Review Cap** + **Weak Words Drill** |
| **Audio** | Browser Web Speech API (`1.0x` / `0.7x`) + Voice Picker แยกต่อภาษา |
| **Portability** | Full Backup Export/Import `.json` + Bulk Import/Export `.tsv` / `.csv` |

---

## 2. Folder Structure

```text
Flash-Card/
├── docs/
│   ├── GOAL.md                 # เป้าหมายและ Definition of Done
│   ├── ROADMAP.md              # แผนพัฒนา 5 เฟส
│   ├── PLAN.md                 # เอกสารสถาปัตยกรรมฉบับนี้
│   └── DESIGN_SPEC.md          # Design Tokens, Motion, Anti-Slop Rules
├── public/
│   └── icons/                  # PWA icons (crisp geometric SVG/PNG)
├── src/
│   ├── main.tsx
│   ├── App.tsx
│   ├── styles/
│   │   ├── tokens.css          # Semantic CSS vars (Kanso Light + Mono Dark)
│   │   └── motion.css          # 3D Flip Grid, Deck advance, Reduced motion
│   ├── domain/                 # Pure TypeScript — Zero DOM/React imports (Unit tested)
│   │   ├── types.ts            # Core types (Language, Level, DayPack, Card, ReviewLog)
│   │   ├── srs.ts              # ts-fsrs adapter, rating intervals, undo snapshot, daily cap
│   │   ├── dayPack.ts          # Auto-chunk 10 words/day, mastery calc, weak-words selector
│   │   ├── queue.ts            # Builds Daily Routine queue vs Drill by Day queue
│   │   └── io.ts               # TSV/CSV parser with validation + JSON backup schema
│   ├── storage/                # IndexedDB persistence (Dexie)
│   │   ├── db.ts               # FlashcardDB schema & versioned migrations
│   │   ├── repositories.ts     # CRUD helpers & transactional review commits
│   │   └── seed.ts             # Authentic JP (N5-N1), EN (A1-C1), KR (TOPIK 1-6) starter packs
│   ├── hooks/
│   │   ├── useAudioTts.ts      # Web Speech API normal/0.7x + voice listing + playback state
│   │   ├── useKeyboardStudy.ts # Space, 1-4, R, Z (safely disabled inside inputs/modals)
│   │   └── useTheme.ts         # kanso-light | mono-dark persistence
│   ├── components/             # Shared accessible primitives
│   │   ├── Icons.tsx           # Uniform 1.75 stroke monochrome SVG icon set
│   │   ├── Drawer.tsx          # Accessible slide-over drawer with Esc & focus management
│   │   └── ProgressBar.tsx     # Hairline & habit progress bars (tabular-nums)
│   └── features/
│       ├── navigation/         # Mono Studio sidebar tree (Language -> Level) + Mobile bar
│       ├── days/               # Day Pack Grid (Day 1..N, progress, Drill All / Drill Weak)
│       ├── study/              # 3D Flip Card, Typing Recall, Rating Bar, Session Complete
│       ├── vault/              # Searchable/filterable Word Table, Quick-Add, Bulk Import/Export
│       └── settings/           # Theme, Voice Picker, Daily Caps, Backup Reminder, Custom Lang
├── tests/
│   ├── srs.test.ts
│   ├── dayPack.test.ts
│   ├── queue.test.ts
│   └── io.test.ts
├── index.html
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 3. Data Schema (IndexedDB via Dexie)

```ts
export interface Language {
  id: string;              // 'jp' | 'en' | 'kr' | custom uuid
  code: string;            // 'JP' | 'EN' | 'KR'
  name: string;            // 'Japanese' | 'English' | 'Korean'
  nativeName: string;      // '日本語' | 'English' | '한국어'
  levelSystem: string;     // 'JLPT N5–N1' | 'CEFR A1–C1' | 'TOPIK I–II (Lv.1–6)'
  ttsLang: string;         // 'ja-JP' | 'en-US' | 'ko-KR'
  preferredVoiceURI?: string;
  order: number;
}

export interface Level {
  id: string;              // e.g. 'jp-n5', 'en-b2', 'kr-t1'
  languageId: string;
  code: string;            // 'N5', 'B2', 'Lv.1'
  label: string;           // 'N5', 'B2', 'TOPIK 1'
  subtitle: string;        // คำอธิบายระดับ (ภาษาไทย)
  order: number;
}

export interface DayPack {
  id: string;              // e.g. 'jp-n4-day-1'
  languageId: string;
  levelId: string;
  dayNumber: number;       // 1, 2, 3...
  title?: string;          // optional topic label
  targetSize: number;      // default 10
  createdAt: number;
}

export interface CardSrsState {
  state: 'New' | 'Learning' | 'Review' | 'Relearning';
  dueAt: number;           // epoch ms
  stability: number;
  difficulty: number;
  elapsedDays: number;
  scheduledDays: number;
  reps: number;
  lapses: number;
  lastReviewAt?: number;
}

export interface Card {
  id: string;
  languageId: string;
  levelId: string;
  dayPackId: string;       // 1 card belongs to exactly 1 DayPack (prevents overlap)
  word: string;
  reading: string;         // Kana/Romaji | IPA | Revised Romanization
  pos: string;             // Part of speech
  meaning: string;         // Thai meaning
  example: string;         // Native sentence
  exampleTrans: string;    // Thai translation
  srs: CardSrsState;
  createdAt: number;
  updatedAt: number;
}

export interface ReviewLog {
  id: string;
  cardId: string;
  levelId: string;
  dayPackId: string;
  rating: 1 | 2 | 3 | 4;   // 1=Again, 2=Hard, 3=Good, 4=Easy
  mode: 'flip' | 'type';
  reviewedAt: number;
}

export interface UserSettings {
  id: 'default';
  theme: 'kanso-light' | 'mono-dark';
  wordsPerDayPack: number;     // default 10 (5..20)
  maxNewPerDay: number;        // default 10
  maxReviewsPerDay: number;    // default 20
  autoPlayAudio: boolean;      // default false
  studyDirection: 'word-first' | 'meaning-first';
  lastBackupAt?: number;
}
```

### กฎการทำงานสำคัญของ Queue & Day Packs
1. **No Overlap Guarantee:** การ์ด 1 ใบผูกกับ `dayPackId` เพียง 1 ตัว เมื่อ Import คำศัพท์ใหม่เข้าสู่ระดับ ระบบจะเติม Day ล่าสุดให้ครบ `wordsPerDayPack` (เช่น 10 คำ) ก่อนแล้วจึงสร้าง `Day N+1` ต่อท้ายอัตโนมัติ
2. **Weak Word Definition:** การ์ดใน Day Pack นับว่า “ยังไม่แม่น (Weak)” เมื่อ `srs.state === 'New'` หรือ `srs.state === 'Learning'` หรือ `srs.state === 'Relearning'` หรือ `srs.lapses > 0 && srs.stability < 3` (หรือเพิ่งกด `Again/Hard` ในรอบล่าสุด)
3. **Daily Routine Cap:** คิวประจำวันของแต่ละระดับดึง:
   - คำทบทวนที่ถึงกำหนด (`dueAt <= now` และ `state !== 'New'`) สูงสุดไม่เกิน `maxReviewsPerDay` โดยเรียงคำที่ใกล้ลืม/เลยกำหนดมาก่อน
   - คำใหม่ (`state === 'New'`) จาก Day Pack แรกที่ยังไม่ครบ สูงสุดไม่เกิน `maxNewPerDay` (และหากคำค้างทบทวนเกินเกณฑ์ ระบบแสดงคำแนะนำเบาๆ ให้เคลียร์คำค้างก่อน แต่ยังเปิดสิทธิ์ให้ผู้ใช้กดฝึกต่อได้)
4. **Undo Snapshot:** ทุกครั้งที่กดประเมินการ์ด เก็บ `{ cardId, previousSrs, reviewLogId }` ไว้ใน Session Undo Stack เพื่อให้กด `Z` แล้วย้อนคืนฐานข้อมูลได้แม่นยำ

---

## 4. Verification Strategy
1. **Unit Tests (`Vitest`):** ทดสอบ `src/domain/*` ทั้งหมดทุกครั้งหลังแก้ตรรกะ (`srs`, `dayPack`, `queue`, `io`)
2. **Type & Build Gate:** `npm run typecheck` และ `npm run build` ต้องผ่าน 0 error, 0 warning สำคัญ
3. **Visual & Interactive Check:** เปิดเว็บจริงผ่าน Vite dev/preview server แล้วตรวจสอบหน้าจอทั้ง **Kanso Paper (Light)** และ **Mono Studio (Dark)** ที่ขนาด **Desktop (`1280x960`)** และ **Mobile (`390px`)** ครบทุก Flow (Study Flip, Typing Mode, Day Pack Drill, Vault Search, Batch Import, Export/Import Backup)
