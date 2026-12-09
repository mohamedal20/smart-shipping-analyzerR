// ================================================================
// Smart Shipping Analyzer — Node.js / Express Server (ported 1:1 from app.py)
// White-label shipping & customer analytics backend on port 3000.
// ================================================================

import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import type { NextFunction, Request, Response } from "express";
import multer from "multer";
import * as XLSX from "xlsx";
import ExcelJS from "exceljs";
import * as core from "./src/server/analyzerCore.ts";
import type {
  CellValue,
  ChartPoint,
  KpiItem,
  TableFrame,
} from "./src/server/analyzerCore.ts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BASE_DIR = __dirname;

const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";

const APP_NAME_AR = "محلّل الشحن الذكي";
const APP_VERSION = "2.1";
const DEFAULT_EXPORT_NAME = "shipping_analyzer_result";
const EXPORT_SHEET_NAME = "نتيجة التحليل";
const DEFAULT_PRIMARY_COLOR = "0F4C81";
const DEFAULT_ACCENT_COLOR = "F59E0B";

const ALLOWED_EXTENSIONS = new Set([".xlsx", ".xlsm", ".xls", ".csv", ".tsv"]);
const ALLOWED_MODES = new Set(["shipment", "activity", "comprehensive", "smart"]);
const MAX_ROWS_RETURNED = 2000;
const MAX_EXPORT_ROWS = 5000;
const MAX_UPLOAD_BYTES = 25 * 1024 * 1024;

const TITLE_AR: Record<string, string> = {
  air: "تحليل الشحن الجوي",
  sea: "تحليل الشحن البحري",
  transfers: "تحليل التحويلات",
  activity: "تحليل نشاط العملاء",
  comprehensive: "التحليل الشامل",
  smart: "التقسيم الذكي للعملاء",
  followup: "ملخص متابعة العملاء",
  generic: "تحليل عام ذكي للملف",
};

const UNREADABLE_AR =
  "تعذرت قراءة ملف Excel. تأكد من أن الملف سليم وغير محمي بكلمة مرور، وحوّله إلى صيغة xlsx إن كان بصيغة قديمة ثم حاول مرة أخرى.";

// ================================================================
// In-Memory Run History (metadata only — no customer data stored)
// ================================================================

interface HistoryRun {
  id: number;
  created_at: string;
  mode: string;
  filename: string;
  row_count: number;
  customer_count: number;
  kpi_summary: string;
}

const runHistory: HistoryRun[] = [];
let nextRunId = 1;

function recordRun(
  mode: string,
  filename: string,
  rowCount: number,
  customerCount: number,
  kpiSummary: string
): void {
  const entry: HistoryRun = {
    id: nextRunId++,
    created_at: new Date().toISOString().slice(0, 19) + "+00:00",
    mode,
    filename,
    row_count: Math.trunc(rowCount),
    customer_count: Math.trunc(customerCount),
    kpi_summary: kpiSummary,
  };
  runHistory.unshift(entry);
  if (runHistory.length > 50) {
    runHistory.length = 50;
  }
}

// ================================================================
// File Sniffing, Decoding, CSV/HTML/Excel Smart Reader
// ================================================================

