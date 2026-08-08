import React from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  Check,
  Gauge,
  LineChart,
  Mail,
  Phone,
  Plug,
  ShieldCheck,
  Sparkles,
  Workflow,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import CountUp from '@/components/CountUp';
import useHomeAnimations from '@/hooks/useHomeAnimations';
import { BRAND, KEYWORDS, SITE_URL, buildStructuredData } from '@/lib/site';

const marquee = [
  'โปรแกรมทวงหนี้',
  'ระบบเครดิตลูกค้า',
  'ระบบติดตามหนี้',
  'โปรแกรม AR',
  'โปรแกรมบริหารลูกหนี้',
  'ระบบอนุมัติเครดิต',
  'โปรแกรมบัญชีลูกหนี้',
  'Credit Control',
];

const modules = [
  { icon: Gauge, title: 'แดชบอร์ดลูกหนี้', desc: 'ยอดคงค้าง ยอดเกินกำหนด อัตราการจัดเก็บ และ DSO ในหน้าจอเดียว' },
  { icon: ShieldCheck, title: 'Credit Rule Engine', desc: 'สร้างกฎบล็อกใบสั่งขายเมื่อลูกค้าค้างชำระหรือใช้วงเงินเกิน' },
  { icon: BellRing, title: 'ทวงหนี้อัตโนมัติ', desc: 'จังหวะ D-7, D-Day, D+7, D+15 ส่งผ่าน LINE และอีเมลพร้อมสถานะการส่ง' },
  { icon: Workflow, title: 'เวิร์กโฟลว์อนุมัติ', desc: 'Sales → Manager → Finance → Owner พร้อมประวัติการอนุมัติทุกขั้นตอน' },
  { icon: LineChart, title: 'รายงานและส่งออก', desc: 'Aging, Collection, Ledger, Cash Flow ส่งออก PDF Excel CSV' },
  { icon: Plug, title: 'Connector สถาปัตยกรรมปลั๊กอิน', desc: 'FlowAccount, PEAK, Express, SAP, Dynamics, Odoo, Webhook, REST API' },
];

const flowSteps = [
  ['D-7', 'ส่ง LINE แจ้งเตือนล่วงหน้าก่อนครบกำหนด'],
  ['D-Day', 'ส่งใบแจ้งหนี้พร้อม PromptPay QR ทางอีเมล'],
  ['D+7', 'ติดตามอย่างสุภาพพร้อมยอดคงค้างล่าสุด'],
  ['D+15', 'ล็อกเครดิตอัตโนมัติและแจ้งฝ่ายขายทันที'],
];

/**
 * Keyword-led sections. Each block targets one search intent that Thai finance
 * teams actually type into Google, so the page ranks on the phrase and answers
 * it in the same screen.
 */
const useCases = [
  {
    title: 'โปรแกรมทวงหนี้ ที่ตามเก็บแทนทีมบัญชี',
    desc: 'ตั้งจังหวะทวงถามล่วงหน้าและหลังครบกำหนด ส่ง LINE อีเมล และ SMS อัตโนมัติ พร้อมบันทึกผลการติดต่อทุกครั้งเพื่อใช้เป็นหลักฐานติดตามหนี้',
  },
  {
    title: 'ระบบเครดิตลูกค้า และวงเงินที่ควบคุมได้จริง',
    desc: 'กำหนดวงเงินเครดิตและเครดิตเทอมรายลูกค้า ระบบเตือนและบล็อกออเดอร์ทันทีเมื่อใช้วงเงินเกินหรือค้างชำระเกินกำหนด',
  },
  {
    title: 'ระบบติดตามหนี้ เห็นสถานะทุกใบแจ้งหนี้',
    desc: 'ติดตามยอดค้างรายใบ รายลูกค้า และรายพนักงานขาย พร้อม Aging Report 1-30, 31-60, 61-90 และมากกว่า 90 วัน',
  },
  {
    title: 'โปรแกรม AR และโปรแกรมบัญชีลูกหนี้ ครบวงจร',
    desc: 'บันทึกใบแจ้งหนี้ ใบวางบิล ใบเสร็จ การตัดชำระบางส่วน และกระทบยอดบัญชีลูกหนี้ ส่งออก Excel PDF เข้าโปรแกรมบัญชีที่ใช้อยู่',
  },
  {
    title: 'ระบบอนุมัติเครดิต ที่มีร่องรอยตรวจสอบ',
    desc: 'เวิร์กโฟลว์ขออนุมัติเพิ่มวงเงินและปลดล็อกเครดิต Sales ถึง Manager ถึง Finance ถึง Owner พร้อม Audit Log ทุกขั้นตอน',
  },
  {
    title: 'Credit Control และโปรแกรมบริหารลูกหนี้ ในระบบเดียว',
    desc: 'Credit Scoring A-D จากพฤติกรรมการชำระจริง ช่วยตัดสินใจให้เครดิตลูกค้ารายใหม่และทบทวนวงเงินลูกค้าเดิมได้ทุกเดือน',
  },
];

