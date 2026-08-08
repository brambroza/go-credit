import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import {
  Bell,
  CheckCircle2,
  Clock,
  Mail,
  MessageSquare,
  Plug,
  RefreshCcw,
  XCircle,
} from 'lucide-react';
import AppLayout from '@/components/app/AppLayout';
import { Panel, StatCard, StatusPill } from '@/components/app/Primitives';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { connectors, dunningSteps, notifications as notiSeed } from '@/data/demo';

export function DunningPage() {
  const [steps, setSteps] = useState(dunningSteps.map((s) => ({ ...s, active: true })));
  const { toast } = useToast();

  return (
    <AppLayout
      title="ทวงหนี้อัตโนมัติ"
      description="ตั้งค่าจังหวะการแจ้งเตือนตั้งแต่ก่อนครบกำหนดจนถึงการล็อกเครดิตอัตโนมัติ"
      breadcrumb={['ทวงหนี้อัตโนมัติ']}
      actions={
        <Button className="rounded-xl" onClick={() => toast({ title: 'รันเวิร์กโฟลว์ทันที', description: 'ระบบกำลังประมวลผลใบแจ้งหนี้ 437 ใบ' })}>
          <RefreshCcw className="mr-2 h-4 w-4" /> รันเวิร์กโฟลว์ทันที
        </Button>
      }
    >
      <Helmet>
        <title>ทวงหนี้อัตโนมัติ | GO-CREDIT</title>
        <meta name="description" content="เวิร์กโฟลว์ทวงหนี้อัตโนมัติ D-7, D-Day, D+7 และ D+15 พร้อมส่งผ่าน LINE และอีเมล ตรวจสอบสถานะการส่งได้ทันที" />
      </Helmet>

      <div className="relative">
        <div className="absolute left-6 top-8 hidden h-[calc(100%-4rem)] w-px bg-border md:block" />
        <div className="space-y-4">
          {steps.map((s, i) => (
            <Panel key={s.code} delay={i * 0.05} className="md:ml-14">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex gap-4">
                  <span className="font-display -ml-0 grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-primary/10 text-sm font-bold text-primary md:-ml-[4.6rem]">
                    {s.code}
                  </span>
                  <div>
                    <p className="font-display font-semibold">{s.title}</p>
                    <p className="text-sm text-muted-foreground">{s.desc}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                      <Badge variant="secondary" className="rounded-lg">{s.channel}</Badge>
                      <span className="text-muted-foreground">ส่งแล้ว {s.sent} ครั้ง · สำเร็จ {s.success}</span>
                    </div>
                    <Progress value={(s.success / s.sent) * 100} className="mt-3 h-1.5 w-56" />
                  </div>
                </div>
                <Switch
                  checked={s.active}
                  onCheckedChange={(v) => setSteps((x) => x.map((y) => (y.code === s.code ? { ...y, active: v } : y)))}
                  aria-label={`เปิดปิดขั้นตอน ${s.code}`}
                />
              </div>
            </Panel>
          ))}
        </div>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Panel title="LINE Messaging" subtitle="ช่องทางหลักในไทย">
          <MessageSquare className="h-8 w-8 text-primary" strokeWidth={1.6} />
          <p className="mt-3 text-sm text-muted-foreground">อัตราการเปิดอ่าน 92% ภายใน 1 ชั่วโมง</p>
        </Panel>
        <Panel title="อีเมล" subtitle="แนบใบแจ้งหนี้ PDF" delay={0.05}>
          <Mail className="h-8 w-8 text-primary" strokeWidth={1.6} />
          <p className="mt-3 text-sm text-muted-foreground">ส่งพร้อม Statement และ PromptPay QR</p>
        </Panel>
        <Panel title="SMS" subtitle="เตรียมรองรับในอนาคต" delay={0.1}>
          <Bell className="h-8 w-8 text-muted-foreground" strokeWidth={1.6} />
          <p className="mt-3 text-sm text-muted-foreground">สถาปัตยกรรม Connector พร้อมเสียบผู้ให้บริการ SMS</p>
        </Panel>
      </div>
    </AppLayout>
  );
}

const statusIcon = { สำเร็จ: CheckCircle2, ล้มเหลว: XCircle, รอส่ง: Clock };

