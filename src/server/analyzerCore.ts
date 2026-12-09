// ================================================================
// Core shipping & customer analytics engine (ported 1:1 from analyzer_core.py)
// Supports air, sea, transfers, customer activity, comprehensive analysis,
// K-Means smart segmentation with Silhouette score, follow-up summary,
// and generic smart profiling.
// ================================================================

export type CellValue = string | number | boolean | Date | null | undefined;
export type DataRow = Record<string, CellValue>;

export interface TableFrame {
  columns: string[];
  rows: DataRow[];
  columnMapping?: Record<string, string>;
  silhouetteScore?: number | null;
}

export interface KpiItem {
  label: string;
  value: number;
}

export interface ChartPoint {
  label: string;
  value: number;
}

export interface FallbackOutcome {
  result: TableFrame;
  kpis: KpiItem[];
  charts: {
    classification: ChartPoint[];
    monthly: ChartPoint[];
  };
  customer_count: number;
  note_ar: string;
}

export const MONTH_KEY_RE = /^\d{4}-\d{2}$/;

export function isMonthColumn(col: string): boolean {
  return MONTH_KEY_RE.test(col);
}

export const COLUMN_LABELS_AR: Record<string, string> = {
  "Customer Code": "كود العميل",
  "Customer Name": "اسم العميل",
  "LastOrderId": "رقم آخر طلب",
  "Recieve Date": "تاريخ آخر استلام",
  "Receive Date": "تاريخ آخر استلام",
  "Branch": "الفرع",
  "ShipmentCount": "عدد الشحنات",
  "TotalBoxes": "إجمالي الصناديق",
  "TotalWeight": "إجمالي الوزن (كجم)",
  "AverageWeightPerShipment": "متوسط وزن الشحنة (كجم)",
  "TotalVolume": "إجمالي الحجم (م³)",
  "AverageVolumePerShipment": "متوسط حجم الشحنة (م³)",
  "Last Order Id": "رقم آخر طلب",
  "Last Date": "تاريخ آخر عملية",
  "TotalOrders": "إجمالي الطلبات",
  "TotalSp": "إجمالي عمليات التحويل الفرعية",
  "TotalRMP": "إجمالي مبلغ التحويل باليوان",
  "TotalUSD": "إجمالي المبلغ بالدولار",
  "MaxUSD": "أعلى مبلغ بالدولار",
  "AvgUSD": "متوسط المبلغ بالدولار",
  "MaxRMP": "أعلى مبلغ باليوان",
  "AvgRMP": "متوسط مبلغ التحويل باليوان",
  "Account Open Date": "تاريخ فتح الحساب",
  "First Activity Date": "تاريخ أول نشاط",
  "Days to First Activity": "الأيام حتى أول نشاط",
  "Last Activity Date": "تاريخ آخر نشاط",
  "Highest Status": "أعلى حالة متابعة",
  "Category": "فئة النشاط",
  "Countries": "الدول",
  "LastOrderId IN AIR": "رقم آخر طلب جوي",
  "AIR Recieve Date": "تاريخ آخر استلام جوي",
  "LastOrderId IN SEA": "رقم آخر طلب بحري",
  "SEA Recieve Date": "تاريخ آخر استلام بحري",
  "LastOrderId IN TRANSFER": "رقم آخر طلب تحويل",
  "TRANS Last Date": "تاريخ آخر تحويل",
  "TotalShipmentsInAir": "إجمالي الشحنات الجوية",
  "TotalShipmentsInSea": "إجمالي الشحنات البحرية",
  "TotalOrderTransfers": "إجمالي طلبات التحويل",
  "TotalBoxesInAir": "إجمالي الصناديق الجوية",
  "TotalBoxesInSea": "إجمالي الصناديق البحرية",
  "TotalSpInTransfers": "إجمالي عمليات التحويل الفرعية",
  "Cluster": "رقم المجموعة",
  "Shipment Date": "تاريخ الشحنة",
  "Weight": "الوزن (كجم)",
  "Volume": "الحجم (م³)",
  "NO Of Packages": "عدد الطرود",
  "Order Id": "رقم الطلب",
  "Follow Up Status": "حالة المتابعة",
  "RMB Amount": "المبلغ باليوان",
  "USD Amount": "المبلغ بالدولار",
  "Amount": "المبلغ",
  "Currency": "العملة",
  "Country": "الدولة",
  "Phone": "رقم الهاتف",
  "Date": "التاريخ",
  "عدد السجلات": "عدد السجلات",
  "أعلى حالة متابعة": "أعلى حالة متابعة",
  "آخر حالة": "آخر حالة",
  "تفصيل الحالات": "تفصيل الحالات",
  "تاريخ آخر تحديث": "تاريخ آخر تحديث",
  "Source Sheet": "ورقة المصدر",
  "التصنيف العام": "التصنيف العام",
  "وصف عام": "وصف عام",
  "نمط_الشحن": "نمط الشحن",
  "تفاصيل_الشحن": "تفاصيل الشحن",
  "نمط_التحويل": "نمط التحويل",
  "تفاصيل_التحويل": "تفاصيل التحويل",
  "احتمال_التوقف": "احتمال التوقف",
  "التصنيف العام للجوي": "التصنيف العام للجوي",
  "تفاصيل_الشحن_الجوي": "تفاصيل الشحن الجوي",
  "التصنيف العام للبحري": "التصنيف العام للبحري",
  "تفاصيل_الشحن_البحري": "تفاصيل الشحن البحري",
  "التصنيف العام للحوالات": "التصنيف العام للحوالات",
  "احتمال_التوقف_جوي": "احتمال التوقف (جوي)",
  "احتمال_التوقف_بحري": "احتمال التوقف (بحري)",
  "احتمال_التوقف_حوالات": "احتمال التوقف (حوالات)",
};

export function arabicLabel(column: string): string {
  if (isMonthColumn(column)) return column;
  return COLUMN_LABELS_AR[column] ?? column.replace(/_/g, " ");
}

export function isEmptyCell(value: unknown): boolean {
  if (value === null || value === undefined) return true;
  if (typeof value === "number" && Number.isNaN(value)) return true;
  if (value instanceof Date && Number.isNaN(value.getTime())) return true;
  if (typeof value === "string" && value.trim() === "") return true;
  return false;
}

export function normalizeCodeValue(value: unknown): string {
  if (isEmptyCell(value)) return "";
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return "";
    if (Number.isInteger(value)) return String(Math.trunc(value));
    return String(value);
  }
  const text = String(value).trim();
  if (text.endsWith(".0") && /^-?\d+$/.test(text.slice(0, -2))) {
    return text.slice(0, -2);
  }
  return text;
}

export function westernDigits(text: string): string {
  const arabicIndic = "٠١٢٣٤٥٦٧٨٩";
  const persian = "۰۱۲۳۴۵۶۷۸۹";
  let out = "";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const idxAr = arabicIndic.indexOf(ch);
    if (idxAr !== -1) {
      out += String(idxAr);
      continue;
    }
    const idxFa = persian.indexOf(ch);
    if (idxFa !== -1) {
      out += String(idxFa);
      continue;
    }
    out += ch;
  }
  return out;
}

export function toNumeric(value: unknown): number | null {
  if (value === null || value === undefined || typeof value === "boolean") {
    return null;
  }
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : null;
  }
  if (value instanceof Date) return null;
  const cleaned = westernDigits(String(value))
    .replace(/[,،\s%$€£]/g, "")
    .trim();
  if (!cleaned) return null;
  const num = Number(cleaned);
  return Number.isFinite(num) ? num : null;
}

export function formatYmd(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function formatYearMonth(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  return `${y}-${m}`;
}

export function parseDateValue(value: unknown): Date | null {
  if (isEmptyCell(value) || typeof value === "boolean") return null;
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    // Normalize to UTC midnight using rounded UTC date to avoid SheetJS DST/43s offsets
    const adjusted = new Date(value.getTime() + 12 * 3600 * 1000);
    return new Date(
      Date.UTC(
        adjusted.getUTCFullYear(),
        adjusted.getUTCMonth(),
        adjusted.getUTCDate()
      )
    );
  }
  if (typeof value === "number") {
    // Only interpret plausible Excel serial date numbers (1950..2100)
    if (value >= 18264 && value <= 73050) {
      const epochMs = Date.UTC(1899, 11, 30);
      const ms = epochMs + Math.round(value) * 86400000;
      const d = new Date(ms);
      if (!Number.isNaN(d.getTime())) return d;
    }
    return null;
  }
  const raw = westernDigits(String(value)).trim();
  if (!raw) return null;
  // Reject pure numbers (don't treat e.g. "2024" or "15" as a date)
  if (/^[-+]?[\d,.\s%]+$/.test(raw)) return null;

  // YYYY-MM-DD or YYYY/MM/DD (with optional time)
  let m = raw.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T\s].*)?$/);
  if (m) {
    const year = Number(m[1]);
    const month = Number(m[2]);
    const day = Number(m[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year >= 1900 && year <= 2100) {
      return new Date(Date.UTC(year, month - 1, day));
    }
  }

  // DD/MM/YYYY or MM/DD/YYYY (with optional time)
  m = raw.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})(?:[T\s].*)?$/);
  if (m) {
    let a = Number(m[1]);
    let b = Number(m[2]);
    let year = Number(m[3]);
    if (year < 100) year += year >= 70 ? 1900 : 2000;
    let month: number;
    let day: number;
    if (a > 12 && b <= 12) {
      day = a;
      month = b;
    } else if (b > 12 && a <= 12) {
      month = a;
      day = b;
    } else {
      // Pandas default is month-first unless ambiguous; match pandas to_datetime behavior
      month = a;
      day = b;
    }
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31 && year >= 1900 && year <= 2100) {
      return new Date(Date.UTC(year, month - 1, day));
    }
  }

  // Fallback native Date.parse for textual dates like "Jan 15, 2025" or ISO timestamps
  const parsedMs = Date.parse(raw);
  if (!Number.isNaN(parsedMs)) {
    const d = new Date(parsedMs);
    const y = d.getUTCFullYear();
    if (y >= 1900 && y <= 2100) {
      return new Date(Date.UTC(y, d.getUTCMonth(), d.getUTCDate()));
    }
  }
  return null;
}

export function buildMonthRange(minYm: string, maxYm: string): string[] {
  const [y1, m1] = minYm.split("-").map(Number);
  const [y2, m2] = maxYm.split("-").map(Number);
  const months: string[] = [];
  let y = y1;
  let m = m1;
  while (y < y2 || (y === y2 && m <= m2)) {
    months.push(`${String(y).padStart(4, "0")}-${String(m).padStart(2, "0")}`);
    m++;
    if (m > 12) {
      m = 1;
      y++;
    }
  }
  return months;
}

