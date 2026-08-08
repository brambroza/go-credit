import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, MailCheck, ShieldCheck, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';

function AuthShell({ title, subtitle, children, seoTitle, seoDesc }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <Helmet>
        <title>{seoTitle}</title>
        <meta name="description" content={seoDesc} />
      </Helmet>
      <div className="relative hidden overflow-hidden bg-sidebar lg:block">
        <div className="grid-noise absolute inset-0 opacity-40" />
        <img
          src="https://images.hostinger.com/d2e9b804-1c58-4b5b-8bd0-2ba051dfd213.png"
          alt="ทีมการเงินกำลังตรวจสอบแดชบอร์ดลูกหนี้ในสำนักงานที่กรุงเทพฯ"
          className="absolute inset-0 h-full w-full object-cover opacity-30"
        />
        <div className="relative flex h-full flex-col justify-between p-10 text-white">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-sidebar-primary">
              <Sparkles className="h-4 w-4" />
            </span>
            <span className="font-display text-lg font-bold">GO-CREDIT</span>
          </Link>
          <div>
            <p className="font-display max-w-md text-3xl font-bold leading-snug">
              ลดหนี้ค้างชำระ เพิ่มกระแสเงินสด ด้วยระบบควบคุมเครดิตอัตโนมัติ
            </p>
            <p className="mt-4 max-w-md text-sm text-white/70">
              ใช้งานโดยผู้ค้าส่ง ผู้จัดจำหน่าย และโรงงานผลิตทั่วประเทศไทย พร้อมการแยกข้อมูลแบบ Multi-Tenant และการควบคุมสิทธิ์ระดับแถว
            </p>
          </div>
          <p className="flex items-center gap-2 text-xs text-white/60">
            <ShieldCheck className="h-4 w-4" /> เข้ารหัสข้อมูล · Audit Log ครบถ้วน · รองรับ MFA
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center px-5 py-12">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-sm"
        >
          <Link to="/" className="mb-8 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground lg:hidden">
            <ArrowLeft className="h-4 w-4" /> กลับหน้าแรก
          </Link>
          <h1 className="font-display text-2xl font-bold">{title}</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </motion.div>
      </div>
    </div>
  );
}

