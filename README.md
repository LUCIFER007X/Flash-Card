# Flash-Card Studio

เว็บแอป Flashcard สำหรับเรียนหลายภาษาแบบ **ใช้งานส่วนตัว ไม่มีค่าใช้จ่าย (0 บาทถาวร)** · **Local-First** · **Offline PWA**  
Personal Multi-Language Flashcard Web App — Zero-Cost, Local-First, Offline-Ready PWA built with **Day Packs** and **FSRS** (`ts-fsrs`).

- **Live App (Vercel):** https://flash-card-eight-pi.vercel.app
- **Repository:** https://github.com/LUCIFER007X/Flash-Card

---

## ความสามารถหลัก (Features)

- **Zero-Cost & Local-First (0 บาทถาวร):** เก็บข้อมูลทั้งหมดไว้ในเครื่องผ่าน `IndexedDB` (`Dexie.js`) ไม่ต้องมี Backend, ไม่ต้อง Login และทำงานแบบ Offline ได้เต็มรูปแบบเมื่อติดตั้งเป็น PWA
- **แยกโครงสร้างภาษา → ระดับ → Day Packs ชัดเจน:**
  - **Japanese (`JP`):** `JLPT N5`, `N4`, `N3`, `N2`, `N1`
  - **English (`EN`):** `CEFR A1`, `A2`, `B1`, `B2`, `C1`
  - **Korean (`KR`):** `TOPIK I–II` (`Lv.1` – `Lv.6`)
  - รองรับการเพิ่มภาษาและระดับภาษาเองได้ในหน้า **Settings** (เช่น `ZH / HSK`, `DE / Goethe`, `FR / DELF`)
- **Self-Paced Day Packs (ไม่ซ้ำข้ามชุด):** แบ่งคำศัพท์เป็นชุดละ 10 คำ (ปรับได้ `5–20` คำ/Day) พร้อมโหมด **Drill Entire Day** และ **Drill Weak Words** (ซ่อมเฉพาะคำที่ยังไม่แม่นของวันนั้น)
- **FSRS Spaced Repetition + Daily Review Cap:** จัดตารางทบทวนด้วยอัลกอริทึม FSRS (`ts-fsrs`) พร้อมเพดานคำใหม่/คำทบทวนต่อวัน ป้องกันศัพท์ค้างพอกพูน และรองรับ **Undo (`Z`)**
- **3D Card Flip & Active Recall Typing Mode:** สลับระหว่างโหมดพลิกการ์ด 3D และโหมดฝึกพิมพ์คำตอบ, สลับด้านการ์ด (`Word → Meaning` / `Meaning → Word`), และซ่อน/แสดงคำอ่าน (Furigana / IPA / Romanization)
- **เสียงอ่านฟรี (Web Speech API TTS):** รองรับความเร็วปกติ (`1.0x`) และช้า (`0.7x`) พร้อม **Voice Picker** แยกตามภาษาและปุ่มทดลองฟัง
- **Word Vault + Bulk Import + Full Backup:** ค้นหา/กรองคลังคำศัพท์, นำเข้าหลายบรรทัดจาก `.tsv` / `.csv` (หั่นลง Day Packs อัตโนมัติ), และสำรอง/กู้คืนฐานข้อมูลทั้งหมดเป็น `.json`
- **Dual Theme System:** สลับได้ระหว่าง **Kanso Paper (Light)** สำหรับกลางวัน และ **Mono Studio (Dark)** สำหรับกลางคืน (WCAG AA contrast ≥ 4.5:1)

---

## สถาปัตยกรรม (Local-First Architecture)

| Layer | Technology | Role |
| --- | --- | --- |
| UI & Build | React 19 + TypeScript (strict) + Vite + Tailwind CSS v4 | Fast static SPA, zero server cost |
| Persistence | IndexedDB via `dexie` | Local database (`languages`, `levels`, `dayPacks`, `cards`, `reviewLogs`, `settings`) |
| SRS Engine | `ts-fsrs` (wrapped in pure `src/domain/srs.ts`) | Interval scheduling, ratings (`1–4`), undo snapshots |
| Audio | Browser Web Speech API (`speechSynthesis`) | Free offline/system TTS (`1.0x` / `0.7x`) per language |
| Offline PWA | `vite-plugin-pwa` + Web App Manifest + SVG icons | Add to Home Screen & offline caching |
| Testing | Vitest + `fake-indexeddb` | Unit tests for SRS, Day Packs, Queue, and TSV/JSON I/O |