export const COLUMN_ALIASES: Record<string, string[]> = {
  "Customer Code": [
    "customer code", "customer id", "customer no", "customer number",
    "كود العميل", "رقم العميل", "معرف العميل", "رقم الحساب",
    "code", "كود",
  ],
  "Customer Name": [
    "customer name", "اسم العميل", "اسم الزبون", "العميل", "الزبون",
    "name", "الاسم",
  ],
  "Recieve Date": [
    "recieve date", "receive date", "received date", "shipment date",
    "shipping date", "تاريخ الاستلام", "تاريخ الشحن", "تاريخ استلام الشحنة",
    "recieve", "receive",
  ],
  "Date": [
    "date", "last date", "transfer date", "order date", "created date",
    "account open date", "التاريخ", "تاريخ", "تاريخ العملية",
    "تاريخ التحويل", "تاريخ الطلب", "تاريخ الإنشاء", "تاريخ فتح الحساب",
  ],
  "Weight": [
    "weight", "weigth", "weight kg", "gross weight", "الوزن",
    "الوزن الإجمالي", "الوزن كجم", "وزن", "kg", "كجم",
  ],
  "Volume": [
    "volume", "volume cbm", "cbm", "الحجم", "الحجم م3", "حجم",
    "متر مكعب", "vol",
  ],
  "NO Of Packages": [
    "no of packages", "number of packages", "packages", "boxes",
    "pieces", "cartons", "عدد الطرود", "عدد الكراتين",
    "عدد الصناديق", "عدد القطع", "الطرود", "الكراتين", "الصناديق",
  ],
  "Order Id": [
    "order id", "order no", "order number", "shipment id",
    "shipment no", "shipment code", "tracking number", "tracking no",
    "رقم الطلب", "رقم الشحنة", "رقم الطلبية", "رقم التتبع",
    "كود الشحنة", "order",
  ],
  "Branch": ["branch", "الفرع", "فرع", "المكتب"],
  "Follow Up Status": [
    "follow up status", "followup status", "shipment status", "status",
    "حالة المتابعة", "حالة الشحنة", "الحالة", "المتابعة",
  ],
  "RMB Amount": [
    "rmb amount", "rmp amount", "rmb", "rmp", "مبلغ اليوان",
    "المبلغ باليوان", "اليوان",
  ],
  "USD Amount": [
    "usd amount", "usd", "المبلغ بالدولار", "الدولار",
  ],
  "Amount": [
    "amount", "total amount", "المبلغ", "المبلغ الإجمالي", "القيمة",
  ],
  "Currency": ["currency", "العملة", "عملة"],
  "Country": [
    "country", "destination", "الدولة", "البلد", "الوجهة",
    "بلد الوجهة", "دولة الوجهة",
  ],
  "Phone": [
    "phone", "mobile", "telephone", "الهاتف", "رقم الهاتف",
    "الجوال", "رقم الجوال", "رقم الموبايل",
  ],
};

export const COLUMN_NEGATIVE_WORDS: Record<string, string[]> = {
  "Customer Code": [
    "supplier", "vendor", "branch", "product", "item",
    "المورد", "الفرع", "المنتج",
  ],
  "Customer Name": [
    "supplier", "vendor", "branch", "product",
    "المورد", "الفرع", "المنتج",
  ],
  "Date": ["birth", "الميلاد"],
  "Recieve Date": ["birth", "الميلاد"],
};

export function normalizeHeaderName(value: unknown): string {
  let text = String(value ?? "").normalize("NFKC");
  text = text.replace(/[\u064b-\u0652\u0640]/g, "");
  const replacements: [string, string][] = [
    ["إ", "ا"], ["أ", "ا"], ["آ", "ا"], ["ٱ", "ا"],
    ["ة", "ه"], ["ى", "ي"], ["ؤ", "و"], ["ئ", "ي"],
  ];
  for (const [src, dst] of replacements) {
    text = text.split(src).join(dst);
  }
  text = text.toLowerCase().replace(/[_\-/\\|().:;،]+/g, " ");
  return text.replace(/\s+/g, " ").trim();
}

const NORMALIZED_ALIASES: Record<string, string[]> = Object.fromEntries(
  Object.entries(COLUMN_ALIASES).map(([canonical, aliases]) => [
    canonical,
    aliases.map((a) => normalizeHeaderName(a)),
  ])
);

function isSubset(small: Set<string>, big: Set<string>): boolean {
  for (const item of small) {
    if (!big.has(item)) return false;
  }
  return true;
}

export function columnMatchScores(column: unknown): Array<[number, number, string]> {
  const header = normalizeHeaderName(column);
  if (!header) return [];
  const headerTokens = new Set(header.split(" ").filter(Boolean));
  const scores: Array<[number, number, string]> = [];

  for (const [canonical, aliases] of Object.entries(NORMALIZED_ALIASES)) {
    const negatives = COLUMN_NEGATIVE_WORDS[canonical] ?? [];
    if (negatives.some((w) => header.includes(normalizeHeaderName(w)))) {
      continue;
    }
    let best = 0;
    let bestLen = 0;
    for (const alias of aliases) {
      if (!alias) continue;
      const aliasTokens = new Set(alias.split(" ").filter(Boolean));
      let score = 0;
      if (header === alias) {
        score = 100;
      } else if (
        aliasTokens.size > 0 &&
        (isSubset(aliasTokens, headerTokens) || isSubset(headerTokens, aliasTokens))
      ) {
        score = 72;
      } else if (
        alias.length >= 4 &&
        header.length >= 4 &&
        (header.includes(alias) || alias.includes(header))
      ) {
        score = 62;
      } else {
        continue;
      }
      if (score > best || (score === best && alias.length > bestLen)) {
        best = score;
        bestLen = alias.length;
      }
    }
    if (best > 0) {
      scores.push([best, bestLen, canonical]);
    }
  }

  scores.sort((a, b) => b[0] - a[0] || b[1] - a[1] || (b[2] > a[2] ? 1 : -1));
  return scores;
}

export function cloneFrame(frame: TableFrame): TableFrame {
  return {
    columns: [...frame.columns],
    rows: frame.rows.map((r) => ({ ...r })),
    columnMapping: frame.columnMapping ? { ...frame.columnMapping } : undefined,
    silhouetteScore: frame.silhouetteScore,
  };
}

export function normalizeColumns(frame: TableFrame): TableFrame {
  if (!frame || frame.columns.length === 0) return frame;

  const candidates: Array<[number, number, number, string]> = [];
  frame.columns.forEach((col, position) => {
    for (const [score, aliasLen, canonical] of columnMatchScores(col)) {
      candidates.push([score, aliasLen, position, canonical]);
    }
  });
  candidates.sort(
    (a, b) =>
      b[0] - a[0] ||
      b[1] - a[1] ||
      b[2] - a[2] ||
      (b[3] > a[3] ? 1 : -1)
  );

  const renameByPosition = new Map<number, string>();
  const usedPositions = new Set<number>();
  const usedCanonicals = new Set<string>();

  for (const [, , position, canonical] of candidates) {
    if (usedPositions.has(position) || usedCanonicals.has(canonical)) continue;
    usedPositions.add(position);
    usedCanonicals.add(canonical);
    const original = frame.columns[position];
    if (original !== canonical) {
      renameByPosition.set(position, canonical);
    }
  }

  const newColumns: string[] = [];
  const mapping: Record<string, string> = {};
  const usedFinalNames = new Set<string>();

  frame.columns.forEach((col, pos) => {
    let target = renameByPosition.get(pos) ?? col;
    if (target in COLUMN_ALIASES) {
      mapping[col] = target;
    }
    if (usedFinalNames.has(target)) {
      let c = 2;
      while (usedFinalNames.has(`${target}_${c}`)) c++;
      target = `${target}_${c}`;
    }
    usedFinalNames.add(target);
    newColumns.push(target);
  });

  const newRows: DataRow[] = frame.rows.map((row) => {
    const out: DataRow = {};
    frame.columns.forEach((oldCol, pos) => {
      out[newColumns[pos]] = row[oldCol];
    });
    return out;
  });

  return {
    columns: newColumns,
    rows: newRows,
    columnMapping: mapping,
    silhouetteScore: frame.silhouetteScore,
  };
}

function headerRowScore(values: unknown[]): number {
  let nonempty = 0;
  let textCells = 0;
  let numericCells = 0;
  let dateCells = 0;
  let aliasMatches = 0;
  let longCells = 0;
  const seen = new Set<string>();

  for (const value of values) {
    if (isEmptyCell(value)) continue;
    nonempty++;
    seen.add(String(value).trim().toLowerCase());
    if (value instanceof Date) {
      dateCells++;
    } else if (typeof value === "number") {
      numericCells++;
    } else if (typeof value === "string") {
      const text = value.trim();
      const western = westernDigits(text);
      if (/^[-+]?[\d,.\s%]+$/.test(western)) {
        numericCells++;
      } else if (
        /^\d{4}[-/]\d{1,2}[-/]\d{1,2}.*$/.test(western) ||
        /^\d{1,2}[-/]\d{1,2}[-/]\d{2,4}.*$/.test(western)
      ) {
        dateCells++;
      } else {
        textCells++;
        if (text.length > 60) longCells++;
        if (columnMatchScores(text).length > 0) aliasMatches++;
      }
    } else {
      textCells++;
    }
  }

  if (nonempty === 0) return -100;
  const distinctBonus = seen.size === nonempty && nonempty > 1 ? 2 : 0;
  return (
    aliasMatches * 12 +
    textCells * 2 +
    nonempty +
    distinctBonus -
    numericCells * 3 -
    dateCells * 3 -
    longCells * 3
  );
}

export function frameFromRaw(rawRows: unknown[][]): TableFrame {
  if (!rawRows || rawRows.length === 0) {
    return { columns: [], rows: [] };
  }

  // Drop completely empty rows
  const nonEmptyRows = rawRows.filter((row) =>
    Array.isArray(row) && row.some((cell) => !isEmptyCell(cell))
  );
  if (nonEmptyRows.length === 0) {
    return { columns: [], rows: [] };
  }

  const maxWidth = nonEmptyRows.reduce((m, r) => Math.max(m, r.length), 0);
  // Keep only non-empty column indices
  const keptCols: number[] = [];
  for (let c = 0; c < maxWidth; c++) {
    if (nonEmptyRows.some((r) => !isEmptyCell(r[c]))) {
      keptCols.push(c);
    }
  }
  if (keptCols.length === 0) {
    return { columns: [], rows: [] };
  }

  const compact = nonEmptyRows.map((r) => keptCols.map((c) => r[c] ?? null));
  const scan = Math.min(10, compact.length);
  let bestRow = 0;
  let bestScore = -Infinity;
  for (let i = 0; i < scan; i++) {
    const sc = headerRowScore(compact[i]);
    if (sc > bestScore) {
      bestScore = sc;
      bestRow = i;
    }
  }

  if (bestScore < 3) {
    const columns = keptCols.map((_, i) => `عمود_${i + 1}`);
    const rows: DataRow[] = compact.map((r) => {
      const obj: DataRow = {};
      columns.forEach((col, i) => {
        obj[col] = (r[i] ?? null) as CellValue;
      });
      return obj;
    });
    return { columns, rows };
  }

  const columns: string[] = [];
  const used = new Map<string, number>();
  compact[bestRow].forEach((val, position) => {
    let name: string;
    if (isEmptyCell(val)) {
      name = `عمود_${position + 1}`;
    } else if (val instanceof Date) {
      name = formatYmd(val);
    } else if (typeof val === "number" && Number.isInteger(val)) {
      name = String(Math.trunc(val));
    } else {
      name = String(val).trim();
    }
    const count = used.get(name) ?? 0;
    if (count > 0) {
      used.set(name, count + 1);
      name = `${name}_${count + 1}`;
    } else {
      used.set(name, 1);
    }
    columns.push(name);
  });

  const dataRows = compact
    .slice(bestRow + 1)
    .filter((r) => r.some((cell) => !isEmptyCell(cell)));

  // Drop columns that are completely empty in the data body (matching pandas dropna(axis=1, how='all'))
  let activeIndices = columns.map((_, i) => i);
  if (dataRows.length > 0) {
    activeIndices = activeIndices.filter((i) =>
      dataRows.some((r) => !isEmptyCell(r[i]))
    );
  }

  const finalCols = activeIndices.map((i) => columns[i]);
  const rows: DataRow[] = dataRows.map((r) => {
    const obj: DataRow = {};
    activeIndices.forEach((origIdx, k) => {
      obj[finalCols[k]] = (r[origIdx] ?? null) as CellValue;
    });
    return obj;
  });

  return { columns: finalCols, rows };
}