const faqs = [
  {
    q: 'GO-CREDIT คือโปรแกรมทวงหนี้แบบไหน',
    a: 'GO-CREDIT เป็นโปรแกรมทวงหนี้และระบบบริหารลูกหนี้ (AR) บนเว็บ ใช้งานผ่านเบราว์เซอร์ ไม่ต้องติดตั้งเซิร์ฟเวอร์เอง ครอบคลุมตั้งแต่การให้วงเงินเครดิต การอนุมัติเครดิต การออกใบแจ้งหนี้ ไปจนถึงการติดตามหนี้อัตโนมัติผ่าน LINE และอีเมล',
  },
  {
    q: 'ระบบเครดิตลูกค้าและระบบอนุมัติเครดิตทำงานอย่างไร',
    a: 'กำหนดวงเงินเครดิตและเครดิตเทอมรายลูกค้า เมื่อยอดค้างชำระหรือการใช้วงเงินเกินเงื่อนไข ระบบจะบล็อกใบสั่งขายและเปิดคำขออนุมัติให้ผู้มีอำนาจพิจารณา ทุกการอนุมัติถูกบันทึกใน Audit Log',
  },
  {
    q: 'เชื่อมต่อกับโปรแกรมบัญชีลูกหนี้หรือ ERP เดิมได้ไหม',
    a: 'ได้ GO-CREDIT รองรับการเชื่อมต่อ FlowAccount, PEAK, Express, SAP, Dynamics, Odoo รวมถึง Webhook และ REST API สำหรับระบบที่พัฒนาเอง',
  },
  {
    q: 'ราคาเท่าไร',
    a: 'ราคาขึ้นกับจำนวนผู้ใช้ จำนวนลูกค้า และการเชื่อมต่อระบบเดิม ติดต่อทีมงานที่ 085-608-3298 หรืออีเมล amnart.gl@gmail.com เพื่อรับใบเสนอราคาและนัดสาธิตระบบ',
  },
];

/**
 * Marketing landing page. All entrance, parallax and scroll effects are driven
 * by GSAP through `useHomeAnimations`; the markup only tags the elements the
 * hook animates via `data-reveal` (pre-hidden) and `data-anim` (visible) hooks.
 *
 * @returns {JSX.Element} The rendered landing page.
 */
