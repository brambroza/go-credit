import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import {
  AlertTriangle, Check, Eye, KeyRound, Pencil, RotateCcw,
  Search, ShieldCheck, Trash2, UserCog, UserPlus,
} from 'lucide-react';
import AppLayout from '@/components/app/AppLayout';
import DataTable from '@/components/app/DataTable';
import { Panel } from '@/components/app/Primitives';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from '@/components/ui/dialog';
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import {
  auditLog, creditRuleTemplates, loginHistory, plans, rolePermissions, roles, tenant, users as seedUsers,
} from '@/data/demo';
import { cn } from '@/lib/utils';

const ROLE_LABEL = Object.fromEntries(roles.map((r) => [r.key, r.label]));
const ROLE_OPTIONS = roles.map((r) => ({ value: r.key, label: r.label }));

export function BillingPage() {
  const { toast } = useToast();
  const usage = [
    ['ผู้ใช้งาน', tenant.usage.users, tenant.limits.users],
    ['ลูกค้าในระบบ', tenant.usage.customers, tenant.limits.customers],
    ['พื้นที่จัดเก็บไฟล์ (GB)', tenant.usage.storageGB, tenant.limits.storageGB],
  ];

  return (
    <AppLayout title="แพ็กเกจและการใช้งาน" description="จัดการแพ็กเกจ ขีดจำกัดของ Tenant และ Feature Flags" breadcrumb={['แพ็กเกจ']}>
      <Helmet>
        <title>แพ็กเกจและการใช้งาน | GO-CREDIT</title>
        <meta name="description" content="แพ็กเกจ Starter Growth Enterprise พร้อมขีดจำกัดผู้ใช้ ลูกค้า พื้นที่จัดเก็บ และ Feature Flags สำหรับแต่ละ Tenant" />
      </Helmet>

      <Panel title="การใช้งานปัจจุบัน" subtitle={`${tenant.name} · แพ็กเกจ ${tenant.plan}`}>
        <div className="grid gap-5 md:grid-cols-3">
          {usage.map(([label, used, limit]) => (
            <div key={label}>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className="tabular-nums font-medium">{used} / {limit}</span>
              </div>
              <Progress value={(used / limit) * 100} className="mt-2 h-2" />
            </div>
          ))}
        </div>
      </Panel>

      <div className="mt-4 grid gap-4 md:grid-cols-3">
        {plans.map((p, i) => (
          <Panel key={p.name} delay={i * 0.05} className={cn(p.popular && 'ring-2 ring-primary')}>
            <div className="flex items-center justify-between">
              <p className="font-display text-lg font-bold">{p.name}</p>
              {p.popular && <Badge className="rounded-lg">แนะนำ</Badge>}
            </div>
            <p className="font-display mt-2 text-3xl font-bold tabular-nums">
              ฿{p.price.toLocaleString('th-TH')}
              <span className="text-sm font-normal text-muted-foreground"> /เดือน</span>
            </p>
            <ul className="mt-4 space-y-2 text-sm">
              <li className="text-muted-foreground">ผู้ใช้ {p.users} · ลูกค้า {p.customers} · {p.storage}</li>
              {p.features.map((f) => (
                <li key={f} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-success" /> {f}
                </li>
              ))}
            </ul>
            <Button
              className="mt-5 w-full rounded-xl"
              variant={p.name === tenant.plan ? 'outline' : 'default'}
              disabled={p.name === tenant.plan}
              onClick={() => toast({ title: `เปลี่ยนเป็นแพ็กเกจ ${p.name}`, description: 'ทีมงานจะติดต่อยืนยันการอัปเกรดภายใน 1 วันทำการ' })}
            >
              {p.name === tenant.plan ? 'แพ็กเกจปัจจุบัน' : 'เลือกแพ็กเกจนี้'}
            </Button>
          </Panel>
        ))}
      </div>
    </AppLayout>
  );
}

export function AuditPage() {
  const columns = [
    { key: 'time', label: 'เวลา' },
    { key: 'user', label: 'ผู้ใช้' },
    { key: 'action', label: 'การกระทำ', render: (r) => <span className="rounded-lg bg-muted px-2 py-1 font-mono text-xs">{r.action}</span> },
    { key: 'entity', label: 'รายการ', render: (r) => <span className="font-mono text-xs">{r.entity}</span> },
    { key: 'ip', label: 'IP' },
    { key: 'before', label: 'ค่าเดิม', render: (r) => <span className="text-muted-foreground">{r.before}</span> },
    { key: 'after', label: 'ค่าใหม่' },
  ];

  return (
    <AppLayout title="บันทึกการใช้งาน (Audit Log)" description="ตรวจสอบย้อนหลังทุกการสร้าง แก้ไข ลบ อนุมัติ เข้าสู่ระบบ และส่งออกข้อมูล" breadcrumb={['บันทึกการใช้งาน']}>
      <Helmet>
        <title>บันทึกการใช้งาน | GO-CREDIT</title>
        <meta name="description" content="Audit Log บันทึกทุกการกระทำในระบบ พร้อมผู้ใช้ เวลา IP ค่าเดิมและค่าใหม่ เพื่อการตรวจสอบตามมาตรฐานองค์กร" />
      </Helmet>
      <DataTable columns={columns} rows={auditLog} searchKeys={['user', 'action', 'entity', 'ip']} pageSize={8} />
    </AppLayout>
  );
}

/* ----------------------------------------------------------------------------
 * Shared small helpers for the Settings page
 * ------------------------------------------------------------------------- */

function RoleBadge({ role }) {
  const tone = {
    super_admin: 'bg-destructive/10 text-destructive',
    company_admin: 'bg-primary/10 text-primary',
    finance: 'bg-success/10 text-success',
    sales: 'bg-warning/15 text-warning',
    manager: 'bg-primary/10 text-primary',
    collector: 'bg-warning/15 text-warning',
    read_only: 'bg-muted text-muted-foreground',
  };
  return <span className={cn('inline-flex rounded-lg px-2.5 py-1 text-xs font-medium', tone[role])}>{ROLE_LABEL[role] || role}</span>;
}

function StatusBadge({ status }) {
  const tone = {
    'ใช้งาน': 'bg-success/10 text-success',
    'ระงับ': 'bg-destructive/10 text-destructive',
    'รอเชิญ': 'bg-warning/15 text-warning',
  };
  return <span className={cn('inline-flex rounded-lg px-2.5 py-1 text-xs font-medium', tone[status] || 'bg-muted text-muted-foreground')}>{status}</span>;
}

function ColorField({ id, label, value, onChange }) {
  return (
    <div className="grid gap-2">
      <Label htmlFor={id}>{label}</Label>
      <div className="flex gap-2">
        <Input id={id} className="rounded-xl" value={value} onChange={(e) => onChange(e.target.value)} />
        <span className="h-10 w-10 shrink-0 rounded-xl border border-border" style={{ background: value }} />
      </div>
    </div>
  );
}