export function LoginPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [form, setForm] = useState({ email: '', password: '' });

  const submit = (e) => {
    e.preventDefault();
    if (!form.email || !form.password) {
      toast({ title: 'กรอกข้อมูลไม่ครบ', description: 'กรุณาระบุอีเมลและรหัสผ่าน', variant: 'destructive' });
      return;
    }
    toast({ title: 'เข้าสู่ระบบสำเร็จ', description: 'กำลังเปิดแดชบอร์ดองค์กรของคุณ' });
    navigate('/app');
  };

  return (
    <AuthShell
      title="เข้าสู่ระบบ"
      subtitle="ใช้บัญชีองค์กรของคุณเพื่อเข้าสู่ GO-CREDIT"
      seoTitle="เข้าสู่ระบบ | GO-CREDIT"
      seoDesc="เข้าสู่ระบบ GO-CREDIT แพลตฟอร์มบริหารความเสี่ยงเครดิตและทวงหนี้อัตโนมัติสำหรับธุรกิจไทย"
    >
      <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-2">
          <Label htmlFor="email">อีเมลบริษัท</Label>
          <Input id="email" type="email" className="rounded-xl" placeholder="you@company.co.th" value={form.email} onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="password">รหัสผ่าน</Label>
          <Input id="password" type="password" className="rounded-xl" placeholder="••••••••" value={form.password} onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))} />
        </div>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-muted-foreground">
            <Checkbox id="remember" /> จดจำฉันไว้
          </label>
          <Link to="/forgot-password" className="text-primary hover:underline">ลืมรหัสผ่าน?</Link>
        </div>
        <Button type="submit" className="w-full rounded-xl">เข้าสู่ระบบ</Button>
        <p className="text-center text-sm text-muted-foreground">
          ยังไม่มีบัญชี? <Link to="/register" className="text-primary hover:underline">สมัครใช้งานฟรี 14 วัน</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [form, setForm] = useState({});

  const submit = (e) => {
    e.preventDefault();
    if (!form.company || !form.email) {
      toast({ title: 'กรอกข้อมูลไม่ครบ', description: 'ต้องระบุชื่อบริษัทและอีเมล', variant: 'destructive' });
      return;
    }
    toast({ title: 'สร้างองค์กรเรียบร้อย', description: 'เราส่งอีเมลยืนยันไปให้คุณแล้ว' });
    navigate('/verify-email');
  };

  return (
    <AuthShell
      title="สมัครใช้งาน"
      subtitle="สร้างองค์กรใหม่และเริ่มทดลองใช้ฟรี 14 วัน"
      seoTitle="สมัครใช้งาน | GO-CREDIT"
      seoDesc="สมัครใช้งาน GO-CREDIT สร้างองค์กรใหม่ ทดลองใช้ฟรี 14 วัน พร้อมระบบทวงหนี้อัตโนมัติและควบคุมวงเงินเครดิต"
    >
      <form onSubmit={submit} className="space-y-4">
        {[
          ['company', 'ชื่อบริษัท', 'text', 'บจก. ตัวอย่าง จำกัด'],
          ['name', 'ชื่อผู้ใช้งาน', 'text', 'ชื่อ - นามสกุล'],
          ['email', 'อีเมลบริษัท', 'email', 'you@company.co.th'],
          ['phone', 'เบอร์โทรศัพท์', 'tel', '081-234-5678'],
          ['password', 'รหัสผ่าน', 'password', 'อย่างน้อย 8 ตัวอักษร'],
        ].map(([key, label, type, ph]) => (
          <div key={key} className="grid gap-2">
            <Label htmlFor={key}>{label}</Label>
            <Input id={key} type={type} placeholder={ph} className="rounded-xl" value={form[key] || ''} onChange={(e) => setForm((s) => ({ ...s, [key]: e.target.value }))} />
          </div>
        ))}
        <Button type="submit" className="w-full rounded-xl">สร้างบัญชีองค์กร</Button>
        <p className="text-center text-sm text-muted-foreground">
          มีบัญชีแล้ว? <Link to="/login" className="text-primary hover:underline">เข้าสู่ระบบ</Link>
        </p>
      </form>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const { toast } = useToast();
  const [sent, setSent] = useState(false);

  return (
    <AuthShell
      title="ลืมรหัสผ่าน"
      subtitle="กรอกอีเมลเพื่อรับลิงก์ตั้งรหัสผ่านใหม่"
      seoTitle="ลืมรหัสผ่าน | GO-CREDIT"
      seoDesc="ขอลิงก์ตั้งรหัสผ่านใหม่สำหรับบัญชี GO-CREDIT ของคุณอย่างปลอดภัย"
    >
      {sent ? (
        <div className="rounded-2xl border border-border bg-muted/40 p-6 text-center">
          <MailCheck className="mx-auto h-8 w-8 text-primary" />
          <p className="mt-3 font-medium">ส่งลิงก์แล้ว</p>
          <p className="mt-1 text-sm text-muted-foreground">กรุณาตรวจสอบกล่องจดหมายของคุณภายใน 10 นาที</p>
          <Button asChild variant="outline" className="mt-4 rounded-xl">
            <Link to="/login">กลับไปหน้าเข้าสู่ระบบ</Link>
          </Button>
        </div>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setSent(true);
            toast({ title: 'ส่งอีเมลรีเซ็ตรหัสผ่านแล้ว' });
          }}
          className="space-y-4"
        >
          <div className="grid gap-2">
            <Label htmlFor="fp-email">อีเมล</Label>
            <Input id="fp-email" type="email" required className="rounded-xl" placeholder="you@company.co.th" />
          </div>
          <Button type="submit" className="w-full rounded-xl">ส่งลิงก์รีเซ็ตรหัสผ่าน</Button>
        </form>
      )}
    </AuthShell>
  );
}

export function VerifyEmailPage() {
  const navigate = useNavigate();
  const { toast } = useToast();

  return (
    <AuthShell
      title="ยืนยันอีเมล"
      subtitle="เราส่งรหัสยืนยัน 6 หลักไปยังอีเมลของคุณ"
      seoTitle="ยืนยันอีเมล | GO-CREDIT"
      seoDesc="ยืนยันอีเมลเพื่อเปิดใช้งานบัญชี GO-CREDIT พร้อมรองรับการยืนยันตัวตนสองชั้น (MFA)"
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          toast({ title: 'ยืนยันอีเมลสำเร็จ', description: 'ยินดีต้อนรับสู่ GO-CREDIT' });
          navigate('/app');
        }}
        className="space-y-4"
      >
        <div className="grid gap-2">
          <Label htmlFor="otp">รหัสยืนยัน</Label>
          <Input id="otp" inputMode="numeric" maxLength={6} className="rounded-xl text-center text-lg tracking-[0.5em]" placeholder="000000" />
        </div>
        <Button type="submit" className="w-full rounded-xl">ยืนยันและเข้าใช้งาน</Button>
        <p className="text-center text-sm text-muted-foreground">
          ไม่ได้รับรหัส? <button type="button" className="text-primary hover:underline" onClick={() => toast({ title: 'ส่งรหัสใหม่แล้ว' })}>ส่งอีกครั้ง</button>
        </p>
      </form>
    </AuthShell>
  );
}