function secureFilename(name: string): string {
  const base = path.basename(String(name || ""));
  const cleaned = base
    .normalize("NFKD")
    .replace(/[^\w.\-\u0600-\u06FF]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return cleaned;
}

function errorResponse(res: Response, message: string, status = 400): Response {
  return res.status(status).json({ ok: false, error: message });
}

function sniffContent(
  content: Buffer,
  extension: string
): "csv" | "html" | "excel_zip" | "excel_ole" {
  if (extension === ".csv" || extension === ".tsv") return "csv";
  if (content.length >= 2 && content[0] === 0x50 && content[1] === 0x4b) {
    return "excel_zip";
  }
  const oleSig = [0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1];
  if (
    content.length >= 8 &&
    oleSig.every((b, idx) => content[idx] === b)
  ) {
    return "excel_ole";
  }
  const head = content.subarray(0, 4096).toString("utf-8").toLowerCase();
  if (head.includes("<table") || head.includes("<html")) return "html";
  if (
    head.includes("\n") &&
    (head.includes(",") || head.includes(";") || head.includes("\t"))
  ) {
    return "csv";
  }
  return extension === ".xlsx" || extension === ".xlsm"
    ? "excel_zip"
    : "excel_ole";
}

function decodeText(content: Buffer): string {
  // Check UTF-16 BOM
  if (content.length >= 2 && content[0] === 0xff && content[1] === 0xfe) {
    return new TextDecoder("utf-16le").decode(content.subarray(2));
  }
  if (content.length >= 2 && content[0] === 0xfe && content[1] === 0xff) {
    return new TextDecoder("utf-16be").decode(content.subarray(2));
  }
  // Try strict UTF-8
  try {
    const text = new TextDecoder("utf-8", { fatal: true }).decode(content);
    return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
  } catch {
    // Fall through to Windows-1256 (Arabic)
  }
  try {
    return new TextDecoder("windows-1256", { fatal: true }).decode(content);
  } catch {
    // Fallback to latin1
  }
  return content.toString("latin1");
}

function parseCsvRows(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"' && cell.length === 0) {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = "";
    } else if (ch === "\r") {
      if (text[i + 1] === "\n") i++;
      row.push(cell);
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else if (ch === "\n") {
      row.push(cell);
      if (row.some((c) => c.trim() !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell);
    if (row.some((c) => c.trim() !== "")) rows.push(row);
  }
  return rows;
}

function readCsvRaw(content: Buffer, extension: string): unknown[][] {
  const text = decodeText(content);
  let delimiter = extension === ".tsv" ? "\t" : "";
  if (!delimiter) {
    const sampleLines = text
      .split(/\r?\n/)
      .slice(0, 20)
      .filter((line) => line.trim() !== "");
    const candidates = [",", ";", "\t", "|"];
    let bestSep = ",";
    let bestNonZero = -1;
    let bestTotal = -1;
    for (const sep of candidates) {
      let nonZero = 0;
      let total = 0;
      for (const line of sampleLines) {
        const count = line.split(sep).length - 1;
        if (count > 0) nonZero++;
        total += count;
      }
      if (
        nonZero > bestNonZero ||
        (nonZero === bestNonZero && total > bestTotal)
      ) {
        bestNonZero = nonZero;
        bestTotal = total;
        bestSep = sep;
      }
    }
    delimiter = bestSep;
  }

  const rows = parseCsvRows(text, delimiter);
  if (rows.length === 0) return [];
  const width = rows.reduce((m, r) => Math.max(m, r.length), 0);
  return rows.map((r) => {
    const padded: unknown[] = [...r];
    while (padded.length < width) padded.push(null);
    return padded;
  });
}

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    );
}

function readHtmlRaw(content: Buffer): unknown[][] {
  const html = decodeText(content);
  const tables: string[][][] = [];
  const tableRe = /<table\b[^>]*>([\s\S]*?)<\/table>/gi;
  let tableMatch: RegExpExecArray | null;
  while ((tableMatch = tableRe.exec(html)) !== null) {
    const tableBody = tableMatch[1];
    const rows: string[][] = [];
    const trRe = /<tr\b[^>]*>([\s\S]*?)<\/tr>/gi;
    let trMatch: RegExpExecArray | null;
    while ((trMatch = trRe.exec(tableBody)) !== null) {
      const cells: string[] = [];
      const cellRe = /<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi;
      let cellMatch: RegExpExecArray | null;
      while ((cellMatch = cellRe.exec(trMatch[1])) !== null) {
        const stripped = cellMatch[1].replace(/<[^>]+>/g, " ");
        cells.push(decodeHtmlEntities(stripped).replace(/\s+/g, " ").trim());
      }
      if (cells.some((c) => c !== "")) {
        rows.push(cells);
      }
    }
    if (rows.length > 0) tables.push(rows);
  }

  if (tables.length === 0) {
    throw new Error(UNREADABLE_AR);
  }
  tables.sort((a, b) => b.length - a.length);
  const best = tables[0];
  const width = best.reduce((m, r) => Math.max(m, r.length), 0);
  return best.map((r) => {
    const padded: unknown[] = [...r];
    while (padded.length < width) padded.push(null);
    return padded;
  });
}

function listSheetNames(content: Buffer, extension = ".xlsx"): string[] {
  const kind = sniffContent(content, extension);
  if (kind === "csv" || kind === "html") {
    return ["البيانات"];
  }
  try {
    const wb = XLSX.read(content, { type: "buffer", bookSheets: true });
    const names = (wb.SheetNames || []).map(String);
    if (names.length > 0) return names;
  } catch {
    // Fall through to error
  }
  throw new Error(UNREADABLE_AR);
}

function readWorkbook(
  content: Buffer,
  extension = ".xlsx"
): Record<string, TableFrame> {
  const kind = sniffContent(content, extension);
  if (kind === "csv" || kind === "html") {
    try {
      const raw =
        kind === "csv" ? readCsvRaw(content, extension) : readHtmlRaw(content);
      return {
        البيانات: core.normalizeColumns(core.frameFromRaw(raw)),
      };
    } catch (err) {
      if (err instanceof Error && err.message === UNREADABLE_AR) throw err;
      throw new Error(
        "تعذرت قراءة الملف النصي. تأكد من سلامته وترميزه ثم حاول مرة أخرى."
      );
    }
  }

  let wb: XLSX.WorkBook;
  try {
    wb = XLSX.read(content, { type: "buffer", cellDates: true });
  } catch {
    throw new Error(UNREADABLE_AR);
  }

  const sheets: Record<string, TableFrame> = {};
  for (const sheetName of wb.SheetNames || []) {
    try {
      const ws = wb.Sheets[sheetName];
      if (!ws) continue;
      const raw = XLSX.utils.sheet_to_json<unknown[]>(ws, {
        header: 1,
        defval: null,
        raw: true,
      });
      sheets[String(sheetName)] = core.normalizeColumns(core.frameFromRaw(raw));
    } catch {
      // Skip damaged sheet without stopping other sheets
      continue;
    }
  }

  if (Object.keys(sheets).length === 0) {
    throw new Error(UNREADABLE_AR);
  }
  return sheets;
}