export function NotificationsPage() {
  const [items, setItems] = useState(notiSeed);
  const { toast } = useToast();

  const retry = (id) => {
    setItems((s) => s.map((n) => (n.id === id ? { ...n, status: 'สำเร็จ' } : n)));
    toast({ title: 'ส่งซ้ำสำเร็จ', description: `${id} ถูกส่งไปยังผู้รับเรียบร้อย` });
  };

  return (
    <AppLayout title="ศูนย์การแจ้งเตือน" description="ไทม์ไลน์การส่งข้อความทุกช่องทาง พร้อมสถานะและการส่งซ้ำ" breadcrumb={['ศูนย์แจ้งเตือน']}>
      <Helmet>
        <title>ศูนย์การแจ้งเตือน | GO-CREDIT</title>
        <meta name="description" content="ติดตามสถานะการส่งข้อความทวงถามผ่าน LINE และอีเมล ทั้งสำเร็จ ล้มเหลว รอส่ง และสั่งส่งซ้ำได้ทันที" />
      </Helmet>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="ส่งสำเร็จวันนี้" value={items.filter((i) => i.status === 'สำเร็จ').length * 61} tone="success" />
        <StatCard label="ล้มเหลว" value={items.filter((i) => i.status === 'ล้มเหลว').length * 3} tone="danger" delay={0.05} />
        <StatCard label="รอส่งในคิว" value={items.filter((i) => i.status === 'รอส่ง').length * 14} tone="warning" delay={0.1} />
      </div>

      <Panel className="mt-4" title="ไทม์ไลน์การส่ง" subtitle="อัปเดตแบบเรียลไทม์">
        <div className="space-y-3">
          {items.map((n) => {
            const Icon = statusIcon[n.status] || Clock;
            return (
              <div key={n.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-border/70 p-3">
                <Icon className={`h-5 w-5 ${n.status === 'สำเร็จ' ? 'text-success' : n.status === 'ล้มเหลว' ? 'text-destructive' : 'text-warning'}`} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{n.to}</p>
                  <p className="text-xs text-muted-foreground">{n.time} · {n.channel} · {n.template}</p>
                </div>
                <StatusPill status={n.status} />
                {n.status === 'ล้มเหลว' && (
                  <Button size="sm" variant="outline" className="rounded-lg" onClick={() => retry(n.id)}>
                    <RefreshCcw className="mr-1.5 h-3.5 w-3.5" /> ส่งซ้ำ
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </Panel>
    </AppLayout>
  );
}

export function IntegrationsPage() {
  const { toast } = useToast();
  return (
    <AppLayout title="การเชื่อมต่อระบบ" description="สถาปัตยกรรม Connector แบบปลั๊กอิน เชื่อม ERP โปรแกรมบัญชี และช่องทางแจ้งเตือน" breadcrumb={['การเชื่อมต่อ']}>
      <Helmet>
        <title>การเชื่อมต่อระบบ | GO-CREDIT</title>
        <meta name="description" content="เชื่อมต่อ LINE Messaging API, PromptPay, FlowAccount, PEAK, Express, SAP, Dynamics, Odoo และ Webhook ผ่าน Connector" />
      </Helmet>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {connectors.map((c, i) => (
          <Panel key={c.name} delay={i * 0.03}>
            <div className="flex items-start justify-between gap-3">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary">
                <Plug className="h-4 w-4" />
              </span>
              <StatusPill status={c.status === 'เชื่อมต่อแล้ว' ? 'ปกติ' : c.status === 'พร้อมเชื่อมต่อ' ? 'เฝ้าระวัง' : 'ค้างชำระ'} />
            </div>
            <p className="font-display mt-3 font-semibold">{c.name}</p>
            <p className="text-sm text-muted-foreground">{c.type} · {c.status}</p>
            <Button
              size="sm"
              variant="outline"
              className="mt-4 w-full rounded-xl"
              onClick={() => toast({ title: `ตั้งค่า ${c.name}`, description: 'กรอก API Key และ Webhook URL ในหน้าตั้งค่าองค์กร' })}
            >
              ตั้งค่า Connector
            </Button>
          </Panel>
        ))}
      </div>
    </AppLayout>
  );
}