export function findColumn(frame: TableFrame, candidates: string[]): string | null {
  const lowerMap = new Map<string, string>();
  for (const col of frame.columns) {
    lowerMap.set(col.trim().toLowerCase(), col);
  }
  for (const cand of candidates) {
    const hit = lowerMap.get(cand.toLowerCase());
    if (hit) return hit;
  }
  return null;
}

export function findSheet(
  sheets: Record<string, TableFrame>,
  markers: string[]
): string | null {
  const names = Object.keys(sheets);
  for (const marker of markers) {
    const upper = marker.toUpperCase();
    for (const name of names) {
      if (name.trim().toUpperCase() === upper) return name;
    }
  }
  for (const marker of markers) {
    const upper = marker.toUpperCase();
    for (const name of names) {
      if (name.trim().toUpperCase().includes(upper)) return name;
    }
  }
  return null;
}

function cleanCustomerFrame(input: TableFrame, analysisLabel: string): TableFrame {
  if (!input || input.rows.length === 0) {
    throw new Error(
      `لا توجد بيانات في ملف ${analysisLabel}. تأكد من اختيار ورقة تحتوي على بيانات ثم حاول مرة أخرى.`
    );
  }
  const df = normalizeColumns(cloneFrame(input));
  df.columns = df.columns.map((c) => c.trim());

  const hasCode = df.columns.includes("Customer Code");
  const hasName = df.columns.includes("Customer Name");
  if (!hasCode && hasName) {
    df.columns.push("Customer Code");
    for (const r of df.rows) r["Customer Code"] = r["Customer Name"];
  }
  if (!hasName && (hasCode || hasName)) {
    df.columns.push("Customer Name");
    for (const r of df.rows) r["Customer Name"] = "";
  }
  if (!df.columns.includes("Customer Code")) {
    throw new Error(
      `ينقص ملف ${analysisLabel} عمود العميل: كود العميل (Customer Code) أو اسم العميل (Customer Name).`
    );
  }

  const cleanedRows: DataRow[] = [];
  for (const r of df.rows) {
    const code = normalizeCodeValue(r["Customer Code"]);
    if (!code) continue;
    r["Customer Code"] = code;
    r["Customer Name"] = isEmptyCell(r["Customer Name"])
      ? ""
      : String(r["Customer Name"]).trim();
    cleanedRows.push(r);
  }
  if (cleanedRows.length === 0) {
    throw new Error(
      `لا توجد صفوف صالحة في ملف ${analysisLabel}: كل أكواد العملاء فارغة.`
    );
  }
  df.rows = cleanedRows;
  return df;
}

function activeRatio(row: DataRow, monthCols: string[]): number {
  if (monthCols.length === 0) return 0;
  let active = 0;
  for (const m of monthCols) {
    if ((Number(row[m]) || 0) > 0) active++;
  }
  return active / monthCols.length;
}

function formatPercentAr(pct: number): string {
  return `${Math.round(pct * 100)}%`;
}

function classifyTrend(
  row: DataRow,
  monthCols: string[],
  classification: string,
  importantLabels: string[],
  stopMonths: number,
  declineDetail: string,
  growthDetail: string,
  stableDetail: string
): [string, string, string] {
  if (monthCols.length === 0) {
    return ["غير متوفر", "لا بيانات", "غير متوفر"];
  }
  if (importantLabels.includes(classification)) {
    if ((Number(row[monthCols[monthCols.length - 1]]) || 0) === 0) {
      return ["متوقف", "توقف آخر شهر (تصنيف مهم)", "مرتفع"];
    }
  } else if (
    monthCols.length >= stopMonths &&
    monthCols.slice(-stopMonths).every((m) => (Number(row[m]) || 0) === 0)
  ) {
    return ["متوقف", `توقف آخر ${stopMonths} أشهر`, "مرتفع"];
  }

  const recent = monthCols.slice(-6);
  const vals = recent.map((m) => Number(row[m]) || 0);
  let ratio = 1.0;
  if (vals.length >= 2) {
    const half = Math.floor(vals.length / 2);
    const firstHalf = vals.slice(0, half).reduce((a, b) => a + b, 0);
    const secondHalf = vals.slice(half).reduce((a, b) => a + b, 0);
    ratio = secondHalf / (firstHalf || 1);
  }
  if (ratio < 0.5) return ["في تناقص", declineDetail, "مرتفع"];
  if (ratio > 1.2) return ["في تزايد", growthDetail, "منخفض"];
  return ["مستقر", stableDetail, "متوسط"];
}

function orderResultColumns(frame: TableFrame, fixedCols: string[]): TableFrame {
  const monthlyCols = frame.columns.filter(isMonthColumn).sort();
  const fixedSet = new Set(fixedCols);
  const monthSet = new Set(monthlyCols);
  const otherCols = frame.columns.filter(
    (c) => !fixedSet.has(c) && !monthSet.has(c)
  );
  const presentFixed = fixedCols.filter((c) => frame.columns.includes(c));
  const ordered = [...presentFixed, ...otherCols, ...monthlyCols];
  return {
    ...frame,
    columns: ordered,
  };
}

// ================================================================
// Status Constants & Follow-up / Generic Fallbacks
// ================================================================

export const STATUS_ORDER = [
  "Initiated",
  "Wrong",
  "Contacted",
  "Swift",
  "Recived",
  "Changed To Air",
  "Changed To Lcl",
  "Rest Recived",
  "Shipping",
  "Arraived",
];

export const STATUS_ARABIC: Record<string, string> = {
  "Initiated": "تم البدء",
  "Wrong": "بيانات خاطئة",
  "Contacted": "تم التواصل",
  "Swift": "تحويل سريع",
  "Recived": "تم الاستلام",
  "Changed To Air": "تم التحويل إلى جوي",
  "Changed To Lcl": "تم التحويل إلى بحري جزئي",
  "Rest Recived": "تم استلام الباقي",
  "Shipping": "قيد الشحن",
  "Arraived": "وصلت الشحنة",
  "No Activity": "لا يوجد نشاط",
};

export function hasFollowupColumns(frame: TableFrame): boolean {
  if (!frame || frame.rows.length === 0) return false;
  const norm = normalizeColumns(frame);
  const hasCustomer =
    norm.columns.includes("Customer Code") ||
    norm.columns.includes("Customer Name");
  return hasCustomer && norm.columns.includes("Follow Up Status");
}

export function analyzeFollowup(input: TableFrame): FallbackOutcome {
  const df = normalizeColumns(cloneFrame(input));
  const hasCustomer =
    df.columns.includes("Customer Code") || df.columns.includes("Customer Name");
  if (!df.columns.includes("Follow Up Status") || !hasCustomer) {
    throw new Error("لا توجد أعمدة عميل وحالة متابعة لبناء ملخص المتابعة.");
  }
  if (!df.columns.includes("Customer Code")) {
    df.columns.push("Customer Code");
    for (const r of df.rows) r["Customer Code"] = r["Customer Name"];
  }
  if (!df.columns.includes("Customer Name")) {
    df.columns.push("Customer Name");
    for (const r of df.rows) r["Customer Name"] = "";
  }

  const dateCol = df.columns.includes("Recieve Date")
    ? "Recieve Date"
    : df.columns.includes("Date")
    ? "Date"
    : null;

  const rank = new Map<string, number>();
  STATUS_ORDER.forEach((s, i) => rank.set(s, i));
  for (const [en, ar] of Object.entries(STATUS_ARABIC)) {
    const r = rank.get(en);
    if (r !== undefined) rank.set(ar, r);
  }

  interface CleanRec {
    code: string;
    name: string;
    status: string;
    date: Date | null;
    raw: DataRow;
    idx: number;
  }

  const records: CleanRec[] = [];
  df.rows.forEach((r, idx) => {
    const code = normalizeCodeValue(r["Customer Code"]);
    const status = isEmptyCell(r["Follow Up Status"])
      ? ""
      : String(r["Follow Up Status"]).trim();
    if (!code || !status) return;
    records.push({
      code,
      name: isEmptyCell(r["Customer Name"]) ? "" : String(r["Customer Name"]).trim(),
      status,
      date: dateCol ? parseDateValue(r[dateCol]) : null,
      raw: r,
      idx,
    });
  });

  if (records.length === 0) {
    throw new Error("لا توجد سجلات متابعة صالحة: كل العملاء أو الحالات فارغة.");
  }

  const hasBranch = df.columns.includes("Branch");
  const hasCountry = df.columns.includes("Country");
  const hasPhone = df.columns.includes("Phone");
  const hasWeight = df.columns.includes("Weight");
  const hasVolume = df.columns.includes("Volume");
  const hasPackages = df.columns.includes("NO Of Packages");

  const groups = new Map<string, CleanRec[]>();
  for (const rec of records) {
    const list = groups.get(rec.code);
    if (list) list.push(rec);
    else groups.set(rec.code, [rec]);
  }

  const rows: DataRow[] = [];
  for (const [code, group] of groups.entries()) {
    // Stable sort by date (nulls last)
    const ordered = [...group].sort((a, b) => {
      if (a.date && b.date) return a.date.getTime() - b.date.getTime() || a.idx - b.idx;
      if (a.date) return -1;
      if (b.date) return 1;
      return a.idx - b.idx;
    });

    const statusCounts = new Map<string, number>();
    let highest: string | null = null;
    let highestRank = -1;
    let lastDate: Date | null = null;

    for (const rec of ordered) {
      statusCounts.set(rec.status, (statusCounts.get(rec.status) ?? 0) + 1);
      const r = rank.get(rec.status);
      if (r !== undefined && r > highestRank) {
        highestRank = r;
        highest = rec.status;
      }
      if (rec.date && (!lastDate || rec.date.getTime() > lastDate.getTime())) {
        lastDate = rec.date;
      }
    }
    const lastStatus = ordered[ordered.length - 1].status;
    if (!highest) highest = lastStatus;

    const sortedCounts = [...statusCounts.entries()].sort((a, b) => b[1] - a[1]);
    const detail = sortedCounts
      .map(([s, n]) => `${STATUS_ARABIC[s] ?? s}: ${n}`)
      .join("، ");

    const row: DataRow = {
      "Customer Code": code,
      "Customer Name": ordered.find((r) => r.name)?.name ?? "",
      "عدد السجلات": group.length,
      "أعلى حالة متابعة": STATUS_ARABIC[highest] ?? highest,
      "آخر حالة": STATUS_ARABIC[lastStatus] ?? lastStatus,
      "تفصيل الحالات": detail,
      "تاريخ آخر تحديث": lastDate ? formatYmd(lastDate) : null,
    };

    if (hasBranch) {
      const vals = ordered
        .map((r) => (isEmptyCell(r.raw["Branch"]) ? "" : String(r.raw["Branch"]).trim()))
        .filter(Boolean);
      row["Branch"] = vals.length ? vals[vals.length - 1] : "";
    }
    if (hasCountry) {
      const vals = ordered
        .map((r) => (isEmptyCell(r.raw["Country"]) ? "" : String(r.raw["Country"]).trim()))
        .filter(Boolean);
      row["Country"] = vals.length ? vals[vals.length - 1] : "";
    }
    if (hasPhone) {
      const vals = ordered
        .map((r) => (isEmptyCell(r.raw["Phone"]) ? "" : String(r.raw["Phone"]).trim()))
        .filter(Boolean);
      row["Phone"] = vals.length ? vals[vals.length - 1] : "";
    }
    if (hasWeight) {
      const sum = ordered.reduce((acc, r) => acc + (toNumeric(r.raw["Weight"]) ?? 0), 0);
      row["TotalWeight"] = Math.round(sum * 100) / 100;
    }
    if (hasVolume) {
      const sum = ordered.reduce((acc, r) => acc + (toNumeric(r.raw["Volume"]) ?? 0), 0);
      row["TotalVolume"] = Math.round(sum * 100) / 100;
    }
    if (hasPackages) {
      const sum = ordered.reduce(
        (acc, r) => acc + (toNumeric(r.raw["NO Of Packages"]) ?? 0),
        0
      );
      row["TotalBoxes"] = Math.round(sum * 100) / 100;
    }
    rows.push(row);
  }

  rows.sort((a, b) => Number(b["عدد السجلات"]) - Number(a["عدد السجلات"]));
  const outColumns = Object.keys(rows[0] ?? {});

  // Overall status distribution
  const overallStatus = new Map<string, number>();
  const monthMap = new Map<string, number>();
  for (const rec of records) {
    overallStatus.set(rec.status, (overallStatus.get(rec.status) ?? 0) + 1);
    if (rec.date) {
      const ym = formatYearMonth(rec.date);
      monthMap.set(ym, (monthMap.get(ym) ?? 0) + 1);
    }
  }

  const classification: ChartPoint[] = [...overallStatus.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([s, n]) => ({ label: STATUS_ARABIC[s] ?? s, value: n }));

  let monthly: ChartPoint[] = [];
  if (monthMap.size > 0) {
    const keys = [...monthMap.keys()].sort();
    const full = buildMonthRange(keys[0], keys[keys.length - 1]);
    monthly = full.map((ym) => ({ label: ym, value: monthMap.get(ym) ?? 0 }));
  }

  const kpis: KpiItem[] = [
    { label: "عدد العملاء", value: rows.length },
    { label: "عدد سجلات المتابعة", value: records.length },
    { label: "عدد حالات المتابعة", value: overallStatus.size },
    ...classification
      .slice(0, 5)
      .map((item) => ({ label: `سجلات: ${item.label}`, value: item.value })),
  ];

  return {
    result: { columns: outColumns, rows },
    kpis,
    charts: { classification, monthly },
    customer_count: rows.length,
    note_ar:
      "تم التعرف على أعمدة العميل وحالة المتابعة، فعرض ملخص متابعة لكل عميل بدل تحليل الشحنات المعتاد.",
  };
}