// ================================================================
// Payload Serialization, KPIs, Charts & Analysis Dispatcher
// ================================================================

function jsonSafeValue(value: unknown): string | number | boolean | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "boolean") return value;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : core.formatYmd(value);
  }
  if (typeof value === "number") {
    if (!Number.isFinite(value)) return null;
    return Number.isInteger(value) ? value : Math.round(value * 10000) / 10000;
  }
  return String(value).trim();
}

const COLUMN_KEYS: Record<string, string> = {
  "التصنيف العام": "classification",
  "وصف عام": "classification_desc",
  "نمط_الشحن": "shipping_trend",
  "تفاصيل_الشحن": "shipping_trend_detail",
  "نمط_التحويل": "transfer_trend",
  "تفاصيل_التحويل": "transfer_trend_detail",
  "احتمال_التوقف": "stop_probability",
  "التصنيف العام للجوي": "air_classification",
  "تفاصيل_الشحن_الجوي": "air_trend_detail",
  "التصنيف العام للبحري": "sea_classification",
  "تفاصيل_الشحن_البحري": "sea_trend_detail",
  "التصنيف العام للحوالات": "transfers_classification",
  "احتمال_التوقف_جوي": "air_stop_probability",
  "احتمال_التوقف_بحري": "sea_stop_probability",
  "احتمال_التوقف_حوالات": "transfers_stop_probability",
  "عدد الشحنات": "shipment_count",
  "متوسط الأيام بين الشحنات": "avg_days_between_shipments",
  "الأيام منذ آخر شحنة": "days_since_last_shipment",
  "تاريخ آخر شحنة": "last_shipment_date",
  "عدد أيام النشاط المرصود": "observed_activity_days",
  "تصنيف العميل": "segment",
  "وصف التصنيف": "segment_desc",
  "عدد السجلات": "record_count",
  "أعلى حالة متابعة": "highest_status",
  "آخر حالة": "last_status",
  "تفصيل الحالات": "status_detail",
  "تاريخ آخر تحديث": "last_update_date",
  "العمود": "column_name",
  "النوع": "column_type",
  "عدد القيم": "value_count",
  "القيم المفقودة": "missing_count",
  "قيم مميزة": "distinct_count",
  "المجموع": "total",
  "المتوسط": "average",
  "الأدنى": "minimum",
  "الأعلى": "maximum",
  "أبرز القيم": "top_values",
  "TotalWeight": "total_weight",
  "TotalVolume": "total_volume",
  "TotalBoxes": "total_boxes",
};

function columnKey(column: string, usedKeys: Set<string>): string {
  let base: string;
  if (core.isMonthColumn(column)) {
    const [y, m] = column.split("-");
    base = `m_${y}_${m}`;
  } else if (column in COLUMN_KEYS) {
    base = COLUMN_KEYS[column];
  } else {
    base = column
      .replace(/[^0-9a-zA-Z]+/g, "_")
      .replace(/^_+|_+$/g, "")
      .toLowerCase();
    if (!base) {
      base = `col_${usedKeys.size + 1}`;
    }
  }
  let key = base;
  let counter = 2;
  while (usedKeys.has(key)) {
    key = `${base}_${counter}`;
    counter++;
  }
  usedKeys.add(key);
  return key;
}

