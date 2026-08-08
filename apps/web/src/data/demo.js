// Demo dataset (tenant-scoped shape) — พร้อมเชื่อมต่อ API จริงในภายหลัง
export const tenant = {
  id: 'tnt_001',
  name: 'บริษัท สยามวัสดุ กรุ๊ป จำกัด',
  plan: 'Growth',
  brandColor: '#0F766E',
  limits: { users: 25, customers: 5000, storageGB: 50 },
  usage: { users: 12, customers: 1284, storageGB: 18.4 },
};

export const currentUser = {
  name: 'ณัฐพงษ์ วัฒนศิริ',
  role: 'Company Admin',
  email: 'natthapong@siamwasadu.co.th',
  tenantId: 'tnt_001',
};

export const roles = [
  { key: 'super_admin', label: 'Super Admin', desc: 'ดูแลทุก Tenant และการตั้งค่าระบบ', users: 1 },
  { key: 'company_admin', label: 'Company Admin', desc: 'จัดการผู้ใช้ กฎเครดิต และการตั้งค่าบริษัท', users: 2 },
  { key: 'finance', label: 'Finance', desc: 'บันทึกการชำระเงิน อนุมัติเครดิต ออกรายงาน', users: 3 },
  { key: 'sales', label: 'Sales', desc: 'ดูลูกหนี้ในความดูแล ขออนุมัติปลดล็อก', users: 4 },
  { key: 'manager', label: 'Manager', desc: 'อนุมัติคำขอขั้นที่สอง', users: 1 },
  { key: 'collector', label: 'Collector', desc: 'ติดตามหนี้ ส่งการแจ้งเตือน', users: 1 },
  { key: 'read_only', label: 'Read Only', desc: 'ดูข้อมูลอย่างเดียว', users: 0 },
];

export const kpis = {
  receivable: 48250000,
  overdue: 9840000,
  todayCollection: 1875000,
  creditUtilization: 72.4,
  collectionRate: 88.6,
  avgDSO: 47,
  notificationSuccess: 96.2,
  monthlyRevenue: 22400000,
};

export const agingBuckets = [
  { bucket: 'ยังไม่ครบกำหนด', amount: 38410000, count: 412 },
  { bucket: '1-30 วัน', amount: 5120000, count: 96 },
  { bucket: '31-60 วัน', amount: 2640000, count: 41 },
  { bucket: '61-90 วัน', amount: 1350000, count: 18 },
  { bucket: '90+ วัน', amount: 730000, count: 9 },
];

export const cashflowTrend = [
  { month: 'ม.ค.', collection: 18.2, invoiced: 21.4, forecast: 19.0 },
  { month: 'ก.พ.', collection: 19.6, invoiced: 22.1, forecast: 20.2 },
  { month: 'มี.ค.', collection: 17.4, invoiced: 20.8, forecast: 18.9 },
  { month: 'เม.ย.', collection: 21.1, invoiced: 23.5, forecast: 21.6 },
  { month: 'พ.ค.', collection: 22.8, invoiced: 24.2, forecast: 23.1 },
  { month: 'มิ.ย.', collection: 20.4, invoiced: 22.4, forecast: 21.8 },
];

export const gradeMix = [
  { grade: 'A', value: 486, risk: 'ต่ำ' },
  { grade: 'B', value: 512, risk: 'ปานกลาง' },
  { grade: 'C', value: 218, risk: 'สูง' },
  { grade: 'D', value: 68, risk: 'วิกฤต' },
];

export const collectionPerformance = [
  { name: 'สุภาพร', collected: 6.4, target: 7 },
  { name: 'ธนกฤต', collected: 5.9, target: 6 },
  { name: 'พิมพ์ชนก', collected: 5.1, target: 5.5 },
  { name: 'อรรถพล', collected: 4.2, target: 5 },
  { name: 'ศิรินทร์', collected: 3.6, target: 4 },
];

export const dunningHeatmap = [
  { day: 'จ.', hours: [2, 6, 12, 18, 9, 4] },
  { day: 'อ.', hours: [3, 8, 15, 14, 11, 5] },
  { day: 'พ.', hours: [1, 5, 19, 22, 13, 6] },
  { day: 'พฤ.', hours: [4, 9, 17, 20, 10, 3] },
  { day: 'ศ.', hours: [2, 11, 24, 26, 15, 7] },
];