---

## การติดตั้งและพัฒนาในเครื่อง (Local Development)

ต้องมี **Node.js 24+** (`ts-fsrs` v6) และ `npm` ติดตั้งอยู่ในเครื่อง

```bash
# 1. ติดตั้งแพ็กเกจ (Install dependencies)
npm install

# 2. รันเซิร์ฟเวอร์พัฒนา (Start dev server)
npm run dev

# 3. รันชุดทดสอบ Unit Tests (Run tests)
npm run test

# 4. ตรวจสอบ TypeScript (Typecheck)
npm run typecheck

# 5. ตรวจสอบ ESLint (Lint)
npm run lint

# 6. สร้างไฟล์ Static สำหรับ Deploy (Production build)
npm run build

# 7. พรีวิวไฟล์ที่ Build แล้วในเครื่อง (Preview build)
npm run preview
```

---

## คีย์ลัดขณะทบทวน (Keyboard Shortcuts)

คีย์ลัดจะหยุดทำงานอัตโนมัติขณะพิมพ์อยู่ใน `<input>`, `<textarea>` หรือขณะเปิด Drawer/Modal

| Key | Action | คำอธิบาย |
| --- | --- | --- |
| `Space` | Flip card | พลิกการ์ดเพื่อดูเฉลย |
| `1` | Again | จำไม่ได้ — ทวนใหม่เร็วขึ้น |
| `2` | Hard | จำได้แบบฝืดๆ |
| `3` | Good | จำได้ตามปกติ |
| `4` | Easy | จำได้คล่องมาก |
| `R` | Read audio | เล่นเสียงอ่านคำศัพท์ (`1.0x`) |
| `Z` | Undo | ย้อนคืนการประเมินการ์ดใบล่าสุด |
| `Esc` | Close | ปิดหน้าต่าง Drawer หรือ Modal |

---

## รูปแบบไฟล์นำเข้าคำศัพท์ (TSV / CSV Bulk Import)

สามารถคัดลอกจาก Excel, Google Sheets หรือผลลัพธ์จากแชท AI มาวางในหน้า **Word Vault → Bulk Import** ได้ทันที ระบบจะตรวจจับตัวคั่น (`Tab` หรือ `,`) และข้ามแถวหัวตารางให้อัตโนมัติ (เช่น `word`, `คำศัพท์`, `単語`, `단어`)

รองรับ 3 รูปแบบคอลัมน์:
- **2 คอลัมน์:** `word` · `meaning`
- **3 คอลัมน์:** `word` · `reading` · `meaning`
- **6 คอลัมน์ (แนะนำ):** `word` · `reading` · `pos` · `meaning` · `example` · `exampleTrans`

### ตัวอย่าง TSV (คัดลอกไปวางได้เลย)

```tsv
word	reading	pos	meaning	example	exampleTrans
図書館	としょかん (toshokan)	n.	ห้องสมุด	毎日図書館で勉強します。	อ่านหนังสือที่ห้องสมุดทุกวัน
resilient	/rɪˈzɪljənt/	adj.	ยืดหยุ่น ฟื้นตัวได้เร็ว	Small daily habits build resilient skills.	นิสัยเล็กๆ ทุกวันสร้างทักษะที่มั่นคง
약속	yaksok	n.	คำสัญญา / นัดหมาย	내일 친구와 약속이 있어요.	พรุ่งนี้มีนัดกับเพื่อน
```

> **หมายเหตุ:** คำศัพท์ที่นำเข้าจะถูกเติมลง Day Pack ล่าสุดให้ครบตามค่า `Words per Day Pack` (ค่าเริ่มต้น 10 คำ) ก่อนแล้วจึงสร้าง `Day N+1` ต่อท้ายอัตโนมัติ โดยไม่มีคำศัพท์ซ้ำข้ามชุด

