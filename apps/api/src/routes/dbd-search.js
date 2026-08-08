// DBD (สำนักทะเบียนการค้า / Department of Business Development) lookup route.
//
// Right now this returns MOCK data so the frontend can be built and tested.
// It is structured so a real DBD API call can be dropped in later:
//   1. Add DBD_API_KEY (and DBD_API_BASE) to apps/api/.env
//   2. Replace the `mockSearch` call below with a real `fetch` to the DBD API,
//      mapping the upstream response into the same `DbdCompany` shape.
// The frontend never sees the key — it only calls this route via
// apiServerClient.fetch('/dbd/search?...').

// --- Mock DBD registry -------------------------------------------------------
const MOCK_REGISTRY = [
  {
    taxId: '0105538000123',
    name: 'หจก. รุ่งเรืองค้าเหล็ก',
    nameEn: 'RUNGRUEANG STEEL TRADING PARTNERSHIP',
    type: 'ห้างหุ้นส่วนจำกัด',
    status: 'ดำเนินการอยู่',
    capital: 5000000,
    registeredDate: '2541-03-12',
    address: '999 หมู่บ้าน อุตสาหกรรม ถนนบางนา-ตราด ต.บางพลี อ.บางพลี จ.สมุทรปราการ 10540',
    phone: '02-123-4567',
    email: 'somchai@rungrueang.co.th',
    directors: ['นายสมชาย ใจดี'],
  },
  {
    taxId: '0105545000987',
    name: 'บจก. ไทยโพลีเมอร์ อินดัสทรี',
    nameEn: 'THAI POLYMER INDUSTRY CO., LTD.',
    type: 'บริษัทจำกัด',
    status: 'ดำเนินการอยู่',
    capital: 20000000,
    registeredDate: '2545-07-22',
    address: '88/12 ถนนสุขุมวิท ต.คลองตัน อ.คลองเตย จ.กรุงเทพมหานคร 10110',
    phone: '02-771-2233',
    email: 'waraporn@thaipoly.com',
    directors: ['นางวราภรณ์ ศรีสุข'],
  },
  {
    taxId: '0125551000456',
    name: 'บจก. นครชัย ดิสทริบิวชั่น',
    nameEn: 'NAKORNCHAI DISTRIBUTION CO., LTD.',
    type: 'บริษัทจำกัด',
    status: 'ดำเนินการอยู่',
    capital: 10000000,
    registeredDate: '2551-11-05',
    address: '44 ถนนมิตรภาพอุดร ต.ในเมือง อ.เมือง จ.นครราชสีมา 30000',
    phone: '044-556-9910',
    email: 'anucha@nakornchai.co.th',
    directors: ['นางสาวอนุชา พูนทรัพย์'],
  },
  {
    taxId: '0303556000771',
    name: 'หจก. บ้านสวนวัสดุก่อสร้าง',
    nameEn: 'BANSUAN CONSTRUCTION MATERIALS PARTNERSHIP',
    type: 'ห้างหุ้นส่วนจำกัด',
    status: 'ดำเนินการอยู่',
    capital: 3000000,
    registeredDate: '2546-02-18',
    address: '12 หมู่ 7 ถนนเพชรเกษม ต.ท่าราบ อ.เมือง จ.เพชรบุรี 76000',
    phone: '032-448-1122',
    email: 'manee@bansuan.co.th',
    directors: ['นางมานี รักงาน'],
  },
  {
    taxId: '0405562000334',
    name: 'บจก. อีสานเทรดดิ้ง 2019',
    nameEn: 'ISAN TRADING 2019 CO., LTD.',
    type: 'บริษัทจำกัด',
    status: 'หยุดชะงัก',
    capital: 8000000,
    registeredDate: '2562-05-30',
    address: '555 ถนนมิตรภาพ ต.ในเมือง อ.เมือง จ.ขอนแก่น 40000',
    phone: '043-223-4477',
    email: 'kittisak@isantrading.com',
    directors: ['นายกิตติศักดิ์ ทองแท้'],
  },
  {
    taxId: '0835559000112',
    name: 'บจก. ภูเก็ตมารีน ซัพพลาย',
    nameEn: 'PHUKET MARINE SUPPLY CO., LTD.',
    type: 'บริษัทจำกัด',
    status: 'ดำเนินการอยู่',
    capital: 15000000,
    registeredDate: '2552-09-14',
    address: '77 ถนนถลาง ต.ตลาดเหนือ อ.ถลาง จ.ภูเก็ต 83110',
    phone: '076-909-7788',
    email: 'jaruwan@phuketmarine.co.th',
    directors: ['นางจารุวรรณ ทะเลใส'],
  },
  {
    taxId: '0105566000888',
    name: 'บจก. กรุงเทพโลจิสติกส์ เซ็นเตอร์',
    nameEn: 'BANGKOK LOGISTICS CENTER CO., LTD.',
    type: 'บริษัทจำกัด',
    status: 'ดำเนินการอยู่',
    capital: 50000000,
    registeredDate: '2549-04-25',
    address: '1/99 ถนนวงแหวนรอบนอก ต.ลาดกระบัง อ.ลาดกระบัง จ.กรุงเทพมหานคร 10520',
    phone: '02-326-7788',
    email: 'info@bkklogistics.co.th',
    directors: ['นายประเสริฐ ขนส่ง'],
  },
  {
    taxId: '0105557000222',
    name: 'บจก. เชียงใหม่ อะกรอเทค',
    nameEn: 'CHIANGMAI AGROTECH CO., LTD.',
    type: 'บริษัทจำกัด',
    status: 'ดำเนินการอยู่',
    capital: 12000000,
    registeredDate: '2550-08-11',
    address: '222 ถนนห้วยแก้ว ต.ช้างคลาน อ.เมือง จ.เชียงใหม่ 50100',
    phone: '053-222-333',
    email: 'contact@chiangmaiagro.co.th',
    directors: ['นายบุญรอด ไร่เกษตร'],
  },
];