export default function HomePage() {
  const rootRef = useHomeAnimations();

  return (
    <div ref={rootRef} className="min-h-screen bg-background text-foreground">
      <Helmet>
        <html lang="th" />
        <title>โปรแกรมทวงหนี้ ระบบบริหารลูกหนี้ AR | GO-CREDIT</title>
        <meta
          name="description"
          content="GO-CREDIT โปรแกรมทวงหนี้และโปรแกรมบริหารลูกหนี้สำหรับธุรกิจไทย รวมระบบเครดิตลูกค้า ระบบอนุมัติเครดิต ระบบติดตามหนี้ โปรแกรม AR และ Credit Control ไว้ในระบบเดียว ทวงถามอัตโนมัติผ่าน LINE ทดลองใช้ฟรี"
        />
        <meta name="keywords" content={KEYWORDS.join(', ')} />
        <meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:locale" content="th_TH" />
        <meta property="og:site_name" content={BRAND.name} />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:title" content="โปรแกรมทวงหนี้ ระบบบริหารลูกหนี้ AR | GO-CREDIT" />
        <meta
          property="og:description"
          content="รวมโปรแกรมทวงหนี้ ระบบเครดิตลูกค้า ระบบอนุมัติเครดิต และ Credit Control ไว้ในระบบเดียว สำหรับผู้ค้าส่ง ผู้จัดจำหน่าย โรงงาน และ SME ไทย"
        />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(buildStructuredData(faqs))}</script>
      </Helmet>

      <header data-anim="header" className="site-header sticky top-0 z-40 border-b border-border/60 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[80rem] items-center gap-4 px-5 py-4">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Sparkles className="h-4 w-4" strokeWidth={2.2} />
            </span>
            <span className="font-display text-lg font-bold">GO-CREDIT</span>
          </Link>
          <nav className="ml-6 hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <a href="#modules" className="transition-colors hover:text-foreground">โมดูล</a>
            <a href="#usecase" className="transition-colors hover:text-foreground">การใช้งาน</a>
            <a href="#flow" className="transition-colors hover:text-foreground">การทำงาน</a>
            <a href="#faq" className="transition-colors hover:text-foreground">คำถามที่พบบ่อย</a>
            <a href="#contact" className="transition-colors hover:text-foreground">ราคา</a>
          </nav>
          <div className="ml-auto flex items-center gap-2">
            <Button asChild variant="ghost" className="rounded-xl">
              <Link to="/login">เข้าสู่ระบบ</Link>
            </Button>
            <Button asChild className="rounded-xl">
              <Link to="/app">ดูตัวอย่างระบบ</Link>
            </Button>
          </div>
        </div>
        <span
          data-anim="progress"
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-primary"
        />
      </header>

      <section data-anim="hero-section" className="relative overflow-hidden">
        <div data-anim="hero-grid" className="grid-noise pointer-events-none absolute inset-0 opacity-70" />
        <span data-anim="glow" aria-hidden="true" className="glow-blob -left-24 top-[-6rem] h-80 w-80 bg-primary/35" />
        <span data-anim="glow" aria-hidden="true" className="glow-blob right-[-8rem] top-40 h-96 w-96 bg-accent-foreground/25" />

        <div className="relative mx-auto grid max-w-[80rem] items-center gap-12 px-5 py-20 lg:grid-cols-[1.05fr_0.95fr] lg:py-28">
          <div>
            <span
              data-reveal="hero-badge"
              className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3.5 py-1.5 text-xs font-medium text-primary"
            >
              โปรแกรมทวงหนี้และระบบบริหารลูกหนี้ สำหรับธุรกิจ B2B ในประเทศไทย
            </span>
            <h1 data-reveal="hero-title" className="font-display th-heading mt-5 text-4xl font-bold leading-[1.45] md:text-[3.4rem] md:leading-[1.4]">
              โปรแกรมทวงหนี้
              <span className="relative ml-3 inline-block">
                <span className="relative z-10">ที่เก็บเงินได้เร็วขึ้น</span>
                <span data-anim="hero-underline" className="absolute inset-x-0 -bottom-0.5 z-0 h-2.5 -rotate-1 bg-primary/25 md:h-3.5" />
              </span>
            </h1>
            <p data-reveal="hero-text" className="mt-5 max-w-xl text-base text-muted-foreground md:text-lg">
              GO-CREDIT รวมระบบเครดิตลูกค้า ระบบอนุมัติเครดิต ระบบติดตามหนี้ และโปรแกรมบัญชีลูกหนี้ (AR)
              ไว้ในระบบเดียว ออกแบบมาเพื่อผู้ค้าส่ง ผู้จัดจำหน่าย โรงงานผลิต และ SME ไทยที่ต้องทำ Credit Control ทุกวัน
            </p>
            <div data-reveal="hero-cta" className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-xl">
                <a href="#contact">ขอใบเสนอราคาและสาธิตระบบ <ArrowRight className="ml-2 h-4 w-4" /></a>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-xl">
                <Link to="/app">เข้าชมแดชบอร์ดตัวอย่าง</Link>
              </Button>
            </div>
            <div className="mt-10 grid max-w-lg grid-cols-3 gap-6 border-t border-border pt-6">
              {[
                ['ลดหนี้เกินกำหนดเฉลี่ย', 38, '%'],
                ['ลด DSO เฉลี่ย', 12, ' วัน'],
                ['อัตราส่ง LINE สำเร็จ', 96, '%'],
              ].map(([label, v, suffix]) => (
                <div key={label} data-reveal="hero-stat">
                  <p className="font-display text-2xl font-bold tabular-nums text-primary">
                    <CountUp value={v} suffix={suffix} />
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <div data-reveal="hero-visual" className="relative">
            <img
              src="https://images.hostinger.com/d2e9b804-1c58-4b5b-8bd0-2ba051dfd213.png"
              alt="ทีมการเงินไทยใช้โปรแกรมทวงหนี้ GO-CREDIT ตรวจสอบแดชบอร์ดลูกหนี้ในสำนักงานกรุงเทพฯ"
              className="w-full rounded-3xl border border-border object-cover shadow-[0_30px_80px_-40px_hsl(var(--primary)/0.5)]"
            />
            <div data-reveal="hero-float" className="glass absolute -bottom-6 -left-4 hidden w-56 rounded-2xl p-4 sm:block">
              <p className="text-xs text-muted-foreground">ยอดเกินกำหนดลดลง</p>
              <p className="font-display text-2xl font-bold text-success">-38%</p>
              <p className="text-xs text-muted-foreground">ภายใน 90 วันแรก</p>
            </div>
          </div>
        </div>
      </section>

      <section className="overflow-hidden border-y border-border bg-primary py-3 text-primary-foreground">
        <div className="flex w-max animate-[marquee_28s_linear_infinite] gap-10 whitespace-nowrap text-sm font-medium">
          {[...marquee, ...marquee, ...marquee].map((m, i) => (
            <span key={i} className="flex items-center gap-10">
              {m} <span className="opacity-50">•</span>
            </span>
          ))}
        </div>
        <style>{`@keyframes marquee { from { transform: translateX(0) } to { transform: translateX(-33.33%) } } @media (prefers-reduced-motion: reduce) { .animate-\\[marquee_28s_linear_infinite\\] { animation: none } }`}</style>
      </section>

      <section id="modules" className="mx-auto max-w-[80rem] px-5 py-20">
        <p data-reveal="reveal" className="text-sm font-medium text-primary">โมดูลหลัก</p>
        <h2 data-reveal="split" className="font-display th-heading mt-2 max-w-2xl text-3xl font-bold leading-[1.4] md:text-4xl">
          โมดูลของโปรแกรม AR ครบทุกขั้นตอนตั้งแต่เปิดออเดอร์จนถึงเงินเข้าบัญชี
        </h2>
        <div className="mt-10 grid gap-x-10 gap-y-8 md:grid-cols-2 lg:grid-cols-3">
          {modules.map((m) => (
            <div key={m.title} data-reveal="card" className="group relative pt-5">
              <span data-anim="rule" className="absolute inset-x-0 top-0 block h-px bg-border" />
              <m.icon className="h-6 w-6 text-primary transition-transform duration-500 group-hover:-translate-y-1" strokeWidth={1.8} />
              <h3 className="font-display mt-3 text-lg font-semibold">{m.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="usecase" className="border-y border-border bg-muted/30">
        <div className="mx-auto max-w-[80rem] px-5 py-20">
          <p data-reveal="reveal" className="text-sm font-medium text-primary">การใช้งาน</p>
          <h2 data-reveal="split" className="font-display th-heading mt-2 max-w-3xl text-3xl font-bold leading-[1.4] md:text-4xl">
            โปรแกรมทวงหนี้ ระบบเครดิตลูกค้า และโปรแกรมบริหารลูกหนี้ ในระบบเดียว
          </h2>
          <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {useCases.map((item) => (
              <div key={item.title} data-reveal="card" className="glass lift h-full rounded-2xl p-6">
                <h3 className="font-display text-base font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="flow" className="border-y border-border bg-muted/40">
        <div className="mx-auto grid max-w-[80rem] items-center gap-12 px-5 py-20 lg:grid-cols-2">
          <div data-reveal="reveal" className="overflow-hidden rounded-3xl border border-border">
            <img
              data-anim="parallax-img"
              src="https://images.hostinger.com/49d627bf-8caa-43f4-8492-72c5c2916a0b.png"
              alt="ผู้จัดการคลังสินค้าไทยใช้ระบบติดตามหนี้ตรวจสอบใบแจ้งหนี้บนแท็บเล็ตในคลังสินค้าค้าส่ง"
              className="w-full scale-110 object-cover"
            />
          </div>
          <div>
            <p data-reveal="reveal" className="text-sm font-medium text-primary">การทำงานอัตโนมัติ</p>
            <h2 data-reveal="split" className="font-display th-heading mt-2 text-3xl font-bold leading-[1.4] md:text-4xl">
              จังหวะทวงถามที่ทำงานแทนทีมของคุณ ตลอด 24 ชั่วโมง
            </h2>
            <div data-anim="flow-list" className="relative mt-8 space-y-5 pl-0">
              <span data-anim="flow-line" aria-hidden="true" className="absolute left-7 top-2 hidden h-[calc(100%-1rem)] w-px bg-primary/30 sm:block" />
              {flowSteps.map(([code, text]) => (
                <div key={code} data-reveal="step" className="relative flex gap-4">
                  <span className="font-display relative z-10 grid h-11 w-14 shrink-0 place-items-center rounded-xl bg-primary/10 text-sm font-bold text-primary">
                    {code}
                  </span>
                  <p className="pt-2.5 text-sm text-muted-foreground">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="faq" className="mx-auto max-w-[52rem] px-5 py-20">
        <h2 data-reveal="split" className="font-display th-heading text-center text-3xl font-bold leading-[1.4] md:text-4xl">
          คำถามที่พบบ่อยเกี่ยวกับโปรแกรมทวงหนี้และระบบเครดิตลูกค้า
        </h2>
        <div className="mt-10 space-y-4">
          {faqs.map((item) => (
            <div key={item.q} data-reveal="card" className="glass rounded-2xl p-5">
              <h3 className="font-display text-base font-semibold">{item.q}</h3>
              <p className="mt-2 text-sm text-muted-foreground">{item.a}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="contact" className="border-t border-border bg-muted/40">
        <div className="mx-auto max-w-[52rem] px-5 py-20 text-center">
          <p data-reveal="reveal" className="text-sm font-medium text-primary">ราคาและใบเสนอราคา</p>
          <h2 data-reveal="split" className="font-display th-heading mt-2 text-3xl font-bold leading-[1.4] md:text-4xl">
            สนใจใช้งาน GO-CREDIT ติดต่อเราได้เลย
          </h2>
          <p data-reveal="reveal" className="mx-auto mt-4 max-w-xl text-sm text-muted-foreground md:text-base">
            เราคิดราคาตามขนาดธุรกิจ จำนวนผู้ใช้ และการเชื่อมต่อระบบเดิม
            แจ้งความต้องการมาได้ทางโทรศัพท์หรืออีเมล ทีมงานจะส่งใบเสนอราคาและนัดสาธิตระบบให้ภายใน 1 วันทำการ
          </p>
          <div data-reveal="reveal" className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" className="rounded-xl">
              <a href={`tel:${BRAND.phoneIntl}`}>
                <Phone className="mr-2 h-4 w-4" /> {BRAND.phone}
              </a>
            </Button>
            <Button asChild size="lg" variant="outline" className="rounded-xl">
              <a href={`mailto:${BRAND.email}?subject=สอบถามราคา GO-CREDIT`}>
                <Mail className="mr-2 h-4 w-4" /> {BRAND.email}
              </a>
            </Button>
          </div>
          <ul data-reveal="reveal" className="mx-auto mt-8 flex max-w-xl flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            {['สาธิตระบบฟรี', 'ทดลองใช้ก่อนตัดสินใจ', 'ช่วยย้ายข้อมูลลูกหนี้เดิม', 'อบรมการใช้งานภาษาไทย'].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-success" /> {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <footer className="border-t border-border bg-muted/30">
        <div className="mx-auto grid max-w-[80rem] gap-8 px-5 py-12 md:grid-cols-4">
          <div data-reveal="footer-col">
            <div className="flex items-center gap-2.5">
              <span className="grid h-8 w-8 place-items-center rounded-lg bg-primary text-primary-foreground">
                <Sparkles className="h-4 w-4" />
              </span>
              <span className="font-display font-bold">GO-CREDIT</span>
            </div>
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              โปรแกรมทวงหนี้ ระบบเครดิตลูกค้า และโปรแกรมบริหารลูกหนี้ (AR) สำหรับธุรกิจ B2B ในประเทศไทย
            </p>
          </div>
          <div data-reveal="footer-col" className="text-sm">
            <p className="font-medium">ผลิตภัณฑ์</p>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li><a href="#modules" className="hover:text-foreground">โมดูล</a></li>
              <li><a href="#usecase" className="hover:text-foreground">การใช้งาน</a></li>
              <li><a href="#contact" className="hover:text-foreground">ราคาและใบเสนอราคา</a></li>
              <li><Link to="/app" className="hover:text-foreground">แดชบอร์ดตัวอย่าง</Link></li>
            </ul>
          </div>
          <div data-reveal="footer-col" className="text-sm">
            <p className="font-medium">บัญชีผู้ใช้</p>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li><Link to="/login" className="hover:text-foreground">เข้าสู่ระบบ</Link></li>
              <li><Link to="/register" className="hover:text-foreground">สมัครใช้งาน</Link></li>
              <li><Link to="/forgot-password" className="hover:text-foreground">ลืมรหัสผ่าน</Link></li>
            </ul>
          </div>
          <div data-reveal="footer-col" className="text-sm">
            <p className="font-medium">ติดต่อ</p>
            <ul className="mt-3 space-y-2 text-muted-foreground">
              <li>
                <a href="tel:+66856083298" className="hover:text-foreground">085-608-3298</a>
              </li>
              <li>
                <a href="mailto:amnart.gl@gmail.com" className="hover:text-foreground">amnart.gl@gmail.com</a>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-border px-5 py-5 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} GoAlong Co., Ltd. · สงวนลิขสิทธิ์
        </div>
      </footer>
    </div>
  );
}
