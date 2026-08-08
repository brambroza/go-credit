import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  Clock,
  Database,
  Globe,
  KeyRound,
  Link2,
  Link2Off,
  Loader2,
  MessageSquare,
  Plug,
  RefreshCcw,
  Search,
  Server,
  Settings2,
  Smartphone,
  Webhook,
  X,
  Zap,
} from 'lucide-react';
import AppLayout from '@/components/app/AppLayout';
import { Panel, StatCard, StatusPill } from '@/components/app/Primitives';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

/* ------------------------------------------------------------------ */
/*  Plugin / Connector Architecture                                    */
/*  Each entry is a self-contained connector definition. Add a new     */
/*  integration by appending one object to INTEGRATIONS — no other     */
/*  code changes required.                                             */
/* ------------------------------------------------------------------ */

const CATEGORIES = [
  { id: 'all', label: 'ทั้งหมด' },
  { id: 'notification', label: 'การแจ้งเตือน' },
  { id: 'payment', label: 'การชำระเงิน' },
  { id: 'erp', label: 'ERP / บัญชี' },
  { id: 'platform', label: 'แพลตฟอร์ม' },
];

const INTEGRATIONS = [
  {
    id: 'line-messaging',
    name: 'LINE Messaging API',
    category: 'notification',
    categoryLabel: 'การแจ้งเตือน',
    icon: MessageSquare,
    color: 'text-[#06C755]',
    description: 'ส่งข้อความทวงหนี้อัตโนมัติผ่าน LINE Official Account พร้อมเปิดอ่านสูงถึง 92%',
    capabilities: ['Push Message', 'Multicast', 'Reply Message', 'Rich Menu'],
    docs: 'https://developers.line.biz',
    fields: [
      { key: 'channelAccessToken', label: 'Channel Access Token', type: 'password', required: true, placeholder: ' long-lived token' },
      { key: 'channelSecret', label: 'Channel Secret', type: 'password', required: true, placeholder: 'channel secret' },
      { key: 'botBasicId', label: 'Bot Basic ID', type: 'text', placeholder: '@gocredit' },
    ],
  },
  {
    id: 'line-liff',
    name: 'LINE LIFF',
    category: 'notification',
    categoryLabel: 'พอร์ทัลลูกค้า',
    icon: Smartphone,
    color: 'text-[#06C755]',
    description: 'พอร์ทัลลูกค้าบน LINE สำหรับดูยอดค้างและชำระเงินผ่านหน้า LIFF ในแอป',
    capabilities: ['LIFF Browser', 'Login', 'Payment Redirect'],
    docs: 'https://developers.line.biz/liff/',
    fields: [
      { key: 'liffId', label: 'LIFF ID', type: 'text', required: true, placeholder: '1234567890-AbCdEfGh' },
      { key: 'endpointUrl', label: 'Endpoint URL', type: 'text', placeholder: 'https://flow.credit/liff' },
    ],
  },
  {
    id: 'promptpay',
    name: 'PromptPay QR',
    category: 'payment',
    categoryLabel: 'การชำระเงิน',
    icon: Zap,
    color: 'text-primary',
    description: 'สร้าง QR Code พร้อมเพย์สำหรับรับชำระใบแจ้งหนี้แบบทันที รองรับ e-Payment',
    capabilities: ['Generate QR', 'Tag 30 / Tag 29', 'Cross Bank', 'Slip OCR'],
    docs: 'https://www.bot.or.th',
    fields: [
      { key: 'promptPayId', label: 'PromptPay ID (เลขบัตร/โทรศัพท์)', type: 'text', required: true, placeholder: '0812345678' },
      { key: 'merchantName', label: 'ชื่อร้านค้า', type: 'text', placeholder: 'บริษัท ฟลโครเครดิต จำกัด' },
      { key: 'apiSecret', label: 'API Secret', type: 'password', placeholder: 'สำหรับตรวจสอบสลิป' },
    ],
  },
  {
    id: 'flowaccount',
    name: 'FlowAccount',
    category: 'erp',
    categoryLabel: 'บัญชี',
    icon: Database,
    color: 'text-primary',
    description: 'ซิงค์ใบแจ้งหนี้และรายการรับชำระเข้า FlowAccount อัตโนมัติ สองทางแบบเรียลไทม์',
    capabilities: ['Sync Invoices', 'Sync Payments', 'Chart of Accounts', 'Tax Mapping'],
    docs: 'https://www.flowaccount.com',
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', required: true, placeholder: 'flowaccount api key' },
      { key: 'apiSecret', label: 'API Secret', type: 'password', required: true },
      { key: 'companyId', label: 'Company ID', type: 'text', placeholder: 'comp_xxxxx' },
      { key: 'sandbox', label: 'โหมดทดสอบ (Sandbox)', type: 'switch' },
    ],
  },
  {
    id: 'peak',
    name: 'PEAK',
    category: 'erp',
    categoryLabel: 'บัญชี',
    icon: Database,
    color: 'text-primary',
    description: 'เชื่อมต่อ PEAK Accounting เพื่อนำเข้าลูกค้าและซิงค์รายการบัญชี',
    capabilities: ['Import Customers', 'Sync Journal', 'Aging Pull'],
    docs: 'https://www.peakaccount.com',
    fields: [
      { key: 'accessToken', label: 'Access Token', type: 'password', required: true },
      { key: 'orgId', label: 'Organization ID', type: 'text', required: true, placeholder: 'org_xxxxx' },
    ],
  },
  {
    id: 'express',
    name: 'Express',
    category: 'erp',
    categoryLabel: 'บัญชี',
    icon: Database,
    color: 'text-primary',
    description: 'เชื่อมต่อ Express Account สำหรับซิงค์ข้อมูลการขายและลูกหนี้',
    capabilities: ['Sync Receivables', 'Customer Import'],
    docs: 'https://www.expressaccount.co.th',
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', required: true },
      { key: 'branchCode', label: 'รหัสสาขา', type: 'text', placeholder: '0001' },
    ],
  },
  {
    id: 'sap-b1',
    name: 'SAP Business One',
    category: 'erp',
    categoryLabel: 'ERP',
    icon: Server,
    color: 'text-primary',
    description: 'เชื่อมต่อ SAP B1 ผ่าน Service Layer เพื่อซิงค์ใบแจ้งหนี้และลูกหนี้ระดับองค์กร',
    capabilities: ['Service Layer', 'DI API', 'Real-time Sync'],
    docs: 'https://help.sap.com',
    fields: [
      { key: 'serviceUrl', label: 'Service Layer URL', type: 'text', required: true, placeholder: 'https://sap:50000/b1s/v1' },
      { key: 'username', label: 'Username', type: 'text', required: true },
      { key: 'password', label: 'Password', type: 'password', required: true },
      { key: 'companyDb', label: 'Company DB', type: 'text', required: true, placeholder: 'SBODEMO_TH' },
    ],
  },
  {
    id: 'dynamics',
    name: 'Microsoft Dynamics 365',
    category: 'erp',
    categoryLabel: 'ERP',
    icon: Server,
    color: 'text-primary',
    description: 'เชื่อมต่อ Dynamics 365 Finance & Operations ผ่าน OData และ Dataverse',
    capabilities: ['OData v4', 'Dataverse', 'OAuth 2.0'],
    docs: 'https://dynamics.microsoft.com',
    fields: [
      { key: 'resourceUrl', label: 'Resource URL', type: 'text', required: true, placeholder: 'https://xxx.operations.dynamics.com' },
      { key: 'clientId', label: 'Client ID (Azure AD)', type: 'text', required: true },
      { key: 'clientSecret', label: 'Client Secret', type: 'password', required: true },
      { key: 'tenantId', label: 'Tenant ID', type: 'text', required: true },
    ],
  },
  {
    id: 'odoo',
    name: 'Odoo',
    category: 'erp',
    categoryLabel: 'ERP',
    icon: Server,
    color: 'text-primary',
    description: 'เชื่อมต่อ Odoo ผ่าน XML-RPC / JSON-RPC สำหรับซิงค์ใบแจ้งหนี้และลูกค้า',
    capabilities: ['XML-RPC', 'JSON-RPC', 'Account Module'],
    docs: 'https://www.odoo.com',
    fields: [
      { key: 'url', label: 'Odoo URL', type: 'text', required: true, placeholder: 'https://odoo.example.com' },
      { key: 'database', label: 'Database', type: 'text', required: true },
      { key: 'username', label: 'Username', type: 'text', required: true },
      { key: 'apiKey', label: 'API Key', type: 'password', required: true },
    ],
  },
  {
    id: 'webhook',
    name: 'Webhook',
    category: 'platform',
    categoryLabel: 'แพลตฟอร์ม',
    icon: Webhook,
    color: 'text-primary',
    description: 'รับส่งเหตุการณ์ผ่าน Webhook เช่น สถานะการชำระ ใบแจ้งหนี้ใหม่ และการอนุมัติ',
    capabilities: ['Inbound Webhook', 'Event Delivery', 'Retry & DLQ'],
    docs: 'https://docs.flow.credit/webhooks',
    fields: [
      { key: 'endpointUrl', label: 'Endpoint URL', type: 'text', required: true, placeholder: 'https://your.app/webhook' },
      { key: 'secret', label: 'Signing Secret', type: 'password', required: true, placeholder: 'whsec_xxxxx' },
      { key: 'events', label: 'Events (คั่นด้วยจุลภาค)', type: 'text', placeholder: 'invoice.paid, dunning.sent' },
    ],
  },
  {
    id: 'rest-api',
    name: 'REST API',
    category: 'platform',
    categoryLabel: 'แพลตฟอร์ม',
    icon: Globe,
    color: 'text-primary',
    description: 'REST API สำหรับนักพัฒนา เข้าถึงลูกค้า ใบแจ้งหนี้ และการชำระเงินผ่าน API Key',
    capabilities: ['CRUD Endpoints', 'Rate Limit', 'API Key Auth'],
    docs: 'https://docs.flow.credit/api',
    fields: [
      { key: 'apiKey', label: 'API Key', type: 'password', required: true, placeholder: 'fc_live_xxxxx' },
      { key: 'rateLimit', label: 'Rate Limit (req/min)', type: 'text', placeholder: '600' },
    ],
  },
];

