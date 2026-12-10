# Development Roadmap — Personal Multi-Language Flashcard

แผนการพัฒนา 5 เฟสแบบส่งมอบได้ทีละขั้น (Incremental Milestones) เพื่อให้แต่ละเฟสใช้งานและทดสอบได้จริง

---

## Phase 0: Foundation & Data Core
**เป้าหมาย:** วางโครงสร้างโปรเจกต์ Tech Stack, Design System Tokens, ฐานข้อมูล Local (`IndexedDB`), และ Starter Data ให้มั่นคงก่อนเริ่มสร้างหน้าจอ

- [ ] Scaffold โปรเจกต์ด้วย **Vite + React + TypeScript + Tailwind CSS**
- [ ] ตั้งค่า **Vitest** (Unit Testing) และ ESLint/TypeScript strict config
- [ ] สร้าง CSS Design Tokens สำหรับ 2 ธีม: **Kanso Paper (Light)** และ **Mono Studio (Dark)** (ตาม `docs/DESIGN_SPEC.md`)
- [ ] ติดตั้ง `dexie` (IndexedDB) และ `ts-fsrs` (Spaced Repetition Engine)
- [ ] ออกแบบและสร้าง Schema ใน `src/storage/db.ts`: `languages`, `levels`, `dayPacks`, `cards`, `reviewLogs`, `settings`
- [ ] สร้าง Pure Domain Layer (`src/domain/srs.ts`, `src/domain/dayPack.ts`, `src/domain/io.ts`) พร้อม Unit Tests ครอบคลุมกรณีขอบเขต (empty deck, cap limit, weak-word filtering, day splitting)
- [ ] เตรียม Starter Seed Dataset (`src/storage/seed.ts`) สำหรับ **JP (`JLPT N5–N1`)**, **EN (`CEFR A1–C1`)**, และ **KR (`TOPIK I–II: Lv.1–6`)** แบ่งเป็น Day Packs ละ 10 คำ (อย่างน้อย 1–2 Day Packs ต่อระดับเริ่มต้นเพื่อให้ลองใช้งานได้จริงทันที)

**Exit Criteria:** `npm run test` และ `npm run build` ผ่านทั้งหมด, Seed ข้อมูลลง IndexedDB สำเร็จโดยไม่สร้างข้อมูลซ้ำ

---

## Phase 1: Core Study Loop (MVP ใช้งานได้จริง)
**เป้าหมาย:** เปิดเว็บมาเลือก ภาษา → ระดับ → Day Pack แล้วทบทวนคำศัพท์พร้อมเสียงอ่านและคีย์ลัดได้ลื่นเหมือนแอปจริง

- [ ] Layout หลักแบบ **Mono Studio**: Sidebar ด้านซ้าย (Desktop) / Compact Drawer & Pill Bar (Mobile) แสดงต้นไม้ `Language → Level` พร้อมยอดค้างทบทวน (`Due`) และแถบ Mastery
- [ ] หน้าทบทวนหลักพร้อม **3D Card Flip** (CSS Grid stack `grid-area: 1 / 1` ป้องกันการ์ดตัดขอบและไร้ Layout Shift)
- [ ] ปุ่มประเมิน FSRS 4 ระดับ (`Again / Hard / Good / Easy`) แสดงเวลาทบทวนรอบถัดไปจริงจาก `ts-fsrs`
- [ ] ระบบ **Undo (`Z`)** ย้อนคืนสถานะ SRS และประวัติการทบทวนของใบล่าสุดได้ถูกต้อง
- [ ] ระบบเสียงอ่าน **Web Speech API** (`1.0x` ปกติ และ `0.7x` ช้า) + แอนิเมชัน Equalizer + คีย์ลัด `R`
- [ ] ปุ่มซ่อน/แสดงคำอ่าน (Furigana / IPA / Romanization) และคีย์ลัดครบ (`Space`, `1–4`, `R`, `Z`)
- [ ] **Session Complete State:** สรุปผลการทบทวนรอบนั้น, ปุ่มทบทวนซ้ำ, ปุ่ม Undo ใบสุดท้าย, และปุ่มไป Day/ระดับถัดไป

**Exit Criteria:** ทบทวนจบ 1 รอบตั้งแต่เปิดการ์ดจนถึงหน้า Session Complete พร้อมบันทึกสถานะลง IndexedDB คงอยู่หลังรีเฟรชหน้าเว็บ

---

## Phase 2: Day Packs (วันละ 10 คำ) & Active Recall
**เป้าหมาย:** ทำให้ระบบ “วันละ 10 คำ” และโหมดฝึกพิมพ์ตอบใช้งานได้เต็มศักยภาพโดยไม่ให้คำศัพท์ทับซ้อนกัน

- [ ] **Day Pack Navigator (`Day 1`, `Day 2`, `Day 3`…):**
  - แสดงการ์ด/รายการ Day ละ 10 คำภายในระดับที่เลือก พร้อมสถานะ (`ยังไม่เริ่ม` / `กำลังฝึก X/10` / `แม่นครบ 10/10`)
  - ปุ่ม **Drill Entire Day** (ฝึกครบทั้ง 10 คำของวันนั้น)
  - ปุ่ม **Drill Weak Words** (ฝึกเฉพาะคำที่เคยกด `Again/Hard` หรือยังจำไม่แม่นใน Day นั้น)
