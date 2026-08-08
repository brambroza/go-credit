import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTheme } from 'next-themes';
import {
  Bell,
  BellRing,
  ChevronRight,
  CreditCard,
  FileText,
  Gauge,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Plug,
  Search,
  ScrollText,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  Wallet,
  Workflow,
  X,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { currentUser, tenant } from '@/data/demo';
import { cn } from '@/lib/utils';

export const navSections = [
  {
    title: 'ภาพรวม',
    items: [{ to: '/app', label: 'แดชบอร์ด', icon: LayoutDashboard, end: true }],
  },
  {
    title: 'ลูกหนี้',
    items: [
      { to: '/app/customers', label: 'ลูกค้า', icon: Users },
      { to: '/app/invoices', label: 'ใบแจ้งหนี้', icon: FileText },
      { to: '/app/payments', label: 'การชำระเงิน', icon: Wallet },
    ],
  },
  {
    title: 'ควบคุมเครดิต',
    items: [
      { to: '/app/credit-rules', label: 'กฎเครดิต', icon: ShieldCheck },
      { to: '/app/scoring', label: 'คะแนนเครดิต', icon: Gauge },
      { to: '/app/approvals', label: 'อนุมัติปลดล็อก', icon: Workflow },
    ],
  },
  {
    title: 'ติดตามหนี้',
    items: [
      { to: '/app/dunning', label: 'ทวงหนี้อัตโนมัติ', icon: BellRing },
      { to: '/app/notifications', label: 'ศูนย์แจ้งเตือน', icon: Bell },
    ],
  },
  {
    title: 'องค์กร',
    items: [
      { to: '/app/reports', label: 'รายงาน', icon: ScrollText },
      { to: '/app/integrations', label: 'การเชื่อมต่อ', icon: Plug },
      { to: '/app/billing', label: 'แพ็กเกจและการใช้งาน', icon: CreditCard },
      { to: '/app/audit', label: 'บันทึกการใช้งาน', icon: ScrollText },
      { to: '/app/settings', label: 'ตั้งค่า', icon: Settings },
    ],
  },
];

const allItems = navSections.flatMap((s) => s.items);

function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  return (
    <Button
      variant="ghost"
      size="icon"
      className="rounded-xl"
      aria-label="สลับโหมดสว่าง/มืด"
      onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
    >
      <Sun className="h-[1.1rem] w-[1.1rem] rotate-0 scale-100 transition-transform duration-200 dark:-rotate-90 dark:scale-0" />
      <Moon className="absolute h-[1.1rem] w-[1.1rem] rotate-90 scale-0 transition-transform duration-200 dark:rotate-0 dark:scale-100" />
    </Button>
  );
}