function buildKpis(
  df: TableFrame,
  detectedType: string,
  customerCount: number,
  silhouette: number | null = null
): KpiItem[] {
  const kpis: KpiItem[] = [
    { label: "عدد العملاء", value: Math.trunc(customerCount) },
    { label: "عدد صفوف النتيجة", value: df.rows.length },
  ];

  const addSum = (col: string, label: string) => {
    if (df.columns.includes(col)) {
      let total = 0;
      for (const r of df.rows) total += core.toNumeric(r[col]) ?? 0;
      kpis.push({ label, value: Math.round(total * 100) / 100 });
    }
  };

  if (detectedType === "air") {
    addSum("ShipmentCount", "إجمالي الشحنات الجوية");
    addSum("TotalWeight", "إجمالي الوزن (كجم)");
    addSum("TotalBoxes", "إجمالي الصناديق");
  } else if (detectedType === "sea") {
    addSum("ShipmentCount", "إجمالي الشحنات البحرية");
    addSum("TotalVolume", "إجمالي الحجم (م³)");
    addSum("TotalBoxes", "إجمالي الصناديق");
  } else if (detectedType === "transfers") {
    addSum("TotalOrders", "إجمالي طلبات التحويل");
    addSum("TotalRMP", "إجمالي المبلغ باليوان");
    addSum("TotalUSD", "إجمالي المبلغ بالدولار");
  } else if (detectedType === "activity") {
    if (df.columns.includes("Category")) {
      const inactive = df.rows.filter(
        (r) => String(r["Category"] ?? "") === "لا يوجد نشاط"
      ).length;
      kpis.push({ label: "عملاء لديهم نشاط", value: df.rows.length - inactive });
      kpis.push({ label: "عملاء بلا نشاط", value: inactive });
    }
  } else if (detectedType === "comprehensive") {
    addSum("TotalShipmentsInAir", "إجمالي الشحنات الجوية");
    addSum("TotalShipmentsInSea", "إجمالي الشحنات البحرية");
    addSum("TotalOrderTransfers", "إجمالي طلبات التحويل");
    addSum("TotalRMP", "إجمالي المبلغ باليوان");
  } else if (detectedType === "smart") {
    addSum("عدد الشحنات", "إجمالي سجلات الشحن");
    if (df.columns.includes("تصنيف العميل")) {
      for (const seg of ["دائم", "متقطع", "مؤقت"]) {
        const count = df.rows.filter(
          (r) => String(r["تصنيف العميل"] ?? "") === seg
        ).length;
        kpis.push({ label: `عملاء ${seg}`, value: count });
      }
    }
    if (silhouette !== null) {
      kpis.push({
        label: "معامل الظل لجودة التقسيم",
        value: Math.round(silhouette * 1000) / 1000,
      });
    }
  } else if (detectedType === "followup") {
    addSum("عدد السجلات", "عدد سجلات المتابعة");
    addSum("TotalWeight", "إجمالي الوزن (كجم)");
    addSum("TotalBoxes", "إجمالي الصناديق");
  } else if (detectedType === "generic") {
    kpis.push({ label: "عدد الأعمدة الموصوفة", value: df.rows.length });
  }
  return kpis;
}

function buildCharts(
  df: TableFrame,
  monthlyOverride: ChartPoint[] | null = null
): { classification: ChartPoint[]; monthly: ChartPoint[] } {
  let classification: ChartPoint[] = [];
  const candidateCols = [
    "تصنيف العميل",
    "التصنيف العام",
    "Category",
    "أعلى حالة متابعة",
    "التصنيف العام للجوي",
    "التصنيف العام للبحري",
    "التصنيف العام للحوالات",
  ];
  for (const col of candidateCols) {
    if (df.columns.includes(col)) {
      const counts = new Map<string, number>();
      for (const r of df.rows) {
        const val = core.isEmptyCell(r[col]) ? "" : String(r[col]).trim();
        if (!val) continue;
        counts.set(val, (counts.get(val) ?? 0) + 1);
      }
      classification = [...counts.entries()]
        .sort((a, b) => b[1] - a[1])
        .map(([label, value]) => ({ label, value }));
      break;
    }
  }

  let monthly: ChartPoint[] = [];
  if (monthlyOverride && monthlyOverride.length > 0) {
    monthly = monthlyOverride;
  } else {
    const monthCols = df.columns.filter(core.isMonthColumn).sort();
    monthly = monthCols.map((m) => {
      let sum = 0;
      for (const r of df.rows) sum += core.toNumeric(r[m]) ?? 0;
      return { label: m, value: Math.round(sum * 100) / 100 };
    });
  }

  return { classification, monthly };
}

interface AnalysisExtras {
  kpis?: KpiItem[];
  charts?: { classification: ChartPoint[]; monthly: ChartPoint[] };
  customer_count?: number;
  note_ar?: string | null;
  summary_ar?: string;
  detected_columns?: string[];
  silhouette?: number | null;
  monthly_override?: ChartPoint[] | null;
}

function detectedColumnsList(df: TableFrame): string[] {
  const mapping = df.columnMapping ?? {};
  const described: string[] = [];
  for (const [original, canonical] of Object.entries(mapping)) {
    described.push(
      original === canonical ? original : `${original} ← ${canonical}`
    );
  }
  const known = new Set(Object.values(mapping));
  for (const col of df.columns) {
    if (!known.has(col) && !described.includes(col)) {
      described.push(col);
    }
  }
  return described.slice(0, 30);
}

function findSheetByType(
  sheets: Record<string, TableFrame>,
  kind: "air" | "sea" | "transfers",
  exclude: Set<string | null> = new Set()
): string | null {
  for (const [name, df] of Object.entries(sheets)) {
    if (exclude.has(name)) continue;
    if (core.detectFileType(df) === kind) return name;
  }
  return null;
}