/* ----------------------------- Storage ----------------------------- */

const STORAGE_KEY = 'gocredit.integrations.v1';

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (_) {}
  return {};
}

function persistState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (_) {}
}

/* ------------------------- Helpers / models ------------------------ */

const now = () => new Date().toISOString();
const fmtTime = (iso) => {
  const d = new Date(iso);
  return d.toLocaleString('th-TH', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
};

function seedLogs() {
  return [
    { id: 'l1', integrationId: 'promptpay', action: 'connect', status: 'success', message: 'เชื่อมต่อ PromptPay QR สำเร็จ', time: '2026-08-07T10:22:00.000Z' },
    { id: 'l2', integrationId: 'promptpay', action: 'sync', status: 'success', message: 'ซิงค์รายการชำระ 18 รายการ', time: '2026-08-07T14:05:00.000Z' },
    { id: 'l3', integrationId: 'rest-api', action: 'connect', status: 'success', message: 'ออก API Key ใหม่สำเร็จ', time: '2026-08-06T09:11:00.000Z' },
    { id: 'l4', integrationId: 'rest-api', action: 'error', status: 'error', message: 'Rate limit exceeded จาก IP 203.0.113.9', time: '2026-08-06T16:42:00.000Z' },
    { id: 'l5', integrationId: 'webhook', action: 'deliver', status: 'success', message: 'ส่ง event invoice.paid ไปยัง endpoint สำเร็จ', time: '2026-08-08T08:01:00.000Z' },
    { id: 'l6', integrationId: 'webhook', action: 'deliver', status: 'error', message: 'Endpoint ตอบ 503 Service Unavailable — เข้าคิว retry', time: '2026-08-08T08:30:00.000Z' },
  ];
}

function seedUsage() {
  return {
    'promptpay': { calls: 1284, success: 1279, failed: 5, lastUsed: '2026-08-08T08:30:00.000Z' },
    'rest-api': { calls: 9420, success: 9398, failed: 22, lastUsed: '2026-08-08T09:12:00.000Z' },
    'webhook': { calls: 612, success: 601, failed: 11, lastUsed: '2026-08-08T08:30:00.000Z' },
  };
}

/* ------------------------------ Page ------------------------------- */

export default function IntegrationsPage() {
  const { toast } = useToast();
  const [configs, setConfigs] = useState(() => loadState());
  const [logs, setLogs] = useState(seedLogs);
  const [usage, setUsage] = useState(seedUsage);
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [activeId, setActiveId] = useState(null); // dialog open
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null); // { ok, message }
  const [draft, setDraft] = useState({});

  useEffect(() => { persistState(configs); }, [configs]);

  const active = useMemo(() => INTEGRATIONS.find((i) => i.id === activeId), [activeId]);

  const statusOf = (id) => {
    const c = configs[id];
    if (!c || !c.connected) return 'disconnected';
    return c.connected ? 'connected' : 'disconnected';
  };

  const filtered = useMemo(() => {
    return INTEGRATIONS.filter((i) => {
      const okCat = category === 'all' || i.category === category;
      const okQuery = !query || i.name.toLowerCase().includes(query.toLowerCase()) || i.description.includes(query);
      return okCat && okQuery;
    });
  }, [category, query]);

  const stats = useMemo(() => {
    const connected = INTEGRATIONS.filter((i) => statusOf(i.id) === 'connected').length;
    const totalCalls = Object.values(usage).reduce((a, u) => a + u.calls, 0);
    const totalErrors = Object.values(usage).reduce((a, u) => a + u.failed, 0);
    return {
      connected,
      total: INTEGRATIONS.length,
      totalCalls,
      totalErrors,
      successRate: totalCalls ? (((totalCalls - totalErrors) / totalCalls) * 100).toFixed(1) : 100,
    };
  }, [configs, usage]);

  const addLog = (entry) => {
    setLogs((prev) => [{ id: `l${Date.now()}`, time: now(), ...entry }, ...prev].slice(0, 100));
  };

  const openConfig = (id) => {
    const integ = INTEGRATIONS.find((i) => i.id === id);
    const existing = configs[id]?.values || {};
    const init = {};
    integ.fields.forEach((f) => {
      init[f.key] = f.type === 'switch' ? (existing[f.key] ?? false) : (existing[f.key] ?? '');
    });
    setDraft(init);
    setTestResult(null);
    setActiveId(id);
  };

  const closeConfig = () => {
    setActiveId(null);
    setDraft({});
    setTestResult(null);
    setTesting(false);
  };

  const saveConfig = () => {
    if (!active) return;
    const missing = active.fields.filter((f) => f.required && f.type !== 'switch' && !draft[f.key]);
    if (missing.length) {
      toast({ title: 'กรอกข้อมูลไม่ครบ', description: `กรุณากรอก ${missing[0].label}`, variant: 'destructive' });
      return;
    }
    setConfigs((prev) => ({
      ...prev,
      [active.id]: { ...(prev[active.id] || {}), values: { ...draft }, connected: true, connectedAt: now() },
    }));
    addLog({ integrationId: active.id, action: 'config', status: 'success', message: `บันทึกการตั้งค่า ${active.name}` });
    toast({ title: 'บันทึกการตั้งค่าแล้ว', description: `${active.name} พร้อมใช้งาน` });
    closeConfig();
  };

  const connect = (id) => {
    const integ = INTEGRATIONS.find((i) => i.id === id);
    if (!configs[id]?.values) {
      openConfig(id);
      return;
    }
    setConfigs((prev) => ({ ...prev, [id]: { ...prev[id], connected: true, connectedAt: now() } }));
    addLog({ integrationId: id, action: 'connect', status: 'success', message: `เปิดใช้งาน ${integ.name}` });
    toast({ title: 'เชื่อมต่อแล้ว', description: integ.name });
  };

  const disconnect = (id) => {
    const integ = INTEGRATIONS.find((i) => i.id === id);
    setConfigs((prev) => ({ ...prev, [id]: { ...prev[id], connected: false } }));
    addLog({ integrationId: id, action: 'disconnect', status: 'success', message: `ปิดการเชื่อมต่อ ${integ.name}` });
    toast({ title: 'ปิดการเชื่อมต่อแล้ว', description: integ.name });
  };

  const testConnection = async () => {
    if (!active) return;
    setTesting(true);
    setTestResult(null);
    await new Promise((r) => setTimeout(r, 1100));
    // Simulated validation: required fields must be present
    const missing = active.fields.filter((f) => f.required && f.type !== 'switch' && !draft[f.key]);
    if (missing.length) {
      const msg = `ข้อมูลไม่ครบ: ${missing.map((m) => m.label).join(', ')}`;
      setTestResult({ ok: false, message: msg });
      addLog({ integrationId: active.id, action: 'test', status: 'error', message: `ทดสอบการเชื่อมต่อล้มเหลว — ${msg}` });
    } else {
      // 90% success simulation
      const ok = Math.random() > 0.1;
      if (ok) {
        setTestResult({ ok: true, message: `เชื่อมต่อ ${active.name} สำเร็จ — latency ${(Math.random() * 200 + 40).toFixed(0)}ms` });
        addLog({ integrationId: active.id, action: 'test', status: 'success', message: `ทดสอบการเชื่อมต่อสำเร็จ` });
      } else {
        const msg = 'ไม่สามารถเข้าถึงเซิร์ฟเวอร์ได้ (timeout) กรุณาตรวจสอบ credentials';
        setTestResult({ ok: false, message: msg });
        addLog({ integrationId: active.id, action: 'test', status: 'error', message: `ทดสอบการเชื่อมต่อล้มเหลว — timeout` });
      }
    }
    setTesting(false);
  };

  const logsFor = (id) => logs.filter((l) => l.integrationId === id);

  return (
    <AppLayout
      title="การเชื่อมต่อระบบ"
      description="สถาปัตยกรรม Connector แบบปลั๊กอิน เชื่อม ERP โปรแกรมบัญชี ช่องทางชำระเงิน และการแจ้งเตือน"
      breadcrumb={['การเชื่อมต่อ']}
      actions={
        <Button variant="outline" className="rounded-xl" onClick={() => { setLogs(seedLogs()); toast({ title: 'โหลดประวัติใหม่' }); }}>
          <RefreshCcw className="mr-2 h-4 w-4" /> รีเฟรช
        </Button>
      }
    >
      <Helmet>
        <title>การเชื่อมต่อระบบ | GO-CREDIT</title>
        <meta name="description" content="จัดการ Integration ทั้งหมดของ GO-CREDIT — LINE Messaging API, PromptPay QR, ERP (SAP, Dynamics, Odoo, FlowAccount, PEAK, Express), Webhook และ REST API พร้อมทดสอบการเชื่อมต่อและประวัติการใช้งาน" />
      </Helmet>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="เชื่อมต่อแล้ว" value={stats.connected} suffix={` / ${stats.total}`} tone="success" icon={Link2} />
        <StatCard label="การเรียก API ทั้งหมด" value={stats.totalCalls} tone="primary" icon={Activity} delay={0.04} />
        <StatCard label="อัตราสำเร็จ" value={Number(stats.successRate)} suffix="%" decimals={1} tone="primary" icon={CheckCircle2} delay={0.08} />
        <StatCard label="ข้อผิดพลาด" value={stats.totalErrors} tone="danger" icon={AlertTriangle} delay={0.12} />
      </div>

      <Tabs defaultValue="connectors" className="mt-6">
        <TabsList className="glass rounded-xl">
          <TabsTrigger value="connectors" className="rounded-lg">Connector ทั้งหมด</TabsTrigger>
          <TabsTrigger value="logs" className="rounded-lg">ประวัติการเชื่อมต่อ</TabsTrigger>
          <TabsTrigger value="usage" className="rounded-lg">สถิติการใช้งาน</TabsTrigger>
        </TabsList>

        {/* ---------------- Connectors ---------------- */}
        <TabsContent value="connectors" className="mt-4">
          {/* Filters */}
          <div className="mb-4 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="ค้นหา integration…"
                className="rounded-xl pl-9"
              />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCategory(c.id)}
                  className={cn(
                    'rounded-lg px-3 py-1.5 text-sm font-medium transition-colors',
                    category === c.id
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-muted/60 text-muted-foreground hover:bg-muted',
                  )}
                >
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((c, i) => {
              const Icon = c.icon;
              const st = statusOf(c.id);
              const connected = st === 'connected';
              return (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.03, ease: [0.22, 1, 0.36, 1] }}
                  className="glass flex flex-col rounded-2xl p-5"
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className={cn('grid h-11 w-11 place-items-center rounded-xl bg-primary/10', c.color)}>
                      <Icon className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <StatusPill status={connected ? 'ปกติ' : 'เฝ้าระวัง'} />
                  </div>

                  <div className="mt-3 flex-1">
                    <div className="flex items-center gap-2">
                      <p className="font-display font-semibold">{c.name}</p>
                      {connected && (
                        <span className="inline-flex items-center gap-1 text-xs text-success">
                          <span className="h-1.5 w-1.5 rounded-full bg-success" /> ออนไลน์
                        </span>
                      )}
                    </div>
                    <Badge variant="secondary" className="mt-1 rounded-lg">{c.categoryLabel}</Badge>
                    <p className="mt-2 text-sm text-muted-foreground line-clamp-2">{c.description}</p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {c.capabilities.slice(0, 3).map((cap) => (
                        <span key={cap} className="rounded-md bg-muted/60 px-2 py-0.5 text-[11px] text-muted-foreground">
                          {cap}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-4 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      className="flex-1 rounded-xl"
                      onClick={() => openConfig(c.id)}
                    >
                      <Settings2 className="mr-1.5 h-3.5 w-3.5" /> ตั้งค่า
                    </Button>
                    {connected ? (
                      <Button
                        size="sm"
                        variant="outline"
                        className="rounded-xl text-destructive hover:text-destructive"
                        onClick={() => disconnect(c.id)}
                      >
                        <Link2Off className="mr-1.5 h-3.5 w-3.5" /> ปิด
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        className="rounded-xl"
                        onClick={() => connect(c.id)}
                      >
                        <Link2 className="mr-1.5 h-3.5 w-3.5" /> เชื่อมต่อ
                      </Button>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {filtered.length === 0 && (
            <div className="glass mt-4 rounded-2xl p-10 text-center text-muted-foreground">
              <Plug className="mx-auto h-8 w-8 opacity-40" />
              <p className="mt-3">ไม่พบ integration ที่ตรงกับเงื่อนไข</p>
            </div>
          )}
        </TabsContent>

        {/* ---------------- Logs ---------------- */}
        <TabsContent value="logs" className="mt-4">
          <Panel title="ประวัติการเชื่อมต่อ" subtitle="บันทึกการเชื่อมต่อ ทดสอบ ซิงค์ และข้อผิดพลาดทั้งหมด">
            <ScrollArea className="h-[460px] pr-3">
              <div className="space-y-2">
                {logs.map((l) => {
                  const integ = INTEGRATIONS.find((i) => i.id === l.integrationId);
                  const Icon = integ?.icon || Plug;
                  const tone =
                    l.status === 'success' ? 'text-success' : l.status === 'error' ? 'text-destructive' : 'text-warning';
                  const ActionIcon = l.status === 'success' ? CheckCircle2 : l.status === 'error' ? AlertTriangle : Clock;
                  return (
                    <div key={l.id} className="flex items-start gap-3 rounded-xl border border-border/60 p-3">
                      <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-primary/10 text-primary">
                        <Icon className="h-4 w-4" strokeWidth={1.8} />
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-medium">{integ?.name || l.integrationId}</p>
                          <Badge variant="secondary" className="rounded-md text-[11px]">{l.action}</Badge>
                        </div>
                        <p className={cn('mt-0.5 flex items-center gap-1.5 text-sm', tone)}>
                          <ActionIcon className="h-3.5 w-3.5" /> {l.message}
                        </p>
                      </div>
                      <span className="shrink-0 text-xs text-muted-foreground">{fmtTime(l.time)}</span>
                    </div>
                  );
                })}
                {logs.length === 0 && (
                  <p className="py-10 text-center text-sm text-muted-foreground">ยังไม่มีประวัติการเชื่อมต่อ</p>
                )}
              </div>
            </ScrollArea>
          </Panel>
        </TabsContent>

        {/* ---------------- Usage ---------------- */}
        <TabsContent value="usage" className="mt-4">
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
            {INTEGRATIONS.map((c, i) => {
              const u = usage[c.id];
              const connected = statusOf(c.id) === 'connected';
              const Icon = c.icon;
              const rate = u ? ((u.success / u.calls) * 100).toFixed(1) : null;
              return (
                <Panel key={c.id} delay={i * 0.03}>
                  <div className="flex items-center gap-3">
                    <span className={cn('grid h-10 w-10 place-items-center rounded-xl bg-primary/10', c.color)}>
                      <Icon className="h-4 w-4" strokeWidth={1.8} />
                    </span>
                    <div className="flex-1">
                      <p className="font-display text-sm font-semibold">{c.name}</p>
                      <p className="text-xs text-muted-foreground">{c.categoryLabel}</p>
                    </div>
                    <StatusPill status={connected ? 'ปกติ' : 'เฝ้าระวัง'} />
                  </div>

                  {u ? (
                    <>
                      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                        <div className="rounded-lg bg-muted/50 p-2">
                          <p className="font-display text-lg font-bold tabular-nums">{u.calls.toLocaleString()}</p>
                          <p className="text-[11px] text-muted-foreground">การเรียก</p>
                        </div>
                        <div className="rounded-lg bg-success/10 p-2">
                          <p className="font-display text-lg font-bold tabular-nums text-success">{u.success.toLocaleString()}</p>
                          <p className="text-[11px] text-muted-foreground">สำเร็จ</p>
                        </div>
                        <div className="rounded-lg bg-destructive/10 p-2">
                          <p className="font-display text-lg font-bold tabular-nums text-destructive">{u.failed}</p>
                          <p className="text-[11px] text-muted-foreground">ผิดพลาด</p>
                        </div>
                      </div>
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs">
                          <span className="text-muted-foreground">อัตราสำเร็จ</span>
                          <span className="font-medium">{rate}%</span>
                        </div>
                        <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                          <div className="h-full rounded-full bg-success" style={{ width: `${rate}%` }} />
                        </div>
                        <p className="mt-2 text-[11px] text-muted-foreground">ใช้งานล่าสุด {fmtTime(u.lastUsed)}</p>
                      </div>
                    </>
                  ) : (
                    <div className="mt-4 rounded-lg border border-dashed border-border/70 p-4 text-center text-sm text-muted-foreground">
                      ยังไม่มีการใช้งาน
                    </div>
                  )}
                </Panel>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {/* ---------------- Config Dialog ---------------- */}
      <Dialog open={!!active} onOpenChange={(o) => !o && closeConfig()}>
        <DialogContent className="glass max-h-[90vh] max-w-lg overflow-hidden rounded-2xl p-0">
          {active && (
            <>
              <DialogHeader className="border-b border-border/60 px-6 pt-6">
                <div className="flex items-center gap-3">
                  <span className={cn('grid h-11 w-11 place-items-center rounded-xl bg-primary/10', active.color)}>
                    <active.icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <div>
                    <DialogTitle className="font-display">{active.name}</DialogTitle>
                    <DialogDescription>{active.description}</DialogDescription>
                  </div>
                </div>
              </DialogHeader>

              <ScrollArea className="max-h-[55vh] px-6 py-5">
                <div className="space-y-4">
                  {/* Capabilities */}
                  <div className="flex flex-wrap gap-1.5">
                    {active.capabilities.map((cap) => (
                      <Badge key={cap} variant="secondary" className="rounded-lg">
                        <Zap className="mr-1 h-3 w-3" /> {cap}
                      </Badge>
                    ))}
                  </div>

                  {/* Form fields */}
                  <div className="space-y-3">
                    {active.fields.map((f) => (
                      <div key={f.key} className="space-y-1.5">
                        <Label className="flex items-center gap-1 text-sm">
                          {f.type === 'password' && <KeyRound className="h-3.5 w-3.5 text-muted-foreground" />}
                          {f.label}
                          {f.required && <span className="text-destructive">*</span>}
                        </Label>
                        {f.type === 'switch' ? (
                          <div className="flex items-center gap-2">
                            <Switch
                              checked={!!draft[f.key]}
                              onCheckedChange={(v) => setDraft((d) => ({ ...d, [f.key]: v }))}
                            />
                            <span className="text-sm text-muted-foreground">{draft[f.key] ? 'เปิด' : 'ปิด'}</span>
                          </div>
                        ) : f.type === 'textarea' ? (
                          <Textarea
                            value={draft[f.key] || ''}
                            onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
                            placeholder={f.placeholder}
                            className="rounded-xl"
                            rows={3}
                          />
                        ) : (
                          <Input
                            type={f.type === 'password' ? 'password' : 'text'}
                            value={draft[f.key] || ''}
                            onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))}
                            placeholder={f.placeholder}
                            className="rounded-xl"
                          />
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Test result */}
                  <AnimatePresence>
                    {testResult && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className={cn(
                          'flex items-start gap-2 rounded-xl p-3 text-sm',
                          testResult.ok ? 'bg-success/10 text-success' : 'bg-destructive/10 text-destructive',
                        )}
                      >
                        {testResult.ok ? <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" /> : <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />}
                        <span>{testResult.message}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Connection log for this integration */}
                  {logsFor(active.id).length > 0 && (
                    <div className="rounded-xl border border-border/60 p-3">
                      <p className="mb-2 flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                        <Clock className="h-3.5 w-3.5" /> ประวัติล่าสุดของ {active.name}
                      </p>
                      <div className="space-y-1.5">
                        {logsFor(active.id).slice(0, 4).map((l) => (
                          <div key={l.id} className="flex items-center justify-between text-xs">
                            <span className={cn(
                              'flex items-center gap-1.5',
                              l.status === 'success' ? 'text-success' : l.status === 'error' ? 'text-destructive' : 'text-warning',
                            )}>
                              {l.status === 'success' ? <CheckCircle2 className="h-3 w-3" /> : <AlertTriangle className="h-3 w-3" />}
                              {l.message}
                            </span>
                            <span className="text-muted-foreground">{fmtTime(l.time)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </ScrollArea>

              <DialogFooter className="flex-row items-center justify-between gap-2 border-t border-border/60 px-6 py-4">
                <Button
                  variant="outline"
                  className="rounded-xl"
                  onClick={testConnection}
                  disabled={testing}
                >
                  {testing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Activity className="mr-2 h-4 w-4" />}
                  {testing ? 'กำลังทดสอบ…' : 'ทดสอบการเชื่อมต่อ'}
                </Button>
                <div className="flex gap-2">
                  <Button variant="ghost" className="rounded-xl" onClick={closeConfig}>ยกเลิก</Button>
                  <Button className="rounded-xl" onClick={saveConfig}>
                    <CheckCircle2 className="mr-2 h-4 w-4" /> บันทึกและเชื่อมต่อ
                  </Button>
                </div>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