export const customers = [
  { id: 'C-1001', code: 'CUS-1001', name: 'หจก. รุ่งเรืองค้าเหล็ก', taxId: '0105538000123', creditLimit: 3000000, term: 30, contact: 'คุณสมชาย ใจดี', phone: '081-234-5678', email: 'somchai@rungrueang.co.th', lineId: 'U9a1f...c7', owner: 'สุภาพร', grade: 'A', risk: 'ต่ำ', outstanding: 1840000, overdue: 0, status: 'ปกติ', dso: 32 },
  { id: 'C-1002', code: 'CUS-1002', name: 'บจก. ไทยโพลีเมอร์ อินดัสทรี', taxId: '0105545000987', creditLimit: 5000000, term: 45, contact: 'คุณวราภรณ์ ศรีสุข', phone: '089-771-2233', email: 'waraporn@thaipoly.com', lineId: 'U3b2e...d1', owner: 'ธนกฤต', grade: 'B', risk: 'ปานกลาง', outstanding: 4620000, overdue: 820000, status: 'เฝ้าระวัง', dso: 51 },
  { id: 'C-1003', code: 'CUS-1003', name: 'บจก. นครชัย ดิสทริบิวชั่น', taxId: '0125551000456', creditLimit: 2000000, term: 30, contact: 'คุณอนุชา พูนทรัพย์', phone: '082-556-9910', email: 'anucha@nakornchai.co.th', lineId: 'U7c8a...b4', owner: 'พิมพ์ชนก', grade: 'C', risk: 'สูง', outstanding: 2140000, overdue: 1310000, status: 'ระงับเครดิต', dso: 78 },
  { id: 'C-1004', code: 'CUS-1004', name: 'หจก. บ้านสวนวัสดุก่อสร้าง', taxId: '0303556000771', creditLimit: 800000, term: 15, contact: 'คุณมานี รักงาน', phone: '086-448-1122', email: 'manee@bansuan.co.th', lineId: 'U1d4f...a9', owner: 'อรรถพล', grade: 'A', risk: 'ต่ำ', outstanding: 312000, overdue: 0, status: 'ปกติ', dso: 21 },
  { id: 'C-1005', code: 'CUS-1005', name: 'บจก. อีสานเทรดดิ้ง 2019', taxId: '0405562000334', creditLimit: 1500000, term: 60, contact: 'คุณกิตติศักดิ์ ทองแท้', phone: '090-223-4477', email: 'kittisak@isantrading.com', lineId: 'U5e6b...f2', owner: 'ศิรินทร์', grade: 'D', risk: 'วิกฤต', outstanding: 1690000, overdue: 1690000, status: 'ระงับเครดิต', dso: 104 },
  { id: 'C-1006', code: 'CUS-1006', name: 'บจก. ภูเก็ตมารีน ซัพพลาย', taxId: '0835559000112', creditLimit: 2500000, term: 30, contact: 'คุณจารุวรรณ ทะเลใส', phone: '084-909-7788', email: 'jaruwan@phuketmarine.co.th', lineId: 'U8f3c...e6', owner: 'สุภาพร', grade: 'B', risk: 'ปานกลาง', outstanding: 1180000, overdue: 240000, status: 'ปกติ', dso: 44 },
];

export const invoices = [
  { id: 'INV-24060121', customer: 'หจก. รุ่งเรืองค้าเหล็ก', amount: 920000, vat: 64400, due: '2024-07-12', status: 'ค้างชำระ', outstanding: 920000, days: 3, pdf: 'INV-24060121.pdf' },
  { id: 'INV-24060118', customer: 'บจก. ไทยโพลีเมอร์ อินดัสทรี', amount: 1450000, vat: 101500, due: '2024-06-28', status: 'เกินกำหนด', outstanding: 820000, days: -12, pdf: 'INV-24060118.pdf' },
  { id: 'INV-24060104', customer: 'บจก. นครชัย ดิสทริบิวชั่น', amount: 1310000, vat: 91700, due: '2024-06-05', status: 'เกินกำหนด', outstanding: 1310000, days: -35, pdf: 'INV-24060104.pdf' },
  { id: 'INV-24060096', customer: 'หจก. บ้านสวนวัสดุก่อสร้าง', amount: 312000, vat: 21840, due: '2024-07-20', status: 'ค้างชำระ', outstanding: 312000, days: 11, pdf: 'INV-24060096.pdf' },
  { id: 'INV-24050088', customer: 'บจก. อีสานเทรดดิ้ง 2019', amount: 1690000, vat: 118300, due: '2024-05-18', status: 'เกินกำหนด', outstanding: 1690000, days: -53, pdf: 'INV-24050088.pdf' },
  { id: 'INV-24050071', customer: 'บจก. ภูเก็ตมารีน ซัพพลาย', amount: 640000, vat: 44800, due: '2024-06-30', status: 'ชำระแล้ว', outstanding: 0, days: 0, pdf: 'INV-24050071.pdf' },
];