function runAnalysis(
  sheets: Record<string, TableFrame>,
  mode: string,
  selectedSheet: string | null = null
): { detectedType: string; resultDf: TableFrame; extras: AnalysisExtras } {
  const readable: Record<string, TableFrame> = {};
  for (const [name, df] of Object.entries(sheets || {})) {
    if (df && df.rows.length > 0 && df.columns.length > 0) {
      readable[name] = df;
    }
  }
  const readableNames = Object.keys(readable);
  if (readableNames.length === 0) {
    throw new Error(
      "لا تحتوي أوراق الملف على بيانات يمكن تحليلها. تأكد من وجود صفوف بيانات ثم حاول مرة أخرى."
    );
  }

  let sheetNote: string | null = null;
  let chosenName: string;
  if (selectedSheet && selectedSheet in readable) {
    chosenName = selectedSheet;
  } else {
    chosenName = readableNames[0];
    if (selectedSheet) {
      sheetNote = `الورقة المختارة «${selectedSheet}» غير متاحة أو فارغة، فاستخدمت أول ورقة مقروءة: «${chosenName}».`;
    }
  }
  const chosenDf = readable[chosenName];
  const fallbackDf = selectedSheet
    ? chosenDf
    : Object.values(readable).reduce((best, cur) =>
        cur.rows.length > best.rows.length ? cur : best
      );

  const smartFallback = (
    reasonAr: string,
    df: TableFrame = fallbackDf
  ): { detectedType: string; resultDf: TableFrame; extras: AnalysisExtras } => {
    const isFollowup = core.hasFollowupColumns(df);
    const outcome = isFollowup
      ? core.analyzeFollowup(df)
      : core.analyzeGeneric(df);
    const detected = isFollowup ? "followup" : "generic";
    const detectedCols = detectedColumnsList(df);
    const noteParts = [sheetNote, reasonAr, outcome.note_ar].filter(Boolean);
    const noteAr = noteParts.join(" ");
    let summaryAr = `${TITLE_AR[detected]}: ${noteAr}`;
    if (detectedCols.length > 0) {
      summaryAr += ` الأعمدة المكتشفة: ${detectedCols.slice(0, 12).join("، ")}.`;
    }
    return {
      detectedType: detected,
      resultDf: outcome.result,
      extras: {
        kpis: outcome.kpis,
        charts: outcome.charts,
        customer_count: outcome.customer_count,
        note_ar: noteAr,
        summary_ar: summaryAr,
        detected_columns: detectedCols,
      },
    };
  };

  if (mode === "shipment") {
    const detectedType = core.detectFileType(chosenDf);
    if (detectedType === "unknown") {
      return smartFallback(
        "لم يتم التعرف على عمود وزن أو حجم أو مبلغ يوان في الورقة.",
        chosenDf
      );
    }
    try {
      const resultDf =
        detectedType === "air"
          ? core.analyzeAir(chosenDf)
          : detectedType === "sea"
          ? core.analyzeSea(chosenDf)
          : core.analyzeTransfers(chosenDf);
      return {
        detectedType,
        resultDf,
        extras: {
          note_ar: sheetNote,
          detected_columns: detectedColumnsList(chosenDf),
        },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return smartFallback(`تعذر تحليل الشحنات: ${msg}`, chosenDf);
    }
  }

  if (mode === "activity") {
    let infoSheet = core.findSheet(readable, ["INFO"]);
    const airSheet =
      core.findSheet(readable, ["AIR"]) ??
      findSheetByType(readable, "air", new Set([infoSheet]));
    const seaSheet =
      core.findSheet(readable, ["SEA"]) ??
      findSheetByType(readable, "sea", new Set([infoSheet, airSheet]));

    if (!infoSheet) {
      for (const [name, df] of Object.entries(readable)) {
        if (name === airSheet || name === seaSheet) continue;
        const colSet = new Set(df.columns);
        if (
          colSet.has("Customer Code") &&
          colSet.has("Branch") &&
          !colSet.has("Weight") &&
          !colSet.has("Volume") &&
          !colSet.has("Follow Up Status")
        ) {
          infoSheet = name;
          break;
        }
      }
    }

    if (!infoSheet || !airSheet || !seaSheet) {
      return smartFallback(
        "تحليل النشاط يتطلب أوراق معلومات العملاء والجوي والبحري، وهي غير مكتملة في هذا الملف."
      );
    }
    try {
      const resultDf = core.analyzeActivity(
        readable[infoSheet],
        readable[airSheet],
        readable[seaSheet]
      );
      return {
        detectedType: "activity",
        resultDf,
        extras: { note_ar: sheetNote },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return smartFallback(`تعذر تحليل النشاط: ${msg}`);
    }
  }

  if (mode === "comprehensive") {
    const airSheet =
      core.findSheet(readable, ["AIR"]) ?? findSheetByType(readable, "air");
    const seaSheet =
      core.findSheet(readable, ["SEA"]) ??
      findSheetByType(readable, "sea", new Set([airSheet]));
    const transSheet =
      core.findSheet(readable, ["TRANS", "TRANSFER", "TRANSFERS"]) ??
      findSheetByType(readable, "transfers", new Set([airSheet, seaSheet]));

    if (!airSheet || !seaSheet || !transSheet) {
      return smartFallback(
        "التحليل الشامل يتطلب أوراق الجوي والبحري والتحويلات، وهي غير مكتملة في هذا الملف."
      );
    }
    try {
      const resultDf = core.analyzeComprehensive(
        readable[airSheet],
        readable[seaSheet],
        readable[transSheet]
      );
      return {
        detectedType: "comprehensive",
        resultDf,
        extras: { note_ar: sheetNote },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return smartFallback(`تعذر التحليل الشامل: ${msg}`);
    }
  }

  if (mode === "smart") {
    try {
      const smart = core.runSmartSegmentation(readable);
      const monthCounts = new Map<string, number>();
      for (const rec of smart.records) {
        const ym = core.formatYearMonth(rec.date);
        monthCounts.set(ym, (monthCounts.get(ym) ?? 0) + 1);
      }
      let monthlyOverride: ChartPoint[] = [];
      if (monthCounts.size > 0) {
        const sortedYms = [...monthCounts.keys()].sort();
        const fullRange = core.buildMonthRange(
          sortedYms[0],
          sortedYms[sortedYms.length - 1]
        );
        monthlyOverride = fullRange.map((ym) => ({
          label: ym,
          value: monthCounts.get(ym) ?? 0,
        }));
      }
      return {
        detectedType: "smart",
        resultDf: smart.segmented,
        extras: {
          silhouette: smart.silhouette,
          monthly_override: monthlyOverride,
          note_ar: sheetNote,
        },
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      return smartFallback(`تعذر التقسيم الذكي: ${msg}`);
    }
  }

  throw new Error(
    "وضع التحليل غير معروف. اختر أحد أوضاع التحليل المتاحة ثم حاول مرة أخرى."
  );
}

function buildAnalysisPayload(
  mode: string,
  detectedType: string,
  df: TableFrame,
  extras: AnalysisExtras = {}
) {
  let customerCount = extras.customer_count;
  if (customerCount === undefined) {
    if (df.columns.includes("Customer Code")) {
      const uniq = new Set(
        df.rows
          .map((r) => String(r["Customer Code"] ?? "").trim())
          .filter(Boolean)
      );
      customerCount = uniq.size;
    } else {
      customerCount = df.rows.length;
    }
  }

  const usedKeys = new Set<string>();
  const columns: Array<{ key: string; label: string }> = [];
  const keyByColumn = new Map<string, string>();
  for (const col of df.columns) {
    const key = columnKey(col, usedKeys);
    keyByColumn.set(col, key);
    columns.push({ key, label: core.arabicLabel(col) });
  }

  const totalRows = df.rows.length;
  const capped = totalRows > MAX_ROWS_RETURNED;
  const rows = df.rows.slice(0, MAX_ROWS_RETURNED).map((row) => {
    const out: Record<string, string | number | boolean | null> = {};
    for (const col of df.columns) {
      out[keyByColumn.get(col)!] = jsonSafeValue(row[col]);
    }
    return out;
  });

  const silhouette =
    extras.silhouette !== undefined && extras.silhouette !== null
      ? Math.round(extras.silhouette * 10000) / 10000
      : null;

  const kpis =
    extras.kpis ?? buildKpis(df, detectedType, customerCount, silhouette);
  const charts =
    extras.charts ?? buildCharts(df, extras.monthly_override ?? null);
  const titleAr = TITLE_AR[detectedType] ?? "نتيجة التحليل";
  let summaryAr =
    extras.summary_ar ??
    `${titleAr}: تم تحليل ${customerCount} عميلاً في ${totalRows} صفاً.`;
  if (capped) {
    summaryAr += ` يعرض أول ${MAX_ROWS_RETURNED} صف فقط من النتيجة.`;
  }

  return {
    ok: true,
    mode,
    detected_type: detectedType,
    title_ar: titleAr,
    kpis,
    charts,
    columns,
    rows,
    row_count: totalRows,
    customer_count: customerCount,
    silhouette,
    summary_ar: summaryAr,
    note_ar: extras.note_ar ?? null,
    detected_columns: extras.detected_columns ?? [],
  };
}

// ================================================================
// Export Branding & Styled RTL Excel Generation
// ================================================================

function safeHexColor(value: unknown, fallback: string): string {
  const text = String(value ?? "")
    .trim()
    .replace(/^#/, "");
  return /^[0-9A-Fa-f]{6}$/.test(text) ? text.toUpperCase() : fallback;
}

function exportBranding(body: Record<string, unknown>) {
  const nested =
    body.branding && typeof body.branding === "object" && !Array.isArray(body.branding)
      ? (body.branding as Record<string, unknown>)
      : {};
  const stripCtrl = (v: unknown) =>
    String(v ?? "")
      .replace(/[\x00-\x1f\x7f]/g, "")
      .trim();

  const companyName = stripCtrl(
    body.company_name || nested.company_name || ""
  ).slice(0, 80);
  const customTitle = stripCtrl(body.title || nested.title || "").slice(0, 120);
  const title =
    customTitle ||
    (companyName
      ? `${companyName} — نتيجة تحليل الشحن`
      : `${APP_NAME_AR} — نتيجة تحليل الشحن`);

  return {
    company_name: companyName,
    title,
    primary_color: safeHexColor(
      body.primary_color || nested.primary_color,
      DEFAULT_PRIMARY_COLOR
    ),
    accent_color: safeHexColor(
      body.accent_color || nested.accent_color,
      DEFAULT_ACCENT_COLOR
    ),
  };
}

// ================================================================
// Express Application & Routes
// ================================================================

const app = express();
app.use(express.json({ limit: "50mb" }));
app.use("/static", express.static(path.join(BASE_DIR, "static")));

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_UPLOAD_BYTES },
});

function handleSingleFileUpload(
  req: Request,
  res: Response,
  next: NextFunction
): void {
  upload.single("file")(req, res, (err: unknown) => {
    if (!err) {
      next();
      return;
    }
    if (err instanceof multer.MulterError && err.code === "LIMIT_FILE_SIZE") {
      errorResponse(
        res,
        "حجم الملف أكبر من الحد المسموح (25 ميغابايت). صغّر الملف ثم حاول مرة أخرى.",
        413
      );
      return;
    }
    errorResponse(
      res,
      "تعذر قراءة الملف المرفوع. تأكد من الملف ثم حاول مرة أخرى.",
      400
    );
  });
}

function validateUploadedFile(
  req: Request,
  res: Response
): { safeName: string; content: Buffer; extension: string } | null {
  const file = req.file;
  if (!file) {
    errorResponse(
      res,
      "لم يتم إرفاق أي ملف. اختر ملف Excel ثم حاول مرة أخرى."
    );
    return null;
  }
  if (!file.originalname) {
    errorResponse(
      res,
      "لم يتم اختيار ملف. اختر ملف Excel ثم حاول مرة أخرى."
    );
    return null;
  }
  const extension = path.extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(extension)) {
    errorResponse(
      res,
      "صيغة الملف غير مدعومة. ارفع ملف Excel بصيغة xlsx أو xlsm أو xls، أو ملف CSV."
    );
    return null;
  }
  if (!file.buffer || file.buffer.length === 0) {
    errorResponse(
      res,
      "الملف المرفوع فارغ. تأكد من الملف ثم حاول مرة أخرى."
    );
    return null;
  }
  const safeName = secureFilename(file.originalname) || `upload${extension}`;
  return { safeName, content: file.buffer, extension };
}

// Serve the Arabic RTL frontend directly (zero restyling)
app.get("/", (_req: Request, res: Response) => {
  res.sendFile(path.join(BASE_DIR, "templates", "index.html"));
});

app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    ok: true,
    status: "ok",
    app: APP_NAME_AR,
    version: APP_VERSION,
    white_label: true,
  });
});