- [ ] **Daily Routine Mode vs Drill by Day Mode:**
  - แยกชัดระหว่าง “คิวประจำวัน (คำใหม่จาก Day ปัจจุบัน + คำใกล้ลืมจาก Day เก่าภายใต้ Daily Review Cap)” กับ “เลือกซ่อมเฉพาะ Day”
  - แสดง Tag แหล่งที่มาของการ์ด (เช่น `N4 · Day 2`) อย่างสุภาพไม่รกตา
- [ ] **Active Recall Typing Mode** (ดึงแนวทางจาก Warm Tactile):
  - สลับระหว่างโหมด `พลิกการ์ด` และ `ฝึกพิมพ์ตอบ` ได้ทันที
  - ตรวจคำตอบ (รองรับ trim/case-insensitive สำหรับภาษาอังกฤษ และการเทียบคำศัพท์ตรงตัวสำหรับ JP/KR) พร้อมฟีดแบ็กชัดเจน (shake เบาเมื่อผิด + เฉลยคำถูก + ปุ่มฟังคำใบ้)
- [ ] ตัวเลือกสลับทิศทางการทบทวน (`Word → Meaning` / `Meaning → Word`)

**Exit Criteria:** ย้อนซ่อมเฉพาะคำที่พลาดของ Day เก่าได้จริง, Daily Cap คุมจำนวนคำทวนไม่ให้เกินเพดานที่ตั้งไว้, และ Typing Mode บันทึกผลลงประวัติได้

---

## Phase 3: Word Vault, Fast Entry & Zero-Cost Backup
**เป้าหมาย:** จัดการคลังคำศัพท์จำนวนมากได้รวดเร็ว และย้าย/สำรองข้อมูลข้ามเครื่องได้ 0 บาท

- [ ] **Word Vault Table:**
  - ตารางคำศัพท์แบบค้นหาได้ทันที (ไม่เสีย Focus ขณะพิมพ์)
  - กรองตามขอบเขต (`ระดับนี้` / `ทุกระดับ`), `Day Pack`, และสถานะ (`All / New / Learning / Review / Weak`)
  - แก้ไขหรือลบการ์ดได้แบบ Inline/Drawer พร้อม Empty State + ปุ่มล้างตัวกรอง
- [ ] **Quick-Add Card Drawer:** เพิ่มคำศัพท์เดี่ยวเลือกภาษา/ระดับ/Day (หรือสร้าง Day ใหม่ต่อท้ายอัตโนมัติเมื่อ Day ล่าสุดครบ 10 คำ)
- [ ] **Bulk Import (TSV / CSV):**
  - วางข้อความหลายบรรทัดจาก Excel / Google Sheets / แชท AI
  - แสดงตาราง Preview และจำนวนแถวที่ผ่าน/ผิดพลาดก่อนยืนยัน
  - หั่นคำศัพท์ที่นำเข้าแบ่งลง Day Packs ละ 10 คำอัตโนมัติ (หรือเลือกใส่ Day ที่กำหนด)
- [ ] **Full Backup Export & Import (`.json`) + Export TSV:**
  - Export ฐานข้อมูลทั้งหมด (รวมภาษา, ระดับ, Day Packs, การ์ด, สถานะ FSRS, และ Settings) เป็นไฟล์ `.json`
  - Import กู้คืนข้อมูลแบบ Replace หรือ Merge พร้อม Validation ป้องกันไฟล์เสีย
  - แจ้งเตือนเบาๆ เมื่อไม่ได้สำรองข้อมูลเกิน 7 วัน

**Exit Criteria:** Import คำศัพท์ 25 คำผ่าน TSV แล้วถูกแบ่งเป็น Day packs 10/10/5 อัตโนมัติ, Export `.json` ล้างฐานข้อมูล แล้ว Import กลับได้ข้อมูลครบ 100%

---

## Phase 4: Polish, PWA & Production Hardening
**เป้าหมาย:** เก็บงานละเอียดระดับ Production Grade, รองรับ Offline PWA, และตรวจสอบคุณภาพบนอุปกรณ์จริง

- [ ] **Settings Panel:**
  - สลับธีม **Kanso Paper (Light)** ↔ **Mono Studio (Dark)** (จำค่าไว้และรองรับ System preference)
  - **TTS Voice Picker:** เลือกเสียงอ่านจาก `speechSynthesis.getVoices()` แยกตามภาษา พร้อมปุ่มทดลองฟัง
  - ตั้งค่า `Words per Day Pack` (5–20, default 10), `Max Reviews per Day` (default 20), และ `Auto-play Audio on Flip`
  - จัดการเพิ่มภาษา/ระดับภาษาเองได้ (Custom Language & Levels)
- [ ] **PWA & Offline Support:** เพิ่ม `vite-plugin-pwa`, Web App Manifest, ไอคอน SVG คมชัด เพื่อให้ Add to Home Screen บนมือถือและใช้ Offline ได้จริง
- [ ] **Quality & Accessibility Gate:**
  - ตรวจ WCAG 2.1 AA: Contrast ≥ 4.5:1 ทั้ง 2 ธีม, Focus-visible ring ทุกปุ่ม, Keyboard navigation, `prefers-reduced-motion`
  - ตรวจสอบภาพเรนเดอร์จริงด้วยเบราว์เซอร์ทั้ง Desktop (`1280x960`) และ Mobile (`390px`) ไม่มี overflow, clipping, หรือข้อความเบลอ
- [ ] เพิ่มคู่มือ Deploy ฟรีใน `README.md` (GitHub Pages / Cloudflare Pages)

**Exit Criteria:** ผ่าน `npm run test`, `npm run build`, และ Visual/Interactive QA ทั้ง Light/Dark และ Desktop/Mobile
