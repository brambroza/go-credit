import React from 'react';
import { motion } from 'framer-motion';
import { AlertTriangle, RefreshCcw, TrendingDown, TrendingUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import CountUp from '@/components/CountUp';
import { cn } from '@/lib/utils';

export function Panel({ title, subtitle, actions, className, children, delay = 0 }) {
  return (
    <motion.section
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] }}
      className={cn('glass rounded-2xl p-5', className)}
    >
      {(title || actions) && (
        <div className="mb-4 flex items-start justify-between gap-3">
          <div>
            {title && <h2 className="font-display text-base font-semibold">{title}</h2>}
            {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          {actions}
        </div>
      )}
      {children}
    </motion.section>
  );
}

export function StatCard({ label, value, prefix, suffix, decimals = 0, delta, icon: Icon, tone = 'primary', delay = 0 }) {
  const tones = {
    primary: 'text-primary bg-primary/10',
    success: 'text-success bg-success/10',
    warning: 'text-warning bg-warning/10',
    danger: 'text-destructive bg-destructive/10',
  };
  const up = (delta ?? 0) >= 0;
  return (
    <motion.div
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] }}
      className="glass rounded-2xl p-5"
    >
      <div className="flex items-start justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        {Icon && (
          <span className={cn('grid h-9 w-9 place-items-center rounded-xl', tones[tone])}>
            <Icon className="h-4 w-4" strokeWidth={2} />
          </span>
        )}
      </div>
      <p className="font-display mt-3 text-2xl font-bold tabular-nums">
        <CountUp value={value} prefix={prefix} suffix={suffix} decimals={decimals} />
      </p>
      {delta !== undefined && (
        <p className={cn('mt-1 flex items-center gap-1 text-xs', up ? 'text-success' : 'text-destructive')}>
          {up ? <TrendingUp className="h-3.5 w-3.5" /> : <TrendingDown className="h-3.5 w-3.5" />}
          {up ? '+' : ''}
          {delta}% เทียบเดือนก่อน
        </p>
      )}
    </motion.div>
  );
}

const pillTones = {
  ปกติ: 'bg-success/10 text-success',
  สำเร็จ: 'bg-success/10 text-success',
  ชำระแล้ว: 'bg-success/10 text-success',
  ยืนยันแล้ว: 'bg-success/10 text-success',
  อนุมัติแล้ว: 'bg-success/10 text-success',
  เฝ้าระวัง: 'bg-warning/15 text-warning',
  รอตรวจสอบ: 'bg-warning/15 text-warning',
  รออนุมัติ: 'bg-warning/15 text-warning',
  รอส่ง: 'bg-warning/15 text-warning',
  ค้างชำระ: 'bg-primary/10 text-primary',
  ระงับเครดิต: 'bg-destructive/10 text-destructive',
  เกินกำหนด: 'bg-destructive/10 text-destructive',
  ล้มเหลว: 'bg-destructive/10 text-destructive',
  ปฏิเสธ: 'bg-destructive/10 text-destructive',
};

export function StatusPill({ status }) {
  return (
    <span className={cn('inline-flex rounded-lg px-2.5 py-1 text-xs font-medium', pillTones[status] || 'bg-muted text-muted-foreground')}>
      {status}
    </span>
  );
}

export function GradePill({ grade }) {
  const map = {
    A: 'bg-success/10 text-success',
    B: 'bg-primary/10 text-primary',
    C: 'bg-warning/15 text-warning',
    D: 'bg-destructive/10 text-destructive',
  };
  return <span className={cn('inline-grid h-7 w-7 place-items-center rounded-lg text-xs font-bold', map[grade])}>{grade}</span>;
}

export function ErrorState({ message = 'ไม่สามารถโหลดข้อมูลได้', onRetry }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-destructive/30 bg-destructive/5 p-8 text-center">
      <AlertTriangle className="h-7 w-7 text-destructive" />
      <p className="font-medium">{message}</p>
      <p className="text-sm text-muted-foreground">ระบบจะลองเชื่อมต่อใหม่อัตโนมัติ หรือกดปุ่มด้านล่าง</p>
      {onRetry && (
        <Button variant="outline" size="sm" className="rounded-xl" onClick={onRetry}>
          <RefreshCcw className="mr-2 h-4 w-4" /> ลองใหม่
        </Button>
      )}
    </div>
  );
}

export const baht = (n) =>
  new Intl.NumberFormat('th-TH', { style: 'currency', currency: 'THB', maximumFractionDigits: 0 }).format(n);