export const payments = [
  { id: 'PMT-9021', date: '2024-07-01', customer: 'บจก. ภูเก็ตมารีน ซัพพลาย', invoice: 'INV-24050071', amount: 640000, method: 'PromptPay QR', slip: 'slip-9021.jpg', status: 'ยืนยันแล้ว' },
  { id: 'PMT-9020', date: '2024-06-30', customer: 'หจก. รุ่งเรืองค้าเหล็ก', invoice: 'INV-24060099', amount: 480000, method: 'โอนเงิน', slip: 'slip-9020.jpg', status: 'ยืนยันแล้ว' },
  { id: 'PMT-9019', date: '2024-06-29', customer: 'บจก. ไทยโพลีเมอร์ อินดัสทรี', invoice: 'INV-24060118', amount: 630000, method: 'เช็ค', slip: 'slip-9019.jpg', status: 'รอตรวจสอบ' },
  { id: 'PMT-9018', date: '2024-06-28', customer: 'หจก. บ้านสวนวัสดุก่อสร้าง', invoice: 'INV-24060090', amount: 155000, method: 'PromptPay QR', slip: 'slip-9018.jpg', status: 'ยืนยันแล้ว' },
];

export const creditRules = [
  { id: 'RULE-01', name: 'ระงับออเดอร์เมื่อค้างเกิน 15 วัน', condition: 'overdue_days > 15', action: 'บล็อกใบสั่งขาย', severity: 'สูง', active: true, hits: 42 },
  { id: 'RULE-02', name: 'ระงับเมื่อใช้วงเงินเกิน 100%', condition: 'credit_utilization > 100', action: 'บล็อกใบสั่งขาย', severity: 'สูง', active: true, hits: 27 },
  { id: 'RULE-03', name: 'เตือนเมื่อใช้วงเงินเกิน 85%', condition: 'credit_utilization > 85', action: 'แจ้งเตือนฝ่ายขาย', severity: 'กลาง', active: true, hits: 118 },
  { id: 'RULE-04', name: 'ลดเกรดเมื่อจ่ายช้าเฉลี่ย > 20 วัน', condition: 'avg_payment_delay > 20', action: 'ปรับเกรดเป็น C', severity: 'กลาง', active: false, hits: 9 },
];

export const approvals = [
  { id: 'APR-3301', customer: 'บจก. นครชัย ดิสทริบิวชั่น', requester: 'พิมพ์ชนก', amount: 450000, reason: 'ลูกค้ายืนยันโอนภายในวันศุกร์', stage: 'Manager', status: 'รออนุมัติ', created: '2024-07-01' },
  { id: 'APR-3300', customer: 'บจก. อีสานเทรดดิ้ง 2019', requester: 'ศิรินทร์', amount: 300000, reason: 'ออเดอร์เร่งด่วนโครงการรัฐ', stage: 'Finance', status: 'รออนุมัติ', created: '2024-06-30' },
  { id: 'APR-3298', customer: 'บจก. ไทยโพลีเมอร์ อินดัสทรี', requester: 'ธนกฤต', amount: 800000, reason: 'เพิ่มวงเงินชั่วคราว 30 วัน', stage: 'Owner', status: 'อนุมัติแล้ว', created: '2024-06-27' },
  { id: 'APR-3295', customer: 'หจก. บ้านสวนวัสดุก่อสร้าง', requester: 'อรรถพล', amount: 120000, reason: 'ขอปลดล็อกชั่วคราว', stage: 'Manager', status: 'ปฏิเสธ', created: '2024-06-24' },
];

