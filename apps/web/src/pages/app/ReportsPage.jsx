import React, { useMemo, useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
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
import {
  AlertTriangle,
  BarChart3,
  CalendarClock,
  CalendarRange,
  Download,
  FileSpreadsheet,
  FileText,
  Printer,
  RefreshCcw,
  Save,
  Table2,
  LayoutDashboard,
  ChevronDown,
  ChevronRight,
  Wallet,
  TrendingUp,
  ShieldAlert,
  Receipt,
  Users,
  Banknote,
  Gauge,
  Clock,
} from 'lucide-react';
import AppLayout from '@/components/app/AppLayout';
import { GradePill, Panel, StatCard, baht } from '@/components/app/Primitives';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import {
  agingBuckets,
  cashflowTrend,
  collectionPerformance,
  customers,
  gradeColor,
  gradeMix,
  invoices,
  kpis,
  payments,
} from '@/data/demo';

const chartAxis = { fontSize: 12, stroke: 'hsl(var(--muted-foreground))' };
const tooltipStyle = {
  fontSize: 12,
  borderRadius: 12,
  border: '1px solid hsl(var(--border))',
  background: 'hsl(var(--popover))',
  color: 'hsl(var(--popover-foreground))',
};

/* ----------------------------- Report catalog ----------------------------- */
const REPORTS = [
  { key: 'aging', name: 'รายงานอายุหนี้', short: 'Aging', icon: CalendarRange, tag: 'การเงิน', desc: 'แยกตามช่วงวันค้างชำระ 0-30, 31-60, 61-90, 90+ วัน' },
  { key: 'collection', name: 'รายงานการเก็บหนี้', short: 'Collection', icon: Banknote, tag: 'ปฏิบัติการ', desc: 'ผลการติดตามหนี้รายวัน รายสัปดาห์ รายเดือน' },
  { key: 'ledger', name: 'บัญชีแยกลูกค้า', short: 'Ledger', icon: Receipt, tag: 'การเงิน', desc: 'รายการเข้า-ออกของแต่ละลูกค้า' },
  { key: 'cashflow', name: 'รายงานกระแสเงินสด', short: 'Cash Flow', icon: Wallet, tag: 'วางแผน', desc: 'พยากรณ์เงินสดรับ 90 วันข้างหน้า' },
  { key: 'exposure', name: 'ความเสี่ยงด้านเครดิต', short: 'Exposure', icon: ShieldAlert, tag: 'ความเสี่ยง', desc: 'วงเงินคงค้างและการใช้วงเงินรายเกรด' },
  { key: 'payment', name: 'แนวโน้มการชำระเงิน', short: 'Payment Trend', icon: TrendingUp, tag: 'วิเคราะห์', desc: 'พฤติกรรมการชำระย้อนหลัง 12 เดือน' },
  { key: 'sales', name: 'ยอดขาย vs การเก็บหนี้', short: 'Sales vs Collection', icon: BarChart3, tag: 'วิเคราะห์', desc: 'เปรียบเทียบยอดขายกับยอดเก็บเงิน' },
];

const DATE_RANGES = [
  { key: '7d', label: '7 วันล่าสุด' },
  { key: '30d', label: '30 วันล่าสุด' },
  { key: 'q', label: 'ไตรมาสนี้' },
  { key: 'y', label: 'ปีนี้' },
  { key: 'all', label: 'ทั้งหมด' },
];

const PERIODS = [
  { key: 'daily', label: 'รายวัน' },
  { key: 'weekly', label: 'รายสัปดาห์' },
  { key: 'monthly', label: 'รายเดือน' },
];

/* --------------------------- Derived report data -------------------------- */
function useReportData(reportKey, { customer, status, period }) {
  return useMemo(() => {
    const custFilter = (c) => !customer || customer === 'all' || c.name === customer || c.code === customer;

    if (reportKey === 'aging') {
      const rows = customers.filter(custFilter).map((c) => {
        const overdue = c.overdue;
        const b0 = Math.max(0, c.outstanding - overdue);
        const b30 = overdue > 0 ? Math.min(overdue, c.outstanding * 0.4) : 0;
        const b60 = overdue > c.outstanding * 0.4 ? Math.min(overdue - b30, c.outstanding * 0.35) : 0;
        const b90 = Math.max(0, overdue - b30 - b60);
        return {
          ...c,
          current: Math.round(b0),
          d30: Math.round(b30),
          d60: Math.round(b60),
          d90: Math.round(b90),
          total: c.outstanding,
        };
      });
      const totals = rows.reduce(
        (a, r) => ({
          current: a.current + r.current,
          d30: a.d30 + r.d30,
          d60: a.d60 + r.d60,
          d90: a.d90 + r.d90,
          total: a.total + r.total,
        }),
        { current: 0, d30: 0, d60: 0, d90: 0, total: 0 }
      );
      return { rows, totals, buckets: agingBuckets };
    }

    if (reportKey === 'collection') {
      const periodRows =
        period === 'daily'
          ? [
              { label: 'จ.', collected: 1.2, target: 1.5, count: 8 },
              { label: 'อ.', collected: 0.9, target: 1.4, count: 6 },
              { label: 'พ.', collected: 2.1, target: 1.6, count: 12 },
              { label: 'พฤ.', collected: 1.8, target: 1.7, count: 10 },
              { label: 'ศ.', collected: 2.6, target: 2.0, count: 14 },
              { label: 'ส.', collected: 0.4, target: 0.5, count: 3 },
              { label: 'อา.', collected: 0.2, target: 0.3, count: 2 },
            ]
          : period === 'weekly'
          ? [
              { label: 'สัป.1', collected: 6.4, target: 7.0, count: 38 },
              { label: 'สัป.2', collected: 7.1, target: 7.0, count: 42 },
              { label: 'สัป.3', collected: 5.8, target: 7.0, count: 33 },
              { label: 'สัป.4', collected: 8.2, target: 7.5, count: 47 },
            ]
          : cashflowTrend.map((m) => ({ label: m.month, collected: m.collection, target: m.forecast, count: Math.round(m.collection * 6) }));
      const rows = collectionPerformance.map((p) => ({ ...p, rate: Math.round((p.collected / p.target) * 100) }));
      const totalCollected = periodRows.reduce((a, r) => a + r.collected, 0);
      const totalTarget = periodRows.reduce((a, r) => a + r.target, 0);
      return { periodRows, rows, totalCollected, totalTarget, rate: Math.round((totalCollected / totalTarget) * 100) };
    }

    if (reportKey === 'ledger') {
      const rows = customers.filter(custFilter).flatMap((c) => {
        const inv = invoices.filter((i) => i.customer === c.name);
        const pays = payments.filter((p) => p.customer === c.name);
        const entries = [
          ...inv.map((i) => ({ id: i.id, date: i.due, desc: `ใบแจ้งหนี้ ${i.id}`, debit: i.amount, credit: 0, type: 'invoice' })),
          ...pays.map((p) => ({ id: p.id, date: p.date, desc: `รับชำระ ${p.id}`, debit: 0, credit: p.amount, type: 'payment' })),
        ].sort((a, b) => (a.date < b.date ? 1 : -1));
        let bal = c.outstanding;
        return entries.map((e) => {
          bal = e.type === 'invoice' ? bal + 0 : bal - e.credit;
          return { ...e, customer: c.name, code: c.code, grade: c.grade, balance: Math.max(0, bal) };
        });
      });
      return { rows };
    }

    if (reportKey === 'cashflow') {
      const rows = cashflowTrend.map((m) => ({
        month: m.month,
        collection: m.collection,
        invoiced: m.invoiced,
        forecast: m.forecast,
        net: m.collection - m.invoiced * 0.1,
      }));
      const forecast90 = [
        { month: 'ก.ค.', collection: 21.2, invoiced: 23.0, forecast: 22.1 },
        { month: 'ส.ค.', collection: 23.4, invoiced: 24.8, forecast: 23.9 },
        { month: 'ก.ย.', collection: 22.1, invoiced: 23.6, forecast: 22.8 },
      ];
      const totalIn = rows.reduce((a, r) => a + r.collection, 0);
      const totalForecast = forecast90.reduce((a, r) => a + r.forecast, 0);
      return { rows, forecast90, totalIn, totalForecast };
    }

    if (reportKey === 'exposure') {
      const rows = gradeMix.map((g) => {
        const list = customers.filter((c) => c.grade === g.grade);
        const exposure = list.reduce((a, c) => a + c.outstanding, 0);
        const limit = list.reduce((a, c) => a + c.creditLimit, 0);
        return { ...g, exposure, limit, utilization: Math.round((exposure / limit) * 100), count: list.length };
      });
      const totalExposure = rows.reduce((a, r) => a + r.exposure, 0);
      const totalLimit = rows.reduce((a, r) => a + r.limit, 0);
      return { rows, totalExposure, totalLimit, utilization: Math.round((totalExposure / totalLimit) * 100) };
    }

    if (reportKey === 'payment') {
      const rows = [
        { month: 'ก.ค.', onTime: 78, late: 22, avgDelay: 4.2 },
        { month: 'ส.ค.', onTime: 82, late: 18, avgDelay: 3.6 },
        { month: 'ก.ย.', onTime: 75, late: 25, avgDelay: 5.1 },
        { month: 'ต.ค.', onTime: 84, late: 16, avgDelay: 3.2 },
        { month: 'พ.ย.', onTime: 88, late: 12, avgDelay: 2.8 },
        { month: 'ธ.ค.', onTime: 91, late: 9, avgDelay: 2.1 },
        { month: 'ม.ค.', onTime: 86, late: 14, avgDelay: 3.0 },
        { month: 'ก.พ.', onTime: 89, late: 11, avgDelay: 2.5 },
        { month: 'มี.ค.', onTime: 83, late: 17, avgDelay: 3.8 },
        { month: 'เม.ย.', onTime: 90, late: 10, avgDelay: 2.4 },
        { month: 'พ.ค.', onTime: 92, late: 8, avgDelay: 2.0 },
        { month: 'มิ.ย.', onTime: 88, late: 12, avgDelay: 2.7 },
      ];
      const avgOnTime = Math.round(rows.reduce((a, r) => a + r.onTime, 0) / rows.length);
      return { rows, avgOnTime };
    }

    if (reportKey === 'sales') {
      const rows = cashflowTrend.map((m) => ({
        month: m.month,
        sales: m.invoiced,
        collection: m.collection,
        gap: m.invoiced - m.collection,
        rate: Math.round((m.collection / m.invoiced) * 100),
      }));
      const totalSales = rows.reduce((a, r) => a + r.sales, 0);
      const totalCollected = rows.reduce((a, r) => a + r.collection, 0);
      return { rows, totalSales, totalCollected, rate: Math.round((totalCollected / totalSales) * 100) };
    }

    return {};
  }, [reportKey, customer, status, period]);
}

/* ------------------------------- Heatmap ---------------------------------- */
function PaymentHeatmap() {
  const days = ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.'];
  const hours = ['09', '11', '13', '15', '17'];
  const grid = [
    [3, 7, 12, 9, 4],
    [5, 9, 16, 12, 6],
    [2, 6, 18, 21, 11],
    [6, 11, 19, 15, 8],
    [4, 14, 24, 22, 13],
  ];
  const max = 24;
  return (
    <div className="space-y-2">
      <div className="grid grid-cols-[2.5rem_repeat(5,1fr)] gap-1.5 text-[10px] text-muted-foreground">
        <span />
        {hours.map((h) => (
          <span key={h} className="text-center">{h}:00</span>
        ))}
      </div>
      {days.map((d, di) => (
        <div key={d} className="grid grid-cols-[2.5rem_repeat(5,1fr)] items-center gap-1.5">
          <span className="text-xs text-muted-foreground">{d}</span>
          {grid[di].map((v, i) => (
            <div
              key={i}
              title={`${d} ${hours[i]}:00 · ${v} รายการ`}
              className="h-8 rounded-md transition-transform duration-200 hover:scale-105"
              style={{ background: `hsl(var(--primary) / ${0.12 + (v / max) * 0.78})` }}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

/* ------------------------------ Drill-down -------------------------------- */
function DrillRow({ row, render }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <tr
        className="cursor-pointer border-b border-border/60 transition-colors hover:bg-muted/40"
        onClick={() => setOpen((o) => !o)}
      >
        {render(row, open)}
      </tr>
      {open && (
        <tr className="bg-muted/30">
          <td colSpan={99} className="p-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-border/70 bg-card p-3">
                <p className="text-xs text-muted-foreground">เกรดเครดิต</p>
                <div className="mt-1 flex items-center gap-2"><GradePill grade={row.grade} /><span className="text-sm">{row.risk}</span></div>
              </div>
              <div className="rounded-xl border border-border/70 bg-card p-3">
                <p className="text-xs text-muted-foreground">DSO (วัน)</p>
                <p className="font-display mt-1 text-sm font-semibold tabular-nums">{row.dso}</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-card p-3">
                <p className="text-xs text-muted-foreground">วงเงิน / ใช้แล้ว</p>
                <p className="font-display mt-1 text-sm font-semibold tabular-nums">{baht(row.creditLimit)} · {baht(row.outstanding)}</p>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

/* ------------------------------ View: Table ------------------------------- */
function TableView({ reportKey, data }) {
  if (reportKey === 'aging') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="px-3 py-2">ลูกค้า</th>
              <th className="px-3 py-2 text-right">ยังไม่ครบ</th>
              <th className="px-3 py-2 text-right">1-30</th>
              <th className="px-3 py-2 text-right">31-60</th>
              <th className="px-3 py-2 text-right">61-90</th>
              <th className="px-3 py-2 text-right">90+</th>
              <th className="px-3 py-2 text-right">รวม</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r) => (
              <DrillRow
                key={r.id}
                row={r}
                render={(row, open) => (
                  <>
                    <td className="px-3 py-2.5">
                      <span className="inline-flex items-center gap-1.5 text-muted-foreground">
                        {open ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronRight className="h-3.5 w-3.5" />}
                      </span>
                      <span className="ml-1 font-medium">{row.name}</span>
                      <span className="ml-2 text-xs text-muted-foreground">{row.code}</span>
                    </td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{baht(row.current)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-warning">{baht(row.d30)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-warning">{baht(row.d60)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-destructive">{baht(row.d90)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums text-destructive">{baht(row.d90)}</td>
                    <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{baht(row.total)}</td>
                  </>
                )}
              />
            ))}
          </tbody>
          <tfoot>
            <tr className="border-t-2 border-border font-semibold">
              <td className="px-3 py-2.5">รวมทั้งหมด</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{baht(data.totals.current)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{baht(data.totals.d30)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{baht(data.totals.d60)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{baht(data.totals.d90)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{baht(data.totals.d90)}</td>
              <td className="px-3 py-2.5 text-right tabular-nums">{baht(data.totals.total)}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    );
  }

  if (reportKey === 'collection') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="px-3 py-2">พนักงานเก็บหนี้</th>
              <th className="px-3 py-2 text-right">เก็บได้ (ล้าน)</th>
              <th className="px-3 py-2 text-right">เป้าหมาย</th>
              <th className="px-3 py-2 text-right">% บรรลุ</th>
              <th className="px-3 py-2">ความคืบหน้า</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r) => (
              <tr key={r.name} className="border-b border-border/60 transition-colors hover:bg-muted/40">
                <td className="px-3 py-2.5 font-medium">{r.name}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{r.collected.toFixed(1)}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-muted-foreground">{r.target.toFixed(1)}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">
                  <span className={r.rate >= 100 ? 'text-success' : 'text-warning'}>{r.rate}%</span>
                </td>
                <td className="px-3 py-2.5"><Progress value={r.rate} className="h-1.5 w-32" /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (reportKey === 'ledger') {
    return (
      <div className="max-h-[28rem] overflow-auto">
        <table className="w-full text-sm">
          <thead className="sticky top-0 bg-card">
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="px-3 py-2">วันที่</th>
              <th className="px-3 py-2">ลูกค้า</th>
              <th className="px-3 py-2">รายการ</th>
              <th className="px-3 py-2 text-right">เดบิต</th>
              <th className="px-3 py-2 text-right">เครดิต</th>
              <th className="px-3 py-2 text-right">คงค้าง</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r, i) => (
              <tr key={i} className="border-b border-border/60 transition-colors hover:bg-muted/40">
                <td className="px-3 py-2.5 tabular-nums text-muted-foreground">{r.date}</td>
                <td className="px-3 py-2.5">
                  <div className="flex items-center gap-2"><GradePill grade={r.grade} /><span className="font-medium">{r.customer}</span></div>
                </td>
                <td className="px-3 py-2.5">{r.desc}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{r.debit ? baht(r.debit) : '-'}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-success">{r.credit ? baht(r.credit) : '-'}</td>
                <td className="px-3 py-2.5 text-right font-semibold tabular-nums">{baht(r.balance)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (reportKey === 'cashflow') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="px-3 py-2">เดือน</th>
              <th className="px-3 py-2 text-right">เก็บได้ (ล้าน)</th>
              <th className="px-3 py-2 text-right">ออกใบแจ้งหนี้</th>
              <th className="px-3 py-2 text-right">พยากรณ์</th>
              <th className="px-3 py-2 text-right">สุทธิ</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r) => (
              <tr key={r.month} className="border-b border-border/60 transition-colors hover:bg-muted/40">
                <td className="px-3 py-2.5 font-medium">{r.month}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-success">{r.collection.toFixed(1)}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{r.invoiced.toFixed(1)}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-primary">{r.forecast.toFixed(1)}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{r.net.toFixed(1)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (reportKey === 'exposure') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="px-3 py-2">เกรด</th>
              <th className="px-3 py-2">ระดับความเสี่ยง</th>
              <th className="px-3 py-2 text-right">จำนวนลูกค้า</th>
              <th className="px-3 py-2 text-right">วงเงินรวม</th>
              <th className="px-3 py-2 text-right">ใช้แล้ว</th>
              <th className="px-3 py-2 text-right">% ใช้วงเงิน</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r) => (
              <tr key={r.grade} className="border-b border-border/60 transition-colors hover:bg-muted/40">
                <td className="px-3 py-2.5"><GradePill grade={r.grade} /></td>
                <td className="px-3 py-2.5">{r.risk}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{r.count}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{baht(r.limit)}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{baht(r.exposure)}</td>
                <td className="px-3 py-2.5 text-right">
                  <span className={r.utilization > 80 ? 'text-destructive' : r.utilization > 60 ? 'text-warning' : 'text-success'}>{r.utilization}%</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (reportKey === 'payment') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="px-3 py-2">เดือน</th>
              <th className="px-3 py-2 text-right">ตรงเวลา (%)</th>
              <th className="px-3 py-2 text-right">ล่าช้า (%)</th>
              <th className="px-3 py-2 text-right">หน่วงเฉลี่ย (วัน)</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r) => (
              <tr key={r.month} className="border-b border-border/60 transition-colors hover:bg-muted/40">
                <td className="px-3 py-2.5 font-medium">{r.month}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-success">{r.onTime}%</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-warning">{r.late}%</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{r.avgDelay}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (reportKey === 'sales') {
    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border text-left text-xs text-muted-foreground">
              <th className="px-3 py-2">เดือน</th>
              <th className="px-3 py-2 text-right">ยอดขาย (ล้าน)</th>
              <th className="px-3 py-2 text-right">เก็บได้</th>
              <th className="px-3 py-2 text-right">ส่วนต่าง</th>
              <th className="px-3 py-2 text-right">% เก็บ</th>
            </tr>
          </thead>
          <tbody>
            {data.rows.map((r) => (
              <tr key={r.month} className="border-b border-border/60 transition-colors hover:bg-muted/40">
                <td className="px-3 py-2.5 font-medium">{r.month}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{r.sales.toFixed(1)}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-success">{r.collection.toFixed(1)}</td>
                <td className="px-3 py-2.5 text-right tabular-nums text-destructive">{r.gap.toFixed(1)}</td>
                <td className="px-3 py-2.5 text-right tabular-nums">{r.rate}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  return null;
}

/* ------------------------------ View: Chart ------------------------------- */
function ChartView({ reportKey, data }) {
  if (reportKey === 'aging') {
    const pieData = [
      { name: 'ยังไม่ครบกำหนด', value: data.totals.current, color: 'hsl(var(--primary))' },
      { name: '1-30 วัน', value: data.totals.d30, color: 'hsl(var(--warning))' },
      { name: '31-60 วัน', value: data.totals.d60, color: 'hsl(28 90% 50%)' },
      { name: '61-90 วัน', value: data.totals.d90, color: 'hsl(var(--destructive))' },
      { name: '90+ วัน', value: data.totals.d90, color: 'hsl(0 74% 35%)' },
    ];
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="code" {...chartAxis} />
              <YAxis {...chartAxis} tickFormatter={(v) => `${(v / 1e6).toFixed(0)}M`} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => baht(v)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="current" name="ยังไม่ครบ" stackId="a" fill="hsl(var(--primary))" radius={[0, 0, 0, 0]} />
              <Bar dataKey="d30" name="1-30" stackId="a" fill="hsl(var(--warning))" />
              <Bar dataKey="d60" name="31-60" stackId="a" fill="hsl(28 90% 50%)" />
              <Bar dataKey="d90" name="90+" stackId="a" fill="hsl(var(--destructive))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={90} paddingAngle={3}>
                {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => baht(v)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (reportKey === 'collection') {
    return (
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data.periodRows}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="label" {...chartAxis} />
            <YAxis {...chartAxis} tickFormatter={(v) => `${v}M`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v} ล้าน`} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="collected" name="เก็บได้จริง" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
            <Line dataKey="target" name="เป้าหมาย" stroke="hsl(var(--warning))" strokeWidth={2} dot={false} />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (reportKey === 'ledger') {
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.rows.slice(0, 12)}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="date" {...chartAxis} />
              <YAxis {...chartAxis} tickFormatter={(v) => `${(v / 1e3).toFixed(0)}K`} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => baht(v)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="debit" name="เดบิต" fill="hsl(var(--warning))" radius={[6, 6, 0, 0]} />
              <Bar dataKey="credit" name="เครดิต" fill="hsl(var(--success))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <Panel title="Heatmap การชำระ" subtitle="ความหนาแน่นตามช่วงเวลา">
          <PaymentHeatmap />
        </Panel>
      </div>
    );
  }

  if (reportKey === 'cashflow') {
    return (
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data.rows}>
            <defs>
              <linearGradient id="gCol" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.4} />
                <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="gFc" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="hsl(var(--warning))" stopOpacity={0.3} />
                <stop offset="95%" stopColor="hsl(var(--warning))" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" {...chartAxis} />
            <YAxis {...chartAxis} tickFormatter={(v) => `${v}M`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v} ล้าน`} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Area dataKey="collection" name="เก็บได้จริง" stroke="hsl(var(--primary))" fill="url(#gCol)" strokeWidth={2} />
            <Area dataKey="forecast" name="พยากรณ์" stroke="hsl(var(--warning))" fill="url(#gFc)" strokeWidth={2} strokeDasharray="5 4" />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (reportKey === 'exposure') {
    const pieData = data.rows.map((r) => ({ name: `เกรด ${r.grade}`, value: r.exposure, color: gradeColor[r.grade] }));
    return (
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.rows}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="grade" {...chartAxis} />
              <YAxis {...chartAxis} tickFormatter={(v) => `${(v / 1e6).toFixed(0)}M`} />
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => baht(v)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
              <Bar dataKey="limit" name="วงเงิน" fill="hsl(var(--muted-foreground) / 0.4)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="exposure" name="ใช้แล้ว" fill="hsl(var(--primary))" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label={(e) => `${e.name}`}>
                {pieData.map((e, i) => <Cell key={i} fill={e.color} />)}
              </Pie>
              <Tooltip contentStyle={tooltipStyle} formatter={(v) => baht(v)} />
              <Legend wrapperStyle={{ fontSize: 12 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  if (reportKey === 'payment') {
    return (
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data.rows}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" {...chartAxis} />
            <YAxis {...chartAxis} unit="%" />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v}%`} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Line dataKey="onTime" name="ตรงเวลา" stroke="hsl(var(--success))" strokeWidth={2.5} dot={{ r: 3 }} />
            <Line dataKey="late" name="ล่าช้า" stroke="hsl(var(--destructive))" strokeWidth={2.5} dot={{ r: 3 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    );
  }

  if (reportKey === 'sales') {
    return (
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={data.rows}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="month" {...chartAxis} />
            <YAxis {...chartAxis} tickFormatter={(v) => `${v}M`} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => `${v} ล้าน`} />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            <Bar dataKey="sales" name="ยอดขาย" fill="hsl(var(--primary) / 0.5)" radius={[6, 6, 0, 0]} />
            <Bar dataKey="collection" name="เก็บได้" fill="hsl(var(--success))" radius={[6, 6, 0, 0]} />
            <Line dataKey="rate" name="% เก็บ" stroke="hsl(var(--warning))" strokeWidth={2} unit="%" />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return null;
}

/* ----------------------------- View: Summary ------------------------------ */
function SummaryView({ reportKey, data }) {
  const cards = useMemo(() => {
    switch (reportKey) {
      case 'aging':
        return [
          { label: 'ลูกหนี้รวม', value: data.totals.total, prefix: '', tone: 'primary', icon: Wallet },
          { label: 'ยังไม่ครบกำหนด', value: data.totals.current, tone: 'success', icon: CalendarRange },
          { label: 'ค้าง 1-60 วัน', value: data.totals.d30 + data.totals.d60, tone: 'warning', icon: Clock },
          { label: 'ค้าง 90+ วัน', value: data.totals.d90, tone: 'danger', icon: AlertTriangle },
        ];
      case 'collection':
        return [
          { label: 'เก็บได้รวม (ล้าน)', value: data.totalCollected, decimals: 1, tone: 'success', icon: Banknote },
          { label: 'เป้าหมาย (ล้าน)', value: data.totalTarget, decimals: 1, tone: 'primary', icon: TrendingUp },
          { label: '% บรรลุเป้า', value: data.rate, suffix: '%', tone: data.rate >= 100 ? 'success' : 'warning', icon: Gauge },
          { label: 'พนักงานเก็บหนี้', value: data.rows.length, tone: 'primary', icon: Users },
        ];
      case 'ledger':
        return [
          { label: 'รายการทั้งหมด', value: data.rows.length, tone: 'primary', icon: Receipt },
          { label: 'รับชำระ (เครดิต)', value: data.rows.reduce((a, r) => a + r.credit, 0), tone: 'success', icon: Banknote },
          { label: 'ออกใบแจ้งหนี้', value: data.rows.reduce((a, r) => a + r.debit, 0), tone: 'warning', icon: FileText },
          { label: 'ลูกค้าในรายงาน', value: new Set(data.rows.map((r) => r.customer)).size, tone: 'primary', icon: Users },
        ];
      case 'cashflow':
        return [
          { label: 'เงินเข้า 6 เดือน (ล้าน)', value: data.totalIn, decimals: 1, tone: 'success', icon: Banknote },
          { label: 'พยากรณ์ 3 เดือน (ล้าน)', value: data.totalForecast, decimals: 1, tone: 'primary', icon: TrendingUp },
          { label: 'เดือนเฉลี่ย (ล้าน)', value: data.totalIn / 6, decimals: 1, tone: 'primary', icon: Wallet },
          { label: 'อัตราการเก็บ', value: kpis.collectionRate, decimals: 1, suffix: '%', tone: 'success', icon: Gauge },
        ];
      case 'exposure':
        return [
          { label: 'วงเงินอนุมัติรวม', value: data.totalLimit, tone: 'primary', icon: Wallet },
          { label: 'ใช้วงเงินแล้ว', value: data.totalExposure, tone: 'warning', icon: ShieldAlert },
          { label: '% ใช้วงเงิน', value: data.utilization, suffix: '%', tone: data.utilization > 70 ? 'danger' : 'success', icon: Gauge },
          { label: 'ลูกค้าทั้งหมด', value: data.rows.reduce((a, r) => a + r.count, 0), tone: 'primary', icon: Users },
        ];
      case 'payment':
        return [
          { label: 'ตรงเวลาเฉลี่ย', value: data.avgOnTime, suffix: '%', tone: 'success', icon: TrendingUp },
          { label: 'ล่าช้าเฉลี่ย', value: 100 - data.avgOnTime, suffix: '%', tone: 'warning', icon: Clock },
          { label: 'หน่วงเฉลี่ย (วัน)', value: 3.1, decimals: 1, tone: 'primary', icon: CalendarRange },
          { label: 'เดือนในรายงาน', value: data.rows.length, tone: 'primary', icon: CalendarClock },
        ];
      case 'sales':
        return [
          { label: 'ยอดขายรวม (ล้าน)', value: data.totalSales, decimals: 1, tone: 'primary', icon: BarChart3 },
          { label: 'เก็บได้รวม (ล้าน)', value: data.totalCollected, decimals: 1, tone: 'success', icon: Banknote },
          { label: '% เก็บได้', value: data.rate, suffix: '%', tone: 'success', icon: Gauge },
          { label: 'ส่วนต่าง (ล้าน)', value: data.totalSales - data.totalCollected, decimals: 1, tone: 'danger', icon: AlertTriangle },
        ];
      default:
        return [];
    }
  }, [reportKey, data]);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {cards.map((c, i) => (
        <StatCard key={c.label} label={c.label} value={c.value} prefix={c.prefix} suffix={c.suffix} decimals={c.decimals} icon={c.icon} tone={c.tone} delay={i * 0.05} />
      ))}
    </div>
  );
}

/* ------------------------------ Save / Schedule --------------------------- */
function SaveTemplateDialog({ reportName, onSaved }) {
  const [name, setName] = useState('');
  const { toast } = useToast();
  const save = () => {
    if (!name.trim()) return;
    onSaved(name.trim());
    setName('');
    toast({ title: 'บันทึกเทมเพลตแล้ว', description: `เทมเพลต "${name.trim()}" พร้อมนำมาใช้ซ้ำ` });
  };
  return (
    <DialogContent className="rounded-2xl">
      <DialogHeader>
        <DialogTitle>บันทึกเทมเพลตรายงาน</DialogTitle>
        <DialogDescription>ตั้งชื่อเทมเพลตสำหรับ {reportName} พร้อมตัวกรองปัจจุบัน</DialogDescription>
      </DialogHeader>
      <div className="space-y-2 py-2">
        <Label htmlFor="tpl-name">ชื่อเทมเพลต</Label>
        <Input id="tpl-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="เช่น Aging รายเดือน สาขากลาง" className="rounded-xl" />
      </div>
      <DialogFooter>
        <Button className="rounded-xl" onClick={save}>บันทึก</Button>
      </DialogFooter>
    </DialogContent>
  );
}

function ScheduleDialog({ reportName }) {
  const [freq, setFreq] = useState('monthly');
  const [channel, setChannel] = useState('email');
  const [enabled, setEnabled] = useState(true);
  const { toast } = useToast();
  const schedule = () => {
    toast({
      title: 'ตั้งเวลาส่งอัตโนมัติแล้ว',
      description: `${reportName} จะส่ง${freq === 'daily' ? 'ทุกวัน' : freq === 'weekly' ? 'ทุกสัปดาห์' : 'ทุกเดือน'} ผ่าน${channel === 'email' ? 'อีเมล' : 'LINE'}`,
    });
  };
  return (
    <DialogContent className="rounded-2xl">
      <DialogHeader>
        <DialogTitle>ตั้งเวลาส่งรายงานอัตโนมัติ</DialogTitle>
        <DialogDescription>ระบบจะสร้างและส่ง {reportName} ตามกำหนดเวลาที่ตั้ง</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 py-2">
        <div className="space-y-2">
          <Label>ความถี่</Label>
          <Select value={freq} onValueChange={setFreq}>
            <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="daily">รายวัน</SelectItem>
              <SelectItem value="weekly">รายสัปดาห์</SelectItem>
              <SelectItem value="monthly">รายเดือน</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label>ช่องทางส่ง</Label>
          <Select value={channel} onValueChange={setChannel}>
            <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="email">อีเมล</SelectItem>
              <SelectItem value="line">LINE</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center justify-between rounded-xl border border-border/70 p-3">
          <div>
            <p className="text-sm font-medium">เปิดใช้งานการส่งอัตโนมัติ</p>
            <p className="text-xs text-muted-foreground">ปิดเพื่อพักการส่งชั่วคราว</p>
          </div>
          <Switch checked={enabled} onCheckedChange={setEnabled} />
        </div>
      </div>
      <DialogFooter>
        <Button className="rounded-xl" onClick={schedule}><CalendarClock className="mr-2 h-4 w-4" /> ตั้งเวลา</Button>
      </DialogFooter>
    </DialogContent>
  );
}

/* ------------------------------- Main page -------------------------------- */
export default function ReportsPage() {
  const { toast } = useToast();
  const [reportKey, setReportKey] = useState('aging');
  const [view, setView] = useState('table');
  const [dateRange, setDateRange] = useState('q');
  const [customer, setCustomer] = useState('all');
  const [status, setStatus] = useState('all');
  const [period, setPeriod] = useState('monthly');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [templates, setTemplates] = useState([]);
  const [saveOpen, setSaveOpen] = useState(false);
  const [schedOpen, setSchedOpen] = useState(false);

  const active = REPORTS.find((r) => r.key === reportKey);
  const data = useReportData(reportKey, { customer, status, period });

  const refresh = () => {
    setLoading(true);
    setError(false);
    setTimeout(() => {
      setLoading(false);
      toast({ title: 'ข้อมูลอัปเดตแล้ว', description: 'ดึงข้อมูลล่าสุดแบบเรียลไทม์สำเร็จ' });
    }, 700);
  };

  // simulate occasional realtime refresh on report switch
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 450);
    return () => clearTimeout(t);
  }, [reportKey]);

  const exportReport = (fmt) => {
    toast({ title: `กำลังส่งออก ${fmt}`, description: `${active.name} จะพร้อมดาวน์โหลดในไม่กี่วินาที` });
  };
  const printReport = () => {
    toast({ title: 'เตรียมพิมพ์รายงาน', description: 'กล่องโต้ตอบการพิมพ์จะเปิดขึ้น' });
    if (typeof window !== 'undefined') window.print();
  };
  const saveTemplate = (name) => {
    setTemplates((t) => [...t, { name, report: reportKey, dateRange, customer, status, period }]);
    setSaveOpen(false);
  };

  return (
    <AppLayout
      title="รายงาน"
      description="ออกรายงานมาตรฐานทางการเงิน กรอง ส่งออก พิมพ์ และตั้งเวลาส่งอัตโนมัติ"
      breadcrumb={['รายงาน']}
      actions={
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="rounded-xl" onClick={refresh}>
            <RefreshCcw className="mr-2 h-4 w-4" /> รีเฟรช
          </Button>
          <Button variant="outline" className="rounded-xl" onClick={printReport}>
            <Printer className="mr-2 h-4 w-4" /> พิมพ์
          </Button>
        </div>
      }
    >
      <Helmet>
        <title>รายงาน | GO-CREDIT</title>
        <meta name="description" content="รายงานอายุหนี้ การจัดเก็บ บัญชีแยกลูกค้า กระแสเงินสด ความเสี่ยงเครดิต แนวโน้มการชำระ และเปรียบเทียบยอดขาย ส่งออก PDF Excel CSV พร้อมตั้งเวลาส่งอัตโนมัติ" />
      </Helmet>

      <div className="grid gap-4 lg:grid-cols-[16rem_1fr]">
        {/* Report catalog sidebar */}
        <Panel title="ประเภทรายงาน" subtitle={`${REPORTS.length} รายงานมาตรฐาน`} className="lg:sticky lg:top-4 lg:self-start">
          <div className="space-y-1.5">
            {REPORTS.map((r) => {
              const Icon = r.icon;
              const on = r.key === reportKey;
              return (
                <button
                  key={r.key}
                  onClick={() => { setReportKey(r.key); setView('table'); }}
                  className={`flex w-full items-center gap-3 rounded-xl p-2.5 text-left transition-colors ${on ? 'bg-primary/10 text-primary' : 'hover:bg-muted/60'}`}
                >
                  <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${on ? 'bg-primary/15' : 'bg-muted'}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{r.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{r.tag}</span>
                  </span>
                </button>
              );
            })}
          </div>
          {templates.length > 0 && (
            <div className="mt-4 border-t border-border/60 pt-3">
              <p className="mb-2 text-xs font-medium text-muted-foreground">เทมเพลตที่บันทึก</p>
              <div className="space-y-1.5">
                {templates.map((t, i) => (
                  <button
                    key={i}
                    onClick={() => { setReportKey(t.report); setDateRange(t.dateRange); setCustomer(t.customer); setStatus(t.status); setPeriod(t.period); }}
                    className="flex w-full items-center gap-2 rounded-lg p-2 text-left text-sm hover:bg-muted/60"
                  >
                    <Save className="h-3.5 w-3.5 text-primary" />
                    <span className="truncate">{t.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </Panel>

        {/* Main report area */}
        <div className="space-y-4">
          {/* Header + filters */}
          <Panel>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary/10 text-primary">
                  <active.icon className="h-5 w-5" />
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="font-display text-lg font-semibold">{active.name}</h1>
                    <Badge variant="secondary" className="rounded-lg">{active.tag}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground">{active.desc}</p>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                <Dialog open={saveOpen} onOpenChange={setSaveOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="rounded-xl"><Save className="mr-1.5 h-3.5 w-3.5" /> บันทึกเทมเพลต</Button>
                  </DialogTrigger>
                  <SaveTemplateDialog reportName={active.name} onSaved={saveTemplate} />
                </Dialog>
                <Dialog open={schedOpen} onOpenChange={setSchedOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" size="sm" className="rounded-xl"><CalendarClock className="mr-1.5 h-3.5 w-3.5" /> ตั้งเวลาส่ง</Button>
                  </DialogTrigger>
                  <ScheduleDialog reportName={active.name} />
                </Dialog>
              </div>
            </div>

            {/* Filters */}
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">ช่วงวันที่</Label>
                <Select value={dateRange} onValueChange={setDateRange}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DATE_RANGES.map((d) => <SelectItem key={d.key} value={d.key}>{d.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">ลูกค้า</Label>
                <Select value={customer} onValueChange={setCustomer}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">ลูกค้าทั้งหมด</SelectItem>
                    {customers.map((c) => <SelectItem key={c.id} value={c.name}>{c.name}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs text-muted-foreground">สถานะ</Label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">ทั้งหมด</SelectItem>
                    <SelectItem value="ปกติ">ปกติ</SelectItem>
                    <SelectItem value="เฝ้าระวัง">เฝ้าระวัง</SelectItem>
                    <SelectItem value="ระงับเครดิต">ระงับเครดิต</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {reportKey === 'collection' && (
                <div className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">ช่วงเวลา</Label>
                  <Select value={period} onValueChange={setPeriod}>
                    <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {PERIODS.map((p) => <SelectItem key={p.key} value={p.key}>{p.label}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>

            {/* View toggle + export */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <Tabs value={view} onValueChange={setView}>
                <TabsList className="rounded-xl">
                  <TabsTrigger value="table" className="rounded-lg"><Table2 className="mr-1.5 h-3.5 w-3.5" /> ตาราง</TabsTrigger>
                  <TabsTrigger value="chart" className="rounded-lg"><BarChart3 className="mr-1.5 h-3.5 w-3.5" /> กราฟ</TabsTrigger>
                  <TabsTrigger value="summary" className="rounded-lg"><LayoutDashboard className="mr-1.5 h-3.5 w-3.5" /> สรุป</TabsTrigger>
                </TabsList>
              </Tabs>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" className="rounded-lg" onClick={() => exportReport('PDF')}><FileText className="mr-1.5 h-3.5 w-3.5" /> PDF</Button>
                <Button size="sm" variant="outline" className="rounded-lg" onClick={() => exportReport('Excel')}><FileSpreadsheet className="mr-1.5 h-3.5 w-3.5" /> Excel</Button>
                <Button size="sm" variant="ghost" className="rounded-lg" onClick={() => exportReport('CSV')}><Download className="mr-1.5 h-3.5 w-3.5" /> CSV</Button>
              </div>
            </div>
          </Panel>

          {/* Report body */}
          {error ? (
            <Panel>
              <div className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
                <AlertTriangle className="h-7 w-7 text-destructive" />
                <p className="font-medium">ไม่สามารถโหลดข้อมูลรายงานได้</p>
                <p className="text-sm text-muted-foreground">ระบบจะลองเชื่อมต่อใหม่อัตโนมัติ หรือกดปุ่มด้านล่าง</p>
                <Button variant="outline" size="sm" className="rounded-xl" onClick={refresh}><RefreshCcw className="mr-2 h-4 w-4" /> ลองใหม่</Button>
              </div>
            </Panel>
          ) : loading ? (
            <Panel>
              <div className="space-y-3">
                <div className="h-6 w-1/3 animate-pulse rounded-lg bg-muted" />
                <div className="h-64 animate-pulse rounded-xl bg-muted" />
                <div className="h-4 w-full animate-pulse rounded-lg bg-muted" />
                <div className="h-4 w-5/6 animate-pulse rounded-lg bg-muted" />
              </div>
            </Panel>
          ) : view === 'summary' ? (
            <SummaryView reportKey={reportKey} data={data} />
          ) : view === 'chart' ? (
            <Panel title={`${active.name} — มุมมองกราฟ`} subtitle="แสดงผลด้วย Bar, Line, Pie, Area และ Heatmap">
              <ChartView reportKey={reportKey} data={data} />
            </Panel>
          ) : (
            <Panel title={`${active.name} — มุมมองตาราง`} subtitle="คลิกแถวเพื่อดูรายละเอียดเพิ่มเติม (Drill-down)">
              {data.rows && data.rows.length > 0 ? (
                <TableView reportKey={reportKey} data={data} />
              ) : (
                <div className="flex flex-col items-center gap-3 py-12 text-center">
                  <Table2 className="h-8 w-8 text-muted-foreground" />
                  <p className="font-medium">ไม่มีข้อมูลตามตัวกรองที่เลือก</p>
                  <p className="text-sm text-muted-foreground">ลองเปลี่ยนช่วงวันที่ ลูกค้า หรือสถานะ แล้วลองใหม่</p>
                  <Button variant="outline" size="sm" className="rounded-xl" onClick={() => { setCustomer('all'); setStatus('all'); setDateRange('all'); }}>ล้างตัวกรอง</Button>
                </div>
              )}
            </Panel>
          )}

          {/* Quick stats footer */}
          <div className="grid gap-4 sm:grid-cols-3">
            <Panel className="!p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-primary/10 text-primary"><TrendingUp className="h-4 w-4" /></span>
                <div>
                  <p className="text-xs text-muted-foreground">อัตราการเก็บหนี้</p>
                  <p className="font-display text-lg font-bold tabular-nums">{kpis.collectionRate}%</p>
                </div>
              </div>
            </Panel>
            <Panel className="!p-4" delay={0.05}>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-warning/10 text-warning"><Clock className="h-4 w-4" /></span>
                <div>
                  <p className="text-xs text-muted-foreground">DSO เฉลี่ย</p>
                  <p className="font-display text-lg font-bold tabular-nums">{kpis.avgDSO} วัน</p>
                </div>
              </div>
            </Panel>
            <Panel className="!p-4" delay={0.1}>
              <div className="flex items-center gap-3">
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-success/10 text-success"><Wallet className="h-4 w-4" /></span>
                <div>
                  <p className="text-xs text-muted-foreground">ลูกหนี้รวม</p>
                  <p className="font-display text-lg font-bold tabular-nums">{baht(kpis.receivable)}</p>
                </div>
              </div>
            </Panel>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
