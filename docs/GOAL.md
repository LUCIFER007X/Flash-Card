# Project Goal — Personal Multi-Language Flashcard Web App

## 1. Vision & Product Goal
สร้างเว็บแอป Flashcard สำหรับเรียนหลายภาษา **ใช้งานส่วนตัว ไม่มีค่าใช้จ่าย (0 บาทถาวร)** ที่ออกแบบในระดับ Production Grade เพื่อให้เปิดใช้งานได้จริงทุกวันโดยไม่ล้าตาและไม่รู้สึกท่วมด้วยคำศัพท์ที่ทับซ้อนกัน

### เสาหลัก 4 ด้าน
1. **Zero-Cost & Local-First (0 บาทถาวร):**
   - ข้อมูลทั้งหมดเก็บในเครื่องผ่าน `IndexedDB` (`Dexie.js`) ไม่ต้องเช่าเซิร์ฟเวอร์, ฐานข้อมูล หรือ API รายเดือน
   - ทำงานแบบ Offline ได้เต็มรูปแบบและติดตั้งบนมือถือ/คอมพิวเตอร์เป็น **PWA** ได้
   - สำรองและย้ายข้อมูลข้ามเครื่องได้ 100% ผ่านไฟล์ `.json` (รวมประวัติ SRS และสถิติ) และนำเข้าคำศัพท์จำนวนมากผ่าน `.tsv` / `.csv`
2. **Clear Proficiency & Daily Hierarchy (แยกภาษา → ระดับ → ชุดรายวัน):**
   - ภาษาเริ่มต้น (Starter Pack):
     - **Japanese (`JP`):** `JLPT N5`, `N4`, `N3`, `N2`, `N1`
     - **English (`EN`):** `CEFR A1`, `A2`, `B1`, `B2`, `C1`
     - **Korean (`KR`):** `TOPIK I (Lv.1–2)` และ `TOPIK II (Lv.3–6)` — แยกชัดเจน `Lv.1` ถึง `Lv.6` (หรือจัดกลุ่ม `I-1`, `I-2`, `II-3`, `II-4`, `II-5`, `II-6`)
   - รองรับการเพิ่มภาษาและระดับภาษาเองได้ในอนาคต
   - **Self-Paced Day Packs (วันละ 10 คำ, ปรับได้ 5–20 คำ):** คำศัพท์แต่ละคำอยู่ใน Day Pack เดียวตายตัว (`Day 1`, `Day 2`, `Day 3`…) ไม่ซ้ำซ้อนข้ามชุด และไม่ผูกกับวันที่ปฏิทินเพื่อลดความเครียดเมื่อหยุดพักบางวัน
3. **Retention Without Overwhelm (จำระยะยาวโดยไม่โดนถล่ม):**
   - **โหมด Drill by Day:** ย้อนกลับมาฝึกเฉพาะ `Day X` จนกว่าจะได้ พร้อมตัวเลือก **“ทวนเฉพาะคำที่ยังจำไม่ได้ของวันนั้น” (`Weak Words Only`)**
   - **โหมด Daily Routine:** รวมคำใหม่จาก Day ปัจจุบัน + คำทบทวนจาก **FSRS (`ts-fsrs`)** พร้อม **Daily Review Cap** (เช่น ทวนของเก่าไม่เกินวันละ 20 คำ) ป้องกันศัพท์ค้างพอกพูน
4. **Production-Grade UX & Anti-AI-Slop:**
   - โครงสร้างเป็นระเบียบแบบ **Mono Studio** + สลับธีมได้ระหว่าง **Kanso Paper (Light)** และ **Mono Studio (Dark)** + โหมดฝึกพิมพ์คำตอบ (**Active Recall**) จาก **Warm Tactile**
   - โมชั่น 3D Card Flip ไร้ Layout Shift และไม่เบลอบน Chromium, คีย์ลัดครบ (`Space`, `1–4`, `R`, `Z`), เสียงอ่าน TTS ฟรี (`1.0x` / `0.7x`) พร้อม Voice Picker แยกตามภาษา

---

## 2. Non-Goals (สิ่งที่ไม่ทำเพื่อคุมขอบเขตและรักษา 0 บาท)
- ไม่มีระบบ Login / Register / Cloud Backend ที่ต้องเสียเงินดูแล
- ไม่ต่อ AI API แบบเสียเงิน (ผู้ใช้สามารถเจนศัพท์จากแชท AI ภายนอกแล้ววาง Bulk Import TSV/CSV ได้ทันที)
- ไม่มี Community Marketplace / ระบบแชร์สาธารณะ / Gamification ที่รกสายตา (ไม่มีลีดเดอร์บอร์ดหรือเหรียญตกแต่งเกินจำเป็น)

---

## 3. Definition of Done (นิยามความสำเร็จของเวอร์ชัน 1.0)
- [x] แยกโครงสร้าง **ภาษา → ระดับ (`N5–N1`, `A1–C1`, `TOPIK 1–6`) → `Day 1, Day 2...` (ละ 10 คำ)** ใช้งานได้จริงครบทุกส่วน
- [x] มีข้อมูล Starter Pack ตัวอย่างที่ถูกต้องตามภาษาสำหรับ **JP, EN, KR** พร้อมใช้งานทันทีเมื่อเปิดเว็บครั้งแรก (ขยายเพิ่มเป็น Catalog v3 ครบ 24,470+ คำ พร้อมคำแปลอังกฤษครบ 100% สำหรับ JP/KR)
- [x] ทบทวนได้ทั้งโหมด **Daily Routine** (FSRS + Daily Cap) และ **Drill by Day** (ทั้งหมด / เฉพาะคำที่พลาด)
- [x] รองรับทั้ง **3D Flip Card** และ **Typing Active Recall** + สลับด้านการ์ด (Word ↔ Meaning) + ซ่อน/แสดงคำอ่าน (Furigana / IPA / Romanization)
- [x] เสียงอ่าน Web Speech API (`1.0x` / `0.7x`) พร้อมหน้า Settings เลือก Voice แยกต่อภาษา
- [x] คลังคำศัพท์ (Word Vault Table) ค้นหา/กรองตาม Level, Day, Status + Quick-Add + Bulk Import TSV/CSV (แบ่งลง Day ละ 10 คำอัตโนมัติ) + Export/Import Full Backup `.json`
- [x] สลับธีม **Kanso Paper (Light)** และ **Mono Studio (Dark)** ได้สมบูรณ์ Contrast ≥ 4.5:1 ทั้งสองธีม
- [x] ผ่าน Unit Tests (`Vitest`: FSRS queue + Day Pack splitter + TSV/JSON parser + IndexedDB + Catalog Sync) และตรวจสอบ UI จริงบนเบราว์เซอร์ทั้ง Desktop (`1280px+`) และ Mobile (`390px`)
- [x] ติดตั้งเป็น PWA Offline ได้และ Build static (`npm run build`) ผ่าน 0 error พร้อม Deploy ฟรีบน Vercel (`https://flash-card-eight-pi.vercel.app`)
