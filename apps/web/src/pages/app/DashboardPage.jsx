import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { Link } from 'react-router-dom';
import {
  Area,
  AreaChart,
  ComposedChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertTriangle, Banknote, Clock, Gauge, Plus, Send, Wallet } from 'lucide-react';
import AppLayout from '@/components/app/AppLayout';
import { GradePill, Panel, StatCard, StatusPill, baht } from '@/components/app/Primitives';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import {
  agingBuckets,
  cashflowTrend,
  collectionPerformance,
  customers,
  dunningHeatmap,
  gradeColor,
  gradeMix,
  invoices,
  kpis,
} from '@/data/demo';

const chartAxis = { fontSize: 12, stroke: 'hsl(var(--muted-foreground))' };

function Heatmap() {
  const labels = ['09:00', '11:00', '13:00', '15:00', '17:00', '19:00'];
  const max = 26;
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[2.5rem_repeat(6,1fr)] gap-1.5 text-[10px] text-muted-foreground">
        <span />
        {labels.map((l) => (
          <span key={l} className="text-center">{l}</span>
        ))}
      </div>
      {dunningHeatmap.map((row) => (
        <div key={row.day} className="grid grid-cols-[2.5rem_repeat(6,1fr)] items-center gap-1.5">
          <span className="text-xs text-muted-foreground">{row.day}</span>
          {row.hours.map((v, i) => (
            <div
              key={i}
              title={`${row.day} ${labels[i]} · ${v} ครั้ง`}
              className="h-7 rounded-md transition-transform duration-200 hover:scale-105"
              style={{ background: `hsl(var(--primary) / ${0.1 + (v / max) * 0.85})` }}
            />
          ))}
        </div>
      ))}
      <p className="pt-1 text-xs text-muted-foreground">ช่วงเวลาที่ลูกค้าตอบกลับการทวงถามมากที่สุด</p>
    </div>
  );
}

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 550);
    return () => clearTimeout(t);
  }, []);

  const topOverdue = [...customers].sort((a, b) => b.overdue - a.overdue).filter((c) => c.overdue > 0).slice(0, 4);
  const upcoming = invoices.filter((i) => i.status === 'ค้างชำระ').slice(0, 4);

  return (
    <AppLayout
      title="แดชบอร์ดภาพรวมลูกหนี้"
      description="ข้อมูล ณ วันที่ 2 กรกฎาคม 2567 · อัปเดตแบบเรียลไทม์จากระบบบัญชีและการชำระเงิน"
      breadcrumb={['แดชบอร์ด']}
      actions={
        <>
          <Button variant="outline" className="rounded-xl" onClick={() => toast({ title: 'ส่งการทวงถามรอบพิเศษแล้ว', description: '96 ใบแจ้งหนี้เข้าคิวส่งผ่าน LINE และอีเมล' })}>
            <Send className="mr-2 h-4 w-4" /> ส่งทวงถามรอบพิเศษ
          </Button>
          <Button className="rounded-xl" asChild>
            <Link to="/app/invoices">
              <Plus className="mr-2 h-4 w-4" /> สร้างใบแจ้งหนี้
            </Link>
          </Button>
        </>
      }
    >
      <Helmet>
        <title>แดชบอร์ด | GO-CREDIT ระบบบริหารความเสี่ยงเครดิต</title>
        <meta name="description" content="แดชบอร์ดลูกหนี้ GO-CREDIT แสดงยอดลูกหนี้คงค้าง ยอดเกินกำหนด อัตราการจัดเก็บ DSO และการวิเคราะห์อายุหนี้แบบเรียลไทม์" />
      </Helmet>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="glass h-32 animate-pulse rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="ลูกหนี้คงค้างทั้งหมด" value={kpis.receivable} prefix="฿" icon={Wallet} delta={4.2} delay={0} />
          <StatCard label="ยอดเกินกำหนดชำระ" value={kpis.overdue} prefix="฿" icon={AlertTriangle} tone="danger" delta={-6.8} delay={0.05} />
          <StatCard label="เก็บเงินได้วันนี้" value={kpis.todayCollection} prefix="฿" icon={Banknote} tone="success" delta={12.5} delay={0.1} />
          <StatCard label="อัตราการใช้วงเงินเฉลี่ย" value={kpis.creditUtilization} suffix="%" decimals={1} icon={Gauge} tone="warning" delta={1.4} delay={0.15} />
        </div>
      )}

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="กระแสเงินสดและการจัดเก็บ" subtitle="หน่วย: ล้านบาท · 6 เดือนล่าสุด พร้อมการพยากรณ์" className="lg:col-span-2">
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={cashflowTrend} margin={{ left: -18, right: 6, top: 8 }}>
                <defs>
                  <linearGradient id="gCol" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="month" tick={chartAxis} axisLine={false} tickLine={false} />
                <YAxis tick={chartAxis} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 12, fontSize: 12 }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Area type="monotone" name="เก็บเงินได้" dataKey="collection" stroke="hsl(var(--primary))" fill="url(#gCol)" strokeWidth={2.4} />
                <Line type="monotone" name="ออกใบแจ้งหนี้" dataKey="invoiced" stroke="hsl(var(--warning))" strokeWidth={2} dot={false} />
                <Line type="monotone" name="พยากรณ์" dataKey="forecast" stroke="hsl(var(--muted-foreground))" strokeDasharray="5 4" strokeWidth={1.6} dot={false} />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="สัดส่วนลูกค้าตามเกรดเครดิต" subtitle="รวม 1,284 ราย" delay={0.05}>
          <div className="h-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={gradeMix} dataKey="value" nameKey="grade" innerRadius={52} outerRadius={82} paddingAngle={3} stroke="none">
                  {gradeMix.map((g) => (
                    <Cell key={g.grade} fill={gradeColor[g.grade]} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 12, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {gradeMix.map((g) => (
              <div key={g.grade} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  <GradePill grade={g.grade} /> ความเสี่ยง{g.risk}
                </span>
                <span className="tabular-nums text-muted-foreground">{g.value} ราย</span>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="วิเคราะห์อายุหนี้ (Aging)" subtitle="หน่วย: บาท" className="lg:col-span-2">
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agingBuckets} margin={{ left: 6, right: 6, top: 8 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                <XAxis dataKey="bucket" tick={{ ...chartAxis, fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={chartAxis} axisLine={false} tickLine={false} tickFormatter={(v) => `${v / 1000000}ล.`} />
                <Tooltip
                  formatter={(v) => baht(v)}
                  contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 12, fontSize: 12 }}
                />
                <Bar dataKey="amount" name="ยอดคงค้าง" radius={[8, 8, 0, 0]}>
                  {agingBuckets.map((b, i) => (
                    <Cell key={b.bucket} fill={i === 0 ? 'hsl(var(--primary))' : i < 3 ? 'hsl(var(--warning))' : 'hsl(var(--destructive))'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="ความถี่การตอบกลับการทวงถาม" subtitle="Heatmap รายวัน x ช่วงเวลา" delay={0.05}>
          <Heatmap />
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Panel title="ลูกค้าค้างชำระสูงสุด" subtitle="เรียงตามยอดเกินกำหนด">
          <div className="space-y-3">
            {topOverdue.map((c) => (
              <div key={c.id} className="flex items-center justify-between gap-3 rounded-xl border border-border/70 p-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium">{c.name}</p>
                  <p className="text-xs text-muted-foreground">ดูแลโดย {c.owner} · DSO {c.dso} วัน</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold tabular-nums text-destructive">{baht(c.overdue)}</p>
                  <GradePill grade={c.grade} />
                </div>
              </div>
            ))}
          </div>
        </Panel>

        <Panel title="ผลงานทีมจัดเก็บ" subtitle="หน่วย: ล้านบาท เทียบเป้าหมาย" delay={0.05}>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={collectionPerformance} layout="vertical" margin={{ left: 10, right: 12 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                <XAxis type="number" tick={chartAxis} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="name" tick={chartAxis} axisLine={false} tickLine={false} width={64} />
                <Tooltip contentStyle={{ background: 'hsl(var(--popover))', border: '1px solid hsl(var(--border))', borderRadius: 12, fontSize: 12 }} />
                <Bar dataKey="target" name="เป้าหมาย" fill="hsl(var(--muted))" radius={[0, 6, 6, 0]} />
                <Bar dataKey="collected" name="เก็บได้" fill="hsl(var(--primary))" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel title="ใบแจ้งหนี้ใกล้ครบกำหนด" subtitle="7 วันข้างหน้า" delay={0.1}>
          <div className="space-y-3">
            {upcoming.map((inv) => (
              <div key={inv.id} className="rounded-xl border border-border/70 p-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-muted-foreground">{inv.id}</span>
                  <StatusPill status={inv.status} />
                </div>
                <p className="mt-1 truncate text-sm">{inv.customer}</p>
                <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> ครบกำหนด {inv.due}
                  </span>
                  <span className="font-semibold tabular-nums text-foreground">{baht(inv.outstanding)}</span>
                </div>
              </div>
            ))}
          </div>
        </Panel>
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        <Panel title="อัตราการจัดเก็บ" subtitle="เป้าหมาย 90%">
          <p className="font-display text-3xl font-bold tabular-nums">{kpis.collectionRate}%</p>
          <Progress value={kpis.collectionRate} className="mt-3 h-2" />
        </Panel>
        <Panel title="ระยะเวลาเก็บหนี้เฉลี่ย (DSO)" subtitle="เป้าหมาย 40 วัน" delay={0.05}>
          <p className="font-display text-3xl font-bold tabular-nums">{kpis.avgDSO} วัน</p>
          <Progress value={100 - (kpis.avgDSO / 90) * 100} className="mt-3 h-2" />
        </Panel>
        <Panel title="อัตราส่งแจ้งเตือนสำเร็จ" subtitle="LINE + Email รวม 30 วัน" delay={0.1}>
          <p className="font-display text-3xl font-bold tabular-nums text-success">{kpis.notificationSuccess}%</p>
          <Progress value={kpis.notificationSuccess} className="mt-3 h-2" />
        </Panel>
      </div>
    </AppLayout>
  );
}
