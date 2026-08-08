import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import {
  AlertTriangle,
  ArrowDownUp,
  Building2,
  Check,
  ChevronLeft,
  ChevronRight,
  Columns3,
  Eye,
  Landmark,
  Loader2,
  MoreHorizontal,
  Pencil,
  Plus,
  RefreshCcw,
  Search,
  Sparkles,
  Trash2,
  Upload,
  UserCheck,
  X,
} from 'lucide-react';
import { motion } from 'framer-motion';
import AppLayout from '@/components/app/AppLayout';
import { GradePill, StatusPill, baht } from '@/components/app/Primitives';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import apiServerClient from '@/lib/apiServerClient';
import { customers as seed, invoices as seedInvoices, payments as seedPayments } from '@/data/demo';

const STATUS_OPTIONS = ['ปกติ', 'เฝ้าระวัง', 'ระงับเครดิต'];
const GRADE_OPTIONS = ['A', 'B', 'C', 'D'];
const SALES_OWNERS = ['สุภาพร', 'ธนกฤต', 'พิมพ์ชนก', 'อรรถพล', 'ศิรินทร์'];

const EMPTY_FORM = {
  code: '',
  name: '',
  taxId: '',
  creditLimit: '',
  term: '30',
  contact: '',
  phone: '',
  email: '',
  lineId: '',
  owner: '',
  status: 'ปกติ',
  address: '',
  bankAccount: '',
};

const FORM_FIELDS = [
  { name: 'code', label: 'รหัสลูกค้า', placeholder: 'CUS-1007', required: true, col: 1 },
  { name: 'name', label: 'ชื่อลูกค้า / บริษัท', placeholder: 'บจก. ตัวอย่าง', required: true, col: 1 },
  { name: 'taxId', label: 'เลขประจำตัวผู้เสียภาษี', placeholder: '0105538000123', required: true, col: 1 },
  { name: 'creditLimit', label: 'วงเงินเครดิต (บาท)', placeholder: '1000000', type: 'number', col: 1 },
  { name: 'term', label: 'เครดิตเทอม (วัน)', placeholder: '30', type: 'number', col: 1 },
  { name: 'contact', label: 'ผู้ติดต่อ', placeholder: 'คุณสมชาย', col: 1 },
  { name: 'phone', label: 'เบอร์โทร', placeholder: '081-234-5678', col: 1 },
  { name: 'email', label: 'อีเมล', placeholder: 'contact@example.co.th', type: 'email', col: 1 },
  { name: 'lineId', label: 'LINE User ID', placeholder: 'Uxxxxxxxx', col: 1 },
  { name: 'bankAccount', label: 'บัญชีธนาคาร (PromptPay)', placeholder: '081-234-5678 หรือเลขบัญชี', col: 1 },
  { name: 'address', label: 'ที่อยู่', placeholder: 'เลขที่ ถนน ต. อ. จ. รหัสไปรษณีย์', col: 2, textarea: true },
];

const COLUMNS = [
  { key: 'code', label: 'รหัส' },
  { key: 'name', label: 'ชื่อลูกค้า' },
  { key: 'grade', label: 'เกรด' },
  { key: 'creditLimit', label: 'วงเงิน' },
  { key: 'outstanding', label: 'ใช้ไป' },
  { key: 'overdue', label: 'เกินกำหนด' },
  { key: 'term', label: 'เทอม' },
  { key: 'owner', label: 'ผู้ดูแล' },
  { key: 'status', label: 'สถานะ' },
];