export function analyzeGeneric(input: TableFrame): FallbackOutcome {
  const df = normalizeColumns(cloneFrame(input));
  if (df.rows.length === 0 || df.columns.length === 0) {
    throw new Error("الورقة فارغة ولا تحتوي على بيانات يمكن تحليلها.");
  }

  const profileRows: DataRow[] = [];
  const numericTotals: Array<[string, number]> = [];
  let bestCategorical: ChartPoint[] | null = null;
  let monthly: ChartPoint[] = [];
  let totalMissing = 0;
  let numericColumns = 0;
  let textColumns = 0;
  let dateColumns = 0;

  for (const column of df.columns) {
    const values = df.rows.map((r) => r[column]);
    const nonempty = values.filter((v) => !isEmptyCell(v));
    const missing = values.length - nonempty.length;
    totalMissing += missing;

    const nums = nonempty.map((v) => toNumeric(v)).filter((n): n is number => n !== null);
    const numericRatio = nonempty.length ? nums.length / nonempty.length : 0;

    const isDateCol = nonempty.length > 0 && nonempty.every((v) => v instanceof Date);
    const parsedDates = nonempty
      .map((v) => parseDateValue(v))
      .filter((d): d is Date => d !== null);
    const dateRatio = nonempty.length ? parsedDates.length / nonempty.length : 0;

    const distinctSet = new Set(nonempty.map((v) => String(v).trim()));

    const row: DataRow = {
      "العمود": arabicLabel(column),
      "النوع": "فارغ",
      "عدد القيم": nonempty.length,
      "القيم المفقودة": missing,
      "قيم مميزة": distinctSet.size,
      "المجموع": null,
      "المتوسط": null,
      "الأدنى": null,
      "الأعلى": null,
      "أبرز القيم": "",
    };

    if (nonempty.length > 0 && (isDateCol || (dateRatio >= 0.7 && numericRatio < 0.7))) {
      dateColumns++;
      row["النوع"] = "تاريخ";
      if (parsedDates.length > 0) {
        parsedDates.sort((a, b) => a.getTime() - b.getTime());
        const minD = formatYmd(parsedDates[0]);
        const maxD = formatYmd(parsedDates[parsedDates.length - 1]);
        row["الأدنى"] = minD;
        row["الأعلى"] = maxD;
        row["أبرز القيم"] = `من ${minD} إلى ${maxD}`;
        if (monthly.length === 0) {
          const mCounts = new Map<string, number>();
          for (const d of parsedDates) {
            const ym = formatYearMonth(d);
            mCounts.set(ym, (mCounts.get(ym) ?? 0) + 1);
          }
          monthly = [...mCounts.entries()]
            .sort((a, b) => (a[0] < b[0] ? -1 : 1))
            .map(([label, value]) => ({ label, value }));
        }
      }
    } else if (nonempty.length > 0 && numericRatio >= 0.7) {
      numericColumns++;
      row["النوع"] = "رقمي";
      const sum = nums.reduce((a, b) => a + b, 0);
      const mean = sum / nums.length;
      const min = Math.min(...nums);
      const max = Math.max(...nums);
      row["المجموع"] = Math.round(sum * 100) / 100;
      row["المتوسط"] = Math.round(mean * 100) / 100;
      row["الأدنى"] = Math.round(min * 100) / 100;
      row["الأعلى"] = Math.round(max * 100) / 100;
      numericTotals.push([arabicLabel(column), row["المجموع"] as number]);
    } else if (nonempty.length > 0) {
      textColumns++;
      row["النوع"] = "نصي";
      const counts = new Map<string, number>();
      for (const v of nonempty) {
        const s = String(v).trim();
        counts.set(s, (counts.get(s) ?? 0) + 1);
      }
      const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
      row["أبرز القيم"] = sorted
        .slice(0, 5)
        .map(([label, n]) => `${label}: ${n}`)
        .join("، ");
      const distinct = counts.size;
      if (
        column === "Follow Up Status" ||
        (bestCategorical === null &&
          distinct >= 2 &&
          distinct <= 20 &&
          distinct < nonempty.length)
      ) {
        bestCategorical = sorted
          .slice(0, 12)
          .map(([label, value]) => ({ label, value }));
      }
    }

    profileRows.push(row);
  }

  const kpis: KpiItem[] = [
    { label: "عدد الصفوف", value: df.rows.length },
    { label: "عدد الأعمدة", value: df.columns.length },
    { label: "أعمدة رقمية", value: numericColumns },
    { label: "أعمدة نصية", value: textColumns },
    { label: "أعمدة تاريخية", value: dateColumns },
    { label: "قيم مفقودة", value: totalMissing },
    ...numericTotals.slice(0, 3).map(([label, total]) => ({
      label: `مجموع ${label}`,
      value: total,
    })),
  ];

  let customerCount = df.rows.length;
  for (const col of ["Customer Code", "Customer Name"]) {
    if (df.columns.includes(col)) {
      const uniq = new Set(
        df.rows
          .map((r) => (isEmptyCell(r[col]) ? "" : String(r[col]).trim()))
          .filter(Boolean)
      );
      customerCount = uniq.size;
      break;
    }
  }

  const profileCols = [
    "العمود",
    "النوع",
    "عدد القيم",
    "القيم المفقودة",
    "قيم مميزة",
    "المجموع",
    "المتوسط",
    "الأدنى",
    "الأعلى",
    "أبرز القيم",
  ];

  return {
    result: { columns: profileCols, rows: profileRows },
    kpis,
    charts: { classification: bestCategorical ?? [], monthly },
    customer_count: customerCount,
    note_ar:
      "لم يتم التعرف على أعمدة شحن مكتملة في هذه الورقة، فعرض تحليل عام ذكي يلخص كل عمود بدل رفض الملف.",
  };
}

// ================================================================
// Part 1: Shipment Analysis (Air / Sea / Transfers)
// ================================================================

export function detectFileType(
  frame: TableFrame
): "air" | "sea" | "transfers" | "unknown" {
  if (!frame || frame.rows.length === 0) return "unknown";
  const norm = normalizeColumns(frame);
  const scores: Partial<Record<"air" | "sea" | "transfers", number>> = {};

  const checks: Array<[string, "air" | "sea" | "transfers"]> = [
    ["Weight", "air"],
    ["Volume", "sea"],
    ["RMB Amount", "transfers"],
  ];

  for (const [col, kind] of checks) {
    if (norm.columns.includes(col)) {
      let pos = 0;
      for (const r of norm.rows) {
        const n = toNumeric(r[col]);
        if (n !== null && n > 0) pos++;
      }
      scores[kind] = pos;
    }
  }

  const keys = Object.keys(scores) as Array<"air" | "sea" | "transfers">;
  if (keys.length === 0) return "unknown";

  const priority: Record<"air" | "sea" | "transfers", number> = {
    air: 2,
    sea: 1,
    transfers: 0,
  };
  keys.sort((a, b) => (scores[b] ?? 0) - (scores[a] ?? 0) || priority[b] - priority[a]);
  return keys[0];
}