export default function AppLayout({ title, description, breadcrumb = [], actions, children }) {
  const [open, setOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => setMobileNav(false), [location.pathname]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'k' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const SidebarBody = (
    <div className="flex h-full flex-col gap-6 overflow-y-auto px-4 py-5">
      <Link to="/" className="flex items-center gap-2.5 px-1">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground">
          <Sparkles className="h-4 w-4" strokeWidth={2.2} />
        </span>
        <span className="font-display text-lg font-bold tracking-tight text-white">GO-CREDIT</span>
      </Link>

      <div className="rounded-xl border border-sidebar-border bg-sidebar-accent/60 p-3">
        <p className="text-[11px] uppercase tracking-widest text-sidebar-foreground/60">องค์กร</p>
        <p className="mt-1 truncate text-sm font-medium text-white">{tenant.name}</p>
        <Badge className="mt-2 rounded-md bg-sidebar-primary/20 text-sidebar-primary hover:bg-sidebar-primary/20">แพ็กเกจ {tenant.plan}</Badge>
      </div>

      <nav className="flex-1 space-y-5">
        {navSections.map((section) => (
          <div key={section.title}>
            <p className="px-2 pb-2 text-[11px] uppercase tracking-widest text-sidebar-foreground/50">{section.title}</p>
            <div className="space-y-1">
              {section.items.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn(
                      'group flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition-all duration-200 active:scale-[0.99]',
                      isActive
                        ? 'bg-sidebar-primary/15 text-white shadow-[inset_0_0_0_1px_hsl(var(--sidebar-primary)/0.35)]'
                        : 'text-sidebar-foreground hover:bg-sidebar-accent hover:text-white',
                    )
                  }
                >
                  <item.icon className="h-4 w-4 shrink-0" strokeWidth={1.9} />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              ))}
            </div>
          </div>
        ))}
      </nav>

      <div className="rounded-xl border border-sidebar-border p-3 text-xs text-sidebar-foreground/70">
        <p className="text-white">{currentUser.name}</p>
        <p>{currentUser.role}</p>
        <Link to="/login" className="mt-2 inline-flex items-center gap-1.5 text-sidebar-primary hover:underline">
          <LogOut className="h-3.5 w-3.5" /> ออกจากระบบ
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 bg-sidebar lg:block">{SidebarBody}</aside>

      {mobileNav && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileNav(false)} />
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 left-0 w-72 bg-sidebar"
          >
            <button className="absolute right-3 top-4 text-sidebar-foreground" onClick={() => setMobileNav(false)} aria-label="ปิดเมนู">
              <X className="h-5 w-5" />
            </button>
            {SidebarBody}
          </motion.aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 border-b border-border/70 bg-background/80 backdrop-blur-xl">
          <div className="flex items-center gap-3 px-4 py-3 md:px-8">
            <Button variant="ghost" size="icon" className="rounded-xl lg:hidden" onClick={() => setMobileNav(true)} aria-label="เปิดเมนู">
              <Menu className="h-5 w-5" />
            </Button>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="flex h-9 flex-1 items-center gap-2 rounded-xl border border-border bg-muted/50 px-3 text-sm text-muted-foreground transition-colors hover:bg-muted md:max-w-md"
            >
              <Search className="h-4 w-4" />
              ค้นหาลูกค้า ใบแจ้งหนี้ หรือเมนู
              <kbd className="ml-auto hidden rounded bg-background px-1.5 py-0.5 text-[10px] font-medium md:inline">Ctrl K</kbd>
            </button>
            <div className="ml-auto flex items-center gap-1">
              <ThemeToggle />
              <Button variant="ghost" size="icon" className="relative rounded-xl" onClick={() => navigate('/app/notifications')} aria-label="การแจ้งเตือน">
                <Bell className="h-[1.1rem] w-[1.1rem]" />
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-destructive" />
              </Button>
              <Avatar className="h-9 w-9 border border-border">
                <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">ณพ</AvatarFallback>
              </Avatar>
            </div>
          </div>
        </header>

        <main className="px-4 py-6 md:px-8 md:py-8">
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div>
              <nav className="flex items-center gap-1 text-xs text-muted-foreground">
                <Link to="/app" className="hover:text-foreground">GO-CREDIT</Link>
                {breadcrumb.map((b) => (
                  <span key={b} className="flex items-center gap-1">
                    <ChevronRight className="h-3 w-3" />
                    <span className="text-foreground">{b}</span>
                  </span>
                ))}
              </nav>
              <h1 className="font-display mt-1.5 text-2xl font-bold md:text-3xl">{title}</h1>
              {description && <p className="mt-1 max-w-2xl text-sm text-muted-foreground">{description}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">{actions}</div>
          </div>
          {children}
        </main>
      </div>

      <CommandDialog open={open} onOpenChange={setOpen}>
        <CommandInput placeholder="พิมพ์คำสั่งหรือค้นหา..." />
        <CommandList>
          <CommandEmpty>ไม่พบผลลัพธ์</CommandEmpty>
          <CommandGroup heading="เมนู">
            {allItems.map((item) => (
              <CommandItem
                key={item.to}
                value={item.label}
                onSelect={() => {
                  navigate(item.to);
                  setOpen(false);
                }}
              >
                <item.icon className="mr-2 h-4 w-4" />
                {item.label}
              </CommandItem>
            ))}
          </CommandGroup>
        </CommandList>
      </CommandDialog>
    </div>
  );
}