function ToggleRow({ label, desc, checked, onChange, disabled }) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-xl border border-border/70 p-4">
      <div>
        <p className="text-sm font-medium">{label}</p>
        <p className="text-xs text-muted-foreground">{desc}</p>
      </div>
      <Switch checked={checked} disabled={disabled} onCheckedChange={onChange} aria-label={label} />
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Section 1 — User Management
 * ------------------------------------------------------------------------- */

const emptyUserForm = { name: '', email: '', role: 'sales', status: 'รอเชิญ', password: '', invite: true };

function UserFormDialog({ open, onOpenChange, mode, initial, onSubmit }) {
  const isEdit = mode === 'edit';
  const [form, setForm] = useState(initial || emptyUserForm);
  const [errors, setErrors] = useState({});

  React.useEffect(() => {
    setForm(initial || emptyUserForm);
    setErrors({});
  }, [initial, open]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'กรุณากรอกชื่อ';
    if (!form.email.trim()) e.email = 'กรุณากรอกอีเมล';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'รูปแบบอีเมลไม่ถูกต้อง';
    if (!isEdit && !form.invite && !form.password) e.password = 'กรุณาตั้งรหัสผ่าน หรือเลือกส่งอีเมลเชิญ';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = () => {
    if (!validate()) return;
    onSubmit({ ...form });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display">
            {isEdit ? <UserCog className="h-5 w-5 text-primary" /> : <UserPlus className="h-5 w-5 text-primary" />}
            {isEdit ? 'แก้ไขผู้ใช้งาน' : 'เพิ่มผู้ใช้งานใหม่'}
          </DialogTitle>
          <DialogDescription>
            {isEdit ? 'ปรับปรุงข้อมูล บทบาท และสถานะของผู้ใช้งาน' : 'เพิ่มสมาชิกใหม่เข้าสู่องค์กร พร้อมส่งคำเชิญหรือตั้งรหัสผ่าน'}
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-2">
          <div className="grid gap-2">
            <Label htmlFor="uf-name">ชื่อ-นามสกุล</Label>
            <Input id="uf-name" className="rounded-xl" value={form.name} onChange={(e) => setForm((s) => ({ ...s, name: e.target.value }))} placeholder="เช่น สมชาย ใจดี" />
            {errors.name && <p className="text-xs text-destructive">{errors.name}</p>}
          </div>
          <div className="grid gap-2">
            <Label htmlFor="uf-email">อีเมล</Label>
            <Input id="uf-email" type="email" className="rounded-xl" value={form.email} onChange={(e) => setForm((s) => ({ ...s, email: e.target.value }))} placeholder="name@company.co.th" />
            {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
          </div>
          <div className="grid gap-2">
            <Label>บทบาท</Label>
            <Select value={form.role} onValueChange={(v) => setForm((s) => ({ ...s, role: v }))}>
              <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((r) => (
                  <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {isEdit ? (
            <div className="grid gap-2">
              <Label>สถานะ</Label>
              <Select value={form.status} onValueChange={(v) => setForm((s) => ({ ...s, status: v }))}>
                <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="ใช้งาน">ใช้งาน</SelectItem>
                  <SelectItem value="ระงับ">ระงับ</SelectItem>
                  <SelectItem value="รอเชิญ">รอเชิญ</SelectItem>
                </SelectContent>
              </Select>
            </div>
          ) : (
            <div className="rounded-xl border border-border/70 p-4 space-y-3">
              <ToggleRow label="ส่งอีเมลเชิญ (Invite)" desc="ส่งลิงก์ตั้งรหัสผ่านไปยังอีเมลของผู้ใช้" checked={form.invite} onChange={(v) => setForm((s) => ({ ...s, invite: v }))} />
              {!form.invite && (
                <div className="grid gap-2">
                  <Label htmlFor="uf-pw">ตั้งรหัสผ่าน</Label>
                  <Input id="uf-pw" type="password" className="rounded-xl" value={form.password} onChange={(e) => setForm((s) => ({ ...s, password: e.target.value }))} placeholder="อย่างน้อย 10 ตัวอักษร" />
                  {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
                </div>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" className="rounded-xl" onClick={() => onOpenChange(false)}>ยกเลิก</Button>
          <Button className="rounded-xl" onClick={submit}>{isEdit ? 'บันทึกการแก้ไข' : 'เพิ่มผู้ใช้'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function UserViewDialog({ open, onOpenChange, user }) {
  if (!user) return null;
  const perms = rolePermissions[user.role] || [];
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-2xl">
        <DialogHeader>
          <DialogTitle className="font-display">รายละเอียดผู้ใช้งาน</DialogTitle>
          <DialogDescription>ข้อมูลและสิทธิ์ของ {user.name}</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-4 py-2">
          <Avatar className="h-14 w-14 border border-border">
            <AvatarFallback className="bg-primary/10 font-semibold text-primary">{user.avatar}</AvatarFallback>
          </Avatar>
          <div>
            <p className="font-display text-lg font-semibold">{user.name}</p>
            <p className="text-sm text-muted-foreground">{user.email}</p>
            <div className="mt-1.5 flex items-center gap-2">
              <RoleBadge role={user.role} />
              <StatusBadge status={user.status} />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3 py-1 text-sm">
          <div className="rounded-xl border border-border/70 p-3"><p className="text-xs text-muted-foreground">วันที่เพิ่ม</p><p className="mt-0.5 font-medium">{user.added}</p></div>
          <div className="rounded-xl border border-border/70 p-3"><p className="text-xs text-muted-foreground">เข้าสู่ระบบล่าสุด</p><p className="mt-0.5 font-medium">{user.lastLogin}</p></div>
        </div>
        <div className="py-1">
          <p className="mb-2 text-xs uppercase tracking-wide text-muted-foreground">สิทธิ์ของบทบาทนี้</p>
          <div className="flex flex-wrap gap-2">
            {perms.map((p) => (
              <span key={p} className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-2.5 py-1 text-xs text-accent-foreground">
                <Check className="h-3 w-3" /> {p}
              </span>
            ))}
          </div>
        </div>
        <DialogFooter>
          <Button className="rounded-xl" onClick={() => onOpenChange(false)}>ปิด</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function UsersTab() {
  const { toast } = useToast();
  const [list, setList] = useState(seedUsers);
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortKey, setSortKey] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogMode, setDialogMode] = useState('add');
  const [editing, setEditing] = useState(null);
  const [viewing, setViewing] = useState(null);
  const [viewOpen, setViewOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);

  const pageSize = 6;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = list.filter((u) => {
      const matchQ = !q || [u.name, u.email, u.id].some((k) => String(u[k] ?? '').toLowerCase().includes(q));
      const matchRole = roleFilter === 'all' || u.role === roleFilter;
      const matchStatus = statusFilter === 'all' || u.status === statusFilter;
      return matchQ && matchRole && matchStatus;
    });
    out = [...out].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv), 'th');
      return sortDir === 'asc' ? cmp : -cmp;
    });
    return out;
  }, [list, query, roleFilter, statusFilter, sortKey, sortDir]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const pageRows = filtered.slice((current - 1) * pageSize, current * pageSize);

  const toggleSort = (key) => {
    setSortKey(key);
    setSortDir((d) => (sortKey === key && d === 'asc' ? 'desc' : 'asc'));
  };

  const openAdd = () => { setDialogMode('add'); setEditing(null); setDialogOpen(true); };
  const openEdit = (u) => { setDialogMode('edit'); setEditing(u); setDialogOpen(true); };
  const openView = (u) => { setViewing(u); setViewOpen(true); };

  const handleSubmit = (form) => {
    if (dialogMode === 'add') {
      const id = `U-${String(list.length + 1).padStart(3, '0')}`;
      const avatar = form.name.slice(0, 2);
      const rec = { id, name: form.name, email: form.email, role: form.role, status: form.invite ? 'รอเชิญ' : 'ใช้งาน', added: new Date().toISOString().slice(0, 10), lastLogin: '-', avatar };
      setList((s) => [rec, ...s]);
      toast({ title: 'เพิ่มผู้ใช้งานแล้ว', description: form.invite ? `ส่งอีเมลเชิญไปยัง ${form.email}` : `${form.name} พร้อมใช้งาน` });
    } else if (editing) {
      setList((s) => s.map((u) => (u.id === editing.id ? { ...u, name: form.name, email: form.email, role: form.role, status: form.status } : u)));
      toast({ title: 'บันทึกการแก้ไขแล้ว', description: `อัปเดตข้อมูล ${form.name}` });
    }
  };

  const confirmDelete = () => {
    const ids = deleteTarget ? [deleteTarget.id] : selected;
    setList((s) => s.filter((u) => !ids.includes(u.id)));
    setSelected([]);
    setDeleteTarget(null);
    setBulkDeleteOpen(false);
    toast({ title: 'ลบผู้ใช้งานแล้ว', description: `${ids.length} รายการถูกลบออกจากระบบ`, variant: 'destructive' });
  };

  const resetPassword = (u) => {
    toast({ title: 'ส่งลิงก์รีเซ็ตรหัสผ่านแล้ว', description: `อีเมลส่งไปยัง ${u.email}` });
  };

  const toggleStatus = (u) => {
    const next = u.status === 'ใช้งาน' ? 'ระงับ' : 'ใช้งาน';
    setList((s) => s.map((x) => (x.id === u.id ? { ...x, status: next } : x)));
    toast({ title: next === 'ใช้งาน' ? 'เปิดใช้งานแล้ว' : 'ระงับผู้ใช้แล้ว', description: `${u.name} → ${next}` });
  };

  const bulkChangeRole = (role) => {
    setList((s) => s.map((u) => (selected.includes(u.id) ? { ...u, role } : u)));
    toast({ title: 'เปลี่ยนบทบาทแล้ว', description: `${selected.length} รายการ → ${ROLE_LABEL[role]}` });
    setSelected([]);
  };

  const bulkChangeStatus = (status) => {
    setList((s) => s.map((u) => (selected.includes(u.id) ? { ...u, status } : u)));
    toast({ title: 'เปลี่ยนสถานะแล้ว', description: `${selected.length} รายการ → ${status}` });
    setSelected([]);
  };

  const allChecked = pageRows.length > 0 && pageRows.every((r) => selected.includes(r.id));

  return (
    <div className="space-y-4">
      <Panel
        title="จัดการผู้ใช้งาน"
        subtitle={`${list.filter((u) => u.status === 'ใช้งาน').length} ใช้งาน · ${list.length} ทั้งหมด · เพิ่มได้สูงสุด ${tenant.limits.users} คน`}
        actions={
          <Button className="rounded-xl" onClick={openAdd}>
            <UserPlus className="mr-2 h-4 w-4" /> เพิ่มผู้ใช้
          </Button>
        }
      >
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input value={query} onChange={(e) => { setQuery(e.target.value); setPage(1); }} placeholder="ค้นหาชื่อ อีเมล หรือรหัส..." className="h-9 rounded-xl bg-background/70 pl-9" />
          </div>
          <Select value={roleFilter} onValueChange={(v) => { setRoleFilter(v); setPage(1); }}>
            <SelectTrigger className="h-9 w-[160px] rounded-xl"><SelectValue placeholder="บทบาท" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">ทุกบทบาท</SelectItem>
              {ROLE_OPTIONS.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
            </SelectContent>
          </Select>
          <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
            <SelectTrigger className="h-9 w-[150px] rounded-xl"><SelectValue placeholder="สถานะ" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">ทุกสถานะ</SelectItem>
              <SelectItem value="ใช้งาน">ใช้งาน</SelectItem>
              <SelectItem value="ระงับ">ระงับ</SelectItem>
              <SelectItem value="รอเชิญ">รอเชิญ</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {selected.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl border border-border/70 bg-accent/50 px-4 py-2 text-sm">
            <span className="font-medium">เลือก {selected.length} รายการ</span>
            <Select onValueChange={bulkChangeRole}>
              <SelectTrigger className="h-8 w-[150px] rounded-lg"><span className="flex items-center gap-1.5"><UserCog className="h-3.5 w-3.5" /> เปลี่ยนบทบาท</span></SelectTrigger>
              <SelectContent>
                {ROLE_OPTIONS.map((r) => <SelectItem key={r.value} value={r.value}>{r.label}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button size="sm" variant="secondary" className="h-8 rounded-lg" onClick={() => bulkChangeStatus('ใช้งาน')}>เปิดใช้งาน</Button>
            <Button size="sm" variant="secondary" className="h-8 rounded-lg" onClick={() => bulkChangeStatus('ระงับ')}>ระงับ</Button>
            <Button size="sm" variant="destructive" className="h-8 rounded-lg" onClick={() => setBulkDeleteOpen(true)}>
              <Trash2 className="mr-1.5 h-3.5 w-3.5" /> ลบ
            </Button>
            <Button size="sm" variant="ghost" className="h-8 rounded-lg" onClick={() => setSelected([])}>ล้างการเลือก</Button>
          </div>
        )}

        <div className="mt-3 overflow-x-auto rounded-xl border border-border/70">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/70 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="w-10 px-4 py-3"><Checkbox checked={allChecked} onCheckedChange={() => setSelected(allChecked ? [] : pageRows.map((r) => r.id))} aria-label="เลือกทั้งหมด" /></th>
                {[
                  ['name', 'ชื่อ'], ['email', 'อีเมล'], ['role', 'บทบาท'], ['status', 'สถานะ'], ['added', 'วันที่เพิ่ม'],
                ].map(([key, label]) => (
                  <th key={key} className="cursor-pointer whitespace-nowrap px-4 py-3 font-medium" onClick={() => toggleSort(key)}>
                    <span className="inline-flex items-center gap-1 hover:text-foreground">{label}{sortKey === key && <span className="text-primary">{sortDir === 'asc' ? '↑' : '↓'}</span>}</span>
                  </th>
                ))}
                <th className="px-4 py-3 text-right font-medium">จัดการ</th>
              </tr>
            </thead>
            <tbody>
              {pageRows.map((u) => (
                <tr key={u.id} className="border-b border-border/50 transition-colors last:border-0 hover:bg-accent/40">
                  <td className="px-4 py-3"><Checkbox checked={selected.includes(u.id)} onCheckedChange={() => setSelected((s) => s.includes(u.id) ? s.filter((x) => x !== u.id) : [...s, u.id])} aria-label={`เลือก ${u.name}`} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <Avatar className="h-8 w-8 border border-border"><AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">{u.avatar}</AvatarFallback></Avatar>
                      <div><p className="font-medium">{u.name}</p><p className="text-xs text-muted-foreground">{u.id}</p></div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">{u.email}</td>
                  <td className="px-4 py-3"><RoleBadge role={u.role} /></td>
                  <td className="px-4 py-3"><StatusBadge status={u.status} /></td>
                  <td className="px-4 py-3 text-muted-foreground">{u.added}</td>
                  <td className="px-4 py-3 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm" className="h-8 rounded-lg">จัดการ</Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>การจัดการ</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => openView(u)}><Eye className="mr-2 h-4 w-4" /> ดูรายละเอียด</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => openEdit(u)}><Pencil className="mr-2 h-4 w-4" /> แก้ไข</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => resetPassword(u)}><KeyRound className="mr-2 h-4 w-4" /> รีเซ็ตรหัสผ่าน</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => toggleStatus(u)}><RotateCcw className="mr-2 h-4 w-4" /> {u.status === 'ใช้งาน' ? 'ระงับ' : 'เปิดใช้งาน'}</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem className="text-destructive" onClick={() => setDeleteTarget(u)}><Trash2 className="mr-2 h-4 w-4" /> ลบผู้ใช้</DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
              {pageRows.length === 0 && (
                <tr><td colSpan={7} className="px-4 py-12 text-center text-sm text-muted-foreground">ไม่พบผู้ใช้ที่ตรงกับเงื่อนไข</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
          <span>แสดง {pageRows.length} จาก {filtered.length} รายการ</span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" className="h-8 rounded-lg" disabled={current <= 1} onClick={() => setPage(current - 1)}>ก่อนหน้า</Button>
            <span className="tabular-nums">{current} / {pages}</span>
            <Button variant="outline" size="sm" className="h-8 rounded-lg" disabled={current >= pages} onClick={() => setPage(current + 1)}>ถัดไป</Button>
          </div>
        </div>
      </Panel>

      <Panel title="บทบาทและสิทธิ์การใช้งาน" subtitle="ควบคุมการเข้าถึงข้อมูลระดับแถวตาม Tenant">
        <div className="grid gap-3 md:grid-cols-2">
          {roles.map((r) => (
            <div key={r.key} className="rounded-xl border border-border/70 p-4">
              <div className="flex items-center justify-between">
                <p className="flex items-center gap-2 font-medium"><ShieldCheck className="h-4 w-4 text-primary" /> {r.label}</p>
                <Badge variant="secondary" className="rounded-lg">{r.users} คน</Badge>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{r.desc}</p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {(rolePermissions[r.key] || []).map((p) => (
                  <span key={p} className="inline-flex items-center gap-1 rounded-md bg-accent px-2 py-0.5 text-[11px] text-accent-foreground"><Check className="h-2.5 w-2.5" /> {p}</span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Panel>

      <UserFormDialog open={dialogOpen} onOpenChange={setDialogOpen} mode={dialogMode} initial={editing} onSubmit={handleSubmit} />
      <UserViewDialog open={viewOpen} onOpenChange={setViewOpen} user={viewing} />

      <AlertDialog open={!!deleteTarget} onOpenChange={(o) => !o && setDeleteTarget(null)}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-destructive" /> ยืนยันการลบผู้ใช้</AlertDialogTitle>
            <AlertDialogDescription>คุณกำลังจะลบ <b>{deleteTarget?.name}</b> ออกจากระบบ การกระทำนี้ไม่สามารถย้อนกลับได้</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">ยกเลิก</AlertDialogCancel>
            <AlertDialogAction className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={confirmDelete}>ลบ</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={bulkDeleteOpen} onOpenChange={setBulkDeleteOpen}>
        <AlertDialogContent className="rounded-2xl">
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-destructive" /> ลบผู้ใช้หลายคน</AlertDialogTitle>
            <AlertDialogDescription>คุณกำลังจะลบผู้ใช้ <b>{selected.length}</b> รายการ การกระทำนี้ไม่สามารถย้อนกลับได้</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl">ยกเลิก</AlertDialogCancel>
            <AlertDialogAction className="rounded-xl bg-destructive text-destructive-foreground hover:bg-destructive/90" onClick={confirmDelete}>ลบทั้งหมด</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Section 2 — Company / Theme / Credit / Notifications / Email / LINE / PromptPay / Billing
 * ------------------------------------------------------------------------- */

function CompanyTab() {
  const { toast } = useToast();
  const [company, setCompany] = useState({
    name: tenant.name, address: '999 ถนนเพชรบุรี แขวงบางกะปิ เขตห้วยขวาง กรุงเทพฯ 10310',
    phone: '02-123-4567', email: 'info@siamwasadu.co.th', website: 'www.siamwasadu.co.th',
    country: 'ประเทศไทย', region: 'กรุงเทพมหานคร',
  });
  const [colors, setColors] = useState({ primary: '#0F766E', success: '#16A34A', warning: '#F59E0B', danger: '#DC2626' });
  const [credit, setCredit] = useState({ term: 30, limit: 500000 });
  const [rules, setRules] = useState(creditRuleTemplates);

  const toggleRule = (id) => setRules((s) => s.map((r) => (r.id === id ? { ...r, active: !r.active } : r)));

  const saveCompany = () => toast({ title: 'บันทึกข้อมูลบริษัทแล้ว', description: 'ข้อมูลองค์กรได้รับการอัปเดต' });
  const saveColors = () => toast({ title: 'บันทึกธีมสีแล้ว', description: 'สีของระบบได้รับการอัปเดต' });
  const saveCredit = () => toast({ title: 'บันทึกการตั้งค่าเครดิตแล้ว' });

  return (
    <div className="space-y-4">
      <Panel title="ข้อมูลบริษัท" subtitle="ข้อมูลองค์กรที่แสดงบนเอกสารและหน้าจอ">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="c-name">ชื่อบริษัท</Label>
            <Input id="c-name" className="rounded-xl" value={company.name} onChange={(e) => setCompany((s) => ({ ...s, name: e.target.value }))} />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="c-addr">ที่อยู่</Label>
            <Textarea id="c-addr" rows={2} className="rounded-xl" value={company.address} onChange={(e) => setCompany((s) => ({ ...s, address: e.target.value }))} />
          </div>
          <div className="grid gap-2"><Label htmlFor="c-phone">เบอร์โทรศัพท์</Label><Input id="c-phone" className="rounded-xl" value={company.phone} onChange={(e) => setCompany((s) => ({ ...s, phone: e.target.value }))} /></div>
          <div className="grid gap-2"><Label htmlFor="c-email">อีเมล</Label><Input id="c-email" className="rounded-xl" value={company.email} onChange={(e) => setCompany((s) => ({ ...s, email: e.target.value }))} /></div>
          <div className="grid gap-2"><Label htmlFor="c-web">เว็บไซต์</Label><Input id="c-web" className="rounded-xl" value={company.website} onChange={(e) => setCompany((s) => ({ ...s, website: e.target.value }))} /></div>
          <div className="grid gap-2"><Label htmlFor="c-country">ประเทศ</Label><Input id="c-country" className="rounded-xl" value={company.country} onChange={(e) => setCompany((s) => ({ ...s, country: e.target.value }))} /></div>
          <div className="grid gap-2"><Label htmlFor="c-region">ภูมิภาค</Label><Input id="c-region" className="rounded-xl" value={company.region} onChange={(e) => setCompany((s) => ({ ...s, region: e.target.value }))} /></div>
          <div className="grid gap-2">
            <Label htmlFor="c-logo">โลโก้บริษัท</Label>
            <div className="flex items-center gap-3">
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-primary/10 font-display text-lg font-bold text-primary">สว</span>
              <Input id="c-logo" type="file" className="rounded-xl" />
            </div>
          </div>
        </div>
        <Button className="mt-5 rounded-xl" onClick={saveCompany}>บันทึกข้อมูลบริษัท</Button>
      </Panel>

      <Panel title="ตั้งค่าสีและธีม" subtitle="ปรับสีหลักของระบบและโหมดการแสดงผล">
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <ColorField id="col-primary" label="Primary Color" value={colors.primary} onChange={(v) => setColors((s) => ({ ...s, primary: v }))} />
          <ColorField id="col-success" label="Success Color" value={colors.success} onChange={(v) => setColors((s) => ({ ...s, success: v }))} />
          <ColorField id="col-warning" label="Warning Color" value={colors.warning} onChange={(v) => setColors((s) => ({ ...s, warning: v }))} />
          <ColorField id="col-danger" label="Danger Color" value={colors.danger} onChange={(v) => setColors((s) => ({ ...s, danger: v }))} />
        </div>
        <Button className="mt-5 rounded-xl" onClick={saveColors}>บันทึกธีมสี</Button>
      </Panel>

      <Panel title="ตั้งค่าเครดิต" subtitle="ค่าเริ่มต้นสำหรับลูกค้าใหม่และเทมเพลตกฎเครดิต">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="cr-term">Default Credit Term (วัน)</Label>
            <Input id="cr-term" type="number" className="rounded-xl" value={credit.term} onChange={(e) => setCredit((s) => ({ ...s, term: Number(e.target.value) }))} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="cr-limit">Default Credit Limit (฿)</Label>
            <Input id="cr-limit" type="number" className="rounded-xl" value={credit.limit} onChange={(e) => setCredit((s) => ({ ...s, limit: Number(e.target.value) }))} />
          </div>
        </div>
        <p className="mt-5 mb-2 text-xs uppercase tracking-wide text-muted-foreground">Credit Rule Templates</p>
        <div className="space-y-2">
          {rules.map((r) => (
            <div key={r.id} className="flex items-center justify-between gap-4 rounded-xl border border-border/70 p-3">
              <div><p className="text-sm font-medium">{r.name}</p><p className="text-xs text-muted-foreground">{r.desc}</p></div>
              <Switch checked={r.active} onCheckedChange={() => toggleRule(r.id)} aria-label={r.name} />
            </div>
          ))}
        </div>
        <Button className="mt-5 rounded-xl" onClick={saveCredit}>บันทึกการตั้งค่าเครดิต</Button>
      </Panel>
    </div>
  );
}

function NotificationsTab() {
  const { toast } = useToast();
  const [channels, setChannels] = useState({ line: true, email: true, sms: false, mfa: true, dunning: true });
  const [schedule, setSchedule] = useState({ d7: true, dday: true, d7plus: true, d15: true });

  const save = () => toast({ title: 'บันทึกการตั้งค่าการแจ้งเตือนแล้ว' });

  return (
    <div className="space-y-4">
      <Panel title="ช่องทางการแจ้งเตือน" subtitle="เปิด/ปิดช่องทางที่ระบบใช้ส่งการแจ้งเตือน">
        <div className="space-y-3">
          <ToggleRow label="LINE Official Account" desc="ส่งการแจ้งเตือนผ่าน LINE Messaging API" checked={channels.line} onChange={(v) => setChannels((s) => ({ ...s, line: v }))} />
          <ToggleRow label="อีเมลองค์กร (SMTP)" desc="ส่งใบแจ้งหนี้และ Statement" checked={channels.email} onChange={(v) => setChannels((s) => ({ ...s, email: v }))} />
          <ToggleRow label="SMS" desc="เตรียมรองรับในอนาคต" checked={channels.sms} disabled onChange={(v) => setChannels((s) => ({ ...s, sms: v }))} />
          <ToggleRow label="บังคับยืนยันตัวตนสองชั้น (MFA)" desc="เพิ่มความปลอดภัยสำหรับผู้ใช้ทุกคน" checked={channels.mfa} onChange={(v) => setChannels((s) => ({ ...s, mfa: v }))} />
        </div>
      </Panel>

      <Panel title="ตารางทวงหนี้อัตโนมัติ (Dunning Schedule)" subtitle="กำหนดขั้นตอนการทวงถามอัตโนมัติ">
        <div className="space-y-3">
          <ToggleRow label="D-7 แจ้งเตือนล่วงหน้า" desc="แจ้งลูกค้าก่อนครบกำหนด 7 วัน" checked={schedule.d7} onChange={(v) => setSchedule((s) => ({ ...s, d7: v }))} />
          <ToggleRow label="D-Day ส่งใบแจ้งหนี้" desc="ส่งใบแจ้งหนี้พร้อม PromptPay QR" checked={schedule.dday} onChange={(v) => setSchedule((s) => ({ ...s, dday: v }))} />
          <ToggleRow label="D+7 ติดตามครั้งที่ 1" desc="ทวงถามอย่างสุภาพพร้อมยอดค้าง" checked={schedule.d7plus} onChange={(v) => setSchedule((s) => ({ ...s, d7plus: v }))} />
          <ToggleRow label="D+15 ล็อกเครดิตอัตโนมัติ" desc="ระงับการเปิดออเดอร์ใหม่ทันที" checked={schedule.d15} onChange={(v) => setSchedule((s) => ({ ...s, d15: v }))} />
        </div>
        <Button className="mt-5 rounded-xl" onClick={save}>บันทึกตารางทวงหนี้</Button>
      </Panel>

      <Panel title="เทมเพลตการทวงถาม" subtitle="ใช้ตัวแปร {{customer_name}} {{amount}} {{due_date}} {{invoice_no}}">
        <div className="grid gap-4">
          {[
            ['D-7 แจ้งเตือนล่วงหน้า', 'เรียน {{customer_name}} ใบแจ้งหนี้ {{invoice_no}} ยอด {{amount}} จะครบกำหนดวันที่ {{due_date}} ขอบคุณที่ใช้บริการค่ะ'],
            ['D+7 ติดตามการชำระ', 'เรียน {{customer_name}} ใบแจ้งหนี้ {{invoice_no}} เกินกำหนดชำระแล้ว ยอดคงค้าง {{amount}} รบกวนตรวจสอบด้วยค่ะ'],
            ['D+15 แจ้งระงับเครดิต', 'เรียน {{customer_name}} เนื่องจากค้างชำระเกิน 15 วัน ทางบริษัทขอระงับเครดิตชั่วคราว ยอด {{amount}}'],
          ].map(([t, body]) => (
            <div key={t} className="grid gap-2">
              <Label>{t}</Label>
              <Textarea defaultValue={body} rows={3} className="rounded-xl" />
            </div>
          ))}
        </div>
        <Button className="mt-4 rounded-xl" onClick={() => toast({ title: 'บันทึกเทมเพลตแล้ว' })}>บันทึกเทมเพลต</Button>
      </Panel>
    </div>
  );
}

function EmailTab() {
  const { toast } = useToast();
  const [cfg, setCfg] = useState({ server: 'smtp.siamwasadu.co.th', port: 587, email: 'noreply@siamwasadu.co.th', user: 'noreply@siamwasadu.co.th', secure: true });
  const [testing, setTesting] = useState(false);

  const test = () => {
    setTesting(true);
    setTimeout(() => { setTesting(false); toast({ title: 'ทดสอบการเชื่อมต่อสำเร็จ', description: `SMTP ${cfg.server}:${cfg.port} ตอบกลับปกติ` }); }, 1200);
  };

  return (
    <Panel title="ตั้งค่าอีเมล (SMTP)" subtitle="กำหนดเซิร์ฟเวอร์สำหรับส่งใบแจ้งหนี้และการแจ้งเตือน">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2"><Label htmlFor="smtp-server">SMTP Server</Label><Input id="smtp-server" className="rounded-xl" value={cfg.server} onChange={(e) => setCfg((s) => ({ ...s, server: e.target.value }))} /></div>
        <div className="grid gap-2"><Label htmlFor="smtp-port">Port</Label><Input id="smtp-port" type="number" className="rounded-xl" value={cfg.port} onChange={(e) => setCfg((s) => ({ ...s, port: Number(e.target.value) }))} /></div>
        <div className="grid gap-2"><Label htmlFor="smtp-email">Email Address</Label><Input id="smtp-email" className="rounded-xl" value={cfg.email} onChange={(e) => setCfg((s) => ({ ...s, email: e.target.value }))} /></div>
        <div className="grid gap-2"><Label htmlFor="smtp-user">Username</Label><Input id="smtp-user" className="rounded-xl" value={cfg.user} onChange={(e) => setCfg((s) => ({ ...s, user: e.target.value }))} /></div>
        <div className="grid gap-2"><Label htmlFor="smtp-pw">Password</Label><Input id="smtp-pw" type="password" className="rounded-xl" placeholder="••••••••" /></div>
        <div className="flex items-end"><ToggleRow label="เข้ารหัส TLS/SSL" desc="ใช้การเชื่อมต่อแบบเข้ารหัส" checked={cfg.secure} onChange={(v) => setCfg((s) => ({ ...s, secure: v }))} /></div>
      </div>
      <div className="mt-4 grid gap-2">
        <Label htmlFor="smtp-tpl">Email Template (Header)</Label>
        <Textarea id="smtp-tpl" rows={3} className="rounded-xl" defaultValue="บริษัท สยามวัสดุ กรุ๊ป จำกัด — เอกสารจากระบบ GO-CREDIT" />
      </div>
      <div className="mt-5 flex gap-2">
        <Button className="rounded-xl" onClick={() => toast({ title: 'บันทึกการตั้งค่าอีเมลแล้ว' })}>บันทึก</Button>
        <Button variant="outline" className="rounded-xl" disabled={testing} onClick={test}>{testing ? 'กำลังทดสอบ...' : 'ทดสอบการเชื่อมต่อ'}</Button>
      </div>
    </Panel>
  );
}

function LineTab() {
  const { toast } = useToast();
  const [cfg, setCfg] = useState({ channelId: '1656123456', channelSecret: '', botToken: '', liffId: '1656123456-AbCdEfGh' });
  const [testing, setTesting] = useState(false);

  const test = () => {
    setTesting(true);
    setTimeout(() => { setTesting(false); toast({ title: 'ทดสอบ LINE Bot สำเร็จ', description: 'ส่งข้อความทดสอบไปยัง Official Account แล้ว' }); }, 1200);
  };

  return (
    <Panel title="ตั้งค่า LINE" subtitle="เชื่อมต่อ LINE Messaging API และ LIFF สำหรับพอร์ทัลลูกค้า">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2"><Label htmlFor="line-id">LINE Channel ID</Label><Input id="line-id" className="rounded-xl" value={cfg.channelId} onChange={(e) => setCfg((s) => ({ ...s, channelId: e.target.value }))} /></div>
        <div className="grid gap-2"><Label htmlFor="line-liff">LIFF ID</Label><Input id="line-liff" className="rounded-xl" value={cfg.liffId} onChange={(e) => setCfg((s) => ({ ...s, liffId: e.target.value }))} /></div>
        <div className="grid gap-2"><Label htmlFor="line-secret">Channel Secret</Label><Input id="line-secret" type="password" className="rounded-xl" placeholder="••••••••" value={cfg.channelSecret} onChange={(e) => setCfg((s) => ({ ...s, channelSecret: e.target.value }))} /></div>
        <div className="grid gap-2"><Label htmlFor="line-token">Bot Access Token</Label><Input id="line-token" type="password" className="rounded-xl" placeholder="••••••••" value={cfg.botToken} onChange={(e) => setCfg((s) => ({ ...s, botToken: e.target.value }))} /></div>
      </div>
      <div className="mt-5 flex gap-2">
        <Button className="rounded-xl" onClick={() => toast({ title: 'บันทึกการตั้งค่า LINE แล้ว' })}>บันทึก</Button>
        <Button variant="outline" className="rounded-xl" disabled={testing} onClick={test}>{testing ? 'กำลังทดสอบ...' : 'ทดสอบ Bot'}</Button>
      </div>
    </Panel>
  );
}

function PromptPayTab() {
  const { toast } = useToast();
  const [cfg, setCfg] = useState({ id: '0-1055-38000-12-3', name: 'บริษัท สยามวัสดุ กรุ๊ป จำกัด', static: true, amount: true });

  return (
    <Panel title="ตั้งค่า PromptPay" subtitle="กำหนดหมายเลขพร้อมเพย์สำหรับสร้าง QR Code รับเงิน">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="grid gap-2"><Label htmlFor="pp-id">PromptPay ID (เลขบัตร/โทรศัพท์)</Label><Input id="pp-id" className="rounded-xl" value={cfg.id} onChange={(e) => setCfg((s) => ({ ...s, id: e.target.value }))} /></div>
        <div className="grid gap-2"><Label htmlFor="pp-name">ชื่อบัญชี</Label><Input id="pp-name" className="rounded-xl" value={cfg.name} onChange={(e) => setCfg((s) => ({ ...s, name: e.target.value }))} /></div>
      </div>
      <div className="mt-4 space-y-3">
        <ToggleRow label="Static QR (ไม่ระบุยอด)" desc="ลูกค้ากรอกยอดเอง ใช้สำหรับเอกสารทั่วไป" checked={cfg.static} onChange={(v) => setCfg((s) => ({ ...s, static: v }))} />
        <ToggleRow label="Embed ยอดใน QR (Dynamic)" desc="ฝังยอดค้างชำระลงใน QR Code โดยอัตโนมัติ" checked={cfg.amount} onChange={(v) => setCfg((s) => ({ ...s, amount: v }))} />
      </div>
      <div className="mt-5 flex items-center gap-4">
        <Button className="rounded-xl" onClick={() => toast({ title: 'บันทึกการตั้งค่า PromptPay แล้ว' })}>บันทึก</Button>
        <div className="grid h-24 w-24 place-items-center rounded-xl border border-border/70 bg-muted/40 text-xs text-muted-foreground">ตัวอย่าง QR</div>
      </div>
    </Panel>
  );
}

function BillingTab() {
  const { toast } = useToast();
  const [cycle, setCycle] = useState('monthly');
  const [method, setMethod] = useState('promptpay');
  const [inv, setInv] = useState({ prefix: 'INV-', start: 24060001, email: true, attach: true });

  return (
    <div className="space-y-4">
      <Panel title="แพ็กเกจและการสมัครรับข้อมูล" subtitle={`แพ็กเกจปัจจุบัน: ${tenant.plan}`}>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2">
            <Label>Subscription Plan</Label>
            <Select defaultValue={tenant.plan.toLowerCase()}>
              <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                {plans.map((p) => <SelectItem key={p.name} value={p.name.toLowerCase()}>{p.name} — ฿{p.price.toLocaleString('th-TH')}/เดือน</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Billing Cycle</Label>
            <Select value={cycle} onValueChange={setCycle}>
              <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">รายเดือน</SelectItem>
                <SelectItem value="yearly">รายปี (ลด 15%)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>Payment Method</Label>
            <Select value={method} onValueChange={setMethod}>
              <SelectTrigger className="rounded-xl"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="promptpay">PromptPay / QR</SelectItem>
                <SelectItem value="card">บัตรเครดิต</SelectItem>
                <SelectItem value="transfer">โอนเงิน</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-2">
            <Label>วันครบกำหนดชำระ</Label>
            <Input className="rounded-xl" defaultValue="ทุกวันที่ 1 ของเดือน" />
          </div>
        </div>
        <Button className="mt-5 rounded-xl" onClick={() => toast({ title: 'บันทึกการตั้งค่าการเรียกเก็บเงินแล้ว' })}>บันทึก</Button>
      </Panel>

      <Panel title="ตั้งค่าใบแจ้งหนี้" subtitle="รูปแบบเลขที่เอกสารและการส่งใบกำกับภาษี">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="grid gap-2"><Label htmlFor="inv-prefix">Prefix เลขที่ใบแจ้งหนี้</Label><Input id="inv-prefix" className="rounded-xl" value={inv.prefix} onChange={(e) => setInv((s) => ({ ...s, prefix: e.target.value }))} /></div>
          <div className="grid gap-2"><Label htmlFor="inv-start">เลขที่เริ่มต้นถัดไป</Label><Input id="inv-start" type="number" className="rounded-xl" value={inv.start} onChange={(e) => setInv((s) => ({ ...s, start: Number(e.target.value) }))} /></div>
        </div>
        <div className="mt-4 space-y-3">
          <ToggleRow label="ส่งใบแจ้งหนี้ทางอีเมลอัตโนมัติ" desc="ส่งเมื่อออกใบแจ้งหนี้ใหม่" checked={inv.email} onChange={(v) => setInv((s) => ({ ...s, email: v }))} />
          <ToggleRow label="แนบ PDF เสมอ" desc="แนบไฟล์ PDF ในอีเมลทุกครั้ง" checked={inv.attach} onChange={(v) => setInv((s) => ({ ...s, attach: v }))} />
        </div>
        <Button className="mt-5 rounded-xl" onClick={() => toast({ title: 'บันทึกการตั้งค่าใบแจ้งหนี้แล้ว' })}>บันทึก</Button>
      </Panel>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Section 3 — Audit & Activity
 * ------------------------------------------------------------------------- */

function AuditTab() {
  const [tab, setTab] = useState('activity');
  const [aQuery, setAQuery] = useState('');
  const [lQuery, setLQuery] = useState('');
  const [aPage, setAPage] = useState(1);
  const [lPage, setLPage] = useState(1);
  const pageSize = 6;

  const aFiltered = useMemo(() => {
    const q = aQuery.trim().toLowerCase();
    return !q ? auditLog : auditLog.filter((r) => ['user', 'action', 'entity', 'ip'].some((k) => String(r[k]).toLowerCase().includes(q)));
  }, [aQuery]);
  const lFiltered = useMemo(() => {
    const q = lQuery.trim().toLowerCase();
    return !q ? loginHistory : loginHistory.filter((r) => ['user', 'ip', 'device', 'status'].some((k) => String(r[k]).toLowerCase().includes(q)));
  }, [lQuery]);

  const aPages = Math.max(1, Math.ceil(aFiltered.length / pageSize));
  const lPages = Math.max(1, Math.ceil(lFiltered.length / pageSize));
  const aRows = aFiltered.slice((aPage - 1) * pageSize, aPage * pageSize);
  const lRows = lFiltered.slice((lPage - 1) * pageSize, lPage * pageSize);

  return (
    <div className="space-y-4">
      <Tabs value={tab} onValueChange={(v) => { setTab(v); setAPage(1); setLPage(1); }}>
        <TabsList className="rounded-xl">
          <TabsTrigger value="activity" className="rounded-lg">Activity Log</TabsTrigger>
          <TabsTrigger value="login" className="rounded-lg">Login History</TabsTrigger>
        </TabsList>

        <TabsContent value="activity" className="mt-4">
          <Panel title="Activity Log" subtitle="บันทึกทุกการกระทำในระบบ พร้อมผู้ใช้ เวลา IP ค่าเดิมและค่าใหม่">
            <div className="relative mb-3 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={aQuery} onChange={(e) => { setAQuery(e.target.value); setAPage(1); }} placeholder="ค้นหาผู้ใช้ การกระทำ IP..." className="h-9 rounded-xl bg-background/70 pl-9" />
            </div>
            <div className="overflow-x-auto rounded-xl border border-border/70">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border/70 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">เวลา</th><th className="px-4 py-3 font-medium">ผู้ใช้</th><th className="px-4 py-3 font-medium">การกระทำ</th><th className="px-4 py-3 font-medium">รายการ</th><th className="px-4 py-3 font-medium">IP</th><th className="px-4 py-3 font-medium">ค่าเดิม → ค่าใหม่</th>
                </tr></thead>
                <tbody>
                  {aRows.map((r) => (
                    <tr key={r.id} className="border-b border-border/50 last:border-0 hover:bg-accent/40">
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{r.time}</td>
                      <td className="px-4 py-3 font-medium">{r.user}</td>
                      <td className="px-4 py-3"><span className="rounded-lg bg-muted px-2 py-1 font-mono text-xs">{r.action}</span></td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{r.entity}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{r.ip}</td>
                      <td className="px-4 py-3 text-xs"><span className="text-muted-foreground">{r.before}</span> → <span className="font-medium">{r.after}</span></td>
                    </tr>
                  ))}
                  {aRows.length === 0 && <tr><td colSpan={6} className="px-4 py-10 text-center text-sm text-muted-foreground">ไม่พบบันทึกที่ตรงกับเงื่อนไข</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
              <span>แสดง {aRows.length} จาก {aFiltered.length} รายการ</span>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="h-8 rounded-lg" disabled={aPage <= 1} onClick={() => setAPage(aPage - 1)}>ก่อนหน้า</Button>
                <span className="tabular-nums">{aPage} / {aPages}</span>
                <Button variant="outline" size="sm" className="h-8 rounded-lg" disabled={aPage >= aPages} onClick={() => setAPage(aPage + 1)}>ถัดไป</Button>
              </div>
            </div>
          </Panel>
        </TabsContent>

        <TabsContent value="login" className="mt-4">
          <Panel title="Login History" subtitle="ประวัติการเข้าสู่ระบบของผู้ใช้งานทุกคน">
            <div className="relative mb-3 max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={lQuery} onChange={(e) => { setLQuery(e.target.value); setLPage(1); }} placeholder="ค้นหาผู้ใช้ IP อุปกรณ์..." className="h-9 rounded-xl bg-background/70 pl-9" />
            </div>
            <div className="overflow-x-auto rounded-xl border border-border/70">
              <table className="w-full text-sm">
                <thead><tr className="border-b border-border/70 bg-muted/40 text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="px-4 py-3 font-medium">ผู้ใช้</th><th className="px-4 py-3 font-medium">วันเวลา</th><th className="px-4 py-3 font-medium">IP Address</th><th className="px-4 py-3 font-medium">อุปกรณ์</th><th className="px-4 py-3 font-medium">สถานะ</th>
                </tr></thead>
                <tbody>
                  {lRows.map((r) => (
                    <tr key={r.id} className="border-b border-border/50 last:border-0 hover:bg-accent/40">
                      <td className="px-4 py-3 font-medium">{r.user}</td>
                      <td className="whitespace-nowrap px-4 py-3 text-muted-foreground">{r.time}</td>
                      <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{r.ip}</td>
                      <td className="px-4 py-3 text-muted-foreground">{r.device}</td>
                      <td className="px-4 py-3"><StatusBadge status={r.status} /></td>
                    </tr>
                  ))}
                  {lRows.length === 0 && <tr><td colSpan={5} className="px-4 py-10 text-center text-sm text-muted-foreground">ไม่พบประวัติที่ตรงกับเงื่อนไข</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="mt-3 flex items-center justify-between text-sm text-muted-foreground">
              <span>แสดง {lRows.length} จาก {lFiltered.length} รายการ</span>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" className="h-8 rounded-lg" disabled={lPage <= 1} onClick={() => setLPage(lPage - 1)}>ก่อนหน้า</Button>
                <span className="tabular-nums">{lPage} / {lPages}</span>
                <Button variant="outline" size="sm" className="h-8 rounded-lg" disabled={lPage >= lPages} onClick={() => setLPage(lPage + 1)}>ถัดไป</Button>
              </div>
            </div>
          </Panel>
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ----------------------------------------------------------------------------
 * Settings page shell
 * ------------------------------------------------------------------------- */

export function SettingsPage() {
  return (
    <AppLayout title="ตั้งค่าองค์กร" description="จัดการผู้ใช้งาน ข้อมูลบริษัท การแจ้งเตือน อีเมล LINE PromptPay การเรียกเก็บเงิน และบันทึกการตรวจสอบ" breadcrumb={['ตั้งค่า']}>
      <Helmet>
        <title>ตั้งค่าองค์กร | GO-CREDIT</title>
        <meta name="description" content="จัดการผู้ใช้งาน บทบาท ข้อมูลบริษัท ธีมสี การแจ้งเตือน อีเมล LINE PromptPay การเรียกเก็บเงิน และบันทึกการตรวจสอบ" />
      </Helmet>

      <Tabs defaultValue="users">
        <TabsList className="flex flex-wrap gap-1 rounded-xl">
          <TabsTrigger value="users" className="rounded-lg">ผู้ใช้งาน</TabsTrigger>
          <TabsTrigger value="company" className="rounded-lg">บริษัท</TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-lg">การแจ้งเตือน</TabsTrigger>
          <TabsTrigger value="email" className="rounded-lg">อีเมล</TabsTrigger>
          <TabsTrigger value="line" className="rounded-lg">LINE</TabsTrigger>
          <TabsTrigger value="promptpay" className="rounded-lg">PromptPay</TabsTrigger>
          <TabsTrigger value="billing" className="rounded-lg">การเรียกเก็บเงิน</TabsTrigger>
          <TabsTrigger value="audit" className="rounded-lg">ตรวจสอบ</TabsTrigger>
        </TabsList>

        <TabsContent value="users" className="mt-4"><UsersTab /></TabsContent>
        <TabsContent value="company" className="mt-4"><CompanyTab /></TabsContent>
        <TabsContent value="notifications" className="mt-4"><NotificationsTab /></TabsContent>
        <TabsContent value="email" className="mt-4"><EmailTab /></TabsContent>
        <TabsContent value="line" className="mt-4"><LineTab /></TabsContent>
        <TabsContent value="promptpay" className="mt-4"><PromptPayTab /></TabsContent>
        <TabsContent value="billing" className="mt-4"><BillingTab /></TabsContent>
        <TabsContent value="audit" className="mt-4"><AuditTab /></TabsContent>
      </Tabs>
    </AppLayout>
  );
}