export default function CustomersPage() {
  const { toast } = useToast();

  // --- data state -----------------------------------------------------------
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  // --- table controls -------------------------------------------------------
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [gradeFilter, setGradeFilter] = useState('all');
  const [sort, setSort] = useState({ key: 'code', dir: 'asc' });
  const [page, setPage] = useState(1);
  const [pageSize] = useState(8);
  const [selected, setSelected] = useState([]);
  const [hidden, setHidden] = useState([]);

  // --- form / dbd / detail / delete ----------------------------------------
  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState('add'); // 'add' | 'edit'
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);

  const [dbdOpen, setDbdOpen] = useState(false);
  const [dbdQuery, setDbdQuery] = useState('');
  const [dbdResults, setDbdResults] = useState([]);
  const [dbdLoading, setDbdLoading] = useState(false);
  const [dbdError, setDbdError] = useState('');
  const [dbdSearched, setDbdSearched] = useState(false);

  const [detail, setDetail] = useState(null); // customer row
  const [detailOpen, setDetailOpen] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null); // { ids: [], label }

  // --- load -----------------------------------------------------------------
  const load = () => {
    setLoading(true);
    setError(false);
    setTimeout(() => {
      try {
        setRows(seed);
      } catch (_) {
        setError(true);
      } finally {
        setLoading(false);
      }
    }, 500);
  };

  useEffect(() => {
    load();
  }, []);

  // --- derived --------------------------------------------------------------
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = rows.filter((r) => {
      const matchQ =
        !q ||
        ['code', 'name', 'owner', 'taxId', 'contact', 'phone', 'email'].some((k) =>
          String(r[k] ?? '').toLowerCase().includes(q),
        );
      const matchStatus = statusFilter === 'all' || r.status === statusFilter;
      const matchGrade = gradeFilter === 'all' || r.grade === gradeFilter;
      return matchQ && matchStatus && matchGrade;
    });
    if (sort.key) {
      out = [...out].sort((a, b) => {
        const av = a[sort.key];
        const bv = b[sort.key];
        const cmp =
          typeof av === 'number' && typeof bv === 'number'
            ? av - bv
            : String(av).localeCompare(String(bv), 'th');
        return sort.dir === 'asc' ? cmp : -cmp;
      });
    }
    return out;
  }, [rows, query, statusFilter, gradeFilter, sort]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const pageRows = filtered.slice((current - 1) * pageSize, current * pageSize);
  const visibleCols = COLUMNS.filter((c) => !hidden.includes(c.key));

  useEffect(() => {
    setPage(1);
  }, [query, statusFilter, gradeFilter, pageSize]);

  const allOnPageSelected = pageRows.length > 0 && pageRows.every((r) => selected.includes(r.id));

  const toggleAll = () => {
    const ids = pageRows.map((r) => r.id);
    setSelected((s) => (allOnPageSelected ? s.filter((i) => !ids.includes(i)) : [...new Set([...s, ...ids])]));
  };

  const toggleOne = (id) =>
    setSelected((s) => (s.includes(id) ? s.filter((i) => i !== id) : [...s, id]));

  // --- form helpers ---------------------------------------------------------
  const openAdd = () => {
    setFormMode('add');
    setForm(EMPTY_FORM);
    setEditingId(null);
    setFormOpen(true);
  };

  const openEdit = (row) => {
    setFormMode('edit');
    setForm({
      code: row.code ?? '',
      name: row.name ?? '',
      taxId: row.taxId ?? '',
      creditLimit: String(row.creditLimit ?? ''),
      term: String(row.term ?? ''),
      contact: row.contact ?? '',
      phone: row.phone ?? '',
      email: row.email ?? '',
      lineId: row.lineId ?? '',
      owner: row.owner ?? '',
      status: row.status ?? 'ปกติ',
      address: row.address ?? '',
      bankAccount: row.bankAccount ?? '',
    });
    setEditingId(row.id);
    setFormOpen(true);
  };

  const setField = (k, v) => setForm((s) => ({ ...s, [k]: v }));

  const submit = (e) => {
    e.preventDefault();
    if (!form.name || !form.code) {
      toast({ title: 'กรอกข้อมูลไม่ครบ', description: 'ต้องระบุรหัสลูกค้าและชื่อลูกค้า', variant: 'destructive' });
      return;
    }
    const dup = rows.find((r) => r.code === form.code && r.id !== editingId);
    if (dup) {
      toast({ title: 'รหัสลูกค้าซ้ำ', description: `รหัส ${form.code} มีอยู่ในระบบแล้ว`, variant: 'destructive' });
      return;
    }
    const payload = {
      ...form,
      creditLimit: Number(form.creditLimit || 0),
      term: Number(form.term || 30),
    };
    if (formMode === 'edit') {
      setRows((r) => r.map((row) => (row.id === editingId ? { ...row, ...payload } : row)));
      toast({ title: 'อัปเดตข้อมูลลูกค้าแล้ว', description: `${form.name} ถูกบันทึกเรียบร้อย` });
    } else {
      const newId = `C-${Date.now().toString().slice(-6)}`;
      const newRow = {
        id: newId,
        grade: 'B',
        risk: 'ปานกลาง',
        outstanding: 0,
        overdue: 0,
        dso: 0,
        ...payload,
      };
      setRows((r) => [newRow, ...r]);
      toast({ title: 'เพิ่มลูกค้าใหม่แล้ว', description: `${form.name} ถูกเพิ่มเข้าสู่ระบบเรียบร้อย` });
    }
    setFormOpen(false);
    setForm(EMPTY_FORM);
    setEditingId(null);
  };

  // --- dbd search -----------------------------------------------------------
  const runDbdSearch = async (e) => {
    e?.preventDefault();
    const q = dbdQuery.trim();
    if (!q) {
      toast({ title: 'กรุณาระบุคำค้น', description: 'พิมพ์ชื่อบริษัทหรือเลขประจำตัวผู้เสียภาษี', variant: 'destructive' });
      return;
    }
    setDbdLoading(true);
    setDbdError('');
    setDbdResults([]);
    setDbdSearched(false);
    try {
      const res = await apiServerClient.fetch(`/dbd/search?q=${encodeURIComponent(q)}`);
      if (!res.ok) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error || `DBD lookup failed: ${res.status} ${res.statusText}`);
      }
      const data = await res.json();
      setDbdResults(data.results || []);
      setDbdSearched(true);
    } catch (err) {
      setDbdError(err.message || 'ไม่สามารถเชื่อมต่อกับระบบ DBD ได้ในขณะนี้');
    } finally {
      setDbdLoading(false);
    }
  };

  const applyDbdResult = (rec) => {
    setForm((s) => ({
      ...s,
      name: rec.name || s.name,
      taxId: rec.taxId || s.taxId,
      address: rec.address || s.address,
      phone: rec.phone || s.phone,
      email: rec.email || s.email,
    }));
    setDbdOpen(false);
    setFormOpen(true);
    toast({
      title: 'ดึงข้อมูลจาก DBD สำเร็จ',
      description: `นำเข้าข้อมูลของ ${rec.name} เรียบร้อย กรุณาตรวจสอบและเติมข้อมูลที่เหลือ`,
    });
  };

  // --- delete ---------------------------------------------------------------
  const confirmDelete = () => {
    const ids = deleteTarget.ids;
    setRows((r) => r.filter((row) => !ids.includes(row.id)));
    setSelected((s) => s.filter((i) => !ids.includes(i)));
    toast({
      title: 'ลบลูกค้าแล้ว',
      description: `ลบ ${ids.length} รายการเรียบร้อย`,
      variant: 'destructive',
    });
    setDeleteTarget(null);
  };

  const bulkChangeStatus = (status) => {
    setRows((r) => r.map((row) => (selected.includes(row.id) ? { ...row, status } : row)));
    toast({ title: 'เปลี่ยนสถานะแล้ว', description: `${selected.length} รายการ → ${status}` });
    setSelected([]);
  };

  // --- detail related data --------------------------------------------------
  const detailInvoices = useMemo(
    () => (detail ? seedInvoices.filter((i) => i.customer === detail.name) : []),
    [detail],
  );
  const detailPayments = useMemo(
    () => (detail ? seedPayments.filter((p) => p.customer === detail.name) : []),
    [detail],
  );
  const detailDunning = useMemo(() => {
    if (!detail) return [];
    return detailInvoices
      .filter((i) => i.status === 'เกินกำหนด')
      .map((i, idx) => {
        const overdueDays = Math.abs(i.days);
        let step = 'D+7';
        if (overdueDays >= 15) step = 'D+15 Hard Lock';
        else if (overdueDays >= 7) step = 'D+7 Follow-up';
        else step = 'D-Day Invoice';
        return {
          id: `DUN-${detail.code}-${idx + 1}`,
          invoice: i.id,
          step,
          channel: overdueDays >= 15 ? 'Email + LINE' : 'LINE',
          date: i.due,
          status: overdueDays >= 15 ? 'ล็อกเครดิตแล้ว' : 'ส่งแล้ว',
          amount: i.outstanding,
        };
      });
  }, [detail, detailInvoices]);

  const utilPct = detail ? Math.min(100, Math.round((detail.outstanding / (detail.creditLimit || 1)) * 100)) : 0;

  // --- render helpers -------------------------------------------------------
  const renderCell = (c, r) => {
    switch (c.key) {
      case 'code':
        return <span className="font-mono text-xs">{r.code}</span>;
      case 'name':
        return (
          <div className="max-w-[240px]">
            <p className="truncate font-medium">{r.name}</p>
            <p className="truncate text-xs text-muted-foreground">
              {r.contact} · {r.phone}
            </p>
          </div>
        );
      case 'grade':
        return <GradePill grade={r.grade} />;
      case 'creditLimit':
        return <span className="tabular-nums">{baht(r.creditLimit)}</span>;
      case 'outstanding':
        return (
          <div className="w-32">
            <p className="tabular-nums">{baht(r.outstanding)}</p>
            <Progress
              value={Math.min(100, (r.outstanding / (r.creditLimit || 1)) * 100)}
              className="mt-1 h-1.5"
            />
          </div>
        );
      case 'overdue':
        return (
          <span
            className={cn(
              'tabular-nums',
              r.overdue ? 'font-semibold text-destructive' : 'text-muted-foreground',
            )}
          >
            {baht(r.overdue)}
          </span>
        );
      case 'term':
        return `${r.term} วัน`;
      case 'owner':
        return r.owner;
      case 'status':
        return <StatusPill status={r.status} />;
      default:
        return String(r[c.key] ?? '-');
    }
  };

  return (
    <AppLayout
      title="จัดการลูกค้า"
      description="ข้อมูลลูกค้าและวงเงินเครดิต ค้นหาจากสำนักทะเบียนการค้า (DBD) พร้อมประวัติเครดิตและการทวงหนี้"
      breadcrumb={['ลูกค้า']}
      actions={
        <>
          <Button variant="outline" className="rounded-xl" onClick={() => setDbdOpen(true)}>
            <Building2 className="mr-2 h-4 w-4" /> ค้นหาจาก DBD
          </Button>
          <Button
            variant="outline"
            className="rounded-xl"
            onClick={() => toast({ title: 'นำเข้าข้อมูลลูกค้า', description: 'รองรับไฟล์ CSV/Excel จาก ERP และโปรแกรมบัญชี' })}
          >
            <Upload className="mr-2 h-4 w-4" /> นำเข้า
          </Button>
          <Button className="rounded-xl" onClick={openAdd}>
            <Plus className="mr-2 h-4 w-4" /> เพิ่มลูกค้า
          </Button>
        </>
      }
    >
      <Helmet>
        <title>จัดการลูกค้า | GO-CREDIT</title>
        <meta
          name="description"
          content="จัดการข้อมูลลูกค้า วงเงินเครดิต เครดิตเทอม ผู้ดูแลการขาย ค้นหาจาก DBD และดูประวัติเครดิต ใบแจ้งหนี้ และการทวงหนี้บน GO-CREDIT"
        />
      </Helmet>

      {/* Summary stat band */}
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[
          { label: 'ลูกค้าทั้งหมด', value: rows.length, tone: 'text-primary bg-primary/10' },
          { label: 'ใช้งานอยู่', value: rows.filter((r) => r.status === 'ปกติ').length, tone: 'text-success bg-success/10' },
          { label: 'เฝ้าระวัง', value: rows.filter((r) => r.status === 'เฝ้าระวัง').length, tone: 'text-warning bg-warning/15' },
          { label: 'ระงับเครดิต', value: rows.filter((r) => r.status === 'ระงับเครดิต').length, tone: 'text-destructive bg-destructive/10' },
        ].map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="glass rounded-2xl p-4"
          >
            <p className="text-xs text-muted-foreground">{s.label}</p>
            <p className="font-display mt-1 text-2xl font-bold tabular-nums">{s.value}</p>
          </motion.div>
        ))}
      </div>

      {/* Table card */}
      <div className="glass overflow-hidden rounded-2xl">
        {/* Toolbar */}
        <div className="flex flex-wrap items-center gap-2 border-b border-border/70 p-3">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ค้นหา รหัส / ชื่อ / เลขภาษี / ผู้ติดต่อ..."
              className="h-9 rounded-xl bg-background/70 pl-9"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="h-9 w-[150px] rounded-xl">
              <SelectValue placeholder="สถานะ" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">สถานะทั้งหมด</SelectItem>
              {STATUS_OPTIONS.map((s) => (
                <SelectItem key={s} value={s}>{s}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={gradeFilter} onValueChange={setGradeFilter}>
            <SelectTrigger className="h-9 w-[130px] rounded-xl">
              <SelectValue placeholder="เกรด" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">เกรดทั้งหมด</SelectItem>
              {GRADE_OPTIONS.map((g) => (
                <SelectItem key={g} value={g}>เกรด {g}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="h-9 rounded-xl">
                <Columns3 className="mr-2 h-4 w-4" /> คอลัมน์
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuLabel>แสดงคอลัมน์</DropdownMenuLabel>
              {COLUMNS.map((c) => (
                <DropdownMenuItem
                  key={c.key}
                  className="capitalize"
                  onClick={() => setHidden((h) => (h.includes(c.key) ? h.filter((x) => x !== c.key) : [...h, c.key]))}
                >
                  <Checkbox checked={!hidden.includes(c.key)} className="mr-2" />
                  {c.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
          {(query || statusFilter !== 'all' || gradeFilter !== 'all') && (
            <Button
              variant="ghost"
              size="sm"
              className="h-9 rounded-xl"
              onClick={() => {
                setQuery('');
                setStatusFilter('all');
                setGradeFilter('all');
              }}
            >
              <X className="mr-1.5 h-4 w-4" /> ล้างตัวกรอง
            </Button>
          )}
        </div>

        {/* Bulk action bar */}
        {selected.length > 0 && (
          <div className="flex flex-wrap items-center gap-3 border-b border-border/70 bg-accent/50 px-4 py-2 text-sm">
            <span className="font-medium">เลือก {selected.length} รายการ</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="sm" variant="secondary" className="h-8 rounded-lg">
                  <UserCheck className="mr-1.5 h-3.5 w-3.5" /> เปลี่ยนสถานะ
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {STATUS_OPTIONS.map((s) => (
                  <DropdownMenuItem key={s} onClick={() => bulkChangeStatus(s)}>
                    {s}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <Button
              size="sm"
              variant="ghost"
              className="h-8 rounded-lg text-destructive hover:bg-destructive/10 hover:text-destructive"
              onClick={() => setDeleteTarget({ ids: selected, label: `${selected.length} รายการ` })}
            >
              <Trash2 className="mr-1.5 h-3.5 w-3.5" /> ลบ
            </Button>
            <Button size="sm" variant="ghost" className="h-8 rounded-lg" onClick={() => setSelected([])}>
              ล้างการเลือก
            </Button>
          </div>
        )}

        {/* Body */}
        {error ? (
          <div className="flex flex-col items-center gap-3 p-10 text-center">
            <AlertTriangle className="h-7 w-7 text-destructive" />
            <p className="font-medium">ไม่สามารถโหลดข้อมูลลูกค้าได้</p>
            <Button variant="outline" size="sm" className="rounded-xl" onClick={load}>
              <RefreshCcw className="mr-2 h-4 w-4" /> ลองใหม่
            </Button>
          </div>
        ) : loading ? (
          <div className="space-y-2 p-4">
            {Array.from({ length: 6 }).map((_, r) => (
              <div
                key={r}
                className="grid gap-3"
                style={{ gridTemplateColumns: `repeat(${visibleCols.length + 2}, minmax(0,1fr))` }}
              >
                {Array.from({ length: visibleCols.length + 2 }).map((_, c) => (
                  <div
                    key={c}
                    className="h-5 animate-pulse rounded-md bg-muted"
                    style={{ animationDelay: `${(r * 10 + c) * 25}ms` }}
                  />
                ))}
              </div>
            ))}
          </div>
        ) : pageRows.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-accent text-accent-foreground">
              <Search className="h-6 w-6" />
            </div>
            <p className="font-display text-lg font-semibold">ไม่พบลูกค้าที่ค้นหา</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              ลองปรับคำค้นหรือล้างตัวกรอง หรือเพิ่มลูกค้าใหม่ / ค้นหาจาก DBD
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="rounded-xl" onClick={() => setDbdOpen(true)}>
                <Building2 className="mr-2 h-4 w-4" /> ค้นหาจาก DBD
              </Button>
              <Button size="sm" className="rounded-xl" onClick={openAdd}>
                <Plus className="mr-2 h-4 w-4" /> เพิ่มลูกค้า
              </Button>
            </div>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/70 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="w-10 px-4 py-3">
                    <Checkbox checked={allOnPageSelected} onCheckedChange={toggleAll} aria-label="เลือกทั้งหมด" />
                  </th>
                  {visibleCols.map((c) => (
                    <th
                      key={c.key}
                      className={cn(
                        'whitespace-nowrap px-4 py-3 font-medium',
                        (c.key === 'creditLimit' || c.key === 'outstanding' || c.key === 'overdue') && 'text-right',
                      )}
                    >
                      <button
                        type="button"
                        className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                        onClick={() =>
                          setSort((s) => ({
                            key: c.key,
                            dir: s.key === c.key && s.dir === 'asc' ? 'desc' : 'asc',
                          }))
                        }
                      >
                        {c.label}
                        <ArrowDownUp className={cn('h-3 w-3 opacity-50', sort.key === c.key && 'opacity-100 text-primary')} />
                      </button>
                    </th>
                  ))}
                  <th className="w-10 px-4 py-3 text-right">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {pageRows.map((r) => (
                  <tr
                    key={r.id}
                    className="border-b border-border/50 transition-colors last:border-0 hover:bg-accent/40"
                  >
                    <td className="px-4 py-3">
                      <Checkbox
                        checked={selected.includes(r.id)}
                        onCheckedChange={() => toggleOne(r.id)}
                        aria-label={`เลือก ${r.code}`}
                      />
                    </td>
                    {visibleCols.map((c) => (
                      <td
                        key={c.key}
                        className={cn(
                          'whitespace-nowrap px-4 py-3',
                          (c.key === 'creditLimit' || c.key === 'outstanding' || c.key === 'overdue') && 'text-right',
                        )}
                      >
                        {renderCell(c, r)}
                      </td>
                    ))}
                    <td className="px-4 py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 rounded-lg">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem onClick={() => { setDetail(r); setDetailOpen(true); }}>
                            <Eye className="mr-2 h-4 w-4" /> ดูรายละเอียด
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => openEdit(r)}>
                            <Pencil className="mr-2 h-4 w-4" /> แก้ไข
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem
                            className="text-destructive focus:text-destructive"
                            onClick={() => setDeleteTarget({ ids: [r.id], label: r.name })}
                          >
                            <Trash2 className="mr-2 h-4 w-4" /> ลบ
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {!loading && !error && (
          <div className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-3 text-sm text-muted-foreground">
            <span>
              แสดง {pageRows.length} จาก {filtered.length} รายการ
              {selected.length > 0 && <span className="ml-2 text-primary">· เลือก {selected.length}</span>}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" className="h-8 rounded-lg" disabled={current <= 1} onClick={() => setPage(current - 1)}>
                <ChevronLeft className="h-4 w-4" /> ก่อนหน้า
              </Button>
              <span className="tabular-nums">
                {current} / {pages}
              </span>
              <Button variant="outline" size="sm" className="h-8 rounded-lg" disabled={current >= pages} onClick={() => setPage(current + 1)}>
                ถัดไป <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* ---------------- Add / Edit form dialog ---------------- */}
      <Dialog open={formOpen} onOpenChange={setFormOpen}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display">
              {formMode === 'edit' ? 'แก้ไขข้อมูลลูกค้า' : 'เพิ่มลูกค้าใหม่'}
            </DialogTitle>
            <DialogDescription>
              {formMode === 'edit'
                ? 'แก้ไขข้อมูลลูกค้าและวงเงินเครดิต ระบบจะคำนวณเกรดเครดิตอัตโนมัติหลังมีประวัติการชำระเงิน'
                : 'กรอกข้อมูลลูกค้าให้ครบ หรือกด "ค้นหาจาก DBD" เพื่อดึงข้อมูลอัตโนมัติจากสำนักทะเบียนการค้า'}
            </DialogDescription>
          </DialogHeader>

          {formMode === 'add' && (
            <button
              type="button"
              onClick={() => {
                setFormOpen(false);
                setDbdOpen(true);
              }}
              className="mb-2 flex items-center gap-2 rounded-xl border border-primary/30 bg-primary/5 px-3 py-2 text-sm font-medium text-primary transition-colors hover:bg-primary/10"
            >
              <Building2 className="h-4 w-4" /> ค้นหาจาก DBD เพื่อดึงข้อมูลอัตโนมัติ
            </button>
          )}

          <form onSubmit={submit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              {FORM_FIELDS.filter((f) => f.col === 1).map((f) => (
                <div key={f.name} className="grid gap-2">
                  <Label htmlFor={f.name}>
                    {f.label}
                    {f.required && <span className="ml-0.5 text-destructive">*</span>}
                  </Label>
                  <Input
                    id={f.name}
                    type={f.type || 'text'}
                    placeholder={f.placeholder}
                    value={form[f.name]}
                    onChange={(e) => setField(f.name, e.target.value)}
                    className="rounded-xl"
                  />
                </div>
              ))}
            </div>

            {/* Sales owner + status selects */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="grid gap-2">
                <Label>ผู้ดูแลการขาย</Label>
                <Select value={form.owner || '__none__'} onValueChange={(v) => setField('owner', v === '__none__' ? '' : v)}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue placeholder="เลือกผู้ดูแล" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="__none__">— ไม่ระบุ —</SelectItem>
                    {SALES_OWNERS.map((o) => (
                      <SelectItem key={o} value={o}>{o}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid gap-2">
                <Label>สถานะ</Label>
                <Select value={form.status} onValueChange={(v) => setField('status', v)}>
                  <SelectTrigger className="rounded-xl">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {STATUS_OPTIONS.map((s) => (
                      <SelectItem key={s} value={s}>{s}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Address (full width) */}
            {FORM_FIELDS.filter((f) => f.col === 2).map((f) => (
              <div key={f.name} className="grid gap-2">
                <Label htmlFor={f.name}>{f.label}</Label>
                <textarea
                  id={f.name}
                  placeholder={f.placeholder}
                  value={form[f.name]}
                  onChange={(e) => setField(f.name, e.target.value)}
                  rows={2}
                  className="w-full rounded-xl border border-input bg-transparent px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
              </div>
            ))}

            <DialogFooter>
              <Button type="button" variant="ghost" className="rounded-xl" onClick={() => setFormOpen(false)}>
                ยกเลิก
              </Button>
              <Button type="submit" className="rounded-xl">
                {formMode === 'edit' ? 'บันทึกการแก้ไข' : 'บันทึกลูกค้า'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ---------------- DBD search dialog ---------------- */}
      <Dialog open={dbdOpen} onOpenChange={setDbdOpen}>
        <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" /> ค้นหาจากสำนักทะเบียนการค้า (DBD)
            </DialogTitle>
            <DialogDescription>
              ค้นหาด้วยชื่อบริษัทหรือเลขประจำตัวผู้เสียภาษี แล้วเลือกนำเข้าข้อมูลอัตโนมัติสู่ฟอร์มลูกค้า
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={runDbdSearch} className="flex gap-2">
            <Input
              value={dbdQuery}
              onChange={(e) => setDbdQuery(e.target.value)}
              placeholder="ชื่อบริษัท หรือเลขประจำตัวผู้เสียภาษี 13 หลัก"
              className="rounded-xl"
            />
            <Button type="submit" className="rounded-xl" disabled={dbdLoading}>
              {dbdLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Search className="mr-2 h-4 w-4" />}
              ค้นหา
            </Button>
          </form>

          {dbdError && (
            <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{dbdError}</span>
            </div>
          )}

          {dbdLoading && (
            <div className="space-y-2 p-2">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl bg-muted" style={{ animationDelay: `${i * 80}ms` }} />
              ))}
            </div>
          )}

          {!dbdLoading && !dbdError && dbdSearched && dbdResults.length === 0 && (
            <div className="flex flex-col items-center gap-2 py-10 text-center">
              <Search className="h-7 w-7 text-muted-foreground" />
              <p className="font-medium">ไม่พบข้อมูลในระบบ DBD</p>
              <p className="text-sm text-muted-foreground">ลองค้นหาด้วยชื่อหรือเลขภาษีอื่น</p>
            </div>
          )}

          {!dbdLoading && dbdResults.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs text-muted-foreground">พบ {dbdResults.length} รายการ — เลือกเพื่อนำเข้า</p>
              {dbdResults.map((rec) => (
                <div key={rec.taxId} className="rounded-xl border border-border/70 bg-background/60 p-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate font-medium">{rec.name}</p>
                      <p className="truncate text-xs text-muted-foreground">{rec.nameEn}</p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                        <span className="font-mono">{rec.taxId}</span>
                        <span>·</span>
                        <span>{rec.type}</span>
                        <Badge
                          variant="outline"
                          className={cn(
                            'rounded-md',
                            rec.status === 'ดำเนินการอยู่'
                              ? 'border-success/40 text-success'
                              : 'border-warning/40 text-warning',
                          )}
                        >
                          {rec.status}
                        </Badge>
                      </div>
                      <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground">{rec.address}</p>
                      <p className="mt-1 text-xs text-muted-foreground">{rec.phone} · {rec.email}</p>
                    </div>
                    <Button size="sm" className="shrink-0 rounded-xl" onClick={() => applyDbdResult(rec)}>
                      <Sparkles className="mr-1.5 h-3.5 w-3.5" /> นำเข้า
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {!dbdLoading && !dbdSearched && !dbdError && (
            <div className="flex flex-col items-center gap-2 py-8 text-center text-sm text-muted-foreground">
              <Landmark className="h-8 w-8 text-muted-foreground/60" />
              <p>พิมพ์คำค้นแล้วกด "ค้นหา" เพื่อค้นหาจากฐานข้อมูล DBD</p>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* ---------------- Delete confirm ---------------- */}
      <Dialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-destructive" /> ยืนยันการลบ
            </DialogTitle>
            <DialogDescription>
              คุณแน่ใจหรือไม่ที่จะลบ {deleteTarget?.label}? การกระทำนี้ไม่สามารถย้อนกลับได้
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="ghost" className="rounded-xl" onClick={() => setDeleteTarget(null)}>
              ยกเลิก
            </Button>
            <Button variant="destructive" className="rounded-xl" onClick={confirmDelete}>
              <Trash2 className="mr-2 h-4 w-4" /> ลบถาวร
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* ---------------- Detail drawer ---------------- */}
      <Sheet open={detailOpen} onOpenChange={setDetailOpen}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
          {detail && (
            <>
              <SheetHeader>
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <SheetTitle className="font-display text-xl">{detail.name}</SheetTitle>
                    <SheetDescription className="mt-1">
                      <span className="font-mono">{detail.code}</span> · เลขภาษี {detail.taxId}
                    </SheetDescription>
                  </div>
                  <GradePill grade={detail.grade} />
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <StatusPill status={detail.status} />
                  <Badge variant="outline" className="rounded-md">เกรดเครดิต {detail.grade} · ความเสี่ยง{detail.risk}</Badge>
                  <Badge variant="outline" className="rounded-md">DSO {detail.dso} วัน</Badge>
                </div>
              </SheetHeader>

              <div className="mt-5">
                <Tabs defaultValue="info">
                  <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5">
                    <TabsTrigger value="info">ข้อมูล</TabsTrigger>
                    <TabsTrigger value="credit">เครดิต</TabsTrigger>
                    <TabsTrigger value="invoices">ใบแจ้งหนี้</TabsTrigger>
                    <TabsTrigger value="payments">ชำระเงิน</TabsTrigger>
                    <TabsTrigger value="dunning">ทวงหนี้</TabsTrigger>
                  </TabsList>

                  {/* Info */}
                  <TabsContent value="info" className="mt-4 space-y-3 text-sm">
                    <div className="grid grid-cols-2 gap-3">
                      <InfoRow label="ผู้ติดต่อ" value={detail.contact} />
                      <InfoRow label="เบอร์โทร" value={detail.phone} />
                      <InfoRow label="อีเมล" value={detail.email} />
                      <InfoRow label="LINE User ID" value={detail.lineId} />
                      <InfoRow label="ผู้ดูแลการขาย" value={detail.owner} />
                      <InfoRow label="เครดิตเทอม" value={`${detail.term} วัน`} />
                      <InfoRow label="บัญชี PromptPay" value={detail.bankAccount || '—'} />
                      <InfoRow label="วงเงินเครดิต" value={baht(detail.creditLimit)} />
                    </div>
                    <Separator />
                    <div>
                      <p className="mb-1 text-xs uppercase tracking-wide text-muted-foreground">ที่อยู่</p>
                      <p className="text-foreground/90">{detail.address || '— ไม่ระบุ —'}</p>
                    </div>
                  </TabsContent>

                  {/* Credit */}
                  <TabsContent value="credit" className="mt-4 space-y-4 text-sm">
                    <div className="glass rounded-xl p-4">
                      <div className="flex items-center justify-between">
                        <p className="text-xs text-muted-foreground">การใช้วงเงินเครดิต</p>
                        <span className="font-display text-lg font-bold tabular-nums">{utilPct}%</span>
                      </div>
                      <Progress value={utilPct} className="mt-2 h-2" />
                      <div className="mt-2 flex justify-between text-xs text-muted-foreground">
                        <span>ใช้ไป {baht(detail.outstanding)}</span>
                        <span>วงเงิน {baht(detail.creditLimit)}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <InfoRow label="เกรดเครดิต" value={`${detail.grade} (ความเสี่ยง${detail.risk})`} />
                      <InfoRow label="DSO" value={`${detail.dso} วัน`} />
                      <InfoRow label="ยอดค้างชำระ" value={baht(detail.outstanding)} />
                      <InfoRow label="เกินกำหนด" value={baht(detail.overdue)} valueClass={detail.overdue ? 'text-destructive font-semibold' : ''} />
                    </div>
                  </TabsContent>

                  {/* Invoices */}
                  <TabsContent value="invoices" className="mt-4">
                    {detailInvoices.length === 0 ? (
                      <EmptyMini text="ยังไม่มีใบแจ้งหนี้" />
                    ) : (
                      <div className="space-y-2">
                        {detailInvoices.map((inv) => (
                          <div key={inv.id} className="flex items-center justify-between rounded-xl border border-border/60 p-3 text-sm">
                            <div>
                              <p className="font-mono text-xs">{inv.id}</p>
                              <p className="text-xs text-muted-foreground">ครบกำหนด {inv.due}</p>
                            </div>
                            <div className="text-right">
                              <p className="tabular-nums font-medium">{baht(inv.outstanding)}</p>
                              <StatusPill status={inv.status} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  {/* Payments */}
                  <TabsContent value="payments" className="mt-4">
                    {detailPayments.length === 0 ? (
                      <EmptyMini text="ยังไม่มีประวัติการชำระเงิน" />
                    ) : (
                      <div className="space-y-2">
                        {detailPayments.map((p) => (
                          <div key={p.id} className="flex items-center justify-between rounded-xl border border-border/60 p-3 text-sm">
                            <div>
                              <p className="font-mono text-xs">{p.id}</p>
                              <p className="text-xs text-muted-foreground">{p.date} · {p.method}</p>
                            </div>
                            <div className="text-right">
                              <p className="tabular-nums font-medium">{baht(p.amount)}</p>
                              <StatusPill status={p.status} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>

                  {/* Dunning */}
                  <TabsContent value="dunning" className="mt-4">
                    {detailDunning.length === 0 ? (
                      <EmptyMini text="ไม่มีประวัติการทวงหนี้" />
                    ) : (
                      <div className="space-y-2">
                        {detailDunning.map((d) => (
                          <div key={d.id} className="flex items-center justify-between rounded-xl border border-border/60 p-3 text-sm">
                            <div>
                              <p className="font-medium">{d.step}</p>
                              <p className="text-xs text-muted-foreground">{d.date} · {d.channel} · {d.invoice}</p>
                            </div>
                            <div className="text-right">
                              <p className="tabular-nums font-medium">{baht(d.amount)}</p>
                              <StatusPill status={d.status} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </TabsContent>
                </Tabs>
              </div>

              <div className="mt-6 flex gap-2">
                <Button className="flex-1 rounded-xl" onClick={() => { setDetailOpen(false); openEdit(detail); }}>
                  <Pencil className="mr-2 h-4 w-4" /> แก้ไข
                </Button>
                <Button
                  variant="outline"
                  className="rounded-xl text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => { setDetailOpen(false); setDeleteTarget({ ids: [detail.id], label: detail.name }); }}
                >
                  <Trash2 className="mr-2 h-4 w-4" /> ลบ
                </Button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </AppLayout>
  );
}

function InfoRow({ label, value, valueClass }) {
  return (
    <div>
      <p className="text-xs uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className={cn('mt-0.5 font-medium text-foreground/90', valueClass)}>{value || '—'}</p>
    </div>
  );
}

function EmptyMini({ text }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-xl border border-dashed border-border/70 py-10 text-center text-sm text-muted-foreground">
      <Check className="h-5 w-5 opacity-50" />
      <p>{text}</p>
    </div>
  );
}