app.post("/api/sheets", handleSingleFileUpload, (req: Request, res: Response) => {
  const uploaded = validateUploadedFile(req, res);
  if (!uploaded) return;
  try {
    const sheetNames = listSheetNames(uploaded.content, uploaded.extension);
    if (!sheetNames.length) {
      errorResponse(res, "لا يحتوي الملف على أي ورقة بيانات.");
      return;
    }
    res.json({ ok: true, filename: uploaded.safeName, sheets: sheetNames });
  } catch (err) {
    const msg = err instanceof Error ? err.message : UNREADABLE_AR;
    errorResponse(res, msg);
  }
});

app.post("/api/analyze", handleSingleFileUpload, (req: Request, res: Response) => {
  const mode = String(req.body?.mode ?? "")
    .trim()
    .toLowerCase();
  if (!ALLOWED_MODES.has(mode)) {
    errorResponse(
      res,
      "وضع التحليل غير صالح. اختر: شحنة، نشاط، شامل، أو ذكي ثم حاول مرة أخرى."
    );
    return;
  }

  const uploaded = validateUploadedFile(req, res);
  if (!uploaded) return;

  const selectedSheet =
    String(req.body?.sheet ?? "").trim() || null;

  try {
    const workbook = readWorkbook(uploaded.content, uploaded.extension);
    if (!workbook || Object.keys(workbook).length === 0) {
      errorResponse(res, "لا يحتوي الملف على أي ورقة بيانات.");
      return;
    }
    const { detectedType, resultDf, extras } = runAnalysis(
      workbook,
      mode,
      selectedSheet
    );
    const payload = buildAnalysisPayload(mode, detectedType, resultDf, extras);
    recordRun(
      mode,
      uploaded.safeName,
      payload.row_count,
      payload.customer_count,
      payload.summary_ar
    );
    res.json(payload);
  } catch (err) {
    if (err instanceof Error && err.message) {
      errorResponse(res, err.message);
      return;
    }
    errorResponse(
      res,
      "تعذر تحليل هذا الملف. تأكد من أنه ملف Excel أو CSV سليم يحتوي على بيانات ثم حاول مرة أخرى."
    );
  }
});

