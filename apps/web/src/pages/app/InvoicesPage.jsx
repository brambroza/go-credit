import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { FileText, Plus } from 'lucide-react';
import AppLayout from '@/components/app/AppLayout';
import DataTable from '@/components/app/DataTable';
import { Panel, StatCard, StatusPill, baht } from '@/components/app/Primitives';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { invoices as seed } from '@/data/demo';

export default function InvoicesPage() {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ทั้งหมด');
  const { toast } = useToast();

  useEffect(() => {
    const t = setTimeout(() => {
      setRows(seed);
      setLoading(false);
    }, 480);
    return () => clearTimeout(t);
  }, []);

  const filtered = filter === 'ทั้งหมด' ? rows : rows.filter((r) => r.status === filter);
  const total = rows.reduce((s, r) => s + r.amount, 0);
  const outstanding = rows.reduce((s, r) => s + r.outstanding, 0);
  const overdue = rows.filter((r) => r.status === 'เกินกำหนด').reduce((s, r) => s + r.outstanding, 0);

  const columns = [
    { key: 'id', label: 'เลขที่ใบแจ้งหนี้', render: (r) => <span className="font-mono text-xs">{r.id}</span> },
    { key: 'customer', label: 'ลูกค้า', render: (r) => <span className="block max-w-[220px] truncate">{r.customer}</span> },
    { key: 'amount', label: 'มูลค่า', align: 'right', render: (r) => <span className="tabular-nums">{baht(r.amount)}</span> },
    { key: 'vat', label: 'ภาษีมูลค่าเพิ่ม', align: 'right', render: (r) => <span className="tabular-nums text-muted-foreground">{baht(r.vat)}</span> },
    { key: 'due', label: 'ครบกำหนด' },
    { key: 'days', label: 'สถานะวัน', render: (r) => (r.days < 0 ? <span className="text-destructive">เกิน {Math.abs(r.days)} วัน</span> : <span className="text-muted-foreground">อีก {r.days} วัน</span>) },
    { key: 'outstanding', label: 'คงค้าง', align: 'right', render: (r) => <span className="font-medium tabular-nums">{baht(r.outstanding)}</span> },
    { key: 'status', label: 'สถานะ', render: (r) => <StatusPill status={r.status} /> },
    {
      key: 'pdf',
      label: 'เอกสาร',
      render: (r) => (
        <button
          type="button"
          className="inline-flex items-center gap-1.5 text-primary hover:underline"
          onClick={() => toast({ title: 'เปิดไฟล์แนบ', description: `${r.pdf} จัดเก็บอย่างปลอดภัยใน File Storage` })}
        >
          <FileText className="h-3.5 w-3.5" /> PDF
        </button>
      ),
    },
  ];

  return (
    <AppLayout
      title="ใบแจ้งหนี้"
      description="ติดตามใบแจ้งหนี้ ภาษีมูลค่าเพิ่ม ยอดคงค้าง และเอกสารแนบทั้งหมดในที่เดียว"
      breadcrumb={['ใบแจ้งหนี้']}
      actions={
        <Button className="rounded-xl" onClick={() => toast({ title: 'สร้างใบแจ้งหนี้ใหม่', description: 'ดึงข้อมูลออเดอร์จาก ERP ผ่าน Connector ที่ตั้งค่าไว้' })}>
          <Plus className="mr-2 h-4 w-4" /> สร้างใบแจ้งหนี้
        </Button>
      }
    >
      <Helmet>
        <title>ใบแจ้งหนี้ | GO-CREDIT</title>
        <meta name="description" content="บริหารใบแจ้งหนี้ ยอดคงค้าง วันครบกำหนด และไฟล์ PDF แนบ พร้อมตัวกรองขั้นสูงบน GO-CREDIT" />
      </Helmet>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="มูลค่าใบแจ้งหนี้รวม" value={total} prefix="฿" />
        <StatCard label="ยอดคงค้าง" value={outstanding} prefix="฿" tone="warning" delay={0.05} />
        <StatCard label="เกินกำหนดชำระ" value={overdue} prefix="฿" tone="danger" delay={0.1} />
      </div>

      <Panel className="mt-4 p-3" delay={0.05}>
        <div className="flex flex-wrap gap-2">
          {['ทั้งหมด', 'ค้างชำระ', 'เกินกำหนด', 'ชำระแล้ว'].map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={`rounded-xl px-3.5 py-1.5 text-sm transition-colors ${filter === f ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground hover:text-foreground'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </Panel>

      <div className="mt-4">
        <DataTable columns={columns} rows={filtered} loading={loading} searchKeys={['id', 'customer', 'status']} pageSize={8} emptyTitle="ไม่มีใบแจ้งหนี้ในตัวกรองนี้" />
      </div>
    </AppLayout>
  );
}
