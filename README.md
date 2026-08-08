# GO-CREDIT

โปรแกรมทวงหนี้และระบบบริหารลูกหนี้ (Accounts Receivable) สำหรับธุรกิจ B2B ในประเทศไทย รวมระบบเครดิตลูกค้า ระบบอนุมัติเครดิต ระบบติดตามหนี้ และ Credit Control ไว้ในระบบเดียว ออกแบบมาสำหรับผู้ค้าส่ง ผู้จัดจำหน่าย โรงงานผลิต และ SME ที่ขายแบบให้เครดิตเทอม

พัฒนาและดูแลโดย GoAlong Co., Ltd.

---

## สถานะโปรเจกต์

โปรเจกต์อยู่ในขั้น **prototype / UI-complete** — หน้าจอและ flow ทั้งหมดใช้งานได้ครบ แต่ข้อมูลยังมาจาก dataset ตัวอย่างในฝั่ง frontend ยังไม่มีฐานข้อมูลและระบบยืนยันตัวตนจริง อ่านรายละเอียดที่หัวข้อ [ข้อจำกัดปัจจุบัน](#ข้อจำกัดปัจจุบัน)

---

## ความสามารถหลัก

| โมดูล | รายละเอียด |
|-------|------------|
| แดชบอร์ดลูกหนี้ | ยอดลูกหนี้คงค้าง ยอดเกินกำหนด อัตราการจัดเก็บ DSO และการวิเคราะห์อายุหนี้ |
| จัดการลูกค้า | ข้อมูลลูกค้า วงเงินเครดิต เครดิตเทอม ผู้ดูแลการขาย พร้อมค้นหาข้อมูลนิติบุคคลจาก DBD |
| ใบแจ้งหนี้ / รับชำระเงิน | บันทึกใบแจ้งหนี้ ยอดคงค้าง วันครบกำหนด การตัดชำระ และไฟล์แนบ |
| Credit Rule Engine | กฎบล็อกใบสั่งขายเมื่อลูกค้าค้างชำระหรือใช้วงเงินเกิน |
| Credit Scoring | จัดเกรดลูกค้า A–D จากพฤติกรรมการชำระจริง |
| เวิร์กโฟลว์อนุมัติ | คำขอเพิ่มวงเงิน/ปลดล็อกเครดิต ผ่าน Sales → Manager → Finance → Owner |
| ทวงหนี้อัตโนมัติ | จังหวะ D-7, D-Day, D+7, D+15 ส่งผ่าน LINE และอีเมล พร้อมสถานะการส่ง |
| รายงาน | Aging, Collection, Ledger, Cash Flow ส่งออก PDF / Excel / CSV |
| Integration | FlowAccount, PEAK, Express, SAP, Dynamics, Odoo, LINE Messaging API, PromptPay QR, Webhook, REST API |
| องค์กร | แพ็กเกจและการใช้งาน, Audit Log, ตั้งค่าองค์กรและสิทธิ์ผู้ใช้ 7 บทบาท |

ระบบออกแบบเป็น multi-tenant — ข้อมูลทุกชุดผูกกับ `tenantId` และมี Audit Log กำกับการเปลี่ยนแปลง

---

## สถาปัตยกรรม

```
credit-system/                 ← npm workspaces monorepo
├── apps/
│   ├── web/                   ← React SPA (Vite) — landing page + แอปหลัง login
│   └── api/                   ← Express API — proxy ไปยัง external service ที่ต้องใช้ secret
└── dist/apps/web/             ← ผลลัพธ์ build ของ frontend
```

frontend เรียก API ผ่าน `apiServerClient` ซึ่ง prefix ทุก request ด้วย `/hcgi/api` — โฮสติ้งจะ proxy path นี้ไปยัง Express API ทำให้ API key (เช่น `DBD_API_KEY`) อยู่ฝั่ง server เท่านั้น ไม่หลุดไปที่ browser

### Tech stack

**Frontend** — React 18, Vite 7, React Router 7, Tailwind CSS 3, shadcn/ui (Radix UI), GSAP 3 (ScrollTrigger + SplitText), Recharts, react-hook-form + Zod, next-themes, lucide-react

**Backend** — Node.js 22, Express 5, helmet, cors, morgan, express-rate-limit

---

## เริ่มต้นใช้งาน

### ความต้องการของระบบ

- Node.js 22 (ดู `.nvmrc`)
- npm 10 ขึ้นไป

### ติดตั้ง

```bash
git clone <repository-url>
cd credit-system
npm install          # ติดตั้งทุก workspace ในครั้งเดียว
```

### ตั้งค่า environment

สร้างไฟล์ `apps/api/.env` (ไฟล์นี้ไม่ถูก commit)

```bash
PORT=3001
CORS_ORIGIN=http://localhost:3000
NODE_ENV=development

# ใส่เมื่อเชื่อมต่อ DBD API จริง
# DBD_API_KEY=
# DBD_API_BASE=https://api.dbd.go.th
```

> `CORS_ORIGIN` ถ้าไม่ตั้งค่า ระบบจะ **ปฏิเสธ** ทุก cross-origin request โดยตั้งใจ

### รันในโหมด development

```bash
npm run dev          # รัน web (:3000) และ api (:3001) พร้อมกัน
```

หรือรันแยก

```bash
npm run dev --prefix apps/web
npm run dev --prefix apps/api
```

### คำสั่งที่ใช้บ่อย

| คำสั่ง | หน้าที่ |
|--------|--------|
| `npm run dev` | รัน frontend + backend พร้อมกัน |
| `npm run build` | build frontend ไปที่ `dist/apps/web` |
| `npm start` | รัน API server (production) |
| `npm run lint` | ตรวจ ESLint ทั้งสอง workspace |

---

## โครงสร้างโค้ดฝั่ง frontend

```
apps/web/src/
├── App.jsx                 ← ประกาศ route ทั้งหมด
├── pages/
│   ├── HomePage.jsx        ← landing page (SEO + GSAP)
│   ├── AuthPages.jsx       ← login / register / forgot password / verify email
│   └── app/                ← หน้าจอหลัง login ทั้งหมด
├── components/
│   ├── app/                ← AppLayout, DataTable, Primitives ที่ใช้ร่วมกัน
│   └── ui/                 ← shadcn/ui primitives
├── hooks/
│   └── useHomeAnimations.js← GSAP timeline ทั้งหมดของ landing page
├── lib/
│   ├── site.js             ← brand, ข้อมูลติดต่อ, keyword, JSON-LD
│   ├── gsap.js             ← register plugin + ease กลาง
│   ├── apiServerClient.js  ← ตัวเรียก API (prefix /hcgi/api)
│   └── format.js, utils.js
└── data/demo.js            ← dataset ตัวอย่างของทุกหน้าจอ
```

### แนวทางการทำ animation

animation ของ landing page อยู่ที่ `useHomeAnimations.js` ที่เดียว markup มีหน้าที่แค่ติด attribute ให้ hook หาเจอ

- `data-reveal="..."` — element ที่ถูกซ่อนไว้ก่อน (CSS ซ่อนเฉพาะเมื่อ GSAP โหลดสำเร็จ) แล้วให้ GSAP เผยออกมา
- `data-anim="..."` — element ที่แสดงอยู่แล้ว ใช้เป็นจุดยึดของ parallax, progress bar, sticky header

ทุก animation ลงทะเบียนผ่าน `gsap.matchMedia` — ผู้ใช้ที่เปิด `prefers-reduced-motion: reduce` จะเห็นสถานะสุดท้ายทันทีโดยไม่มีการเคลื่อนไหว

หัวข้อภาษาไทยใช้ class `th-heading` ร่วมกับ `leading-[1.4]` ขึ้นไปเสมอ เพราะสระบนและวรรณยุกต์จะชนกันถ้าใช้ line-height แบบ Latin

---

## API

Base path (ผ่าน proxy ของโฮสติ้ง): `/hcgi/api`

| Method | Path | รายละเอียด |
|--------|------|------------|
| `GET` | `/health` | health check — ตอบ `{ "status": "ok" }` |
| `GET` | `/dbd/search?q=<ชื่อบริษัท หรือ เลขผู้เสียภาษี>` | ค้นหานิติบุคคลจากทะเบียน DBD |

`GET /dbd/search` ยังคืนข้อมูล **mock** อยู่ (`source: "dbd-mock"`) โครงสร้าง response ถูกออกแบบให้สลับไปใช้ DBD API จริงได้โดยไม่ต้องแก้ฝั่ง frontend — วิธีเปลี่ยนอธิบายไว้ในคอมเมนต์ของ `apps/api/src/routes/dbd-search.js`

มาตรการความปลอดภัยที่เปิดใช้อยู่: helmet, CORS แบบ deny-by-default, rate limit 100 requests / 5 นาที / IP, จำกัดขนาด body ที่ 20 MB และ error handler ที่ไม่ส่ง stack trace ออกไปใน production

---

## SEO

landing page ทำ on-page SEO ไว้แล้วสำหรับคีย์เวิร์ดภาษาไทย: โปรแกรมทวงหนี้, ระบบเครดิตลูกค้า, ระบบติดตามหนี้, โปรแกรม AR, โปรแกรมบริหารลูกหนี้, ระบบอนุมัติเครดิต, โปรแกรมบัญชีลูกหนี้ และ Credit Control

ครอบคลุม title/description, canonical, Open Graph, JSON-LD (`SoftwareApplication` + `Organization` + `FAQPage`), หัวข้อ H1–H3 ที่มีคีย์เวิร์ดพร้อมเนื้อหาจริง, `robots.txt` และ `sitemap.xml`

> **ก่อน deploy production**: เปลี่ยนโดเมนที่ยังเป็นค่า placeholder ทั้ง 3 จุด — `SITE_URL` ใน `apps/web/src/lib/site.js`, `apps/web/public/robots.txt` และ `apps/web/public/sitemap.xml`

---

## ข้อจำกัดปัจจุบัน

- **ไม่มีฐานข้อมูล** — ทุกหน้าจออ่านจาก `apps/web/src/data/demo.js` ยกเว้นการค้นหา DBD
- **ไม่มีระบบยืนยันตัวตนจริง** — หน้า login/register เป็น UI เท่านั้น เส้นทาง `/app/*` ยังไม่มีการป้องกัน
- **DBD API ยังเป็น mock** — คืนข้อมูลจาก registry ตัวอย่าง 8 รายการ
- **การเชื่อมต่อ LINE / PromptPay / ERP** อยู่ในระดับหน้าจอตั้งค่า ยังไม่ได้ยิงไปยังบริการจริง
- **ยังไม่มี automated test** — ปัจจุบันตรวจด้วย `npm run lint` และ `npm run build`

---

## แผนพัฒนาต่อ

1. ฐานข้อมูล PostgreSQL + Prisma พร้อมการแยกข้อมูลระดับ tenant
2. Authentication และ RBAC ตามบทบาททั้ง 7 พร้อมป้องกันเส้นทาง `/app/*`
3. เชื่อมต่อ DBD API, LINE Messaging API และ PromptPay QR ของจริง
4. Job scheduler สำหรับ dunning D-7 / D-Day / D+7 / D+15
5. ชุดทดสอบอัตโนมัติและ CI/CD pipeline

---

## การมีส่วนร่วมในโปรเจกต์

- commit message ใช้รูปแบบ Conventional Commits เช่น `feat(landing): add faq section`
- ก่อนเปิด PR ต้องผ่าน `npm run lint` และ `npm run build`
- ห้าม commit ไฟล์ `.env` หรือข้อมูล credential ทุกชนิด

---

## ติดต่อ

- โทร: [085-608-3298](tel:+66856083298)
- อีเมล: [amnart.gl@gmail.com](mailto:amnart.gl@gmail.com)

© 2026 GoAlong Co., Ltd. สงวนลิขสิทธิ์