app.get("/api/history", (_req: Request, res: Response) => {
  res.json({ ok: true, runs: runHistory });
});

app.post("/api/export", async (req: Request, res: Response) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    errorResponse(
      res,
      "بيانات التصدير غير صالحة. أعد تشغيل التحليل ثم حاول التصدير مرة أخرى."
    );
    return;
  }

  const columns = body.columns;
  const rows = body.rows;
  if (!Array.isArray(columns) || columns.length === 0) {
    errorResponse(
      res,
      "لا توجد أعمدة لتصديرها. شغّل التحليل أولاً ثم صدّر النتيجة."
    );
    return;
  }
  if (!Array.isArray(rows) || rows.length === 0) {
    errorResponse(
      res,
      "لا توجد صفوف لتصديرها. شغّل التحليل أولاً ثم صدّر النتيجة."
    );
    return;
  }
  if (rows.length > MAX_EXPORT_ROWS) {
    errorResponse(
      res,
      `عدد الصفوف أكبر من الحد المسموح للتصدير (${MAX_EXPORT_ROWS} صف).`
    );
    return;
  }

  const keys: string[] = [];
  const labels: string[] = [];
  for (const col of columns) {
    if (!col || typeof col !== "object" || !col.key) {
      errorResponse(
        res,
        "بنية أعمدة التصدير غير صالحة. أعد تشغيل التحليل ثم حاول مرة أخرى."
      );
      return;
    }
    keys.push(String(col.key));
    labels.push(String(col.label || col.key));
  }

  const exportRows: Array<Array<string | number | boolean | null>> = [];
  for (const row of rows) {
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      errorResponse(
        res,
        "بنية صفوف التصدير غير صالحة. أعد تشغيل التحليل ثم حاول مرة أخرى."
      );
      return;
    }
    exportRows.push(keys.map((k) => jsonSafeValue((row as Record<string, CellValue>)[k])));
  }

  const branding = exportBranding(body as Record<string, unknown>);

  try {
    const workbook = new ExcelJS.Workbook();
    workbook.title = branding.title;
    workbook.creator = branding.company_name || APP_NAME_AR;
    workbook.description = "نتيجة تحليل بيانات الشحن من محلّل الشحن الذكي.";

    const sheet = workbook.addWorksheet(EXPORT_SHEET_NAME, {
      views: [{ rightToLeft: true, state: "frozen", ySplit: 1 }],
    });

    const headerRow = sheet.addRow(labels);
    headerRow.eachCell((cell) => {
      cell.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: `FF${branding.primary_color}` },
      };
      cell.font = { bold: true, color: { argb: "FFFFFFFF" } };
      cell.border = {
        bottom: {
          style: "medium",
          color: { argb: `FF${branding.accent_color}` },
        },
      };
      cell.alignment = { horizontal: "center", vertical: "middle" };
    });

    for (const r of exportRows) {
      sheet.addRow(r);
    }

    sheet.autoFilter = {
      from: { row: 1, column: 1 },
      to: { row: exportRows.length + 1, column: labels.length },
    };

    // Set readable column widths
    labels.forEach((label, idx) => {
      let longest = label.length;
      const sampleLimit = Math.min(exportRows.length, 200);
      for (let i = 0; i < sampleLimit; i++) {
        const len = String(exportRows[i][idx] ?? "").length;
        if (len > longest) longest = len;
      }
      sheet.getColumn(idx + 1).width = Math.min(Math.max(longest + 4, 14), 42);
    });

    const buffer = await workbook.xlsx.writeBuffer();

    const requestedName = String(body.filename || DEFAULT_EXPORT_NAME);
    let safeName = secureFilename(requestedName);
    if (safeName.toLowerCase().endsWith(".xlsx") || safeName.toLowerCase().endsWith(".xls")) {
      safeName = safeName.slice(0, safeName.lastIndexOf("."));
    }
    safeName = safeName.replace(/^[-_. ]+|[-_. ]+$/g, "") || DEFAULT_EXPORT_NAME;
    const downloadName = `${safeName}.xlsx`;

    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    );
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${downloadName}"`
    );
    res.send(Buffer.from(buffer));
  } catch (err) {
    console.error("export failed:", err);
    errorResponse(res, "تعذر إنشاء ملف التصدير. حاول مرة أخرى.", 500);
  }
});

// Arabic JSON 404 for unknown /api/* routes
app.use("/api", (_req: Request, res: Response) => {
  errorResponse(res, "المسار المطلوب غير موجود.", 404);
});

// Global error handler for /api/* routes
app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  console.error("server error:", err);
  if (req.path.startsWith("/api/")) {
    errorResponse(
      res,
      "حدث خطأ داخلي في الخادم. حاول مرة أخرى بعد قليل.",
      500
    );
    return;
  }
  res.status(500).send("Internal Server Error");
});

app.listen(PORT, HOST, () => {
  console.log(`${APP_NAME_AR} running at http://${HOST}:${PORT}`);
});