export const dunningSteps = [
  { code: 'D-7', title: 'แจ้งเตือนล่วงหน้า', channel: 'LINE', sent: 312, success: 305, desc: 'แจ้งลูกค้าก่อนครบกำหนด 7 วัน' },
  { code: 'D-Day', title: 'ส่งใบแจ้งหนี้', channel: 'Email', sent: 288, success: 281, desc: 'ส่งใบแจ้งหนี้พร้อม PromptPay QR' },
  { code: 'D+7', title: 'ติดตามครั้งที่ 1', channel: 'LINE', sent: 96, success: 89, desc: 'ทวงถามอย่างสุภาพพร้อมยอดค้าง' },
  { code: 'D+15', title: 'ล็อกเครดิตอัตโนมัติ', channel: 'Email + LINE', sent: 41, success: 40, desc: 'ระงับการเปิดออเดอร์ใหม่ทันที' },
];

export const notifications = [
  { id: 'NT-77120', time: '09:42', channel: 'LINE', to: 'หจก. รุ่งเรืองค้าเหล็ก', template: 'D-7 Reminder', status: 'สำเร็จ' },
  { id: 'NT-77119', time: '09:40', channel: 'Email', to: 'บจก. ไทยโพลีเมอร์ อินดัสทรี', template: 'D+7 Follow-up', status: 'สำเร็จ' },
  { id: 'NT-77118', time: '09:31', channel: 'LINE', to: 'บจก. อีสานเทรดดิ้ง 2019', template: 'D+15 Hard Lock', status: 'ล้มเหลว' },
  { id: 'NT-77117', time: '09:12', channel: 'Email', to: 'บจก. นครชัย ดิสทริบิวชั่น', template: 'Statement', status: 'รอส่ง' },
  { id: 'NT-77116', time: '08:58', channel: 'LINE', to: 'บจก. ภูเก็ตมารีน ซัพพลาย', template: 'ขอบคุณการชำระเงิน', status: 'สำเร็จ' },
];

export const auditLog = [
  { id: 'LOG-5521', time: '2024-07-02 09:44', user: 'ณัฐพงษ์ (Admin)', action: 'UPDATE', entity: 'customer:CUS-1003', ip: '203.150.11.24', before: 'credit_limit=2,500,000', after: 'credit_limit=2,000,000' },
  { id: 'LOG-5520', time: '2024-07-02 09:20', user: 'สุภาพร (Finance)', action: 'APPROVAL', entity: 'approval:APR-3298', ip: '203.150.11.31', before: 'stage=Finance', after: 'stage=Owner' },
  { id: 'LOG-5519', time: '2024-07-02 08:55', user: 'ธนกฤต (Sales)', action: 'LOGIN', entity: 'auth:session', ip: '171.98.44.10', before: '-', after: 'success' },
  { id: 'LOG-5518', time: '2024-07-01 17:32', user: 'พิมพ์ชนก (Sales)', action: 'EXPORT', entity: 'report:aging', ip: '171.98.44.87', before: '-', after: 'aging_2024-06.xlsx' },
];

export const reports = [
  { name: 'รายงานอายุหนี้ (Aging Report)', desc: 'แยกตามช่วงวันค้างชำระและผู้ดูแล', tag: 'การเงิน' },
  { name: 'รายงานการจัดเก็บ (Collection Report)', desc: 'ผลการติดตามหนี้รายทีมและรายบุคคล', tag: 'ปฏิบัติการ' },
  { name: 'บัญชีแยกลูกค้า (Customer Ledger)', desc: 'รายการเคลื่อนไหวรายลูกค้า', tag: 'การเงิน' },
  { name: 'ประมาณการกระแสเงินสด', desc: 'พยากรณ์เงินสดรับ 90 วันข้างหน้า', tag: 'วางแผน' },
  { name: 'Credit Exposure', desc: 'ความเสี่ยงวงเงินคงค้างรายเกรด', tag: 'ความเสี่ยง' },
  { name: 'Payment Trend', desc: 'พฤติกรรมการชำระย้อนหลัง 12 เดือน', tag: 'วิเคราะห์' },
  { name: 'Sales vs Collection', desc: 'เปรียบเทียบยอดขายกับยอดเก็บเงิน', tag: 'วิเคราะห์' },
];

