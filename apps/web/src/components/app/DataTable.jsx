import React, { useMemo, useState } from 'react';
import { ArrowDownUp, Check, Columns3, Download, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

export function EmptyState({ title = 'ยังไม่มีข้อมูล', description = 'เมื่อมีรายการใหม่ จะแสดงที่นี่', action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 py-16 text-center">
      <div className="grid h-14 w-14 place-items-center rounded-2xl bg-accent text-accent-foreground">
        <Search className="h-6 w-6" />
      </div>
      <p className="font-display text-lg font-semibold">{title}</p>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      {action}
    </div>
  );
}

export function TableSkeleton({ rows = 6, cols = 5 }) {
  return (
    <div className="space-y-2 p-4">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="grid gap-3" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0,1fr))` }}>
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="h-5 animate-pulse rounded-md bg-muted" style={{ animationDelay: `${(r * cols + c) * 25}ms` }} />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function DataTable({ columns, rows, getId = (r) => r.id, searchKeys = [], toolbar, loading = false, emptyTitle, pageSize = 6 }) {
  const { toast } = useToast();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState({ key: null, dir: 'asc' });
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState([]);
  const [hidden, setHidden] = useState([]);

  const visible = columns.filter((c) => !hidden.includes(c.key));

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    let out = !q
      ? rows
      : rows.filter((r) => (searchKeys.length ? searchKeys : Object.keys(r)).some((k) => String(r[k] ?? '').toLowerCase().includes(q)));
    if (sort.key) {
      out = [...out].sort((a, b) => {
        const av = a[sort.key];
        const bv = b[sort.key];
        const cmp = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv), 'th');
        return sort.dir === 'asc' ? cmp : -cmp;
      });
    }
    return out;
  }, [rows, query, sort, searchKeys]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages);
  const pageRows = filtered.slice((current - 1) * pageSize, current * pageSize);

  const toggleAll = () => {
    const ids = pageRows.map(getId);
    setSelected((s) => (ids.every((i) => s.includes(i)) ? s.filter((i) => !ids.includes(i)) : [...new Set([...s, ...ids])]));
  };

  return (
    <div className="glass overflow-hidden rounded-2xl">
      <div className="flex flex-wrap items-center gap-2 border-b border-border/70 p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="ค้นหา..."
            className="h-9 rounded-xl bg-background/70 pl-9"
          />
        </div>
        {toolbar}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="h-9 rounded-xl">
              <Columns3 className="mr-2 h-4 w-4" /> คอลัมน์
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>แสดงคอลัมน์</DropdownMenuLabel>
            {columns.map((c) => (
              <DropdownMenuCheckboxItem
                key={c.key}
                checked={!hidden.includes(c.key)}
                onCheckedChange={() => setHidden((h) => (h.includes(c.key) ? h.filter((x) => x !== c.key) : [...h, c.key]))}
              >
                {c.label}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
        <Button
          variant="outline"
          size="sm"
          className="h-9 rounded-xl"
          onClick={() => toast({ title: 'กำลังเตรียมไฟล์ส่งออก', description: `${filtered.length} รายการ (CSV / Excel / PDF)` })}
        >
          <Download className="mr-2 h-4 w-4" /> ส่งออก
        </Button>
      </div>

      {selected.length > 0 && (
        <div className="flex flex-wrap items-center gap-3 border-b border-border/70 bg-accent/50 px-4 py-2 text-sm">
          <span className="font-medium">เลือก {selected.length} รายการ</span>
          <Button size="sm" variant="secondary" className="h-8 rounded-lg" onClick={() => toast({ title: 'ส่งการแจ้งเตือนแบบกลุ่มแล้ว', description: `${selected.length} รายการเข้าคิวส่งผ่าน LINE` })}>
            <Check className="mr-1.5 h-3.5 w-3.5" /> ส่งแจ้งเตือน
          </Button>
          <Button size="sm" variant="ghost" className="h-8 rounded-lg" onClick={() => setSelected([])}>
            <Trash2 className="mr-1.5 h-3.5 w-3.5" /> ล้างการเลือก
          </Button>
        </div>
      )}

      {loading ? (
        <TableSkeleton cols={visible.length} />
      ) : pageRows.length === 0 ? (
        <EmptyState title={emptyTitle || 'ไม่พบข้อมูลที่ค้นหา'} description="ลองปรับคำค้นหรือล้างตัวกรองแล้วค้นหาอีกครั้ง" />
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border/70 text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="w-10 px-4 py-3">
                  <Checkbox checked={pageRows.every((r) => selected.includes(getId(r)))} onCheckedChange={toggleAll} aria-label="เลือกทั้งหมด" />
                </th>
                {visible.map((c) => (
                  <th key={c.key} className={cn('whitespace-nowrap px-4 py-3 font-medium', c.align === 'right' && 'text-right')}>
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 transition-colors hover:text-foreground"
                      onClick={() => setSort((s) => ({ key: c.key, dir: s.key === c.key && s.dir === 'asc' ? 'desc' : 'asc' }))}
                    >
                      {c.label}
                      <ArrowDownUp className="h-3 w-3 opacity-50" />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((r) => (
                <tr key={getId(r)} className="border-b border-border/50 transition-colors last:border-0 hover:bg-accent/40">
                  <td className="px-4 py-3">
                    <Checkbox
                      checked={selected.includes(getId(r))}
                      onCheckedChange={() =>
                        setSelected((s) => (s.includes(getId(r)) ? s.filter((i) => i !== getId(r)) : [...s, getId(r)]))
                      }
                      aria-label={`เลือก ${getId(r)}`}
                    />
                  </td>
                  {visible.map((c) => (
                    <td key={c.key} className={cn('whitespace-nowrap px-4 py-3', c.align === 'right' && 'text-right')}>
                      {c.render ? c.render(r) : String(r[c.key] ?? '-')}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-border/70 px-4 py-3 text-sm text-muted-foreground">
        <span>
          แสดง {pageRows.length} จาก {filtered.length} รายการ
        </span>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="h-8 rounded-lg" disabled={current <= 1} onClick={() => setPage(current - 1)}>
            ก่อนหน้า
          </Button>
          <span className="tabular-nums">
            {current} / {pages}
          </span>
          <Button variant="outline" size="sm" className="h-8 rounded-lg" disabled={current >= pages} onClick={() => setPage(current + 1)}>
            ถัดไป
          </Button>
        </div>
      </div>
    </div>
  );
}
