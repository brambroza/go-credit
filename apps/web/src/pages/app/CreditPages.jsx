import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { Bar, BarChart, CartesianGrid, PolarAngleAxis, PolarGrid, Radar, RadarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { ArrowRight, Check, Plus, ShieldAlert, X } from 'lucide-react';
import AppLayout from '@/components/app/AppLayout';
import { GradePill, Panel, StatCard, StatusPill, baht } from '@/components/app/Primitives';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { approvals as approvalSeed, creditRules, customers, gradeMix } from '@/data/demo';

export function CreditRulesPage() {
  const [rules, setRules] = useState(creditRules);
  const [draft, setDraft] = useState({ field: 'overdue_days', op: '>', value: '15', action: 'บล็อกใบสั่งขาย' });
  const { toast } = useToast();

  const addRule = () => {
    const id = `RULE-0${rules.length + 1}`;
    setRules((r) => [
      ...r,
      { id, name: `กฎกำหนดเอง ${rules.length + 1}`, condition: `${draft.field} ${draft.op} ${draft.value}`, action: draft.action, severity: 'กลาง', active: true, hits: 0 },
    ]);
    toast({ title: 'สร้างกฎเครดิตแล้ว', description: `${draft.field} ${draft.op} ${draft.value} → ${draft.action}` });
  };

  return (
    <AppLayout title="กฎควบคุมเครดิต" description="สร้างเงื่อนไขอัตโนมัติเพื่อป้องกันการขายที่มีความเสี่ยง" breadcrumb={['กฎเครดิต']}>
      <Helmet>
        <title>กฎควบคุมเครดิต | GO-CREDIT</title>
        <meta name="description" content="Rule Engine กำหนดเงื่อนไขบล็อกใบสั่งขาย แจ้งเตือนวงเงิน และปรับเกรดลูกค้าอัตโนมัติ" />
      </Helmet>

      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {rules.map((r, i) => (
            <Panel key={r.id} delay={i * 0.04}>
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs text-muted-foreground">{r.id}</span>
                    <StatusPill status={r.severity === 'สูง' ? 'เกินกำหนด' : 'เฝ้าระวัง'} />
                  </div>
                  <p className="font-display mt-1 font-semibold">{r.name}</p>
                  <p className="mt-2 flex flex-wrap items-center gap-2 text-sm">
                    <code className="rounded-lg bg-muted px-2 py-1 text-xs">IF {r.condition}</code>
                    <ArrowRight className="h-3.5 w-3.5 text-muted-foreground" />
                    <span className="rounded-lg bg-primary/10 px-2 py-1 text-xs font-medium text-primary">{r.action}</span>
                  </p>
                  <p className="mt-2 text-xs text-muted-foreground">ทำงานแล้ว {r.hits} ครั้งใน 30 วัน</p>
                </div>
                <Switch
                  checked={r.active}
                  onCheckedChange={(v) => setRules((s) => s.map((x) => (x.id === r.id ? { ...x, active: v } : x)))}
                  aria-label={`เปิดปิด ${r.name}`}
                />
              </div>
            </Panel>
          ))}
        </div>

        <Panel title="สร้างกฎใหม่" subtitle="Rule Builder แบบไม่ต้องเขียนโค้ด" delay={0.06}>
          <div className="space-y-4">
            <div className="grid gap-2">
              <Label>ตัวแปร</Label>
              <Select value={draft.field} onValueChange={(v) => setDraft((s) => ({ ...s, field: v }))}>
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['overdue_days', 'credit_utilization', 'avg_payment_delay', 'credit_score', 'outstanding_amount'].map((f) => (
                    <SelectItem key={f} value={f}>{f}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-2">
                <Label>เงื่อนไข</Label>
                <Select value={draft.op} onValueChange={(v) => setDraft((s) => ({ ...s, op: v }))}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['>', '>=', '<', '<=', '='].map((o) => (
                      <SelectItem key={o} value={o}>{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label htmlFor="val">ค่า</Label>
                <Input id="val" className="rounded-xl" value={draft.value} onChange={(e) => setDraft((s) => ({ ...s, value: e.target.value }))} />
              </div>
            </div>
            <div className="grid gap-2">
              <Label>การกระทำ</Label>
              <Select value={draft.action} onValueChange={(v) => setDraft((s) => ({ ...s, action: v }))}>
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['บล็อกใบสั่งขาย', 'แจ้งเตือนฝ่ายขาย', 'ปรับเกรดเป็น C', 'ส่งเรื่องขออนุมัติ'].map((a) => (
                    <SelectItem key={a} value={a}>{a}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button className="w-full rounded-xl" onClick={addRule}>
              <Plus className="mr-2 h-4 w-4" /> เพิ่มกฎ
            </Button>
            <p className="rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">
              กฎทั้งหมดผูกกับ tenant ปัจจุบัน และตรวจสอบทุกครั้งที่มีการเปิดใบสั่งขายหรือใบแจ้งหนี้ใหม่
            </p>
          </div>
        </Panel>
      </div>
    </AppLayout>
  );
}

export function ScoringPage() {
  const [selected, setSelected] = useState(customers[1]);
  const radar = [
    { metric: 'DSO', value: Math.max(20, 100 - selected.dso) },
    { metric: 'ความตรงต่อเวลา', value: selected.grade === 'A' ? 94 : selected.grade === 'B' ? 76 : selected.grade === 'C' ? 52 : 28 },
    { metric: 'ความถี่การชำระ', value: selected.grade === 'D' ? 34 : 72 },
    { metric: 'สัดส่วนจ่ายช้า', value: selected.overdue > 0 ? 46 : 92 },
    { metric: 'คะแนนการติดตาม', value: selected.grade === 'A' ? 88 : 64 },
  ];
  const score = Math.round(radar.reduce((s, r) => s + r.value, 0) / radar.length);

  return (
    <AppLayout title="คะแนนเครดิตลูกค้า" description="คำนวณอัตโนมัติจากพฤติกรรมการชำระเงินย้อนหลัง 12 เดือน" breadcrumb={['คะแนนเครดิต']}>
      <Helmet>
        <title>คะแนนเครดิต | GO-CREDIT</title>
        <meta name="description" content="ระบบให้คะแนนเครดิตอัตโนมัติ คำนวณ DSO ความล่าช้าการชำระ และจัดเกรด A-D พร้อมระดับความเสี่ยง" />
      </Helmet>

      <div className="grid gap-4 sm:grid-cols-4">
        {gradeMix.map((g, i) => (
          <StatCard key={g.grade} label={`เกรด ${g.grade} · ความเสี่ยง${g.risk}`} value={g.value} suffix=" ราย" tone={['success', 'primary', 'warning', 'danger'][i]} delay={i * 0.05} />
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="เลือกลูกค้า" subtitle="คลิกเพื่อดูรายละเอียดคะแนน">
          <div className="space-y-2">
            {customers.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => setSelected(c)}
                className={`flex w-full items-center justify-between gap-3 rounded-xl border p-3 text-left transition-colors ${selected.id === c.id ? 'border-primary bg-primary/5' : 'border-border/70 hover:bg-accent/40'}`}
              >
                <span className="min-w-0">
                  <span className="block truncate text-sm font-medium">{c.name}</span>
                  <span className="block text-xs text-muted-foreground">DSO {c.dso} วัน</span>
                </span>
                <GradePill grade={c.grade} />
              </button>
            ))}
          </div>
        </Panel>

        <Panel title={`โปรไฟล์ความเสี่ยง · ${selected.name}`} subtitle={`เกรด ${selected.grade} · ความเสี่ยง${selected.risk}`} className="lg:col-span-2" delay={0.05}>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radar} outerRadius="72%">
                  <PolarGrid stroke="hsl(var(--border))" />
                  <PolarAngleAxis dataKey="metric" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
                  <Radar dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.28} />
                  <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 12, fontSize: 12 }} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3">
              <div className="rounded-2xl border border-border/70 p-4">
                <p className="text-sm text-muted-foreground">คะแนนรวม</p>
                <p className="font-display text-4xl font-bold tabular-nums">{score}</p>
                <Progress value={score} className="mt-2 h-2" />
              </div>
              {radar.map((r) => (
                <div key={r.metric} className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">{r.metric}</span>
                  <span className="tabular-nums font-medium">{r.value}</span>
                </div>
              ))}
              <div className="rounded-xl bg-muted/60 p-3 text-xs text-muted-foreground">
                ยอดคงค้าง {baht(selected.outstanding)} · เกินกำหนด {baht(selected.overdue)} · วงเงิน {baht(selected.creditLimit)}
              </div>
            </div>
          </div>
        </Panel>
      </div>
    </AppLayout>
  );
}

const stages = ['Sales', 'Manager', 'Finance', 'Owner'];

export function ApprovalsPage() {
  const [items, setItems] = useState(approvalSeed);
  const { toast } = useToast();

  const decide = (id, ok) => {
    setItems((s) => s.map((a) => (a.id === id ? { ...a, status: ok ? 'อนุมัติแล้ว' : 'ปฏิเสธ' } : a)));
    toast({ title: ok ? 'อนุมัติคำขอแล้ว' : 'ปฏิเสธคำขอแล้ว', description: `${id} ถูกบันทึกลงประวัติการอนุมัติ` });
  };

  const pending = items.filter((a) => a.status === 'รออนุมัติ');

  return (
    <AppLayout title="อนุมัติปลดล็อกเครดิต" description="เมื่อกฎเครดิตบล็อกลูกค้า ฝ่ายขายสามารถยื่นคำขอตามลำดับชั้นการอนุมัติ" breadcrumb={['อนุมัติปลดล็อก']}>
      <Helmet>
        <title>อนุมัติปลดล็อกเครดิต | GO-CREDIT</title>
        <meta name="description" content="เวิร์กโฟลว์อนุมัติปลดล็อกเครดิต Sales → Manager → Finance → Owner พร้อมประวัติการอนุมัติครบถ้วน" />
      </Helmet>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="คำขอรออนุมัติ" value={pending.length} suffix=" รายการ" icon={ShieldAlert} tone="warning" />
        <StatCard label="มูลค่ารวมที่รออนุมัติ" value={pending.reduce((s, a) => s + a.amount, 0)} prefix="฿" delay={0.05} />
        <StatCard label="เวลาอนุมัติเฉลี่ย" value={5.4} decimals={1} suffix=" ชม." tone="success" delay={0.1} />
      </div>

      <Panel className="mt-4" title="ลำดับชั้นการอนุมัติ" subtitle="กำหนดได้ตามวงเงินและระดับความเสี่ยง">
        <div className="flex flex-wrap items-center gap-2">
          {stages.map((s, i) => (
            <React.Fragment key={s}>
              <span className="rounded-xl border border-border/70 bg-muted/50 px-4 py-2 text-sm font-medium">{s}</span>
              {i < stages.length - 1 && <ArrowRight className="h-4 w-4 text-muted-foreground" />}
            </React.Fragment>
          ))}
        </div>
      </Panel>

      <div className="mt-4 space-y-4">
        {items.map((a, i) => (
          <Panel key={a.id} delay={i * 0.04}>
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-muted-foreground">{a.id}</span>
                  <StatusPill status={a.status} />
                  <span className="rounded-lg bg-accent px-2 py-0.5 text-xs text-accent-foreground">ขั้นตอน: {a.stage}</span>
                </div>
                <p className="font-display mt-1.5 font-semibold">{a.customer}</p>
                <p className="text-sm text-muted-foreground">ผู้ขอ: {a.requester} · {a.created} · เหตุผล: {a.reason}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-display text-lg font-bold tabular-nums">{baht(a.amount)}</span>
                {a.status === 'รออนุมัติ' && (
                  <>
                    <Button size="sm" className="rounded-xl" onClick={() => decide(a.id, true)}>
                      <Check className="mr-1.5 h-4 w-4" /> อนุมัติ
                    </Button>
                    <Button size="sm" variant="outline" className="rounded-xl" onClick={() => decide(a.id, false)}>
                      <X className="mr-1.5 h-4 w-4" /> ปฏิเสธ
                    </Button>
                  </>
                )}
              </div>
            </div>
          </Panel>
        ))}
      </div>

      <Panel className="mt-4" title="สถิติการอนุมัติรายเดือน" subtitle="จำนวนคำขอแยกตามผลลัพธ์">
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[
              { m: 'มี.ค.', approved: 18, rejected: 4 },
              { m: 'เม.ย.', approved: 22, rejected: 6 },
              { m: 'พ.ค.', approved: 26, rejected: 5 },
              { m: 'มิ.ย.', approved: 31, rejected: 8 },
            ]}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
              <XAxis dataKey="m" tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: 'hsl(var(--muted-foreground))' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 12, fontSize: 12 }} />
              <Bar dataKey="approved" name="อนุมัติ" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
              <Bar dataKey="rejected" name="ปฏิเสธ" fill="hsl(var(--destructive))" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>
    </AppLayout>
  );
}