export const connectors = [
  { name: 'LINE Messaging API', status: 'พร้อมเชื่อมต่อ', type: 'การแจ้งเตือน' },
  { name: 'LINE LIFF', status: 'พร้อมเชื่อมต่อ', type: 'พอร์ทัลลูกค้า' },
  { name: 'PromptPay QR', status: 'เชื่อมต่อแล้ว', type: 'การชำระเงิน' },
  { name: 'FlowAccount', status: 'พร้อมเชื่อมต่อ', type: 'บัญชี' },
  { name: 'PEAK', status: 'พร้อมเชื่อมต่อ', type: 'บัญชี' },
  { name: 'Express', status: 'พร้อมเชื่อมต่อ', type: 'บัญชี' },
  { name: 'SAP B1', status: 'แผนพัฒนา', type: 'ERP' },
  { name: 'Microsoft Dynamics', status: 'แผนพัฒนา', type: 'ERP' },
  { name: 'Odoo', status: 'แผนพัฒนา', type: 'ERP' },
  { name: 'Webhook / REST API', status: 'เชื่อมต่อแล้ว', type: 'แพลตฟอร์ม' },
];

export const plans = [
  { name: 'Starter', price: 2900, users: 5, customers: 500, storage: '10 GB', features: ['Dashboard', 'ใบแจ้งหนี้', 'ทวงหนี้อัตโนมัติ (Email)'] },
  { name: 'Growth', price: 7900, users: 25, customers: 5000, storage: '50 GB', features: ['ทุกอย่างใน Starter', 'LINE Notification', 'Credit Rule Engine', 'Approval Workflow'], popular: true },
  { name: 'Enterprise', price: 19900, users: 'ไม่จำกัด', customers: 'ไม่จำกัด', storage: '500 GB', features: ['ทุกอย่างใน Growth', 'ERP Connector', 'SSO / MFA บังคับ', 'SLA และผู้ดูแลเฉพาะ'] },
];

export const gradeColor = {
  A: 'hsl(var(--success))',
  B: 'hsl(var(--primary))',
  C: 'hsl(var(--warning))',
  D: 'hsl(var(--destructive))',
};

export const rolePermissions = {
  super_admin: ['จัดการทุก Tenant', 'ตั้งค่าระบบ', 'จัดการผู้ใช้ทุกคน', 'ดูรายงานทั้งหมด', 'อนุมัติเครดิตทุกระดับ'],
  company_admin: ['จัดการผู้ใช้ในบริษัท', 'ตั้งค่ากฎเครดิต', 'ตั้งค่าองค์กร', 'อนุมัติเครดิต', 'ดูรายงานทั้งหมด'],
  finance: ['บันทึกการชำระเงิน', 'อนุมัติเครดิต', 'ออกรายงาน', 'ดูใบแจ้งหนี้', 'ดูการชำระเงิน'],
  sales: ['ดูลูกค้าในความดูแล', 'ขออนุมัติปลดล็อก', 'สร้างใบแจ้งหนี้', 'ดูรายงานของตัวเอง'],
  manager: ['อนุมัติคำขอขั้นที่สอง', 'ดูรายงานทีม', 'ดูลูกค้าในทีม'],
  collector: ['ติดตามหนี้', 'ส่งการแจ้งเตือน', 'บันทึกผลการติดตาม', 'ดูรายการทวงหนี้'],
  read_only: ['ดูข้อมูลทั้งหมด', 'ส่งออกรายงาน'],
};