export function analyzeAir(input: TableFrame): TableFrame {
  const df = cleanCustomerFrame(input, "الشحن الجوي");
  const weightCol = findColumn(df, ["weight", "weigth", "weightkg", "weight kg"]);
  const dateCol = findColumn(df, ["recieve date", "receive date", "date"]);
  if (!weightCol) {
    throw new Error(
      "ينقص ملف الشحن الجوي عمود الوزن (Weight). تأكد من وجوده ثم حاول مرة أخرى."
    );
  }
  if (!dateCol) {
    throw new Error(
      "ينقص ملف الشحن الجوي عمود تاريخ الاستلام (Recieve Date). تأكد من وجوده ثم حاول مرة أخرى."
    );
  }

  const hasOrderId = df.columns.includes("Order Id");
  const hasPackages = df.columns.includes("NO Of Packages");
  const hasBranch = df.columns.includes("Branch");

  interface AirRow {
    code: string;
    name: string;
    date: Date;
    ym: string;
    weight: number;
    boxes: number;
    orderId: CellValue;
    branch: CellValue;
    idx: number;
  }

  const valid: AirRow[] = [];
  df.rows.forEach((r, idx) => {
    const d = parseDateValue(r[dateCol]);
    if (!d) return;
    valid.push({
      code: String(r["Customer Code"]),
      name: String(r["Customer Name"] ?? ""),
      date: d,
      ym: formatYearMonth(d),
      weight: toNumeric(r[weightCol]) ?? 0,
      boxes: hasPackages ? toNumeric(r["NO Of Packages"]) ?? 0 : 0,
      orderId: hasOrderId ? r["Order Id"] : null,
      branch: hasBranch ? r["Branch"] : null,
      idx,
    });
  });

  if (valid.length === 0) {
    throw new Error(
      "لا توجد تواريخ صالحة في ملف الشحن الجوي. راجع عمود تاريخ الاستلام ثم حاول مرة أخرى."
    );
  }

  const allYms = valid.map((r) => r.ym).sort();
  const monthCols = buildMonthRange(allYms[0], allYms[allYms.length - 1]);

  const byCustomer = new Map<string, AirRow[]>();
  for (const r of valid) {
    const list = byCustomer.get(r.code);
    if (list) list.push(r);
    else byCustomer.set(r.code, [r]);
  }

  const sortedCodes = [...byCustomer.keys()].sort();
  const outRows: DataRow[] = [];

  for (const code of sortedCodes) {
    const list = byCustomer.get(code)!;
    const row: DataRow = {
      "Customer Code": code,
      "Customer Name": list[0].name,
    };

    const monthSums = new Map<string, number>();
    let totalWeight = 0;
    let totalBoxes = 0;
    let orderIdCount = 0;
    let lastRec = list[0];

    for (const r of list) {
      monthSums.set(r.ym, (monthSums.get(r.ym) ?? 0) + r.weight);
      totalWeight += r.weight;
      totalBoxes += r.boxes;
      if (hasOrderId && !isEmptyCell(r.orderId)) orderIdCount++;
      if (
        r.date.getTime() > lastRec.date.getTime() ||
        (r.date.getTime() === lastRec.date.getTime() && r.idx >= lastRec.idx)
      ) {
        lastRec = r;
      }
    }

    for (const m of monthCols) {
      row[m] = monthSums.get(m) ?? 0;
    }

    const shipmentCount = hasOrderId ? orderIdCount : list.length;
    const avgWeight = shipmentCount > 0 ? totalWeight / shipmentCount : 0;

    row["ShipmentCount"] = shipmentCount;
    row["TotalBoxes"] = totalBoxes;
    row["TotalWeight"] = totalWeight;
    row["AverageWeightPerShipment"] = avgWeight;
    row[dateCol] = formatYmd(lastRec.date);
    if (hasOrderId) row["LastOrderId"] = lastRec.orderId;
    if (hasBranch) row["Branch"] = lastRec.branch;

    // Classification
    const pct = activeRatio(row, monthCols);
    const pctLabel = `نشط في ${formatPercentAr(pct)} من الشهور`;
    let cls = "عميل موسمي";
    let desc = `نشاط موسمي • ${pctLabel}`;

    if (
      pct === 1.0 ||
      (monthCols.length >= 3 &&
        monthCols.slice(-3).every((m) => (Number(row[m]) || 0) > 0))
    ) {
      cls = "مستمر";
      desc = `متواصل • ${pctLabel}`;
    } else if (shipmentCount >= 20 && totalWeight > 200) {
      cls = "عميل رئيسي";
      desc = `رئيسي • ${pctLabel}`;
    } else if (shipmentCount >= 20 && totalWeight <= 200) {
      cls = "عميل جيد";
      desc = `جيد • ${pctLabel}`;
    } else if (totalWeight < 10) {
      cls = "زبون صغير";
      desc = `زبون صغير • ${pctLabel}`;
    } else if (shipmentCount <= 6 && avgWeight >= 10) {
      cls = "زبون صفقات";
      desc = `صفقات • ${pctLabel}`;
    } else if (pct >= 0.4) {
      cls = "متقطع نشط";
      desc = pctLabel;
    } else if (pct < 0.4 && totalWeight >= 5) {
      cls = "متقطع خامل";
      desc = `${pctLabel} ووزن لا يقل عن 5 كجم`;
    }

    row["التصنيف العام"] = cls;
    row["وصف عام"] = desc;

    let [trend, detail, stopProb] = classifyTrend(
      row,
      monthCols,
      cls,
      ["عميل رئيسي"],
      2,
      "تناقص ملحوظ",
      "زيادة ملحوظة",
      "معدل مستقر"
    );

    if (cls === "عميل موسمي" && trend !== "متوقف") {
      let maxGap = 0;
      let current = 0;
      for (const m of monthCols) {
        current = (Number(row[m]) || 0) === 0 ? current + 1 : 0;
        if (current > maxGap) maxGap = current;
      }
      if (maxGap >= 9) {
        trend = "متوقف";
        detail = "انقطاع طويل";
        stopProb = "مرتفع";
      }
    }

    row["نمط_الشحن"] = trend;
    row["تفاصيل_الشحن"] = detail;
    row["احتمال_التوقف"] = stopProb;

    outRows.push(row);
  }

  const fixedCols = [
    "Customer Code",
    "Customer Name",
    "LastOrderId",
    dateCol,
    "Branch",
    "ShipmentCount",
    "TotalBoxes",
    "TotalWeight",
    "AverageWeightPerShipment",
    "التصنيف العام",
    "وصف عام",
    "نمط_الشحن",
    "تفاصيل_الشحن",
    "احتمال_التوقف",
  ];
  const presentCols = Object.keys(outRows[0] ?? {});
  return orderResultColumns({ columns: presentCols, rows: outRows }, fixedCols);
}

export function analyzeSea(input: TableFrame): TableFrame {
  const df = cleanCustomerFrame(input, "الشحن البحري");
  const dateCol = findColumn(df, ["recieve date", "receive date", "date"]);
  const volumeCol = findColumn(df, ["volume", "vol", "cbm"]);
  if (!volumeCol) {
    throw new Error(
      "ينقص ملف الشحن البحري عمود الحجم (Volume). تأكد من وجوده ثم حاول مرة أخرى."
    );
  }
  if (!dateCol) {
    throw new Error(
      "ينقص ملف الشحن البحري عمود تاريخ الاستلام (Recieve Date). تأكد من وجوده ثم حاول مرة أخرى."
    );
  }

  const hasOrderId = df.columns.includes("Order Id");
  const hasPackages = df.columns.includes("NO Of Packages");
  const hasBranch = df.columns.includes("Branch");

  interface SeaRow {
    code: string;
    name: string;
    date: Date;
    ym: string;
    volume: number;
    boxes: number;
    orderId: CellValue;
    branch: CellValue;
    idx: number;
  }

  const valid: SeaRow[] = [];
  df.rows.forEach((r, idx) => {
    const d = parseDateValue(r[dateCol]);
    if (!d) return;
    valid.push({
      code: String(r["Customer Code"]),
      name: String(r["Customer Name"] ?? ""),
      date: d,
      ym: formatYearMonth(d),
      volume: toNumeric(r[volumeCol]) ?? 0,
      boxes: hasPackages ? toNumeric(r["NO Of Packages"]) ?? 0 : 0,
      orderId: hasOrderId ? r["Order Id"] : null,
      branch: hasBranch ? r["Branch"] : null,
      idx,
    });
  });

  if (valid.length === 0) {
    throw new Error(
      "لا توجد تواريخ صالحة في ملف الشحن البحري. راجع عمود تاريخ الاستلام ثم حاول مرة أخرى."
    );
  }

  const allYms = valid.map((r) => r.ym).sort();
  const monthCols = buildMonthRange(allYms[0], allYms[allYms.length - 1]);

  const byCustomer = new Map<string, SeaRow[]>();
  for (const r of valid) {
    const list = byCustomer.get(r.code);
    if (list) list.push(r);
    else byCustomer.set(r.code, [r]);
  }

  const sortedCodes = [...byCustomer.keys()].sort();
  const outRows: DataRow[] = [];

  for (const code of sortedCodes) {
    const list = byCustomer.get(code)!;
    const row: DataRow = {
      "Customer Code": code,
      "Customer Name": list[0].name,
    };

    const monthSums = new Map<string, number>();
    let totalVolume = 0;
    let totalBoxes = 0;
    let orderIdCount = 0;
    let lastRec = list[0];

    for (const r of list) {
      monthSums.set(r.ym, (monthSums.get(r.ym) ?? 0) + r.volume);
      totalVolume += r.volume;
      totalBoxes += r.boxes;
      if (hasOrderId && !isEmptyCell(r.orderId)) orderIdCount++;
      if (
        r.date.getTime() > lastRec.date.getTime() ||
        (r.date.getTime() === lastRec.date.getTime() && r.idx >= lastRec.idx)
      ) {
        lastRec = r;
      }
    }

    for (const m of monthCols) {
      row[m] = monthSums.get(m) ?? 0;
    }

    const shipmentCount = hasOrderId ? orderIdCount : list.length;
    const avgVolume = shipmentCount > 0 ? totalVolume / shipmentCount : 0;

    row["ShipmentCount"] = shipmentCount;
    row["TotalBoxes"] = totalBoxes;
    row["TotalVolume"] = totalVolume;
    row["AverageVolumePerShipment"] = avgVolume;
    row[dateCol] = formatYmd(lastRec.date);
    if (hasOrderId) row["LastOrderId"] = lastRec.orderId;
    if (hasBranch) row["Branch"] = lastRec.branch;

    const pct = activeRatio(row, monthCols);
    const pctLabel = `نشط في ${formatPercentAr(pct)} من الشهور`;
    let cls = "عميل موسمي";
    let desc = `نشاط موسمي • ${pctLabel}`;

    if (
      pct === 1.0 ||
      (monthCols.length >= 3 &&
        monthCols.slice(-3).every((m) => (Number(row[m]) || 0) > 0))
    ) {
      cls = "مستمر";
      desc = `متواصل • ${pctLabel}`;
    } else if (pct >= 0.75 && totalVolume >= 40) {
      cls = "الرئيسي";
      desc = `رئيسي • ${pctLabel}`;
    } else if (totalVolume < 2) {
      cls = "زبون صغير";
      desc = `زبون صغير • ${pctLabel}`;
    } else if (avgVolume >= 1 && shipmentCount <= 3) {
      cls = "زبون صفقات";
      desc = `صفقات • ${pctLabel}`;
    } else if (pct <= 0.3 && totalVolume >= 2) {
      cls = "متقطع خامل";
      desc = `خامل • ${pctLabel}`;
    } else if (pct > 0.3 && pct < 0.75) {
      cls = "متقطع نشط";
      desc = `نشط جزئيًا • ${pctLabel}`;
    } else if (pct >= 0.75) {
      cls = "الجيد";
      desc = `جيد • ${pctLabel}`;
    }

    row["التصنيف العام"] = cls;
    row["وصف عام"] = desc;

    const [trend, detail, stopProb] = classifyTrend(
      row,
      monthCols,
      cls,
      ["الرئيسي"],
      3,
      "تناقص في حجم الشحن",
      "تزايد في حجم الشحن",
      "معدل حجم مستقر"
    );

    row["نمط_الشحن"] = trend;
    row["تفاصيل_الشحن"] = detail;
    row["احتمال_التوقف"] = stopProb;

    outRows.push(row);
  }

  const fixedCols = [
    "Customer Code",
    "Customer Name",
    "LastOrderId",
    dateCol,
    "Branch",
    "ShipmentCount",
    "TotalBoxes",
    "TotalVolume",
    "AverageVolumePerShipment",
    "التصنيف العام",
    "وصف عام",
    "نمط_الشحن",
    "تفاصيل_الشحن",
    "احتمال_التوقف",
  ];
  const presentCols = Object.keys(outRows[0] ?? {});
  return orderResultColumns({ columns: presentCols, rows: outRows }, fixedCols);
}

