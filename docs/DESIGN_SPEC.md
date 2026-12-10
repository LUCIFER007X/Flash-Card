# Design Specification — Hybrid Kanso Paper / Mono Studio + Active Recall

เอกสารกำหนดมาตรฐานการออกแบบระดับ Production Grade เพื่อควบคุมความสม่ำเสมอและป้องกันงานออกแบบสไตล์ AI-slop

---

## 1. Visual Architecture (Hybrid Best-of-3)
- **Layout Shell (จาก Mono Studio):**
  - Desktop: Sidebar ด้านซ้าย (`240px–256px`) แสดงรายการภาษาและกางต้นไม้ระดับภาษาเฉพาะภาษาที่เลือก พร้อมแถบ Mastery จิ๋วและยอดค้างทบทวน (`tabular-nums`) + ปุ่ม Import/Export และ Settings ที่ด้านล่าง
  - Main Canvas: แถบหัวเรื่องแสดง `<Language> / <Level>` + คำอธิบายระดับ + สวิตช์สลับมุมมองหลัก (`ทบทวน` · `รายวัน (Day Packs)` · `คลังคำศัพท์`)
  - Mobile (`< 768px`): Compact Top Bar (เลือกภาษา + ปุ่มเปิด Drawer ระดับ/Settings) + แถบ Level Strip ที่เลื่อนแนวนอนได้โดยไม่แสดง Scrollbar แนวตั้ง และไม่ตัดคำ/ล้นขอบ
- **Dual Theme System:**
  - **Kanso Paper (Light — Default ตอนกลางวัน):**
    - Canvas: `#FAF9F5` · Surface Card: `#FFFFFF` · Surface Alt (Back/Subtle): `#F5F4ED`
    - Hairline Border: `#DEDCD1` · Strong Border: `#C2C0B6`
    - Ink Primary: `#141413` · Ink Secondary: `#5E5D59` · Ink Hint: `#66645E` (Contrast ≥ 5.0:1)
    - Accent Primary: `#2A5C46` (Forest Moss) · Primary Action Button: `#141413` on `#FAF9F5`
  - **Mono Studio (Dark — ถนอมสายตาตอนกลางคืน):**
    - Canvas: `#0B0C0E` · Surface Primary: `#0F1011` · Card Front: `#141516` · Card Back: `#18191B`
    - Hairline Border: `#23252A` · Strong Border: `#34343A`
    - Ink Primary: `#F7F8F8` · Ink Secondary: `#A0A6B0` · Ink Hint: `#8B9098` (Contrast ≥ 5.1:1)
    - Accent Primary: `#5E6AD2` (ใช้เฉพาะจุด Active / Primary CTA / Focus Ring เท่านั้น ห้ามใช้เป็น Gradient ตกแต่ง)
- **Active Recall Typing Mode (จาก Warm Tactile):**
  - สวิตช์สลับโหมด `พลิกการ์ด` / `ฝึกพิมพ์ตอบ` อยู่ในแถบเครื่องมือของการเรียน
  - Feedback ชัดเจนทั้งสีและไอคอน (Semantic Green เมื่อถูก, Semantic Red + subtle shake 280ms เมื่อผิด พร้อมแสดงคำตอบที่ถูกต้อง)

---

## 2. Typography & Readability
- **Minimum Size:** ห้ามมีข้อความขนาดเล็กกว่า `12px` (`text-xs`) รวมถึง label ของปุ่มคีย์ลัดและ badge
- **Display Word (คำศัพท์บนการ์ด):**
  - ขนาด `2.5rem–3.25rem` (`40px–52px`), `font-weight: 600`, `letter-spacing: -0.02em`
  - รองรับชุดอักษร ไทย, ญี่ปุ่น (Kanji/Kana), เกาหลี (Hangul), และละติน/IPA ให้คมชัดเท่ากัน
- **Numbers:** ใช้ `font-variant-numeric: tabular-nums` กับตัวนับการ์ด, ยอด Due, อัตรา Mastery (`7/10`), และเวลา SRS (`1m`, `12h`, `4d`) ทุกจุด
- **Measure:** ประโยคตัวอย่างและคำอธิบายไม่เกิน `65ch–70ch`

---

## 3. Motion & Chromium Anti-Blur Rules
- **3D Card Flip (Zero Layout Shift):**
  - `.card-scene`: `perspective: 1400px`
  - `.card-3d`: `display: grid; grid-template-columns: minmax(0, 1fr); transform-style: preserve-3d; transition: transform 260ms cubic-bezier(0.22, 1, 0.36, 1);`
  - ทั้ง `.card-face-front` และ `.card-face-back` วางใน `grid-area: 1 / 1; min-width: 0; backface-visibility: hidden;` เพื่อให้การ์ดปรับความสูงพอดีกับด้านที่ยาวกว่าและไม่ตัดข้อความบนมือถือ `390px`
  - **ห้ามใส่ `will-change: transform` ถาวร** — ใส่เฉพาะช่วง 260ms ที่กำลังพลิกผ่านคลาส `.is-flipping` แล้วถอดออกเมื่อจบ transition และให้สถานะพักอยู่ที่ `transform: none` เพื่อไม่ให้ตัวอักษรไทย/ญี่ปุ่น/เกาหลีเบลอบน Chromium
- **Tactile Micro-Press:** ใช้ `transform: translateY(1px)` ในเวลา `120ms` แทน `scale(0.98)` (ป้องกัน subpixel text blur)
- **Deck Advance / Undo:** ออกเร็วกว่าเข้า (`130ms` exit, `240ms` enter ด้วย `cubic-bezier(0.16, 1, 0.3, 1)`), จบที่ `transform: none`
- **Reduced Motion (`prefers-reduced-motion: reduce`):** เปลี่ยนการพลิก 3D เป็น opacity cross-fade `140ms`, ปิด slide/shake/equalizer โดยยังคงสีสถานะและ focus ring ครบถ้วน

---

## 4. Anti-AI-Slop & Accessibility Checklist (บังคับตรวจก่อนส่งงาน)
- [ ] ไม่มี Purple/Indigo Gradient ตกแต่ง, ไม่มี Gradient Text, ไม่มีการ์ดซ้อนการ์ด (Nested Cards)
- [ ] ไม่มี Emoji แทนไอคอน UI — ใช้ Monochrome SVG เส้นสม่ำเสมอ `stroke-width="1.75"` ทั้งแอป (ใช้ ISO code `JP` / `EN` / `KR` แทนธงชาติ)
- [ ] ใช้เส้นขอบ 1px Hairline แทนเงาฟุ้งหนักๆ (ไม่ผสม 1px border + heavy shadow)
- [ ] Contrast ≥ 4.5:1 สำหรับข้อความปกติ และ ≥ 3:1 สำหรับข้อความขนาดใหญ่ทั้งสองธีม
- [ ] `:focus-visible` ring ชัดเจนตามสี Accent ของธีม (`2px solid`, `outline-offset: 2px`), ไม่ใช้ `outline-none` เปล่าๆ
- [ ] ทุกหน้าจอสำคัญต้องมีสถานะครบ: **Default, Active, Loading/Empty, Session Complete, Validation Error**
- [ ] คีย์ลัด (`Space`, `1–4`, `R`, `Z`) ทำงานเฉพาะเมื่อไม่ได้โฟกัสอยู่ใน `<input>` / `<textarea>` / Modal
- [ ] อ้างอิงภาพเรนเดอร์ต้นแบบจากพรีวิวที่ผ่านการอนุมัติใน `flashcard-design-previews.html` (สร้างใน Session วางแผน)