export const users = [
  { id: 'U-001', name: 'ณัฐพงษ์ วัฒนศิริ', email: 'natthapong@siamwasadu.co.th', role: 'company_admin', status: 'ใช้งาน', added: '2024-01-15', lastLogin: '2024-07-02 09:20', avatar: 'ณพ' },
  { id: 'U-002', name: 'สุภาพร จันทร์เพ็ญ', email: 'supaporn@siamwasadu.co.th', role: 'finance', status: 'ใช้งาน', added: '2024-01-20', lastLogin: '2024-07-02 08:45', avatar: 'สพ' },
  { id: 'U-003', name: 'ธนกฤต พงศ์พัฒน์', email: 'thanakrit@siamwasadu.co.th', role: 'sales', status: 'ใช้งาน', added: '2024-02-01', lastLogin: '2024-07-02 08:55', avatar: 'ธก' },
  { id: 'U-004', name: 'พิมพ์ชนก รัตนโชติ', email: 'pimchanok@siamwasadu.co.th', role: 'sales', status: 'ใช้งาน', added: '2024-02-10', lastLogin: '2024-07-01 17:32', avatar: 'พช' },
  { id: 'U-005', name: 'อรรถพล ศรีสุวรรณ', email: 'attapol@siamwasadu.co.th', role: 'sales', status: 'ใช้งาน', added: '2024-02-15', lastLogin: '2024-06-30 16:10', avatar: 'อพ' },
  { id: 'U-006', name: 'ศิรินทร์ บุญมี', email: 'sirin@siamwasadu.co.th', role: 'collector', status: 'ใช้งาน', added: '2024-03-01', lastLogin: '2024-07-02 07:30', avatar: 'ศร' },
  { id: 'U-007', name: 'วิชัย ตันติกุล', email: 'wichai@siamwasadu.co.th', role: 'manager', status: 'ใช้งาน', added: '2024-01-18', lastLogin: '2024-07-01 18:00', avatar: 'วช' },
  { id: 'U-008', name: 'ปรีดา ขจรศักดิ์', email: 'preeda@siamwasadu.co.th', role: 'finance', status: 'ระงับ', added: '2024-03-12', lastLogin: '2024-06-15 14:22', avatar: 'ปร' },
  { id: 'U-009', name: 'มนัส ใจดี', email: 'manas@siamwasadu.co.th', role: 'read_only', status: 'รอเชิญ', added: '2024-06-28', lastLogin: '-', avatar: 'มน' },
  { id: 'U-010', name: 'อัจฉรา วงศ์สวัสดิ์', email: 'atchara@siamwasadu.co.th', role: 'finance', status: 'ใช้งาน', added: '2024-04-05', lastLogin: '2024-07-01 09:15', avatar: 'อจ' },
];

export const loginHistory = [
  { id: 'LH-901', user: 'ณัฐพงษ์ วัฒนศิริ', time: '2024-07-02 09:20', ip: '203.150.11.24', device: 'Chrome · Windows', status: 'สำเร็จ' },
  { id: 'LH-900', user: 'สุภาพร จันทร์เพ็ญ', time: '2024-07-02 08:45', ip: '203.150.11.31', device: 'Safari · macOS', status: 'สำเร็จ' },
  { id: 'LH-899', user: 'ธนกฤต พงศ์พัฒน์', time: '2024-07-02 08:55', ip: '171.98.44.10', device: 'LINE · iOS', status: 'สำเร็จ' },
  { id: 'LH-898', user: 'ศิรินทร์ บุญมี', time: '2024-07-02 07:30', ip: '182.53.20.77', device: 'Chrome · Android', status: 'สำเร็จ' },
  { id: 'LH-897', user: 'ปรีดา ขจรศักดิ์', time: '2024-06-15 14:22', ip: '49.230.55.12', device: 'Chrome · Windows', status: 'ล้มเหลว' },
  { id: 'LH-896', user: 'วิชัย ตันติกุล', time: '2024-07-01 18:00', ip: '203.150.11.40', device: 'Edge · Windows', status: 'สำเร็จ' },
  { id: 'LH-895', user: 'อัจฉรา วงศ์สวัสดิ์', time: '2024-07-01 09:15', ip: '203.150.11.55', device: 'Safari · macOS', status: 'สำเร็จ' },
  { id: 'LH-894', user: 'พิมพ์ชนก รัตนโชติ', time: '2024-07-01 17:32', ip: '171.98.44.87', device: 'Chrome · Windows', status: 'สำเร็จ' },
];

export const creditRuleTemplates = [
  { id: 'CRT-01', name: 'ระงับเมื่อค้างเกิน 15 วัน', desc: 'บล็อกใบสั่งขายอัตโนมัติ', active: true },
  { id: 'CRT-02', name: 'เตือนเมื่อใช้วงเงินเกิน 85%', desc: 'แจ้งเตือนฝ่ายขาย', active: true },
  { id: 'CRT-03', name: 'ลดเกรดเมื่อจ่ายช้าเฉลี่ย > 20 วัน', desc: 'ปรับเกรดเป็น C อัตโนมัติ', active: false },
  { id: 'CRT-04', name: 'ระงับเมื่อใช้วงเงินเกิน 100%', desc: 'บล็อกใบสั่งขายทันที', active: true },
];