export function analyzeTransfers(input: TableFrame): TableFrame {
  const df = cleanCustomerFrame(input, "التحويلات");
  const dateCol = findColumn(df, ["date", "last date", "transfer date", "recieve date"]);
  const rmpCol =
    findColumn(df, ["rmb amount", "rmp amount"]) ??
    df.columns.find((c) => {
      const l = c.toLowerCase();
      return l.includes("rmp") || l.includes("rmb");
    }) ??
    null;
  const usdCol = findColumn(df, ["usd amount", "amount usd"]);

  if (!dateCol) {
    throw new Error(
      "ينقص ملف التحويلات عمود التاريخ (Date). تأكد من وجوده ثم حاول مرة أخرى."
    );
  }
  if (!rmpCol) {
    throw new Error(
      "ينقص ملف التحويلات عمود مبلغ التحويل باليوان (RMB Amount). تأكد من وجوده ثم حاول مرة أخرى."
    );
  }

  const hasOrderId = df.columns.includes("Order Id");
  const hasSpCode = df.columns.includes("spCode");
  const hasBranch = df.columns.includes("Branch");

  interface TransRow {
    code: string;
    name: string;
    date: Date;
    ym: string;
    rmb: number;
    usd: number;
    orderId: CellValue;
    spCode: CellValue;
    branch: CellValue;
    idx: number;
  }

  const valid: TransRow[] = [];
  df.rows.forEach((r, idx) => {
    const d = parseDateValue(r[dateCol]);
    if (!d) return;
    valid.push({
      code: String(r["Customer Code"]),
      name: String(r["Customer Name"] ?? ""),
      date: d,
      ym: formatYearMonth(d),
      rmb: toNumeric(r[rmpCol]) ?? 0,
      usd: usdCol ? toNumeric(r[usdCol]) ?? 0 : 0,
      orderId: hasOrderId ? r["Order Id"] : null,
      spCode: hasSpCode ? r["spCode"] : null,
      branch: hasBranch ? r["Branch"] : null,
      idx,
    });
  });

  if (valid.length === 0) {
    throw new Error(
      "لا توجد تواريخ صالحة في ملف التحويلات. راجع عمود التاريخ ثم حاول مرة أخرى."
    );
  }

  const allYms = valid.map((r) => r.ym).sort();
  const monthCols = buildMonthRange(allYms[0], allYms[allYms.length - 1]);

  const byCustomer = new Map<string, TransRow[]>();
  for (const r of valid) {
    const list = byCustomer.get(r.code);
    if (list) list.push(r);
    else byCustomer.set(r.code, [r]);
  }

  const sortedCodes = [...byCustomer.keys()].sort();
  const outRows: DataRow[] = [];

  for (const code of sortedCodes) {
    const list = byCustomer.get(code)!;
    const row: DataRow = {
      "Customer Code": code,
      "Customer Name": list[0].name,
    };

    const monthSums = new Map<string, number>();
    let totalRmb = 0;
    let maxRmb = -Infinity;
    let totalUsd = 0;
    let maxUsd = -Infinity;
    const uniqueOrders = new Set<string>();
    let spCount = 0;
    let lastRec = list[0];

    for (const r of list) {
      monthSums.set(r.ym, (monthSums.get(r.ym) ?? 0) + r.rmb);
      totalRmb += r.rmb;
      if (r.rmb > maxRmb) maxRmb = r.rmb;
      if (usdCol) {
        totalUsd += r.usd;
        if (r.usd > maxUsd) maxUsd = r.usd;
      }
      if (hasOrderId && !isEmptyCell(r.orderId)) {
        uniqueOrders.add(String(r.orderId));
      }
      if (hasSpCode && !isEmptyCell(r.spCode)) spCount++;
      if (
        r.date.getTime() > lastRec.date.getTime() ||
        (r.date.getTime() === lastRec.date.getTime() && r.idx >= lastRec.idx)
      ) {
        lastRec = r;
      }
    }

    for (const m of monthCols) {
      row[m] = monthSums.get(m) ?? 0;
    }

    const totalOrders = hasOrderId ? uniqueOrders.size : list.length;
    const avgRmb = totalRmb / list.length;

    row["TotalRMP"] = totalRmb;
    row["MaxRMP"] = maxRmb === -Infinity ? 0 : maxRmb;
    row["AvgRMP"] = avgRmb;
    row["TotalOrders"] = totalOrders;
    if (hasSpCode) row["TotalSp"] = spCount;
    if (usdCol) {
      row["TotalUSD"] = totalUsd;
      row["MaxUSD"] = maxUsd === -Infinity ? 0 : maxUsd;
      row["AvgUSD"] = totalUsd / list.length;
    }
    row["Last Date"] = formatYmd(lastRec.date);
    if (hasOrderId) row["Last Order Id"] = lastRec.orderId;
    if (hasBranch) row["Branch"] = lastRec.branch;

    const pct = activeRatio(row, monthCols);
    const pctLabel = `نشط في ${formatPercentAr(pct)} من الشهور`;
    let cls = "عميل موسمي";
    let desc = `نشاط موسمي • ${pctLabel}`;

    if (
      pct === 1.0 ||
      (monthCols.length >= 3 &&
        monthCols.slice(-3).every((m) => (Number(row[m]) || 0) > 0))
    ) {
      cls = "مستمر";
      desc = `متواصل • ${pctLabel}`;
    } else if (totalRmb >= 50000 && totalOrders >= 10) {
      cls = "عميل رئيسي";
      desc = `رئيسي • ${pctLabel}`;
    } else if (totalRmb >= 10000 && totalOrders >= 5) {
      cls = "عميل جيد";
      desc = `جيد • ${pctLabel}`;
    } else if (totalRmb < 1000) {
      cls = "زبون صغير";
      desc = `زبون صغير • ${pctLabel}`;
    } else if (avgRmb >= 5000 && totalOrders <= 3) {
      cls = "زبون صفقات";
      desc = `صفقات • ${pctLabel}`;
    } else if (pct >= 0.4) {
      cls = "متقطع نشط";
      desc = pctLabel;
    } else if (pct < 0.4 && totalRmb >= 500) {
      cls = "متقطع خامل";
      desc = `${pctLabel} ومبلغ لا يقل عن 500`;
    }

    row["التصنيف العام"] = cls;
    row["وصف عام"] = desc;

    const [trend, detail, stopProb] = classifyTrend(
      row,
      monthCols,
      cls,
      ["عميل رئيسي"],
      3,
      "تناقص في حجم التحويلات",
      "تزايد في حجم التحويلات",
      "معدل حجم مستقر"
    );

    row["نمط_التحويل"] = trend;
    row["تفاصيل_التحويل"] = detail;
    row["احتمال_التوقف"] = stopProb;

    outRows.push(row);
  }

  const fixedCols = [
    "Customer Code",
    "Customer Name",
    "Last Order Id",
    "Last Date",
    "TotalOrders",
    "TotalSp",
    "TotalRMP",
    "TotalUSD",
    "MaxRMP",
    "AvgRMP",
    "MaxUSD",
    "AvgUSD",
    "التصنيف العام",
    "وصف عام",
    "نمط_التحويل",
    "تفاصيل_التحويل",
    "احتمال_التوقف",
  ];
  const presentCols = Object.keys(outRows[0] ?? {});
  return orderResultColumns({ columns: presentCols, rows: outRows }, fixedCols);
}

// ================================================================
// Part 2: Customer Activity Analysis
// ================================================================

export function analyzeActivity(
  rawInfo: TableFrame,
  rawAir: TableFrame,
  rawSea: TableFrame
): TableFrame {
  if (!rawInfo || rawInfo.rows.length === 0) {
    throw new Error(
      "ورقة معلومات العملاء فارغة. تأكد من وجود بيانات العملاء ثم حاول مرة أخرى."
    );
  }

  const dfInfo = normalizeColumns(cloneFrame(rawInfo));
  // Rename Customer Code -> code, Customer Name -> Name (matching Python)
  const infoRename = (col: string) =>
    col === "Customer Code" ? "code" : col === "Customer Name" ? "Name" : col;
  const infoCols = dfInfo.columns.map((c) => infoRename(c.trim()));
  const infoRows = dfInfo.rows.map((r) => {
    const out: DataRow = {};
    dfInfo.columns.forEach((c, idx) => {
      out[infoCols[idx]] = r[c];
    });
    return out;
  });

  for (const required of ["code", "Name", "Branch", "Date"]) {
    if (!infoCols.includes(required)) {
      throw new Error(
        "ورقة معلومات العملاء يجب أن تحتوي على الأعمدة: الكود (code)، الاسم (Name)، الفرع (Branch)، التاريخ (Date)."
      );
    }
  }

  interface ShipRec {
    code: string;
    status: string;
    date: Date | null;
    mode: "Air" | "Sea";
    country: string;
  }

  const shipments: ShipRec[] = [];
  const inputs: Array<[TableFrame, "Air" | "Sea", string]> = [
    [rawAir, "Air", "الشحن الجوي"],
    [rawSea, "Sea", "الشحن البحري"],
  ];

  for (const [frame, mode, modeAr] of inputs) {
    if (!frame || frame.rows.length === 0) continue;
    const norm = normalizeColumns(cloneFrame(frame));
    const dateCol = norm.columns.includes("Date")
      ? "Date"
      : norm.columns.includes("Recieve Date")
      ? "Recieve Date"
      : null;
    if (
      !norm.columns.includes("Customer Code") ||
      !norm.columns.includes("Follow Up Status") ||
      !dateCol
    ) {
      throw new Error(
        `ورقة ${modeAr} يجب أن تحتوي على الأعمدة: كود العميل (Customer Code)، حالة المتابعة (Follow Up Status)، التاريخ (Date).`
      );
    }
    const hasCountry = norm.columns.includes("Country");
    for (const r of norm.rows) {
      const code = normalizeCodeValue(r["Customer Code"]);
      if (!code) continue;
      shipments.push({
        code,
        status: isEmptyCell(r["Follow Up Status"])
          ? ""
          : String(r["Follow Up Status"]).trim(),
        date: parseDateValue(r[dateCol]),
        mode,
        country:
          hasCountry && !isEmptyCell(r["Country"])
            ? String(r["Country"]).trim()
            : "",
      });
    }
  }

  const seenInfoCodes = new Set<string>();
  const cleanInfo: Array<{
    code: string;
    name: string;
    branch: string;
    openDate: Date | null;
  }> = [];

  for (const r of infoRows) {
    const code = normalizeCodeValue(r["code"]);
    if (!code || seenInfoCodes.has(code)) continue;
    seenInfoCodes.add(code);
    cleanInfo.push({
      code,
      name: isEmptyCell(r["Name"]) ? "" : String(r["Name"]).trim(),
      branch: isEmptyCell(r["Branch"]) ? "" : String(r["Branch"]).trim(),
      openDate: parseDateValue(r["Date"]),
    });
  }

  if (cleanInfo.length === 0) {
    throw new Error("لا توجد أكواد عملاء صالحة في ورقة معلومات العملاء.");
  }

  const statusRank = new Map<string, number>();
  STATUS_ORDER.forEach((s, i) => statusRank.set(s, i));
  const shippedStatuses = new Set(STATUS_ORDER.slice(4));

  const grouped = new Map<string, ShipRec[]>();
  for (const s of shipments) {
    const list = grouped.get(s.code);
    if (list) list.push(s);
    else grouped.set(s.code, [s]);
  }

  const summaryRows: DataRow[] = [];
  for (const info of cleanInfo) {
    const custData = grouped.get(info.code) ?? [];
    let firstActivity: Date | null = null;
    let lastActivity: Date | null = null;
    const countrySet = new Set<string>();
    const statusSet = new Set<string>();
    let highest = "No Activity";
    let highestRank = -1;

    for (const s of custData) {
      if (s.date) {
        if (!firstActivity || s.date.getTime() < firstActivity.getTime()) {
          firstActivity = s.date;
        }
        if (!lastActivity || s.date.getTime() > lastActivity.getTime()) {
          lastActivity = s.date;
        }
      }
      if (s.country) countrySet.add(s.country);
      if (s.status) {
        statusSet.add(s.status);
        const r = statusRank.get(s.status);
        if (r !== undefined && r > highestRank) {
          highestRank = r;
          highest = s.status;
        }
      }
    }

    let daysToFirst: number | null = null;
    if (info.openDate && firstActivity) {
      daysToFirst = Math.round(
        (firstActivity.getTime() - info.openDate.getTime()) / 86400000
      );
    }

    let airUsed = false;
    let seaUsed = false;
    let airSwift = false;
    let seaSwift = false;
    const allStatus = [...statusSet];
    let onlyInitiated = true;

    if (custData.length > 0) {
      airUsed = custData.some(
        (s) => s.mode === "Air" && shippedStatuses.has(s.status)
      );
      seaUsed = custData.some(
        (s) => s.mode === "Sea" && shippedStatuses.has(s.status)
      );
      airSwift = custData.some((s) => s.mode === "Air" && s.status === "Swift");
      seaSwift = custData.some((s) => s.mode === "Sea" && s.status === "Swift");
      onlyInitiated = allStatus.every(
        (s) => s === "Initiated" || s === "Wrong" || s === "Contacted"
      );
    }

    let category = "لا يوجد نشاط";
    if (custData.length === 0) {
      category = "لا يوجد نشاط";
    } else if (onlyInitiated) {
      category = "بدء فقط دون شحن";
    } else if (airUsed && seaUsed && (airSwift || seaSwift)) {
      category = "خدمات متعددة";
    } else if (airUsed && seaUsed) {
      category = "جوي وبحري";
    } else if (airUsed && seaSwift) {
      category = "جوي وتحويل بحري سريع";
    } else if (seaUsed && airSwift) {
      category = "تحويل جوي سريع وبحري";
    } else if (airSwift && seaSwift) {
      category = "تحويل سريع جوي وبحري";
    } else if (airUsed) {
      category = "جوي فقط";
    } else if (seaUsed) {
      category = "بحري فقط";
    } else if (airSwift) {
      category = "تحويل جوي سريع فقط";
    } else if (seaSwift) {
      category = "تحويل بحري سريع فقط";
    }

    summaryRows.push({
      "Customer Code": info.code,
      "Customer Name": info.name,
      "Branch": info.branch,
      "Account Open Date": info.openDate ? formatYmd(info.openDate) : null,
      "First Activity Date": firstActivity ? formatYmd(firstActivity) : null,
      "Days to First Activity": daysToFirst,
      "Last Activity Date": lastActivity ? formatYmd(lastActivity) : null,
      "Highest Status": STATUS_ARABIC[highest] ?? highest,
      "Category": category,
      "Countries": [...countrySet].join("، "),
    });
  }

  return {
    columns: [
      "Customer Code",
      "Customer Name",
      "Branch",
      "Account Open Date",
      "First Activity Date",
      "Days to First Activity",
      "Last Activity Date",
      "Highest Status",
      "Category",
      "Countries",
    ],
    rows: summaryRows,
  };
}