function mockSearch(query) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  return MOCK_REGISTRY.filter(
    (c) =>
      c.name.toLowerCase().includes(q) ||
      c.nameEn.toLowerCase().includes(q) ||
      c.taxId.includes(q),
  );
}

// --- Route handler -----------------------------------------------------------
// GET /dbd/search?q=<name or taxId>
//
// When the real DBD API is wired up, replace the body of this handler with a
// fetch to DBD_API_BASE using DBD_API_KEY (read from process.env), then map
// the upstream payload to the same shape returned below. Keep the input
// validation and the thrown-error-on-failure pattern intact.
export default async (req, res) => {
  const { q } = req.query;
  if (!q || !String(q).trim()) {
    return res.status(422).json({
      error: 'พารามิเตอร์ q จำเป็นต้องระบุ (ชื่อบริษัท หรือเลขประจำตัวผู้เสียภาษี)',
    });
  }

  // --- MOCK implementation (replace with real DBD API call when ready) -----
  // Simulate network latency so the frontend loading states are exercised.
  await new Promise((resolve) => setTimeout(resolve, 450));
  const results = mockSearch(q);

  return res.json({
    source: 'dbd-mock',
    query: q,
    count: results.length,
    results,
  });

  // --- REAL implementation (template for the future) -----------------------
  // const DBD_API_KEY = process.env.DBD_API_KEY;
  // const DBD_API_BASE = process.env.DBD_API_BASE || 'https://api.dbd.go.th';
  // if (!DBD_API_KEY) {
  //   throw new Error('DBD_API_KEY is not set in apps/api/.env');
  // }
  // const upstream = await fetch(
  //   `${DBD_API_BASE}/v1/company?q=${encodeURIComponent(q)}`,
  //   { headers: { Authorization: `Bearer ${DBD_API_KEY}` } },
  // );
  // if (!upstream.ok) {
  //   throw new Error(`dbd search failed: ${upstream.status} ${upstream.statusText}`);
  // }
  // const data = await upstream.json();
  // return res.json({ source: 'dbd', query: q, count: data.length, results: data });
};