---

## คลังคำศัพท์มาตรฐานในตัว (Catalog v3 — 24,470+ คำ ครบ 16 ระดับ)

แอปมาพร้อม Starter Pack ภาษาไทย + ระบบ **Non-Destructive Auto-Sync** ที่โหลดชุดคำศัพท์มาตรฐาน Open-Source จาก `public/packs/*.json` เข้า IndexedDB อัตโนมัติ (ไม่ทับประวัติ FSRS และไม่ลบคำที่ผู้ใช้เพิ่มเอง) โดยทุกคำของ `JP` และ `KR` มีคำแปลภาษาอังกฤษครบ 100%:

| ภาษา | ระดับที่ครอบคลุม | จำนวนคำใน Catalog v3 | แหล่งข้อมูล Open-Source |
| --- | --- | ---: | --- |
| **Japanese (`JP`)** | `JLPT N5–N1` (`770 / 714 / 2,127 / 1,858 / 3,061`) | **8,530** | [OpenJLPT](https://github.com/evanclan/OpenJLPT) (`CC-BY-SA-4.0`) + [Open Anki JLPT Decks](https://github.com/jamsinclair/open-anki-jlpt-decks) (`MIT`) |
| **English (`EN`)** | `CEFR A1–C1` (`947 / 1,002 / 1,308 / 2,531 / 1,878`) | **7,666** | Oxford 3000/5000 + [CEFR-J 1.5 & Octanove C1](https://github.com/openlanguageprofiles/olp-en-cefrj) (`CC-BY-SA-4.0`) + WordNet + [IPA-Dict](https://github.com/open-dict-data/ipa-dict) |
| **Korean (`KR`)** | `TOPIK Lv.1–6` (`1,330 / 1,167 / 1,114 / 2,642 / 1,257 / 764`) | **8,274** | [Open Yonsei Lv.1–6](https://github.com/Amulopapa67/open-yonsei-korean-vocabulary) + [NIKL/TOPIK Combined List](https://github.com/julienshim/combined_korean_vocabulary_list) (`MIT`) + [kengdic](https://github.com/garfieldnate/kengdic) |

สามารถสร้างไฟล์ชุดข้อมูลใหม่ได้ตลอดด้วยคำสั่ง `node scripts/build-catalog-packs.mjs`

---

## การ Deploy ฟรี 0 บาทบน Vercel (Production)

โปรเจกต์ตั้งค่า [vercel.json](./vercel.json) และ `engines.node: "24.x"` ไว้พร้อมใช้งานและเชื่อมต่อ Auto-Deploy กับ GitHub แล้ว:

### วิธีที่ A: Auto-Deploy ผ่าน GitHub (ใช้งานอยู่ปัจจุบัน)
- ทุกครั้งที่ `git push origin main` ระบบ Vercel จะ build (`npm run build`) และอัปเดตหน้าเว็บที่ https://flash-card-eight-pi.vercel.app ให้อัตโนมัติ

### วิธีที่ B: Deploy ตรงผ่าน Vercel CLI
```bash
vercel --prod --yes
```

*(ทางเลือกอื่น: รองรับ Cloudflare Pages ด้วยเช่นกัน — ตั้งค่า Framework เป็น `Vite`, Build command `npm run build`, Output directory `dist` และ `NODE_VERSION = 24`)*

---

## การสำรองและย้ายข้อมูลข้ามเครื่อง (Backup & Restore)

1. เปิด **Settings → เปิดหน้าต่างสำรอง/กู้คืน (.json)** (หรือปุ่ม Backup ใน Sidebar)
2. กด **Export Full Backup (.json)** เพื่อดาวน์โหลดข้อมูลทั้งหมด (ภาษา, ระดับ, Day Packs, คำศัพท์, สถานะ FSRS, ประวัติทบทวน และ Settings)
3. บนอุปกรณ์ใหม่ เปิดหน้าเดิมแล้วเลือกไฟล์ `.json` เพื่อกู้คืนแบบ **Replace** (แทนที่ทั้งหมด) หรือ **Merge** (ผสานข้อมูล)