// ================================================================
// Part 3: Comprehensive Analysis
// ================================================================

export function analyzeComprehensive(
  rawAir: TableFrame | null,
  rawSea: TableFrame | null,
  rawTrans: TableFrame | null
): TableFrame {
  const inputs: Array<[TableFrame | null, string]> = [
    [rawAir, "الشحن الجوي"],
    [rawSea, "الشحن البحري"],
    [rawTrans, "التحويلات"],
  ];

  if (inputs.every(([f]) => !f || f.rows.length === 0)) {
    throw new Error(
      "لا توجد بيانات في أوراق التحليل الشامل. تأكد من وجود بيانات في ورقة واحدة على الأقل ثم حاول مرة أخرى."
    );
  }

  const cleaned: Array<TableFrame | null> = [];
  for (const [frame, label] of inputs) {
    if (!frame || frame.rows.length === 0) {
      cleaned.push(null);
      continue;
    }
    const df = normalizeColumns(cloneFrame(frame));
    if (!df.columns.includes("Customer Name") && df.columns.includes("Customer Code")) {
      df.columns.push("Customer Name");
      for (const r of df.rows) r["Customer Name"] = "";
    }
    if (
      !df.columns.includes("Customer Code") ||
      !df.columns.includes("Customer Name")
    ) {
      throw new Error(
        `ينقص ملف ${label} عمود كود العميل (Customer Code) أو عمود اسم العميل (Customer Name).`
      );
    }
    df.rows = df.rows
      .map((r) => ({
        ...r,
        "Customer Code": normalizeCodeValue(r["Customer Code"]),
        "Customer Name": isEmptyCell(r["Customer Name"])
          ? ""
          : String(r["Customer Name"]).trim(),
      }))
      .filter((r) => r["Customer Code"] !== "");
    cleaned.push(df.rows.length > 0 ? df : null);
  }

  const [dfAir, dfSea, dfTrans] = cleaned;
  const airRes = dfAir ? analyzeAir(dfAir) : null;
  const seaRes = dfSea ? analyzeSea(dfSea) : null;
  const transRes = dfTrans ? analyzeTransfers(dfTrans) : null;

  const customerNames = new Map<string, string>();
  for (const src of [dfAir, dfSea, dfTrans]) {
    if (!src) continue;
    for (const r of src.rows) {
      const code = String(r["Customer Code"]);
      if (!customerNames.has(code)) {
        customerNames.set(code, String(r["Customer Name"] ?? ""));
      }
    }
  }

  const airMap = new Map<string, DataRow>();
  if (airRes) {
    for (const r of airRes.rows) airMap.set(String(r["Customer Code"]), r);
  }
  const seaMap = new Map<string, DataRow>();
  if (seaRes) {
    for (const r of seaRes.rows) seaMap.set(String(r["Customer Code"]), r);
  }
  const transMap = new Map<string, DataRow>();
  if (transRes) {
    for (const r of transRes.rows) transMap.set(String(r["Customer Code"]), r);
  }

  const finalCols = [
    "Customer Code",
    "Customer Name",
    "LastOrderId IN AIR",
    "AIR Recieve Date",
    "LastOrderId IN SEA",
    "SEA Recieve Date",
    "LastOrderId IN TRANSFER",
    "TRANS Last Date",
    "Branch",
    "التصنيف العام للجوي",
    "تفاصيل_الشحن_الجوي",
    "التصنيف العام للبحري",
    "تفاصيل_الشحن_البحري",
    "التصنيف العام للحوالات",
    "تفاصيل_التحويل",
    "احتمال_التوقف",
    "TotalShipmentsInAir",
    "TotalShipmentsInSea",
    "TotalOrderTransfers",
    "TotalBoxesInAir",
    "TotalBoxesInSea",
    "TotalSpInTransfers",
    "TotalWeight",
    "TotalVolume",
    "TotalRMP",
  ];

  const strOrEmpty = (v: CellValue): string =>
    isEmptyCell(v) ? "" : String(v).trim();
  const numOrZero = (v: CellValue): number => toNumeric(v) ?? 0;

  const outRows: DataRow[] = [];
  for (const [code, name] of customerNames.entries()) {
    const a = airMap.get(code);
    const s = seaMap.get(code);
    const t = transMap.get(code);

    const airDate = a ? strOrEmpty(a["Recieve Date"] ?? a["Receive Date"] ?? a["Date"]) : "";
    const seaDate = s ? strOrEmpty(s["Recieve Date"] ?? s["Receive Date"] ?? s["Date"]) : "";
    const transDate = t ? strOrEmpty(t["Last Date"]) : "";

    const branch = strOrEmpty(a?.["Branch"]) || strOrEmpty(s?.["Branch"]);
    const stopProb =
      strOrEmpty(a?.["احتمال_التوقف"]) ||
      strOrEmpty(s?.["احتمال_التوقف"]) ||
      strOrEmpty(t?.["احتمال_التوقف"]);

    outRows.push({
      "Customer Code": code,
      "Customer Name": name,
      "LastOrderId IN AIR": strOrEmpty(a?.["LastOrderId"]),
      "AIR Recieve Date": airDate,
      "LastOrderId IN SEA": strOrEmpty(s?.["LastOrderId"]),
      "SEA Recieve Date": seaDate,
      "LastOrderId IN TRANSFER": strOrEmpty(t?.["Last Order Id"]),
      "TRANS Last Date": transDate,
      "Branch": branch,
      "التصنيف العام للجوي": strOrEmpty(a?.["التصنيف العام"]),
      "تفاصيل_الشحن_الجوي": strOrEmpty(a?.["تفاصيل_الشحن"]),
      "التصنيف العام للبحري": strOrEmpty(s?.["التصنيف العام"]),
      "تفاصيل_الشحن_البحري": strOrEmpty(s?.["تفاصيل_الشحن"]),
      "التصنيف العام للحوالات": strOrEmpty(t?.["التصنيف العام"]),
      "تفاصيل_التحويل": strOrEmpty(t?.["تفاصيل_التحويل"]),
      "احتمال_التوقف": stopProb,
      "TotalShipmentsInAir": numOrZero(a?.["ShipmentCount"]),
      "TotalShipmentsInSea": numOrZero(s?.["ShipmentCount"]),
      "TotalOrderTransfers": numOrZero(t?.["TotalOrders"]),
      "TotalBoxesInAir": numOrZero(a?.["TotalBoxes"]),
      "TotalBoxesInSea": numOrZero(s?.["TotalBoxes"]),
      "TotalSpInTransfers": numOrZero(t?.["TotalSp"]),
      "TotalWeight": numOrZero(a?.["TotalWeight"]),
      "TotalVolume": numOrZero(s?.["TotalVolume"]),
      "TotalRMP": numOrZero(t?.["TotalRMP"]),
    });
  }

  return { columns: finalCols, rows: outRows };
}

// ================================================================
// Part 4: Smart Segmentation (K-Means + Silhouette Score)
// ================================================================

const SHIPMENT_DATE_NAMES = new Set([
  "date",
  "last date",
  "receive date",
  "recieve date",
  "recieve_date",
  "receive_date",
  "shipment date",
  "shipping date",
  "date of shipment",
]);

const SUMMARY_SHEET_MARKERS = [
  "segmentation",
  "dashboard",
  "statistics",
  "summary",
  "إحصائيات",
  "تصنيف",
  "لوحة",
];

export interface ShipmentRecord {
  code: string;
  name: string;
  date: Date;
  sourceSheet: string;
}

