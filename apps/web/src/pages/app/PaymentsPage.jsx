import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { QrCode, ScanLine, Upload } from 'lucide-react';
import AppLayout from '@/components/app/AppLayout';
import DataTable from '@/components/app/DataTable';
import { Panel, StatusPill, baht } from '@/components/app/Primitives';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { customers, payments as seed } from '@/data/demo';

export default function PaymentsPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ customer: customers[0].name, method: 'PromptPay QR', amount: '' });
  const { toast } = useToast();

  useEffect(() => {
    const t = setTimeout(() => {
      setRows(seed);
      setLoading(false);
    }, 460);
    return () => clearTimeout(t);
  }, []);

  const record = (e) => {
    e.preventDefault();
    if (!form.amount) {
      toast({ title: 'กรุณาระบุจำนวนเงิน', variant: 'destructive' });
      return;
    }
    const id = `PMT-${9022 + rows.length}`;
    setRows((r) => [
      { id, date: new Date().toISOString().slice(0, 10), customer: form.customer, invoice: form.invoice || '-', amount: Number(form.amount), method: form.method, slip: `${id.toLowerCase()}.jpg`, status: 'รอตรวจสอบ' },
      ...r,
    ]);
    setForm({ customer: customers[0].name, method: 'PromptPay QR', amount: '' });
    toast({ title: 'บันทึกการชำระเงินแล้ว', description: `${id} เข้าคิวตรวจสอบสลิปด้วย OCR` });
  };

  const columns = [
    { key: 'id', label: 'เลขที่รับชำระ', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: 'date', label: 'วันที่' },
    { key: 'customer', label: 'ลูกค้า', render: (r) => <span className="block max-w-[220px] truncate">{r.customer}</span> },
    { key: 'invoice', label: 'ใบแจ้งหนี้', render: (r) => <span className="font-mono text-xs">{r.invoice}</span> },
    { key: 'amount', label: 'จำนวนเงิน', align: 'right', render: (r) => <span className="font-medium tabular-nums">{baht(r.amount)}</span> },
    { key: 'method', label: 'ช่องทาง' },
    { key: 'slip', label: 'สลิป', render: (r) => <span className="text-primary">{r.slip}</span> },
    { key: 'status', label: 'สถานะ', render: (r) => <StatusPill status={r.status} /> },
  ];

  return (
    <AppLayout
      title="รับชำระเงิน"
      description="บันทึกการชำระ อัปโหลดสลิป และตรวจสอบอัตโนมัติด้วย OCR พร้อมรองรับ PromptPay QR"
      breadcrumb={['การชำระเงิน']}
    >
      <Helmet>
        <title>รับชำระเงิน | GO-CREDIT</title>
        <meta name="description" content="บันทึกการรับชำระเงิน อัปโหลดสลิป ตรวจสอบด้วย OCR และสร้าง PromptPay QR สำหรับลูกค้าองค์กร" />
      </Helmet>

      <div className="grid gap-4 lg:grid-cols-3">
        <Panel title="บันทึกการชำระเงิน" subtitle="ระบบจะตัดยอดใบแจ้งหนี้อัตโนมัติ">
          <form onSubmit={record} className="space-y-4">
            <div className="grid gap-2">
              <Label>ลูกค้า</Label>
              <Select value={form.customer} onValueChange={(v) => setForm((s) => ({ ...s, customer: v }))}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {customers.map((c) => (
                    <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-2">
              <Label htmlFor="inv">เลขที่ใบแจ้งหนี้</Label>
              <Input id="inv" className="rounded-xl" placeholder="INV-24060121" value={form.invoice || ''} onChange={(e) => setForm((s) => ({ ...s, invoice: e.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="amt">จำนวนเงิน (บาท)</Label>
              <Input id="amt" type="number" className="rounded-xl" placeholder="500000" value={form.amount} onChange={(e) => setForm((s) => ({ ...s, amount: e.target.value }))} />
            </div>
            <div className="grid gap-2">
              <Label>ช่องทางการชำระ</Label>
              <Select value={form.method} onValueChange={(v) => setForm((s) => ({ ...s, method: v }))}>
                <SelectTrigger className="rounded-xl">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {['PromptPay QR', 'โอนเงิน', 'เช็ค', 'เงินสด'].map((m) => (
                    <SelectItem key={m} value={m}>{m}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <button
              type="button"
              onClick={() => toast({ title: 'อัปโหลดสลิป', description: 'ระบบอ่านยอดเงินและเวลาโอนอัตโนมัติด้วย OCR' })}
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/40 px-4 py-6 text-sm text-muted-foreground transition-colors hover:border-primary hover:text-primary"
            >
              <Upload className="h-4 w-4" /> ลากไฟล์สลิปมาวาง หรือคลิกเพื่ออัปโหลด
            </button>
            <Button type="submit" className="w-full rounded-xl">บันทึกการชำระเงิน</Button>
          </form>
        </Panel>

        <Panel title="PromptPay QR" subtitle="สร้าง QR ระบุยอดเพื่อส่งให้ลูกค้า" delay={0.05}>
          <div className="grid place-items-center rounded-2xl border border-border/70 bg-muted/40 p-8">
            <QrCode className="h-28 w-28 text-primary" strokeWidth={1.2} />
            <p className="mt-3 text-sm text-muted-foreground">พร้อมเพย์ 0-1055-38000-12-3</p>
          </div>
          <Button variant="outline" className="mt-4 w-full rounded-xl" onClick={() => toast({ title: 'ส่ง QR ให้ลูกค้าแล้ว', description: 'ส่งผ่าน LINE พร้อมยอดค้างชำระล่าสุด' })}>
            <ScanLine className="mr-2 h-4 w-4" /> ส่ง QR ผ่าน LINE
          </Button>
        </Panel>

        <Panel title="สรุปการรับชำระ" subtitle="30 วันล่าสุด" delay={0.1}>
          <div className="space-y-3 text-sm">
            {[
              ['ยอดรับชำระรวม', baht(rows.reduce((s, r) => s + r.amount, 0))],
              ['รอตรวจสอบสลิป', `${rows.filter((r) => r.status === 'รอตรวจสอบ').length} รายการ`],
              ['ช่องทางยอดนิยม', 'PromptPay QR (62%)'],
              ['เวลาตรวจสอบเฉลี่ย', '4 นาที'],
            ].map(([k, v]) => (
              <div key={k} className="flex items-center justify-between rounded-xl border border-border/70 px-3 py-2.5">
                <span className="text-muted-foreground">{k}</span>
                <span className="font-medium">{v}</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mt-4">
        <DataTable columns={columns} rows={rows} loading={loading} searchKeys={['id', 'customer', 'invoice', 'method', 'status']} />
      </div>
    </AppLayout>
  );
}