export function collectShipmentRecords(
  sheets: Record<string, TableFrame>
): ShipmentRecord[] {
  const all: ShipmentRecord[] = [];
  const seen = new Set<string>();

  for (const [sheetName, part] of Object.entries(sheets)) {
    const lowerSheet = sheetName.trim().toLowerCase();
    if (SUMMARY_SHEET_MARKERS.some((m) => lowerSheet.includes(m))) continue;
    if (!part || part.rows.length === 0) continue;

    const norm = normalizeColumns(cloneFrame(part));
    const lowerToOrig = new Map<string, string>();
    for (const c of norm.columns) lowerToOrig.set(c.trim().toLowerCase(), c);

    const codeCol =
      lowerToOrig.get("customer code") ?? lowerToOrig.get("code") ?? null;
    const nameCol =
      lowerToOrig.get("customer name") ?? lowerToOrig.get("name") ?? null;
    let dateCol: string | null = null;
    for (const [lower, orig] of lowerToOrig.entries()) {
      if (SHIPMENT_DATE_NAMES.has(lower) || lower.startsWith("rec")) {
        dateCol = orig;
        break;
      }
    }

    if (!codeCol || !dateCol) continue;

    for (const r of norm.rows) {
      const code = normalizeCodeValue(r[codeCol]);
      const date = parseDateValue(r[dateCol]);
      if (!code || !date) continue;
      const name =
        nameCol && !isEmptyCell(r[nameCol]) ? String(r[nameCol]).trim() : "";
      const dedupKey = `${code}\u0000${name}\u0000${formatYmd(date)}\u0000${sheetName}`;
      if (seen.has(dedupKey)) continue;
      seen.add(dedupKey);
      all.push({ code, name, date, sourceSheet: sheetName });
    }
  }

  if (all.length === 0) {
    throw new Error(
      "لم يتم العثور على سجلات صالحة. يجب أن تحتوي أوراق الشحن على عمود كود العميل (Customer Code أو code) وعلى عمود تاريخ معروف."
    );
  }
  return all;
}

// Deterministic PRNG (Mulberry32) for reproducible K-Means (seed=42)
function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function sqDist(a: number[], b: number[]): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) {
    const d = a[i] - b[i];
    s += d * d;
  }
  return s;
}

function runKMeans3(
  points: number[][],
  k = 3,
  nInit = 10,
  seed = 42
): { labels: number[]; centers: number[][] } {
  const n = points.length;
  const dim = points[0].length;
  const rand = mulberry32(seed);

  let bestInertia = Infinity;
  let bestLabels: number[] = new Array(n).fill(0);
  let bestCenters: number[][] = [];

  for (let init = 0; init < nInit; init++) {
    // K-Means++ initialization
    const centers: number[][] = [];
    const firstIdx = Math.floor(rand() * n);
    centers.push([...points[firstIdx]]);

    while (centers.length < k) {
      const dists = points.map((p) => {
        let minD = Infinity;
        for (const c of centers) {
          const d = sqDist(p, c);
          if (d < minD) minD = d;
        }
        return minD;
      });
      const total = dists.reduce((a, b) => a + b, 0);
      if (total <= 0) {
        centers.push([...points[Math.floor(rand() * n)]]);
      } else {
        let r = rand() * total;
        let chosen = n - 1;
        for (let i = 0; i < n; i++) {
          r -= dists[i];
          if (r <= 0) {
            chosen = i;
            break;
          }
        }
        centers.push([...points[chosen]]);
      }
    }

    const labels = new Array<number>(n).fill(0);
    for (let iter = 0; iter < 100; iter++) {
      let changed = false;
      for (let i = 0; i < n; i++) {
        let bestC = 0;
        let bestD = Infinity;
        for (let c = 0; c < k; c++) {
          const d = sqDist(points[i], centers[c]);
          if (d < bestD) {
            bestD = d;
            bestC = c;
          }
        }
        if (labels[i] !== bestC) {
          labels[i] = bestC;
          changed = true;
        }
      }

      const sums = Array.from({ length: k }, () => new Array<number>(dim).fill(0));
      const counts = new Array<number>(k).fill(0);
      for (let i = 0; i < n; i++) {
        const c = labels[i];
        counts[c]++;
        for (let j = 0; j < dim; j++) sums[c][j] += points[i][j];
      }

      for (let c = 0; c < k; c++) {
        if (counts[c] > 0) {
          for (let j = 0; j < dim; j++) centers[c][j] = sums[c][j] / counts[c];
        }
      }

      if (!changed) break;
    }

    let inertia = 0;
    for (let i = 0; i < n; i++) {
      inertia += sqDist(points[i], centers[labels[i]]);
    }
    if (inertia < bestInertia) {
      bestInertia = inertia;
      bestLabels = [...labels];
      bestCenters = centers.map((c) => [...c]);
    }
  }

  return { labels: bestLabels, centers: bestCenters };
}

function computeSilhouetteScore(points: number[][], labels: number[]): number | null {
  const n = points.length;
  const distinct = new Set(labels);
  if (n < 4 || distinct.size < 2 || distinct.size >= n) return null;

  const byCluster = new Map<number, number[]>();
  for (let i = 0; i < n; i++) {
    const list = byCluster.get(labels[i]);
    if (list) list.push(i);
    else byCluster.set(labels[i], [i]);
  }

  let totalSil = 0;
  for (let i = 0; i < n; i++) {
    const ci = labels[i];
    const same = byCluster.get(ci)!;
    if (same.length <= 1) {
      // Singleton cluster silhouette is 0 in scikit-learn
      continue;
    }
    let aSum = 0;
    for (const j of same) {
      if (j !== i) aSum += Math.sqrt(sqDist(points[i], points[j]));
    }
    const a = aSum / (same.length - 1);

    let b = Infinity;
    for (const [otherC, members] of byCluster.entries()) {
      if (otherC === ci) continue;
      let dSum = 0;
      for (const j of members) {
        dSum += Math.sqrt(sqDist(points[i], points[j]));
      }
      const meanD = dSum / members.length;
      if (meanD < b) b = meanD;
    }
    const denom = Math.max(a, b);
    totalSil += denom > 0 ? (b - a) / denom : 0;
  }

  return totalSil / n;
}

export function runSmartSegmentation(sheets: Record<string, TableFrame>): {
  segmented: TableFrame;
  records: ShipmentRecord[];
  silhouette: number | null;
} {
  const records = collectShipmentRecords(sheets);
  const now = new Date();
  const todayUtc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());

  const byCustomer = new Map<string, ShipmentRecord[]>();
  for (const r of records) {
    const list = byCustomer.get(r.code);
    if (list) list.push(r);
    else byCustomer.set(r.code, [r]);
  }

  interface FeatureRow {
    code: string;
    name: string;
    shipmentCount: number;
    avgGap: number | null;
    daysSinceLast: number;
    lastDate: string;
    observedDays: number;
  }

  const features: FeatureRow[] = [];
  for (const [code, group] of byCustomer.entries()) {
    const sortedDates = group
      .map((r) => r.date.getTime())
      .sort((a, b) => a - b);
    const uniqueDates = [...new Set(sortedDates)];
    let avgGap: number | null = null;
    if (uniqueDates.length >= 2) {
      let gapSum = 0;
      for (let i = 1; i < uniqueDates.length; i++) {
        gapSum += (uniqueDates[i] - uniqueDates[i - 1]) / 86400000;
      }
      avgGap = Math.round((gapSum / (uniqueDates.length - 1)) * 10) / 10;
    }
    const maxTs = sortedDates[sortedDates.length - 1];
    const minTs = sortedDates[0];
    const daysSinceLast = Math.max(0, Math.round((todayUtc - maxTs) / 86400000));
    const observedDays = Math.round((maxTs - minTs) / 86400000);
    const name = group.find((r) => r.name)?.name ?? "";

    features.push({
      code,
      name,
      shipmentCount: group.length,
      avgGap,
      daysSinceLast,
      lastDate: formatYmd(new Date(maxTs)),
      observedDays,
    });
  }

  if (features.length === 0) {
    throw new Error("لم تتوفر بيانات كافية لحساب مؤشرات العملاء.");
  }

  const observedGaps = features
    .map((f) => f.avgGap)
    .filter((g): g is number => g !== null);
  const fallbackGap = Math.round(
    Math.max(180.0, observedGaps.length ? Math.max(...observedGaps) : 180.0) * 10
  ) / 10;

  const rawPoints = features.map((f) => [
    f.shipmentCount,
    f.avgGap ?? fallbackGap,
    f.daysSinceLast,
  ]);
  const distinctRows = new Set(rawPoints.map((p) => p.join(","))).size;

  const descriptions: Record<string, string> = {
    "دائم": "نشاط أعلى نسبياً وانتظام أكبر في الشحن",
    "متقطع": "نشاط متوسط أو غير منتظم",
    "مؤقت": "نشاط أقل أو فترة انقطاع أطول",
  };

  let silhouette: number | null = null;
  let clusters: number[];
  let segLabels: string[];

  if (features.length >= 3 && distinctRows >= 3) {
    // StandardScaler (zero mean, unit population std)
    const n = rawPoints.length;
    const dim = 3;
    const means = [0, 0, 0];
    for (const p of rawPoints) {
      for (let j = 0; j < dim; j++) means[j] += p[j];
    }
    for (let j = 0; j < dim; j++) means[j] /= n;

    const stds = [0, 0, 0];
    for (const p of rawPoints) {
      for (let j = 0; j < dim; j++) {
        const d = p[j] - means[j];
        stds[j] += d * d;
      }
    }
    for (let j = 0; j < dim; j++) {
      stds[j] = Math.sqrt(stds[j] / n) || 1;
    }

    const scaled = rawPoints.map((p) =>
      p.map((v, j) => (v - means[j]) / stds[j])
    );

    const { labels, centers } = runKMeans3(scaled, 3, 10, 42);
    const centerScores = centers.map((c, idx) => ({
      idx,
      score: c[0] - c[1] - c[2],
    }));
    centerScores.sort((a, b) => b.score - a.score);

    const labelMap = new Map<number, string>([
      [centerScores[0].idx, "دائم"],
      [centerScores[1].idx, "متقطع"],
      [centerScores[2].idx, "مؤقت"],
    ]);

    clusters = labels;
    segLabels = labels.map((c) => labelMap.get(c) ?? "مؤقت");
    silhouette = computeSilhouetteScore(scaled, labels);
  } else {
    clusters = features.map(() => -1);
    segLabels = features.map((f) => {
      if (f.shipmentCount >= 10 && f.daysSinceLast <= 45) return "دائم";
      if (f.shipmentCount >= 3 && f.daysSinceLast <= 120) return "متقطع";
      return "مؤقت";
    });
    silhouette = null;
  }

  const outRows: DataRow[] = features.map((f, i) => ({
    "Customer Code": f.code,
    "Customer Name": f.name,
    "عدد الشحنات": f.shipmentCount,
    "متوسط الأيام بين الشحنات": f.avgGap ?? fallbackGap,
    "الأيام منذ آخر شحنة": f.daysSinceLast,
    "تاريخ آخر شحنة": f.lastDate,
    "عدد أيام النشاط المرصود": f.observedDays,
    "Cluster": clusters[i],
    "تصنيف العميل": segLabels[i],
    "وصف التصنيف": descriptions[segLabels[i]] ?? "",
  }));

  outRows.sort(
    (a, b) =>
      Number(b["عدد الشحنات"]) - Number(a["عدد الشحنات"]) ||
      Number(a["الأيام منذ آخر شحنة"]) - Number(b["الأيام منذ آخر شحنة"])
  );

  return {
    segmented: {
      columns: [
        "Customer Code",
        "Customer Name",
        "عدد الشحنات",
        "متوسط الأيام بين الشحنات",
        "الأيام منذ آخر شحنة",
        "تاريخ آخر شحنة",
        "عدد أيام النشاط المرصود",
        "Cluster",
        "تصنيف العميل",
        "وصف التصنيف",
      ],
      rows: outRows,
      silhouetteScore: silhouette,
    },
    records,
    silhouette,
  };
}
