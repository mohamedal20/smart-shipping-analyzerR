/* ============================================================
   محلّل الشحن الذكي — منطق واجهة عامة قابلة للتخصيص لأي شركة
   جافاسكربت خالصة دون أي مكتبات خارجية (تعمل دون اتصال)
   كل النصوص الظاهرة للمستخدم بالعربية، والمعرّفات بالإنجليزية
   ============================================================ */

"use strict";

/* Bilingual i18n engine loaded before app.js */
const I18N = window.SmartShippingI18n;
const THEME_STORAGE_KEY = "smartShippingAnalyzerTheme.v1";
const VALID_VIEWS = { dashboard: true, analysis: true, results: true, history: true, settings: true };
const FALLBACK_CHART_COLORS = ["#0D2FA0", "#F27405", "#2E7CD6", "#F5A623", "#1E8E4F", "#7B4FD3", "#D64570", "#4A5A7A", "#17A2B8", "#8C6D1F"];
const PAGE_SIZE = 25;
const LAST_RUN_STORAGE_KEY = "smartShippingAnalyzerLastRun.v1";

function tr(key, vars) {
  return I18N ? I18N.t(key, vars) : key;
}

function modeLabel(mode) {
  return I18N ? I18N.modeLabel(mode) : String(mode || "");
}

function viewTitle(view) {
  return I18N ? I18N.viewTitle(view) : String(view || "");
}

function isDarkTheme() {
  return document.documentElement.getAttribute("data-theme") === "dark";
}

/* قسم حالة التطبيق: الملف والوضع والنتائج والبحث والترتيب والصفحة الحالية */
const state = {
  /* العرض الظاهر حاليًا من العروض الخمسة، ويتبع تجزئة عنوان المتصفح */
  view: "dashboard",
  mode: "shipment",
  file: null,
  sheets: [],
  result: null,
  filteredRows: [],
  searchQuery: "",
  sortKey: null,
  sortDirection: 1,
  page: 1,
  loading: false,
  /* حالة جلب أوراق العمل: جارٍ التحميل أو تعذّر الجلب (مع السماح بالتحليل) */
  sheetsLoading: false,
  sheetsFailed: false,
  /* رقم تسلسلي للملف الحالي حتى لا تطغى استجابة ملف قديم على ملف أحدث */
  fileToken: 0
};

/* قسم الوصول إلى عناصر الصفحة */
const els = {
  healthDot: document.getElementById("healthDot"),
  healthText: document.getElementById("healthText"),
  modeGrid: document.getElementById("modeGrid"),
  dropZone: document.getElementById("dropZone"),
  fileInput: document.getElementById("fileInput"),
  fileName: document.getElementById("fileName"),
  sheetRow: document.getElementById("sheetRow"),
  sheetSelect: document.getElementById("sheetSelect"),
  sheetHint: document.getElementById("sheetHint"),
  sheetSpinner: document.getElementById("sheetSpinner"),
  analyzeBtn: document.getElementById("analyzeBtn"),
  analyzeSpinner: document.getElementById("analyzeSpinner"),
  analyzeBtnText: document.getElementById("analyzeBtnText"),
  clearBtn: document.getElementById("clearBtn"),
  errorBox: document.getElementById("errorBox"),
  errorText: document.getElementById("errorText"),
  errorCloseBtn: document.getElementById("errorCloseBtn"),
  resultsPanel: document.getElementById("resultsPanel"),
  resultsHeading: document.getElementById("resultsHeading"),
  resultsMeta: document.getElementById("resultsMeta"),
  summaryBox: document.getElementById("summaryBox"),
  summaryText: document.getElementById("summaryText"),
  resultNoteBox: document.getElementById("resultNoteBox"),
  resultNoteText: document.getElementById("resultNoteText"),
  kpiGrid: document.getElementById("kpiGrid"),
  classificationChart: document.getElementById("classificationChart"),
  monthlyChart: document.getElementById("monthlyChart"),
  searchInput: document.getElementById("searchInput"),
  exportExcelBtn: document.getElementById("exportExcelBtn"),
  exportCsvBtn: document.getElementById("exportCsvBtn"),
  resultsHead: document.getElementById("resultsHead"),
  resultsBody: document.getElementById("resultsBody"),
  tableEmpty: document.getElementById("tableEmpty"),
  prevPageBtn: document.getElementById("prevPageBtn"),
  nextPageBtn: document.getElementById("nextPageBtn"),
  pageInfo: document.getElementById("pageInfo"),
  historyBody: document.getElementById("historyBody"),
  historyEmpty: document.getElementById("historyEmpty"),
  historyTable: document.getElementById("historyTable"),
  modalOverlay: document.getElementById("modalOverlay"),
  modalTitle: document.getElementById("modalTitle"),
  modalBody: document.getElementById("modalBody"),
  modalCloseBtn: document.getElementById("modalCloseBtn"),
  modalOkBtn: document.getElementById("modalOkBtn"),
  toast: document.getElementById("toast"),
  /* عناصر تخصيص الشركة والشخصية */
  settingsToggleBtn: document.getElementById("settingsToggleBtn"),
  settingsPanel: document.getElementById("settingsPanel"),
  companyNameInput: document.getElementById("companyNameInput"),
  taglineInput: document.getElementById("taglineInput"),
  primaryColorInput: document.getElementById("primaryColorInput"),
  accentColorInput: document.getElementById("accentColorInput"),
  logoInput: document.getElementById("logoInput"),
  companyLogo: document.getElementById("companyLogo"),
  logoPreview: document.getElementById("logoPreview"),
  removeLogoBtn: document.getElementById("removeLogoBtn"),
  avatarNameInput: document.getElementById("avatarNameInput"),
  skinColorInput: document.getElementById("skinColorInput"),
  capColorInput: document.getElementById("capColorInput"),
  uniformColorInput: document.getElementById("uniformColorInput"),
  hairColorInput: document.getElementById("hairColorInput"),
  accessorySelect: document.getElementById("accessorySelect"),
  capIconSelect: document.getElementById("capIconSelect"),
  exportSettingsBtn: document.getElementById("exportSettingsBtn"),
  importSettingsBtn: document.getElementById("importSettingsBtn"),
  importSettingsInput: document.getElementById("importSettingsInput"),
  resetSettingsBtn: document.getElementById("resetSettingsBtn"),
  avatarButton: document.getElementById("avatarButton"),
  avatarSpeech: document.getElementById("avatarSpeech"),
  companyNameDisplay: document.getElementById("companyNameDisplay"),
  taglineDisplay: document.getElementById("taglineDisplay"),
  summaryTitle: document.getElementById("summaryTitle"),
  footerText: document.getElementById("footerText"),
  /* عناصر بوابة الدخول والجلسة والجولة وقائمة البداية */
  authOverlay: document.getElementById("authOverlay"),
  authAvatarSlot: document.getElementById("authAvatarSlot"),
  authSpeech: document.getElementById("authSpeech"),
  authError: document.getElementById("authError"),
  authErrorText: document.getElementById("authErrorText"),
  signInTab: document.getElementById("signInTab"),
  signUpTab: document.getElementById("signUpTab"),
  signInForm: document.getElementById("signInForm"),
  signUpForm: document.getElementById("signUpForm"),
  signInEmail: document.getElementById("signInEmail"),
  signInPassword: document.getElementById("signInPassword"),
  signInRemember: document.getElementById("signInRemember"),
  signInBtn: document.getElementById("signInBtn"),
  signUpCompany: document.getElementById("signUpCompany"),
  signUpUser: document.getElementById("signUpUser"),
  signUpEmail: document.getElementById("signUpEmail"),
  signUpPassword: document.getElementById("signUpPassword"),
  signUpConfirm: document.getElementById("signUpConfirm"),
  signUpRemember: document.getElementById("signUpRemember"),
  signUpBtn: document.getElementById("signUpBtn"),
  passwordStrengthBar: document.getElementById("passwordStrengthBar"),
  passwordStrengthText: document.getElementById("passwordStrengthText"),
  guestBtn: document.getElementById("guestBtn"),
  userMenu: document.getElementById("userMenu"),
  userDisplay: document.getElementById("userDisplay"),
  signOutBtn: document.getElementById("signOutBtn"),
  mobileSignOutBtn: document.getElementById("mobileSignOutBtn"),
  tourReplayBtn: document.getElementById("tourReplayBtn"),
  tourOverlay: document.getElementById("tourOverlay"),
  tourCard: document.getElementById("tourCard"),
  tourStepLabel: document.getElementById("tourStepLabel"),
  tourAvatarSlot: document.getElementById("tourAvatarSlot"),
  tourTitle: document.getElementById("tourTitle"),
  tourText: document.getElementById("tourText"),
  tourDots: document.getElementById("tourDots"),
  tourSkipBtn: document.getElementById("tourSkipBtn"),
  tourBackBtn: document.getElementById("tourBackBtn"),
  tourNextBtn: document.getElementById("tourNextBtn"),
  checklistCard: document.getElementById("checklistCard"),
  checklistProgress: document.getElementById("checklistProgress"),
  checklistDismissBtn: document.getElementById("checklistDismissBtn"),
  /* عناصر تخطيط لوحة التحكم: الترحيب والشريحة وأدوات الشريط العلوي والبانر */
  welcomeLine: document.getElementById("welcomeLine"),
  userAvatarSlot: document.getElementById("userAvatarSlot"),
  brandMark: document.getElementById("brandMark"),
  topSearchBtn: document.getElementById("topSearchBtn"),
  topNotifyBtn: document.getElementById("topNotifyBtn"),
  bannerStartBtn: document.getElementById("bannerStartBtn"),
  bannerTourBtn: document.getElementById("bannerTourBtn"),
  historyPanel: document.getElementById("historyPanel"),
  modePanel: document.getElementById("modePanel"),
  uploadPanel: document.getElementById("uploadPanel"),
  /* عناصر العروض المتعددة: عنوان الشريط العلوي وملخص لوحة التحكم وحالة فراغ النتائج ونصيحة التحليل */
  viewTitle: document.getElementById("viewTitle"),
  quickStartBtn: document.getElementById("quickStartBtn"),
  quickCustomizeBtn: document.getElementById("quickCustomizeBtn"),
  quickTourBtn: document.getElementById("quickTourBtn"),
  lastRunMeta: document.getElementById("lastRunMeta"),
  lastRunKpis: document.getElementById("lastRunKpis"),
  lastRunEmpty: document.getElementById("lastRunEmpty"),
  recentHistoryList: document.getElementById("recentHistoryList"),
  recentHistoryEmpty: document.getElementById("recentHistoryEmpty"),
  viewAllHistoryBtn: document.getElementById("viewAllHistoryBtn"),
  analysisTipText: document.getElementById("analysisTipText"),
  resultsEmpty: document.getElementById("resultsEmpty"),
  resultsEmptyStartBtn: document.getElementById("resultsEmptyStartBtn"),
  resultsEmptyAvatarSlot: document.getElementById("resultsEmptyAvatarSlot")
};

/* ============================================================
   قسم إعدادات الشركة والشخصية: افتراضيات عامة وحفظ محلي
   ============================================================ */
const SETTINGS_STORAGE_KEY = "smartShippingAnalyzerSettings.v1";
const DEFAULT_SETTINGS = {
  companyName: "شركتك",
  tagline: "تحليل بيانات الشحن الجوي والبحري لأي شركة",
  primaryColor: "#0d2fa0",
  accentColor: "#f27405",
  logoDataUrl: "",
  avatarName: "فالكو",
  skinColor: "#f2c49b",
  capColor: "#0d2fa0",
  uniformColor: "#0d2fa0",
  hairColor: "#2b2118",
  accessory: "none",
  capIcon: "plane-ship"
};
let settings = Object.assign({}, DEFAULT_SETTINGS);
let avatarState = "idle";
let avatarTipIndex = 0;

function displayCompanyName() {
  const val = settings.companyName;
  if (!val || val === "شركتك" || val === "Your Company") return tr("defaultCompany");
  return val;
}

function displayTagline() {
  const val = settings.tagline;
  if (!val || val === "تحليل بيانات الشحن الجوي والبحري لأي شركة" ||
      val === "Air & sea shipping analytics platform for any logistics business") {
    return tr("defaultTagline");
  }
  return val;
}

function displayAvatarName() {
  const val = settings.avatarName;
  if (!val || val === "فالكو" || val === "Falco") return tr("defaultAvatarName");
  return val;
}

/* دالة التحقق من لون سداسي صالح قبل تطبيقه */
function isValidHexColor(value) {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

/* دالة تنقية إعدادات واردة من الحفظ المحلي أو ملف مستورد */
function sanitizeSettings(raw) {
  const clean = Object.assign({}, DEFAULT_SETTINGS);
  if (!raw || typeof raw !== "object") return clean;
  /* النصوص تُقصّ وتُحدّ أطوالها حتى لا تكسر التخطيط */
  ["companyName", "tagline", "avatarName"].forEach(function (key) {
    if (typeof raw[key] === "string" && raw[key].trim()) {
      clean[key] = raw[key].trim().slice(0, key === "tagline" ? 90 : 60);
    }
  });
  /* الألوان لا تُقبل إلا بصيغة سداسية صالحة */
  ["primaryColor", "accentColor", "skinColor", "capColor", "uniformColor", "hairColor"].forEach(function (key) {
    if (isValidHexColor(raw[key])) clean[key] = raw[key].toLowerCase();
  });
  /* الشعار لا يُقبل إلا كصورة مضمّنة ضمن حد حجم آمن */
  if (typeof raw.logoDataUrl === "string" &&
      /^data:image\/(png|jpeg|jpg|gif|webp|svg\+xml);base64,/.test(raw.logoDataUrl) &&
      raw.logoDataUrl.length <= 750000) {
    clean.logoDataUrl = raw.logoDataUrl;
  }
  /* الإكسسوار وأيقونة القبعة من قوائم مغلقة معروفة */
  if (["none", "glasses", "headset", "sunglasses"].indexOf(raw.accessory) !== -1) clean.accessory = raw.accessory;
  if (["plane-ship", "plane", "ship", "box", "chart"].indexOf(raw.capIcon) !== -1) clean.capIcon = raw.capIcon;
  return clean;
}

/* دالة تحميل إعدادات الجلسة الحالية: لكل حساب إعداداته وللضيف إعداداته */
function loadSettings() {
  try {
    const key = currentSettingsKey();
    let saved = window.localStorage.getItem(key);
    /* ترحيل إعدادات ما قبل الحسابات إلى الضيف حتى لا تضيع تخصيصات سابقة */
    if (!saved && key === SETTINGS_STORAGE_KEY + ".guest") {
      const legacy = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (legacy) {
        saved = legacy;
        try { window.localStorage.setItem(key, legacy); } catch (err) { /* يبقى الأصل محفوظًا */ }
      }
    }
    settings = sanitizeSettings(saved ? JSON.parse(saved) : null);
    /* حساب بلا إعدادات محفوظة يبدأ باسم شركة التسجيل */
    const account = currentAccount();
    if (!saved && account && account.companyName) settings.companyName = account.companyName;
  } catch (err) {
    settings = Object.assign({}, DEFAULT_SETTINGS);
  }
}

/* دالة حفظ إعدادات الجلسة الحالية في مفتاح صاحبها فقط */
function saveSettings() {
  try {
    window.localStorage.setItem(currentSettingsKey(), JSON.stringify(settings));
  } catch (err) {
    /* امتلاء التخزين المحلي لا يجب أن يعطّل التطبيق */
  }
  /* أي حفظ إعدادات حقيقي يعلّم بند تخصيص الهوية في قائمة البداية */
  markChecklist("customize");
  renderUserMenu();
}

/* دالة تحويل لون سداسي إلى مكوّناته الرقمية */
function hexToRgb(hex) {
  const value = parseInt(hex.slice(1), 16);
  return { r: (value >> 16) & 255, g: (value >> 8) & 255, b: value & 255 };
}

/* دالة مزج لون مع الأبيض أو الأسود لاشتقاق درجات فاتحة وداكنة */
function mixHexColor(hex, target, amount) {
  const from = hexToRgb(hex);
  const to = target === "white" ? { r: 255, g: 255, b: 255 } : { r: 0, g: 0, b: 0 };
  const channel = function (a, b) {
    const mixed = Math.round(a + (b - a) * amount);
    return ("0" + mixed.toString(16)).slice(-2);
  };
  return "#" + channel(from.r, to.r) + channel(from.g, to.g) + channel(from.b, to.b);
}

/* دالة قراءة ألوان الرسوم من متغيرات CSS حتى تتبع هوية الشركة */
function chartColors() {
  let primary = settings.primaryColor;
  let accent = settings.accentColor;
  try {
    const styles = window.getComputedStyle(document.documentElement);
    const cssPrimary = styles.getPropertyValue("--primary").trim();
    const cssAccent = styles.getPropertyValue("--accent").trim();
    if (isValidHexColor(cssPrimary)) primary = cssPrimary;
    if (isValidHexColor(cssAccent)) accent = cssAccent;
  } catch (err) { /* تبقى ألوان الإعدادات احتياطيًا */ }
  return [primary, accent].concat(FALLBACK_CHART_COLORS.slice(2));
}

/* Sync settings panel inputs with current settings */
function syncSettingsInputs() {
  els.companyNameInput.value = displayCompanyName();
  els.taglineInput.value = displayTagline();
  els.primaryColorInput.value = settings.primaryColor;
  els.accentColorInput.value = settings.accentColor;
  els.avatarNameInput.value = displayAvatarName();
  els.skinColorInput.value = settings.skinColor;
  els.capColorInput.value = settings.capColor;
  els.uniformColorInput.value = settings.uniformColor;
  els.hairColorInput.value = settings.hairColor;
  els.accessorySelect.value = settings.accessory;
  els.capIconSelect.value = settings.capIcon;
}

/* Apply brand, avatar, and theme-aware CSS variables across the entire app */
function applySettings() {
  const rootStyle = document.documentElement.style;
  const dark = isDarkTheme();
  rootStyle.setProperty("--primary", settings.primaryColor);
  rootStyle.setProperty("--accent", settings.accentColor);
  rootStyle.setProperty("--blue", settings.primaryColor);
  rootStyle.setProperty("--orange", settings.accentColor);
  if (dark) {
    rootStyle.setProperty("--blue-dark", "#F1F5F9");
    rootStyle.setProperty("--blue-soft", "rgba(59, 130, 246, 0.16)");
    rootStyle.setProperty("--orange-dark", "#FDBA74");
    rootStyle.setProperty("--orange-soft", "rgba(242, 116, 5, 0.16)");
    rootStyle.setProperty("--border", "rgba(148, 163, 184, 0.22)");
    rootStyle.setProperty("--shadow", "0 14px 38px rgba(2, 6, 23, 0.46)");
  } else {
    rootStyle.setProperty("--blue-dark", mixHexColor(settings.primaryColor, "black", 0.28));
    rootStyle.setProperty("--blue-soft", mixHexColor(settings.primaryColor, "white", 0.90));
    rootStyle.setProperty("--orange-dark", mixHexColor(settings.accentColor, "black", 0.18));
    rootStyle.setProperty("--orange-soft", mixHexColor(settings.accentColor, "white", 0.88));
    rootStyle.setProperty("--border", mixHexColor(settings.primaryColor, "white", 0.82));
    rootStyle.setProperty("--shadow", "0 10px 30px " + mixHexColor(settings.primaryColor, "white", 0.78));
  }
  rootStyle.setProperty("--avatar-skin", settings.skinColor);
  rootStyle.setProperty("--avatar-cap", settings.capColor);
  rootStyle.setProperty("--avatar-uniform", settings.uniformColor);
  rootStyle.setProperty("--avatar-hair", settings.hairColor);

  const productName = tr("productName");
  const company = displayCompanyName();
  const tagline = displayTagline();
  const avatarName = displayAvatarName();

  document.title = productName + " | " + company;
  els.companyNameDisplay.textContent = company;
  els.taglineDisplay.textContent = tagline;
  els.footerText.textContent = productName + " — " + company + " · " + tagline;
  els.summaryTitle.textContent = tr("summaryTitlePrefix", { name: avatarName });
  document.querySelectorAll("[data-avatar-name]").forEach(function (node) {
    node.textContent = avatarName;
  });

  /* Sync worn vest & cap badges across every 3D mascot instance AND topbar headshot */
  document.querySelectorAll(".avatar-root").forEach(function (node) {
    node.setAttribute("data-accessory", settings.accessory);
    node.setAttribute("data-cap-icon", settings.capIcon);
  });
  if (els.userAvatarSlot) {
    els.userAvatarSlot.setAttribute("data-accessory", settings.accessory);
  }

  const hasLogo = Boolean(settings.logoDataUrl);
  els.companyLogo.hidden = !hasLogo;
  if (els.brandMark) els.brandMark.hidden = hasLogo;
  els.logoPreview.hidden = !hasLogo;
  if (hasLogo) {
    els.companyLogo.src = settings.logoDataUrl;
    els.logoPreview.src = settings.logoDataUrl;
  }

  if (els.healthDot.className.indexOf("ok") !== -1) {
    els.healthText.textContent = tr("healthOk", { name: avatarName });
  } else if (els.healthDot.className.indexOf("down") !== -1) {
    els.healthText.textContent = tr("healthDown");
  }

  if (avatarState === "idle") setAvatarState("idle");

  if (state.result && state.view === "results") {
    const charts = state.result.charts && typeof state.result.charts === "object" ? state.result.charts : {};
    renderClassificationChart(normalizeChartItems(charts.classification));
    renderMonthlyChart(normalizeChartItems(charts.monthly));
  }
}

function updateSetting(key, value) {
  const next = Object.assign({}, settings);
  next[key] = value;
  settings = sanitizeSettings(next);
  applySettings();
  saveSettings();
}

function avatarMessageFor(stateName) {
  const name = displayAvatarName();
  const company = displayCompanyName();
  if (stateName === "file") return tr("avatarFile");
  if (stateName === "analyzing") return tr("avatarAnalyzing");
  if (stateName === "results") return tr("avatarResults");
  if (stateName === "error") return tr("avatarError");
  return tr("avatarIdle", { name: name, company: company });
}

function setAvatarState(stateName) {
  avatarState = stateName;
  const msg = avatarMessageFor(stateName);
  if (els.avatarSpeech) els.avatarSpeech.textContent = msg;
  if (els.analysisTipText) els.analysisTipText.textContent = msg;
  document.querySelectorAll(".avatar-root").forEach(function (node) {
    node.classList.toggle("is-analyzing", stateName === "analyzing");
  });
}

/* Kept as a quiet no-op so character stays crisp and studio-static */
function waveAvatar() {}

/* ============================================================
   Multi-View Router
   ============================================================ */
function viewFromHash() {
  const raw = String(window.location.hash || "").replace(/^#\/?/, "").trim().toLowerCase();
  return Object.prototype.hasOwnProperty.call(VALID_VIEWS, raw) ? raw : "dashboard";
}

/* دالة تعليم عناصر التنقل النشطة: حبّة العرض الحالي وإبراز الوضع الفرعي المختار */
function refreshNavActive() {
  document.querySelectorAll("[data-nav]").forEach(function (item) {
    const key = item.getAttribute("data-nav");
    const isView = key === state.view;
    const isMode = key === "mode:" + state.mode;
    item.classList.toggle("active", isView || isMode);
    /* سمة الصفحة الحالية لعنصر العرض الرئيسي فقط لا للوضع الفرعي */
    if (isView) item.setAttribute("aria-current", "page");
    else item.removeAttribute("aria-current");
  });
  /* اختصارات الأوضاع في لوحة التحكم تعكس الوضع المختار حاليًا */
  document.querySelectorAll("[data-mode-shortcut]").forEach(function (item) {
    item.classList.toggle("selected", item.getAttribute("data-mode-shortcut") === state.mode);
  });
  /* ترس الإعدادات في الشريط العلوي يعكس كون عرض التخصيص هو الظاهر */
  if (els.settingsToggleBtn) {
    els.settingsToggleBtn.setAttribute("aria-expanded", state.view === "settings" ? "true" : "false");
  }
}

/* دالة إظهار عرض واحد وإخفاء البقية مع تحديث العنوان والتنقل وتهيئة محتواه */
function showView(view, options) {
  const opts = options || {};
  const target = Object.prototype.hasOwnProperty.call(VALID_VIEWS, view) ? view : "dashboard";
  state.view = target;
  document.querySelectorAll(".view").forEach(function (node) {
    node.hidden = node.getAttribute("data-view") !== target;
  });
  if (els.viewTitle) els.viewTitle.textContent = viewTitle(target);
  refreshNavActive();
  /* تحديث تجزئة العنوان دون إعادة تحميل: دفعًا لسجل المتصفح أو استبدالًا للحالي */
  if (opts.updateHash === "push" || opts.updateHash === "replace") {
    const hash = "#" + target;
    if (window.location.hash !== hash) {
      if (opts.updateHash === "push" && window.history && window.history.pushState) {
        window.history.pushState(null, "", hash);
      } else if (window.history && window.history.replaceState) {
        window.history.replaceState(null, "", hash);
      } else {
        window.location.hash = hash;
      }
    }
  }
  /* تهيئة محتوى العرض عند دخوله: ملخص اللوحة أو حالة فراغ النتائج ورسومها */
  if (target === "dashboard") renderDashboardSummary();
  if (target === "results") {
    updateResultsEmpty();
    /* إعادة رسم الرسوم بعد ظهور العرض حتى لا تتأثر بأبعاد عرض مخفي */
    if (state.result) {
      const charts = state.result.charts && typeof state.result.charts === "object" ? state.result.charts : {};
      renderClassificationChart(normalizeChartItems(charts.classification));
      renderMonthlyChart(normalizeChartItems(charts.monthly));
    }
  }
  /* كل عرض يبدأ من أعلاه ما لم يطلب المستدعي إبقاء موضع التمرير */
  if (!opts.keepScroll) window.scrollTo({ top: 0, behavior: "auto" });
}

/* دالة الانتقال إلى عرض مع تسجيل الخطوة في سجل المتصفح ليعمل زر الرجوع */
function navigateToView(view) {
  showView(view, { updateHash: "push" });
}

/* دالة تهيئة الموجّه: العرض الابتدائي من التجزئة ومتابعة الرجوع والتقدم */
function initRouter() {
  /* زر الرجوع والتقدم وتعديل التجزئة يدويًا كلها تبدّل العرض الظاهر */
  window.addEventListener("hashchange", function () { showView(viewFromHash()); });
  window.addEventListener("popstate", function () { showView(viewFromHash()); });
  showView(viewFromHash(), { keepScroll: true });
}

/* دالة تحديث حالة فراغ عرض النتائج: تظهر قبل أول تحليل وتختفي بعده */
function updateResultsEmpty() {
  if (!els.resultsEmpty) return;
  els.resultsEmpty.hidden = Boolean(state.result);
  if (!state.result) els.resultsPanel.hidden = true;
}

/* دالة مفتاح ملخص آخر تحليل للجلسة الحالية: لكل حساب مفتاحه وللضيف مفتاح مستقل */
function currentLastRunKey() {
  if (currentSession && currentSession.type === "account" && currentSession.email) {
    return LAST_RUN_STORAGE_KEY + "." + currentSession.email;
  }
  return LAST_RUN_STORAGE_KEY + ".guest";
}

/* دالة حفظ ملخص آخر تحليل لحساب الجلسة: مؤشرات وبيانات وصفية فقط دون أي صفوف */
function saveLastRunSummary(result) {
  if (!result) return;
  const summary = {
    mode: result.mode || state.mode,
    fileName: state.file && state.file.name ? String(state.file.name) : "",
    rowCount: result.row_count !== null && result.row_count !== undefined ? result.row_count : null,
    customerCount: result.customer_count !== null && result.customer_count !== undefined ? result.customer_count : null,
    /* المؤشرات وحدها تُحفظ للعرض في لوحة التحكم، بحد أقصى ست بطاقات */
    kpis: normalizeKpis(result.kpis).slice(0, 6).map(function (kpi) {
      return {
        label: kpi && kpi.label ? String(kpi.label).slice(0, 80) : "",
        value: kpi && (typeof kpi.value === "number" || typeof kpi.value === "string") ? kpi.value : null
      };
    }),
    savedAt: new Date().toISOString()
  };
  try {
    window.localStorage.setItem(currentLastRunKey(), JSON.stringify(summary));
  } catch (err) { /* امتلاء التخزين المحلي لا يجب أن يعطّل عرض النتائج */ }
  renderDashboardSummary();
}

/* دالة تحميل ملخص آخر تحليل محفوظ لحساب الجلسة الحالية مع تنقيته */
function loadLastRunSummary() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(currentLastRunKey()) || "null");
    if (!parsed || typeof parsed !== "object" || !Array.isArray(parsed.kpis)) return null;
    return {
      mode: typeof parsed.mode === "string" ? parsed.mode : "",
      fileName: typeof parsed.fileName === "string" ? parsed.fileName.slice(0, 160) : "",
      rowCount: parsed.rowCount !== undefined ? parsed.rowCount : null,
      customerCount: parsed.customerCount !== undefined ? parsed.customerCount : null,
      kpis: parsed.kpis.slice(0, 6).filter(function (kpi) {
        return kpi && typeof kpi === "object";
      }),
      savedAt: typeof parsed.savedAt === "string" ? parsed.savedAt : ""
    };
  } catch (err) {
    return null;
  }
}

/* دالة عرض ملخص لوحة التحكم: مؤشرات آخر تحليل وأحدث عمليات السجل */
function renderDashboardSummary() {
  renderLastRun();
  renderRecentHistory();
}

/* دالة عرض مؤشرات آخر تحليل في لوحة التحكم أو رسالة الفراغ قبل أول عملية */
function renderLastRun() {
  if (!els.lastRunKpis || !els.lastRunEmpty) return;
  const summary = loadLastRunSummary();
  els.lastRunKpis.innerHTML = "";
  if (!summary || !summary.kpis.length) {
    els.lastRunEmpty.hidden = false;
    if (els.lastRunMeta) {
      els.lastRunMeta.textContent = tr("lastRunMetaDefault");
    }
    return;
  }
  els.lastRunEmpty.hidden = true;
  const metaParts = [];
  if (summary.mode) metaParts.push(modeLabel(summary.mode));
  if (summary.fileName) metaParts.push(summary.fileName);
  if (summary.savedAt) metaParts.push(formatDateTime(summary.savedAt));
  if (summary.rowCount !== null) metaParts.push(formatNumber(summary.rowCount) + " " + tr("recordsUnit"));
  if (summary.customerCount !== null) metaParts.push(formatNumber(summary.customerCount) + " " + tr("customersUnit"));
  if (els.lastRunMeta) els.lastRunMeta.textContent = metaParts.join(" • ");
  summary.kpis.forEach(function (kpi, index) {
    els.lastRunKpis.appendChild(buildKpiCard(kpi, index));
  });
}

function renderRecentHistory() {
  if (!els.recentHistoryList || !els.recentHistoryEmpty) return;
  const runs = (typeof historyRuns !== "undefined" && Array.isArray(historyRuns) ? historyRuns : []).slice(0, 5);
  els.recentHistoryList.innerHTML = "";
  els.recentHistoryEmpty.hidden = runs.length !== 0;
  runs.forEach(function (run) {
    const item = document.createElement("li");
    item.className = "recent-history-item";
    const main = document.createElement("div");
    main.className = "recent-history-main";
    const modeLine = document.createElement("div");
    modeLine.className = "recent-history-mode";
    modeLine.textContent = run && run.mode ? modeLabel(run.mode) : tr("analysisFallback");
    const fileLine = document.createElement("div");
    fileLine.className = "recent-history-file";
    fileLine.textContent = formatValue(run ? run.filename : null);
    main.appendChild(modeLine);
    main.appendChild(fileLine);
    const meta = document.createElement("div");
    meta.className = "recent-history-meta";
    const metaParts = [formatDateTime(run ? run.created_at : null)];
    if (run && run.row_count !== null && run.row_count !== undefined) {
      metaParts.push(formatNumber(run.row_count) + " " + tr("recordsUnit"));
    }
    if (run && run.customer_count !== null && run.customer_count !== undefined) {
      metaParts.push(formatNumber(run.customer_count) + " " + tr("customersUnit"));
    }
    meta.textContent = metaParts.join(" • ");
    item.appendChild(main);
    item.appendChild(meta);
    els.recentHistoryList.appendChild(item);
  });
}

/* دالة فتح عرض التخصيص أو العودة منه إلى لوحة التحكم (ترس الشريط العلوي) */
function toggleSettingsPanel(forceOpen) {
  const willOpen = typeof forceOpen === "boolean" ? forceOpen : state.view !== "settings";
  navigateToView(willOpen ? "settings" : "dashboard");
}

/* دالة ربط أحداث لوحة التخصيص والشخصية عند تهيئة الصفحة */
function initCustomization() {
  loadSettings();
  syncSettingsInputs();
  applySettings();
  setAvatarState("idle");

  /* فتح لوحة التخصيص وإغلاقها من ترس الشريط العلوي */
  els.settingsToggleBtn.addEventListener("click", function () {
    toggleSettingsPanel();
  });

  /* ربط حقول الهوية والشخصية النصية واللونية بالتطبيق الفوري */
  const textBindings = [
    [els.companyNameInput, "companyName"], [els.taglineInput, "tagline"],
    [els.avatarNameInput, "avatarName"]
  ];
  textBindings.forEach(function (pair) {
    pair[0].addEventListener("input", function () { updateSetting(pair[1], pair[0].value); });
  });
  const colorBindings = [
    [els.primaryColorInput, "primaryColor"], [els.accentColorInput, "accentColor"],
    [els.skinColorInput, "skinColor"], [els.capColorInput, "capColor"],
    [els.uniformColorInput, "uniformColor"], [els.hairColorInput, "hairColor"]
  ];
  colorBindings.forEach(function (pair) {
    pair[0].addEventListener("input", function () { updateSetting(pair[1], pair[0].value); });
  });
  /* ربط قوائم الإكسسوار وأيقونة القبعة */
  els.accessorySelect.addEventListener("change", function () { updateSetting("accessory", els.accessorySelect.value); });
  els.capIconSelect.addEventListener("change", function () { updateSetting("capIcon", els.capIconSelect.value); });
  /* درجات البشرة الجاهزة تحدّث اللون وحقله معًا */
  document.querySelectorAll(".skin-preset").forEach(function (button) {
    button.addEventListener("click", function () {
      updateSetting("skinColor", button.getAttribute("data-skin"));
      els.skinColorInput.value = settings.skinColor;
    });
  });

  /* Upload company logo */
  els.logoInput.addEventListener("change", function () {
    const file = els.logoInput.files && els.logoInput.files[0];
    els.logoInput.value = "";
    if (!file) return;
    if (!/^image\//.test(file.type || "")) {
      showToast(tr("toastLogoNotImage"));
      return;
    }
    if (file.size > 512 * 1024) {
      showToast(tr("toastLogoTooLarge"));
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      updateSetting("logoDataUrl", String(reader.result || ""));
      showToast(settings.logoDataUrl ? tr("toastLogoApplied") : tr("toastLogoReadError"));
    };
    reader.onerror = function () { showToast(tr("toastLogoReadError")); };
    reader.readAsDataURL(file);
  });

  els.removeLogoBtn.addEventListener("click", function () {
    updateSetting("logoDataUrl", "");
    showToast(tr("toastLogoRemoved"));
  });

  els.exportSettingsBtn.addEventListener("click", function () {
    const blob = new Blob([JSON.stringify(settings, null, 2)], { type: "application/json;charset=utf-8" });
    downloadBlob(blob, tr("settingsExportFilePrefix") + displayCompanyName().replace(/\s+/g, "-") + ".json");
    showToast(tr("toastSettingsExported"));
  });

  els.importSettingsBtn.addEventListener("click", function () { els.importSettingsInput.click(); });
  els.importSettingsInput.addEventListener("change", function () {
    const file = els.importSettingsInput.files && els.importSettingsInput.files[0];
    els.importSettingsInput.value = "";
    if (!file) return;
    if (file.size > 1024 * 1024) {
      showToast(tr("toastSettingsTooLarge"));
      return;
    }
    const reader = new FileReader();
    reader.onload = function () {
      try {
        settings = sanitizeSettings(JSON.parse(String(reader.result || "")));
        syncSettingsInputs();
        applySettings();
        saveSettings();
        showToast(tr("toastSettingsImported"));
      } catch (err) {
        showToast(tr("toastSettingsInvalid"));
      }
    };
    reader.onerror = function () { showToast(tr("toastSettingsReadError")); };
    reader.readAsText(file);
  });

  els.resetSettingsBtn.addEventListener("click", function () {
    settings = Object.assign({}, DEFAULT_SETTINGS);
    try {
      window.localStorage.removeItem(currentSettingsKey());
      if (!currentSession || currentSession.type === "guest") {
        window.localStorage.removeItem(SETTINGS_STORAGE_KEY);
      }
    } catch (err) { /* ignore storage errors */ }
    syncSettingsInputs();
    applySettings();
    showToast(tr("toastSettingsReset"));
  });

  /* Clicking the 3D specialist cycles helpful tips without clunky wobble */
  els.avatarButton.addEventListener("click", function () {
    const tips = I18N ? I18N.avatarTips() : [];
    if (!tips.length) return;
    const tip = tips[avatarTipIndex % tips.length];
    els.avatarSpeech.textContent = tip;
    if (els.analysisTipText) els.analysisTipText.textContent = tip;
    avatarTipIndex += 1;
  });
}

/* دالة تهريب النصوص قبل إدراجها في HTML لمنع حقن الأكواد (أمان) */
function escapeHtml(value) {
  return String(value === null || value === undefined ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/* دالة تنسيق الأرقام بفواصل آلاف مع تقريب الكسور الطويلة */
function formatNumber(value) {
  const num = Number(value);
  if (!isFinite(num)) return String(value);
  const rounded = Math.round(num * 1000) / 1000;
  return rounded.toLocaleString("en-US", { maximumFractionDigits: 3 });
}

function formatValue(value) {
  if (value === null || value === undefined || value === "") return "—";
  if (typeof value === "number") return formatNumber(value);
  if (typeof value === "boolean") return I18N && !I18N.isRtl() ? (value ? "Yes" : "No") : (value ? "نعم" : "لا");
  if (typeof value === "object") {
    try { return JSON.stringify(value); } catch (err) { return "—"; }
  }
  return String(value);
}

/* دالة إظهار رسالة تنبيه عائمة مؤقتة بالعربية */
let toastTimer = null;
function showToast(message) {
  els.toast.textContent = message;
  els.toast.hidden = false;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { els.toast.hidden = true; }, 3500);
}

/* دالة إظهار رسالة خطأ عربية في صندوق التنبيه */
function showError(message, scrollToBox) {
  /* الشخصية تعكس حالة الخطأ في فقاعة كلامها */
  setAvatarState("error");
  els.errorText.textContent = message;
  els.errorBox.hidden = false;
  /* صندوق الخطأ داخل عرض التحليل: خارج هذا العرض تصل الرسالة كتنبيه عائم بدل تمرير مخفي */
  if (state.view !== "analysis") {
    showToast(message);
  } else if (scrollToBox !== false) {
    els.errorBox.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

/* دالة إخفاء رسالة الخطأ */
function hideError() {
  els.errorBox.hidden = true;
  els.errorText.textContent = "";
}

/* دالة استخراج رسالة الخطأ العربية من رد الخادم أو استخدام رسالة افتراضية */
function errorMessageFrom(data, fallback) {
  if (data && typeof data.error === "string" && data.error.trim()) return data.error;
  return fallback;
}

/* دالة مسح النتائج القديمة حتى لا تبقى معروضة بعد تغيير الملف أو الوضع */
function clearResults() {
  state.result = null;
  state.filteredRows = [];
  state.searchQuery = "";
  state.sortKey = null;
  state.sortDirection = 1;
  state.page = 1;
  els.searchInput.value = "";
  els.resultsPanel.hidden = true;
  /* مسح النتائج يعيد حالة فراغ عرض النتائج إلى الظهور */
  updateResultsEmpty();
  els.resultNoteBox.hidden = true;
  els.resultNoteText.textContent = "";
  els.modalOverlay.hidden = true;
}

/* دالة تطبيع تعريف الأعمدة: تقبل كائنات أو نصوصًا، وتشتقها من الصفوف عند غيابها */
function normalizeColumns(result) {
  let columns = result && Array.isArray(result.columns) ? result.columns : [];
  columns = columns.map(function (column) {
    if (typeof column === "string") return { key: column, label: column };
    if (column && column.key !== null && column.key !== undefined) {
      return { key: String(column.key), label: column.label ? String(column.label) : String(column.key) };
    }
    return null;
  }).filter(Boolean);
  if (!columns.length && result && Array.isArray(result.rows) && result.rows.length) {
    const seen = {};
    result.rows.slice(0, 50).forEach(function (row) {
      Object.keys(row || {}).forEach(function (key) { seen[key] = true; });
    });
    columns = Object.keys(seen).map(function (key) { return { key: key, label: key }; });
  }
  return columns;
}

/* دالة تطبيع مؤشرات الأداء: تقبل قائمة أو قاموسًا من الخادم */
function normalizeKpis(kpis) {
  if (Array.isArray(kpis)) return kpis;
  if (kpis && typeof kpis === "object") {
    return Object.keys(kpis).map(function (key) {
      return { label: key, value: kpis[key] };
    });
  }
  return [];
}

/* دالة تطبيع عناصر الرسم البياني: تقبل قائمة كائنات أو قاموس قيم */
function normalizeChartItems(items) {
  if (Array.isArray(items)) {
    return items.map(function (item) {
      if (!item || typeof item !== "object") return null;
      const label = item.label !== undefined ? item.label
        : (item.name !== undefined ? item.name : item.key);
      const value = item.value !== undefined ? item.value : item.count;
      return { label: label, value: value };
    }).filter(Boolean);
  }
  if (items && typeof items === "object") {
    return Object.keys(items).map(function (key) {
      return { label: key, value: items[key] };
    });
  }
  return [];
}

async function checkHealth() {
  try {
    const response = await fetch("/api/health");
    const data = await response.json().catch(function () { return null; });
    if (response.ok && data && data.ok) {
      els.healthDot.className = "status-dot ok";
      els.healthText.textContent = tr("healthOk", { name: displayAvatarName() });
    } else {
      throw new Error("health check failed");
    }
  } catch (err) {
    els.healthDot.className = "status-dot down";
    els.healthText.textContent = tr("healthDown");
  }
}

function updateSheetVisibility() {
  const show = Boolean(state.file) && state.mode === "shipment";
  els.sheetRow.hidden = !show;
  els.sheetSpinner.hidden = !state.sheetsLoading;
  els.sheetSelect.disabled = state.sheetsLoading || state.loading || !state.sheets.length;
  if (!show) return;
  if (state.sheetsLoading) {
    els.sheetHint.textContent = tr("sheetReading");
  } else if (isCsvFile(state.file)) {
    els.sheetHint.textContent = tr("sheetCsvHint");
  } else if (state.sheetsFailed || !state.sheets.length) {
    els.sheetHint.textContent = tr("sheetFailedHint");
  } else {
    els.sheetHint.textContent = state.sheets.length > 1
      ? tr("sheetMultiHint", { count: formatNumber(state.sheets.length) })
      : tr("sheetSingleHint");
  }
}

function updateAnalyzeButton() {
  els.analyzeBtn.disabled = !state.file || state.loading || state.sheetsLoading;
  els.analyzeSpinner.hidden = !(state.loading || state.sheetsLoading);
  els.analyzeBtnText.textContent = state.loading
    ? tr("analyzeBtnLoading")
    : (state.sheetsLoading ? tr("analyzeBtnReadingSheets") : tr("analyzeBtnIdle"));
  els.clearBtn.disabled = !state.file || state.loading;
}

/* دالة اختيار وضع التحليل وتحديث شكل البطاقات */
function selectMode(mode) {
  if (mode === state.mode) {
    /* التنقل الفرعي واختصارات اللوحة يعكسان الوضع حتى دون تغييره */
    refreshNavActive();
    return;
  }
  state.mode = mode;
  /* تغيير الوضع يجعل النتائج والخطأ السابقين غير صالحين للعرض */
  hideError();
  clearResults();
  const cards = els.modeGrid.querySelectorAll(".mode-card");
  cards.forEach(function (card) {
    const isSelected = card.getAttribute("data-mode") === mode;
    card.classList.toggle("selected", isSelected);
    card.setAttribute("aria-checked", isSelected ? "true" : "false");
  });
  /* تحديث إبراز الوضع في التنقل الفرعي واختصارات لوحة التحكم */
  refreshNavActive();
  updateSheetVisibility();
}

/* دالة التحقق من أن الملف بصيغة مدعومة: إكسل بأنواعه أو CSV */
function isSupportedFile(file) {
  return /\.(xlsx|xls|xlsm|csv)$/i.test((file && file.name) || "");
}

/* دالة التحقق من أن الملف بصيغة CSV (جدول واحد بلا أوراق) */
function isCsvFile(file) {
  return /\.csv$/i.test((file && file.name) || "");
}

/* دالة وضع خيار وحيد مؤقت في قائمة الأوراق (تحميل/تلقائي/CSV) */
function setSheetPlaceholder(text) {
  els.sheetSelect.innerHTML = "";
  const option = document.createElement("option");
  option.value = "";
  option.textContent = text;
  els.sheetSelect.appendChild(option);
}

/* دالة معالجة اختيار ملف: عرض اسمه وجلب أوراقه من الخادم مع حماية من سباق الطلبات */
async function handleFileChosen(file) {
  if (!file) return;
  const token = ++state.fileToken;
  hideError();
  clearResults();
  if (!isSupportedFile(file)) {
    resetFileSelection();
    showError(tr("errUnsupportedFile"));
    return;
  }
  if (!file.size) {
    resetFileSelection();
    showError(tr("errEmptyFile"));
    return;
  }
  state.file = file;
  markChecklist("upload");
  setAvatarState("file");
  state.sheets = [];
  state.sheetsFailed = false;
  els.fileName.textContent = tr("selectedFilePrefix") + file.name;
  els.fileName.hidden = false;
  els.dropZone.classList.add("has-file");

  if (isCsvFile(file)) {
    state.sheetsLoading = false;
    setSheetPlaceholder(tr("sheetCsvPlaceholder"));
    updateAnalyzeButton();
    updateSheetVisibility();
    showToast(tr("toastCsvSelected"));
    return;
  }

  state.sheetsLoading = true;
  setSheetPlaceholder(tr("sheetLoadingPlaceholder"));
  updateAnalyzeButton();
  updateSheetVisibility();
  try {
    const formData = new FormData();
    formData.append("file", file);
    const response = await fetch("/api/sheets", { method: "POST", body: formData });
    const data = await response.json().catch(function () { return null; });
    if (token !== state.fileToken) return;
    const sheets = data && Array.isArray(data.sheets)
      ? data.sheets.filter(function (name) { return name !== null && name !== undefined && String(name) !== ""; })
      : [];
    if (!response.ok || !data || !data.ok || !sheets.length) {
      state.sheets = [];
      state.sheetsFailed = true;
      setSheetPlaceholder(tr("sheetAutoPlaceholder"));
      showError(
        errorMessageFrom(data, tr("errSheetsRead")) + tr("errSheetsFallbackSuffix"),
        false
      );
      return;
    }
    state.sheets = sheets;
    els.sheetSelect.innerHTML = "";
    sheets.forEach(function (sheetName) {
      const option = document.createElement("option");
      option.value = String(sheetName);
      option.textContent = String(sheetName);
      els.sheetSelect.appendChild(option);
    });
    showToast(tr("toastFileSelected"));
  } catch (err) {
    if (token !== state.fileToken) return;
    state.sheets = [];
    state.sheetsFailed = true;
    setSheetPlaceholder(tr("sheetAutoPlaceholder"));
    showError(tr("errSheetsNetwork"), false);
  } finally {
    if (token === state.fileToken) {
      state.sheetsLoading = false;
      updateAnalyzeButton();
      updateSheetVisibility();
    }
  }
}

/* دالة إعادة تعيين اختيار الملف فقط دون المساس بالنتائج المعروضة */
function resetFileSelection() {
  state.fileToken += 1;
  state.file = null;
  state.sheets = [];
  state.sheetsLoading = false;
  state.sheetsFailed = false;
  els.fileInput.value = "";
  els.fileName.hidden = true;
  els.fileName.textContent = "";
  els.dropZone.classList.remove("has-file");
  els.sheetSelect.innerHTML = "";
  updateAnalyzeButton();
  updateSheetVisibility();
}

/* دالة مسح اختيار الملف والنتائج والعودة للحالة الابتدائية */
function clearSelection() {
  /* مسح الاختيار يعيد الشخصية لحالة الترحيب */
  setAvatarState("idle");
  resetFileSelection();
  hideError();
  clearResults();
}

/* دالة تنفيذ التحليل: إرسال الملف والوضع والورقة إلى الخادم وعرض النتائج */
async function runAnalysis() {
  if (!state.file || state.loading || state.sheetsLoading) return;
  hideError();
  /* الشخصية تدخل حالة الانشغال بالتحليل */
  setAvatarState("analyzing");
  state.loading = true;
  updateAnalyzeButton();
  updateSheetVisibility();
  try {
    const formData = new FormData();
    formData.append("file", state.file);
    formData.append("mode", state.mode);
    /* تُرسَل الورقة فقط عند اختيار حقيقي؛ غيابها يعني اختيار الخادم للورقة الأولى */
    if (state.mode === "shipment" && els.sheetSelect.value) {
      formData.append("sheet", els.sheetSelect.value);
    }
    const response = await fetch("/api/analyze", { method: "POST", body: formData });
    const data = await response.json().catch(function () { return null; });
    /* إن سجّل المستخدم خروجه أثناء التحليل تُهمل النتيجة ولا تُحفظ لأي حساب */
    if (!currentSession) { clearResults(); return; }
    if (!response.ok || !data || !data.ok) {
      showError(errorMessageFrom(data, tr("errAnalyzeFailed")));
      return;
    }
    state.result = data;
    state.searchQuery = "";
    els.searchInput.value = "";
    state.sortKey = null;
    state.sortDirection = 1;
    state.page = 1;
    applyFilterAndSort();
    renderResults();
    saveLastRunSummary(data);
    markChecklist("analysis");
    setAvatarState("results");
    showToast(tr("toastAnalyzeDone"));
    loadHistory();
    navigateToView("results");
  } catch (err) {
    showError(tr("errAnalyzeNetwork"));
  } finally {
    state.loading = false;
    updateAnalyzeButton();
    updateSheetVisibility();
  }
}

function renderResults() {
  const result = state.result;
  if (!result) return;
  els.resultsPanel.hidden = false;
  updateResultsEmpty();
  els.resultsHeading.textContent = (I18N && !I18N.isRtl())
    ? (modeLabel(result.mode) || tr("resultsDefaultHeading"))
    : (result.title_ar || modeLabel(result.mode) || tr("resultsDefaultHeading"));

  const metaParts = [];
  if (result.mode) metaParts.push(tr("metaMode") + modeLabel(result.mode));
  if (result.detected_type) metaParts.push(tr("metaDetected") + result.detected_type);
  if (result.row_count !== null && result.row_count !== undefined) {
    metaParts.push(tr("metaRows") + formatNumber(result.row_count));
  }
  if (result.customer_count !== null && result.customer_count !== undefined) {
    metaParts.push(tr("metaCustomers") + formatNumber(result.customer_count));
  }
  if (result.silhouette !== null && result.silhouette !== undefined) {
    metaParts.push(tr("metaSilhouette") + formatNumber(result.silhouette));
  }
  els.resultsMeta.textContent = metaParts.join(" • ");

  /* قسم ملخص الشخصية النصي مع بدائل دفاعية لأسماء الحقول */
  const summary = result.summary_ar || result.summary || "";
  if (summary) {
    els.summaryText.textContent = String(summary);
    els.summaryBox.hidden = false;
  } else {
    els.summaryBox.hidden = true;
  }

  /* قسم ملاحظة التحليل العام إن أرسلها الخادم في أي حقل ملاحظة/رسالة */
  const note = result.note_ar || result.note || result.warning_ar || result.warning ||
    (summary ? "" : (result.message_ar || result.message || ""));
  if (note) {
    els.resultNoteText.textContent = String(note);
    els.resultNoteBox.hidden = false;
  } else {
    els.resultNoteBox.hidden = true;
    els.resultNoteText.textContent = "";
  }

  /* المؤشرات والرسوم قد تغيب في التحليل العام: تُعرض حالة فراغ عربية بدل التعطّل */
  renderKpis(normalizeKpis(result.kpis));
  const charts = result.charts && typeof result.charts === "object" ? result.charts : {};
  renderClassificationChart(normalizeChartItems(charts.classification));
  renderMonthlyChart(normalizeChartItems(charts.monthly));
  renderTable();
  /* الانتقال إلى عرض النتائج يتولاه مستدعي التحليل، والرسوم تُعاد عند دخول العرض */
}

/* دالة بناء بطاقة مؤشر أداء واحدة: تُستخدم في عرض النتائج وملخص لوحة التحكم */
function buildKpiCard(kpi, index) {
  /* أيقونات خطية ثابتة لشرائح المؤشرات تتناوب حسب ترتيب البطاقة */
  const kpiIcons = [
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"><path d="M5 20V11M12 20V5M19 20v-8"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.4"/><path d="M3.5 20c.7-3.2 2.8-5 5.5-5s4.8 1.8 5.5 5M16 5.2a3.4 3.4 0 0 1 0 6M17.8 15.4c1.7.7 2.9 2.2 3.4 4.6"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8.5 12 3 3 8.5v7L12 21l9-5.5z"/><path d="M3 8.5 12 14l9-5.5M12 14v7"/></svg>',
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1" fill="currentColor"/></svg>'
  ];
  const card = document.createElement("div");
  card.className = "kpi-card";
  /* شريحة أيقونة ملوّنة بجانب الرقم الكبير وتسميته */
  const iconChip = document.createElement("span");
  iconChip.className = "kpi-icon";
  iconChip.setAttribute("aria-hidden", "true");
  iconChip.innerHTML = kpiIcons[index % kpiIcons.length];
  const text = document.createElement("div");
  text.className = "kpi-text";
  const value = document.createElement("div");
  value.className = "kpi-value";
  value.textContent = formatValue(kpi ? kpi.value : null);
  const label = document.createElement("div");
  label.className = "kpi-label";
  label.textContent = kpi && kpi.label ? String(kpi.label) : "";
  text.appendChild(value);
  text.appendChild(label);
  card.appendChild(iconChip);
  card.appendChild(text);
  return card;
}

/* دالة عرض بطاقات مؤشرات الأداء الرئيسية في عرض النتائج */
function renderKpis(kpis) {
  els.kpiGrid.innerHTML = "";
  if (!kpis.length) {
    const empty = document.createElement("p");
    empty.className = "chart-empty";
    empty.textContent = tr("kpiEmpty");
    els.kpiGrid.appendChild(empty);
    return;
  }
  kpis.forEach(function (kpi, index) {
    els.kpiGrid.appendChild(buildKpiCard(kpi, index));
  });
}

function polarPoint(cx, cy, radius, angleDeg) {
  const rad = (angleDeg - 90) * Math.PI / 180;
  return { x: cx + radius * Math.cos(rad), y: cy + radius * Math.sin(rad) };
}

function renderClassificationChart(items) {
  const clean = items.filter(function (item) {
    return item && isFinite(Number(item.value)) && Number(item.value) > 0;
  });
  if (!clean.length) {
    els.classificationChart.innerHTML =
      '<p class="chart-empty">' + escapeHtml(tr("chartClassificationEmpty")) + "</p>";
    return;
  }
  const dark = isDarkTheme();
  const sliceStroke = dark ? "#131D31" : "#FFFFFF";
  const valueFill = dark ? "#F1F5F9" : "#092272";
  const mutedFill = dark ? "#94A3B8" : "#5B6B8C";
  const colors = chartColors();
  const total = clean.reduce(function (sum, item) { return sum + Number(item.value); }, 0);
  const cx = 110, cy = 110, outerR = 100, innerR = 58;
  let svg = '<svg viewBox="0 0 220 220" width="220" height="220" role="img" aria-label="' + escapeHtml(tr("chartClassificationTitle")) + '">';

  if (clean.length === 1) {
    svg += '<circle cx="' + cx + '" cy="' + cy + '" r="' + ((outerR + innerR) / 2) +
      '" fill="none" stroke="' + colors[0] + '" stroke-width="' + (outerR - innerR) + '"></circle>';
  } else {
    let startAngle = 0;
    clean.forEach(function (item, index) {
      const sweep = Number(item.value) / total * 360;
      const endAngle = startAngle + sweep;
      const largeArc = sweep > 180 ? 1 : 0;
      const p1 = polarPoint(cx, cy, outerR, startAngle);
      const p2 = polarPoint(cx, cy, outerR, endAngle);
      const p3 = polarPoint(cx, cy, innerR, endAngle);
      const p4 = polarPoint(cx, cy, innerR, startAngle);
      const color = colors[index % colors.length];
      svg += '<path d="M ' + p1.x.toFixed(2) + ' ' + p1.y.toFixed(2) +
        ' A ' + outerR + ' ' + outerR + ' 0 ' + largeArc + ' 1 ' + p2.x.toFixed(2) + ' ' + p2.y.toFixed(2) +
        ' L ' + p3.x.toFixed(2) + ' ' + p3.y.toFixed(2) +
        ' A ' + innerR + ' ' + innerR + ' 0 ' + largeArc + ' 0 ' + p4.x.toFixed(2) + ' ' + p4.y.toFixed(2) +
        ' Z" fill="' + color + '" stroke="' + sliceStroke + '" stroke-width="2"><title>' +
        escapeHtml(formatValue(item.label)) + ": " + escapeHtml(formatNumber(item.value)) + "</title></path>";
      startAngle = endAngle;
    });
  }

  svg += '<text x="' + cx + '" y="' + (cy - 2) + '" text-anchor="middle" font-size="24" font-weight="800" fill="' + valueFill + '">' +
    escapeHtml(formatNumber(total)) + "</text>";
  svg += '<text x="' + cx + '" y="' + (cy + 22) + '" text-anchor="middle" font-size="13" fill="' + mutedFill + '">' +
    escapeHtml(tr("chartTotalLabel")) + "</text>";
  svg += "</svg>";

  const pctSign = I18N && !I18N.isRtl() ? "%" : "٪";
  let legend = '<ul class="chart-legend">';
  clean.forEach(function (item, index) {
    const percent = total > 0 ? (Number(item.value) / total * 100) : 0;
    legend += "<li>" +
      '<span class="legend-swatch" style="background:' + colors[index % colors.length] + '"></span>' +
      '<span class="legend-label">' + escapeHtml(formatValue(item.label)) + "</span>" +
      '<span class="legend-value">' + escapeHtml(formatNumber(item.value)) +
      " (" + escapeHtml(formatNumber(Math.round(percent * 10) / 10)) + pctSign + ")</span></li>";
  });
  legend += "</ul>";
  els.classificationChart.innerHTML = svg + legend;
}

function renderMonthlyChart(items) {
  const clean = items.filter(function (item) {
    return item && isFinite(Number(item.value));
  });
  if (!clean.length) {
    els.monthlyChart.innerHTML =
      '<p class="chart-empty">' + escapeHtml(tr("chartMonthlyEmpty")) + "</p>";
    return;
  }
  const dark = isDarkTheme();
  const axisStroke = dark ? "#334155" : "#D9E1F2";
  const valueFill = dark ? "#F1F5F9" : "#092272";
  const mutedFill = dark ? "#94A3B8" : "#5B6B8C";
  const barWidth = 44, gap = 18, topPad = 30, bottomPad = 46, chartHeight = 170;
  const width = Math.max(320, clean.length * (barWidth + gap) + gap);
  const height = topPad + chartHeight + bottomPad;
  const maxValue = Math.max.apply(null, clean.map(function (item) { return Number(item.value); }).concat([0]));
  const scale = maxValue > 0 ? chartHeight / maxValue : 0;

  let svg = '<svg viewBox="0 0 ' + width + " " + height + '" width="' + width + '" height="' + height +
    '" role="img" aria-label="' + escapeHtml(tr("chartMonthlyTitle")) + '" dir="ltr">';
  svg += '<line x1="6" y1="' + (topPad + chartHeight) + '" x2="' + (width - 6) + '" y2="' +
    (topPad + chartHeight) + '" stroke="' + axisStroke + '" stroke-width="2"></line>';

  const monthlyColors = chartColors();
  clean.forEach(function (item, index) {
    const value = Number(item.value);
    const barHeight = Math.max(2, value * scale);
    const x = gap + index * (barWidth + gap);
    const y = topPad + chartHeight - barHeight;
    const color = index % 2 === 0 ? monthlyColors[0] : monthlyColors[1];
    const label = formatValue(item.label);
    const shortLabel = label.length > 12 ? label.slice(0, 11) + "…" : label;
    svg += '<rect x="' + x + '" y="' + y.toFixed(1) + '" width="' + barWidth + '" height="' +
      barHeight.toFixed(1) + '" rx="5" fill="' + color + '"><title>' +
      escapeHtml(label) + ": " + escapeHtml(formatNumber(value)) + "</title></rect>";
    svg += '<text x="' + (x + barWidth / 2) + '" y="' + (y - 7).toFixed(1) +
      '" text-anchor="middle" font-size="12" font-weight="700" fill="' + valueFill + '">' +
      escapeHtml(formatNumber(value)) + "</text>";
    svg += '<text x="' + (x + barWidth / 2) + '" y="' + (topPad + chartHeight + 20) +
      '" text-anchor="middle" font-size="11.5" fill="' + mutedFill + '">' + escapeHtml(shortLabel) + "</text>";
  });
  svg += "</svg>";
  els.monthlyChart.innerHTML = svg;
}

/* دالة تطبيق البحث والترتيب على صفوف النتائج */
function applyFilterAndSort() {
  const rows = state.result && Array.isArray(state.result.rows) ? state.result.rows.slice() : [];
  const query = state.searchQuery.trim().toLowerCase();
  let filtered = rows;
  if (query) {
    filtered = rows.filter(function (row) {
      return Object.keys(row || {}).some(function (key) {
        const value = row[key];
        return value !== null && value !== undefined &&
          String(value).toLowerCase().indexOf(query) !== -1;
      });
    });
  }
  if (state.sortKey) {
    const key = state.sortKey;
    const direction = state.sortDirection;
    filtered.sort(function (a, b) {
      const va = a ? a[key] : null;
      const vb = b ? b[key] : null;
      if (va === null || va === undefined || va === "") return 1;
      if (vb === null || vb === undefined || vb === "") return -1;
      /* أرقام نصية بفواصل آلاف أو علامة نسبة تُرتَّب رقميًا لا أبجديًا */
      const na = Number(String(va).replace(/[,٪%\s]/g, ""));
      const nb = Number(String(vb).replace(/[,٪%\s]/g, ""));
      if (isFinite(na) && isFinite(nb) && String(va).trim() !== "" && String(vb).trim() !== "" &&
          /^[\d.,٪%+\-\s]+$/.test(String(va)) && /^[\d.,٪%+\-\s]+$/.test(String(vb))) {
        return (na - nb) * direction;
      }
      return String(va).localeCompare(String(vb), "ar") * direction;
    });
  }
  state.filteredRows = filtered;
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  if (state.page > totalPages) state.page = totalPages;
  if (state.page < 1) state.page = 1;
}

/* دالة عرض جدول النتائج: العناوين القابلة للترتيب وصفوف الصفحة الحالية */
function renderTable() {
  const columns = normalizeColumns(state.result);
  const total = state.filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  if (state.page > totalPages) state.page = totalPages;
  const start = (state.page - 1) * PAGE_SIZE;
  const pageRows = state.filteredRows.slice(start, start + PAGE_SIZE);

  /* قسم بناء عناوين الأعمدة مع سهم اتجاه الترتيب */
  els.resultsHead.innerHTML = "";
  const headRow = document.createElement("tr");
  columns.forEach(function (column) {
    const th = document.createElement("th");
    th.scope = "col";
    th.title = tr("tableSortTitle");
    const labelSpan = document.createElement("span");
    labelSpan.textContent = column && column.label ? String(column.label) : String(column && column.key || "");
    th.appendChild(labelSpan);
    if (state.sortKey === (column && column.key)) {
      const arrow = document.createElement("span");
      arrow.className = "sort-arrow";
      arrow.textContent = state.sortDirection === 1 ? "▲" : "▼";
      th.appendChild(arrow);
    }
    th.addEventListener("click", function () { toggleSort(column.key); });
    headRow.appendChild(th);
  });
  els.resultsHead.appendChild(headRow);

  els.resultsBody.innerHTML = "";
  pageRows.forEach(function (row) {
    const trEl = document.createElement("tr");
    trEl.title = tr("tableRowTitle");
    columns.forEach(function (column) {
      const td = document.createElement("td");
      td.textContent = formatValue(row ? row[column.key] : null);
      trEl.appendChild(td);
    });
    trEl.addEventListener("click", function () { openCustomerModal(row); });
    els.resultsBody.appendChild(trEl);
  });

  els.tableEmpty.hidden = total !== 0;
  els.tableEmpty.textContent = state.searchQuery.trim()
    ? tr("tableEmptySearch")
    : tr("tableEmptyNoRows");
  const shownFrom = total === 0 ? 0 : start + 1;
  const shownTo = start + pageRows.length;
  els.pageInfo.textContent = tr("pageInfoText", {
    from: formatNumber(shownFrom),
    to: formatNumber(shownTo),
    total: formatNumber(total),
    page: formatNumber(state.page),
    pages: formatNumber(totalPages)
  });
  els.prevPageBtn.disabled = state.page <= 1;
  els.nextPageBtn.disabled = state.page >= totalPages;
}

function toggleSort(key) {
  if (state.sortKey === key) {
    state.sortDirection = state.sortDirection === 1 ? -1 : 1;
  } else {
    state.sortKey = key;
    state.sortDirection = 1;
  }
  state.page = 1;
  applyFilterAndSort();
  renderTable();
}

function openCustomerModal(row) {
  const columns = normalizeColumns(state.result);
  els.modalBody.innerHTML = "";
  let title = tr("modalDefaultTitle");
  for (let i = 0; i < columns.length; i++) {
    const value = row ? row[columns[i].key] : null;
    if (typeof value === "string" && value.trim()) { title = value.trim(); break; }
  }
  els.modalTitle.textContent = title;

  columns.forEach(function (column) {
    const wrap = document.createElement("div");
    wrap.className = "modal-row";
    const dt = document.createElement("dt");
    dt.textContent = column && column.label ? String(column.label) : String(column && column.key || "");
    const dd = document.createElement("dd");
    dd.textContent = formatValue(row ? row[column.key] : null);
    wrap.appendChild(dt);
    wrap.appendChild(dd);
    els.modalBody.appendChild(wrap);
  });
  els.modalOverlay.hidden = false;
  els.modalOkBtn.focus();
}

function closeCustomerModal() {
  els.modalOverlay.hidden = true;
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
}

function exportFilename(extension) {
  const resultMode = state.result && state.result.mode ? state.result.mode : state.mode;
  const label = modeLabel(resultMode) || tr("resultsDefaultHeading");
  return tr("productName").replace(/\s+/g, "-") + "-" + displayCompanyName().replace(/\s+/g, "-") + "-" + label.replace(/\s+/g, "-") + "." + extension;
}

async function exportExcel() {
  if (!state.result) return;
  const columns = normalizeColumns(state.result);
  if (!columns.length || !state.filteredRows.length) {
    showError(tr("errExportEmpty"), false);
    return;
  }
  els.exportExcelBtn.disabled = true;
  els.exportCsvBtn.disabled = true;
  try {
    const response = await fetch("/api/export", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        columns: columns,
        rows: state.filteredRows,
        filename: exportFilename("xlsx"),
        branding: {
          company_name: displayCompanyName(),
          primary_color: settings.primaryColor,
          accent_color: settings.accentColor
        }
      })
    });
    if (!response.ok) {
      const data = await response.json().catch(function () { return null; });
      showError(errorMessageFrom(data, tr("errExportExcel")));
      return;
    }
    const blob = await response.blob();
    downloadBlob(blob, exportFilename("xlsx"));
    showToast(tr("toastExportExcel"));
  } catch (err) {
    showError(tr("errExportNetwork"));
  } finally {
    els.exportExcelBtn.disabled = false;
    els.exportCsvBtn.disabled = false;
  }
}

function csvCell(value) {
  const text = value === null || value === undefined ? "" : String(value);
  if (/[",\n\r]/.test(text)) return '"' + text.replace(/"/g, '""') + '"';
  return text;
}

function exportCsv() {
  if (!state.result) return;
  const columns = normalizeColumns(state.result);
  if (!columns.length || !state.filteredRows.length) {
    showError(tr("errExportEmpty"), false);
    return;
  }
  const lines = [];
  lines.push(columns.map(function (column) {
    return csvCell(column && column.label ? column.label : column && column.key);
  }).join(","));
  state.filteredRows.forEach(function (row) {
    lines.push(columns.map(function (column) {
      return csvCell(row ? row[column.key] : null);
    }).join(","));
  });
  const blob = new Blob(["\uFEFF" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  downloadBlob(blob, exportFilename("csv"));
  showToast(tr("toastExportCsv"));
}

function formatDateTime(value) {
  if (!value) return "—";
  const date = new Date(value);
  if (isNaN(date.getTime())) return String(value);
  const locale = I18N && !I18N.isRtl() ? "en-US" : "ar";
  return date.toLocaleString(locale, {
    year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit"
  });
}

let historyRuns = [];

async function loadHistory() {
  try {
    const response = await fetch("/api/history");
    const data = await response.json().catch(function () { return null; });
    if (!response.ok || !data || !data.ok) throw new Error("history failed");
    renderHistory(Array.isArray(data.runs) ? data.runs : []);
  } catch (err) {
    renderHistory([]);
  }
}

function renderHistory(runs) {
  historyRuns = Array.isArray(runs) ? runs : [];
  renderRecentHistory();
  els.historyBody.innerHTML = "";
  els.historyEmpty.hidden = runs.length !== 0;
  els.historyTable.hidden = runs.length === 0;
  runs.forEach(function (run) {
    const trEl = document.createElement("tr");
    const cells = [
      formatDateTime(run ? run.created_at : null),
      run && run.mode ? modeLabel(run.mode) : "—",
      formatValue(run ? run.filename : null),
      formatValue(run ? run.row_count : null),
      formatValue(run ? run.customer_count : null),
      formatValue(run ? run.kpi_summary : null)
    ];
    cells.forEach(function (text) {
      const td = document.createElement("td");
      td.textContent = text;
      trEl.appendChild(td);
    });
    els.historyBody.appendChild(trEl);
  });
}

/* ============================================================
   قسم الحسابات المحلية والجلسة والجولة التعريفية وقائمة البداية
   الحسابات محفوظة في متصفح المستخدم فقط في هذه النسخة،
   وكلمة المرور لا تُحفظ نصيًا أبدًا بل بصمة SHA-256 مملّحة
   ============================================================ */
const ACCOUNTS_STORAGE_KEY = "smartShippingAnalyzerAccounts.v1";
const SESSION_STORAGE_KEY = "smartShippingAnalyzerSession.v1";
const GUEST_PROFILE_STORAGE_KEY = "smartShippingAnalyzerGuest.v1";
/* الجلسة الحالية: حساب ببريد إلكتروني أو ضيف، أو لا جلسة قبل الدخول */
let currentSession = null;
/* حالة الجولة التعريفية: الخطوة الحالية وهل الجولة مفتوحة الآن */
let tourStepIndex = 0;
let tourOpen = false;

/* دالة توحيد البريد الإلكتروني قبل الحفظ والمقارنة ومفتاح الإعدادات */
function normalizeEmail(email) {
  return String(email || "").trim().toLowerCase();
}

/* دالة التحقق من صيغة البريد الإلكتروني */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(normalizeEmail(email));
}

function passwordStrength(password) {
  const value = String(password || "");
  let score = 0;
  if (value.length >= 8) score += 1;
  if (value.length >= 12) score += 1;
  if (/[a-z]/.test(value) && /[A-Z]/.test(value)) score += 1;
  if (/\d/.test(value) && /[^A-Za-z0-9]/.test(value)) score += 1;
  const labels = I18N ? I18N.pwLabels() : ["Very Weak", "Weak", "Fair", "Strong", "Very Strong"];
  return { score: score, label: labels[score] };
}

function validateSignUp(fields) {
  if (!String(fields.companyName || "").trim() || String(fields.companyName).trim().length < 2) {
    return tr("valCompanyShort");
  }
  if (!String(fields.userName || "").trim() || String(fields.userName).trim().length < 2) {
    return tr("valUserShort");
  }
  if (!isValidEmail(fields.email)) return tr("valInvalidEmail");
  if (!fields.password || String(fields.password).length < 8) {
    return tr("valPasswordShort");
  }
  if (fields.password !== fields.confirm) return tr("valPasswordMismatch");
  return "";
}

function validateSignIn(fields) {
  if (!isValidEmail(fields.email)) return tr("valInvalidEmail");
  if (!fields.password) return tr("valPasswordRequired");
  return "";
}

/* دالة تحميل الحسابات المحلية من متصفح المستخدم */
function loadAccounts() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(ACCOUNTS_STORAGE_KEY) || "{}");
    return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
  } catch (err) {
    return {};
  }
}

/* دالة حفظ الحسابات المحلية في متصفح المستخدم */
function saveAccounts(accounts) {
  try {
    window.localStorage.setItem(ACCOUNTS_STORAGE_KEY, JSON.stringify(accounts));
    return true;
  } catch (err) {
    return false;
  }
}

/* دالة تحميل ملف الضيف المحلي: الجولة وقائمة البداية */
function loadGuestProfile() {
  const fallback = { tourSeen: false, checklist: {}, checklistDismissed: false };
  try {
    const parsed = JSON.parse(window.localStorage.getItem(GUEST_PROFILE_STORAGE_KEY) || "null");
    if (!parsed || typeof parsed !== "object") return fallback;
    return {
      tourSeen: Boolean(parsed.tourSeen),
      checklist: parsed.checklist && typeof parsed.checklist === "object" ? parsed.checklist : {},
      checklistDismissed: Boolean(parsed.checklistDismissed)
    };
  } catch (err) {
    return fallback;
  }
}

/* دالة حفظ ملف الضيف المحلي في متصفح المستخدم */
function saveGuestProfile(profile) {
  try {
    window.localStorage.setItem(GUEST_PROFILE_STORAGE_KEY, JSON.stringify(profile));
  } catch (err) { /* امتلاء التخزين المحلي لا يجب أن يعطّل التجربة */ }
}

/* دالة مفتاح إعدادات الجلسة الحالية: لكل حساب مفتاحه وللضيف مفتاح مستقل */
function currentSettingsKey() {
  if (currentSession && currentSession.type === "account" && currentSession.email) {
    return SETTINGS_STORAGE_KEY + "." + currentSession.email;
  }
  return SETTINGS_STORAGE_KEY + ".guest";
}

/* دالة توليد ملح عشوائي لكل حساب قبل بصمة كلمة المرور */
function generateSalt() {
  const bytes = new Uint8Array(16);
  if (window.crypto && window.crypto.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) bytes[i] = Math.floor(Math.random() * 256);
  }
  return Array.from(bytes).map(function (byte) {
    return ("0" + byte.toString(16)).slice(-2);
  }).join("");
}

/* دالة بصمة SHA-256 احتياطية بجافاسكربت خالصة عند غياب واجهة التشفير الآمنة */
function sha256HexFallback(ascii) {
  /* ثوابت الجذور التكعيبية لأول أربعة وستين عددًا أوليًا */
  const constants = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  /* القيم الابتدائية من الجذور التربيعية لأول ثمانية أعداد أولية */
  let hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  /* تحويل النص إلى بايتات UTF-8 قبل الحشو والمعالجة */
  const utf8 = unescape(encodeURIComponent(ascii));
  const bytes = [];
  for (let i = 0; i < utf8.length; i += 1) bytes.push(utf8.charCodeAt(i) & 0xff);
  const bitLength = bytes.length * 8;
  bytes.push(0x80);
  while (bytes.length % 64 !== 56) bytes.push(0);
  for (let i = 7; i >= 0; i -= 1) bytes.push(Math.floor(bitLength / Math.pow(2, i * 8)) & 0xff);
  /* تدوير البتات يمينًا داخل كلمة من اثنين وثلاثين بتًا */
  const rotateRight = function (value, bits) { return (value >>> bits) | (value << (32 - bits)); };
  for (let chunk = 0; chunk < bytes.length; chunk += 64) {
    const words = new Array(64);
    for (let i = 0; i < 16; i += 1) {
      const offset = chunk + i * 4;
      words[i] = ((bytes[offset] << 24) | (bytes[offset + 1] << 16) |
        (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotateRight(words[i - 15], 7) ^ rotateRight(words[i - 15], 18) ^ (words[i - 15] >>> 3);
      const s1 = rotateRight(words[i - 2], 17) ^ rotateRight(words[i - 2], 19) ^ (words[i - 2] >>> 10);
      words[i] = (words[i - 16] + s0 + words[i - 7] + s1) >>> 0;
    }
    let a = hash[0], b = hash[1], c = hash[2], d = hash[3];
    let e = hash[4], f = hash[5], g = hash[6], h = hash[7];
    for (let i = 0; i < 64; i += 1) {
      const sum1 = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
      const choose = (e & f) ^ (~e & g);
      const temp1 = (h + sum1 + choose + constants[i] + words[i]) >>> 0;
      const sum0 = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
      const majority = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (sum0 + majority) >>> 0;
      h = g; g = f; f = e; e = (d + temp1) >>> 0;
      d = c; c = b; b = a; a = (temp1 + temp2) >>> 0;
    }
    hash = [
      (hash[0] + a) >>> 0, (hash[1] + b) >>> 0, (hash[2] + c) >>> 0, (hash[3] + d) >>> 0,
      (hash[4] + e) >>> 0, (hash[5] + f) >>> 0, (hash[6] + g) >>> 0, (hash[7] + h) >>> 0
    ];
  }
  return hash.map(function (value) {
    return ("00000000" + value.toString(16)).slice(-8);
  }).join("");
}

/* دالة بصمة كلمة المرور: SHA-256 للملح والبريد وكلمة المرور عبر واجهة التشفير */
async function hashPassword(salt, email, password) {
  const material = salt + ":" + normalizeEmail(email) + ":" + String(password);
  if (window.crypto && window.crypto.subtle && window.crypto.subtle.digest) {
    const encoded = new TextEncoder().encode(material);
    const digest = await window.crypto.subtle.digest("SHA-256", encoded);
    return Array.from(new Uint8Array(digest)).map(function (byte) {
      return ("0" + byte.toString(16)).slice(-2);
    }).join("");
  }
  return sha256HexFallback(material);
}

/* دالة مقارنة بصمتين بزمن ثابت تقريبًا حتى لا يتسرب موضع الاختلاف */
function hashesMatch(first, second) {
  const a = String(first || "");
  const b = String(second || "");
  let difference = a.length ^ b.length;
  const length = Math.max(a.length, b.length);
  for (let i = 0; i < length; i += 1) {
    difference |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  }
  return difference === 0;
}

/* دالة قراءة الجلسة المحفوظة: الدائمة أولًا ثم جلسة التبويب */
function loadStoredSession() {
  const storages = [window.localStorage, window.sessionStorage];
  for (let i = 0; i < storages.length; i += 1) {
    try {
      const parsed = JSON.parse(storages[i].getItem(SESSION_STORAGE_KEY) || "null");
      if (parsed && parsed.type === "guest") return { type: "guest" };
      if (parsed && parsed.type === "account" && isValidEmail(parsed.email)) {
        const email = normalizeEmail(parsed.email);
        if (loadAccounts()[email]) return { type: "account", email: email };
      }
    } catch (err) { /* جلسة تالفة تُتجاهل ويُطلب الدخول من جديد */ }
  }
  return null;
}

/* دالة حفظ الجلسة بحسب تذكّرني: تخزين دائم أو جلسة التبويب فقط */
function storeSession(session, remember) {
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
    const target = remember ? window.localStorage : window.sessionStorage;
    target.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
  } catch (err) { /* تعذّر الحفظ لا يمنع الدخول في هذه الزيارة */ }
}

/* دالة حساب الجلسة الحالية إن كانت حسابًا مسجلًا */
function currentAccount() {
  if (!currentSession || currentSession.type !== "account") return null;
  return loadAccounts()[currentSession.email] || null;
}

/* دالة هل شاهدت الجلسة الحالية الجولة التعريفية من قبل */
function tourAlreadySeen() {
  const account = currentAccount();
  if (account) return Boolean(account.tourSeen);
  return loadGuestProfile().tourSeen;
}

/* دالة تعليم الجولة كمُشاهدة لحساب الجلسة الحالية أو للضيف */
function markTourSeen() {
  if (currentSession && currentSession.type === "account") {
    const accounts = loadAccounts();
    if (accounts[currentSession.email]) {
      accounts[currentSession.email].tourSeen = true;
      saveAccounts(accounts);
    }
    return;
  }
  const profile = loadGuestProfile();
  profile.tourSeen = true;
  saveGuestProfile(profile);
}

/* دالة حالة قائمة البداية للجلسة الحالية */
function checklistState() {
  const account = currentAccount();
  if (account) {
    return {
      items: account.checklist && typeof account.checklist === "object" ? account.checklist : {},
      dismissed: Boolean(account.checklistDismissed)
    };
  }
  const profile = loadGuestProfile();
  return { items: profile.checklist, dismissed: profile.checklistDismissed };
}

function renderChecklist() {
  if (!els.checklistCard) return;
  if (!currentSession) { els.checklistCard.hidden = true; return; }
  const stateNow = checklistState();
  const keys = ["upload", "customize", "analysis"];
  const doneCount = keys.filter(function (key) { return Boolean(stateNow.items[key]); }).length;
  document.querySelectorAll("[data-checklist-item]").forEach(function (item) {
    const done = Boolean(stateNow.items[item.getAttribute("data-checklist-item")]);
    item.classList.toggle("done", done);
    const mark = item.querySelector(".checklist-mark");
    if (mark) mark.textContent = done ? "✓" : "○";
  });
  els.checklistProgress.textContent = tr("checklistProgress", {
    done: I18N ? I18N.toLocalizedDigits(doneCount) : doneCount,
    total: I18N ? I18N.toLocalizedDigits(keys.length) : keys.length
  });
  els.checklistCard.hidden = stateNow.dismissed || doneCount === keys.length;
}

function markChecklist(key) {
  if (!currentSession) return;
  const before = checklistState();
  if (before.items[key]) { renderChecklist(); return; }
  if (currentSession.type === "account") {
    const accounts = loadAccounts();
    const account = accounts[currentSession.email];
    if (!account) return;
    if (!account.checklist || typeof account.checklist !== "object") account.checklist = {};
    account.checklist[key] = true;
    saveAccounts(accounts);
  } else {
    const profile = loadGuestProfile();
    profile.checklist[key] = true;
    saveGuestProfile(profile);
  }
  renderChecklist();
  const after = checklistState();
  if (["upload", "customize", "analysis"].every(function (item) { return after.items[item]; })) {
    showToast(tr("checklistDoneToast"));
  }
}

function dismissChecklist() {
  if (!currentSession) return;
  if (currentSession.type === "account") {
    const accounts = loadAccounts();
    if (accounts[currentSession.email]) {
      accounts[currentSession.email].checklistDismissed = true;
      saveAccounts(accounts);
    }
  } else {
    const profile = loadGuestProfile();
    profile.checklistDismissed = true;
    saveGuestProfile(profile);
  }
  renderChecklist();
}

function renderUserMenu() {
  if (!els.userMenu) return;
  const account = currentSession ? currentAccount() : null;
  if (els.welcomeLine) {
    els.welcomeLine.textContent = account
      ? tr("welcomeBack", { user: account.userName })
      : tr("welcomeGuest");
  }
  if (!currentSession) { els.userMenu.hidden = true; return; }
  els.userDisplay.textContent = account
    ? account.userName + " · " + account.companyName
    : tr("guestLabel") + " · " + displayCompanyName();
  els.userMenu.hidden = false;
}

function welcomeSpeech() {
  const account = currentAccount();
  if (account) {
    els.avatarSpeech.textContent = tr("avatarWelcomeUser", {
      user: account.userName,
      name: displayAvatarName(),
      company: displayCompanyName()
    });
  } else {
    els.avatarSpeech.textContent = tr("avatarWelcomeGuest");
  }
}

function enterApp(session, remember, deferTour) {
  currentSession = session;
  storeSession(session, remember);
  els.authOverlay.hidden = true;
  document.body.classList.remove("auth-locked");
  loadSettings();
  syncSettingsInputs();
  applySettings();
  renderUserMenu();
  renderChecklist();
  renderDashboardSummary();
  welcomeSpeech();
  if (!deferTour && !tourAlreadySeen()) startTour();
}

function signOut() {
  if (tourOpen) endTour(false);
  clearSelection();
  showView("dashboard", { updateHash: "replace" });
  currentSession = null;
  try {
    window.localStorage.removeItem(SESSION_STORAGE_KEY);
    window.sessionStorage.removeItem(SESSION_STORAGE_KEY);
  } catch (err) { /* ignore storage errors */ }
  els.signInPassword.value = "";
  els.signUpPassword.value = "";
  els.signUpConfirm.value = "";
  renderUserMenu();
  renderChecklist();
  if (els.lastRunKpis) els.lastRunKpis.innerHTML = "";
  if (els.lastRunEmpty) els.lastRunEmpty.hidden = false;
  els.authOverlay.hidden = false;
  document.body.classList.add("auth-locked");
  showAuthTab("signin");
  if (els.authSpeech) els.authSpeech.textContent = tr("authSpeechDefault", { name: displayAvatarName() });
  showToast(tr("toastSignedOut"));
}

function showAuthError(message) {
  els.authErrorText.textContent = message || "";
  els.authError.hidden = !message;
  if (message) {
    els.authSpeech.textContent = tr("authSpeechError");
  } else if (els.authSpeech) {
    els.authSpeech.textContent = tr("authSpeechDefault", { name: displayAvatarName() });
  }
}

function showAuthTab(tab) {
  const signIn = tab !== "signup";
  els.signInForm.hidden = !signIn;
  els.signUpForm.hidden = signIn;
  els.signInTab.classList.toggle("selected", signIn);
  els.signUpTab.classList.toggle("selected", !signIn);
  els.signInTab.setAttribute("aria-selected", signIn ? "true" : "false");
  els.signUpTab.setAttribute("aria-selected", signIn ? "false" : "true");
  showAuthError("");
}

function updatePasswordStrength() {
  const value = els.signUpPassword.value;
  const result = passwordStrength(value);
  els.passwordStrengthBar.style.width = (result.score * 25) + "%";
  els.passwordStrengthBar.className = "auth-strength-bar strength-" + result.score;
  els.passwordStrengthText.textContent = value
    ? tr("pwStrengthPrefix", { label: result.label }) +
      (result.score >= 3 ? tr("pwStrengthGood") : tr("pwStrengthImprove"))
    : tr("pwDefaultHint");
}

async function handleSignUp(event) {
  event.preventDefault();
  const fields = {
    companyName: els.signUpCompany.value.trim(),
    userName: els.signUpUser.value.trim(),
    email: normalizeEmail(els.signUpEmail.value),
    password: els.signUpPassword.value,
    confirm: els.signUpConfirm.value
  };
  const error = validateSignUp(fields);
  if (error) { showAuthError(error); return; }
  const accounts = loadAccounts();
  if (accounts[fields.email]) {
    showAuthTab("signin");
    showAuthError(tr("errAccountExists"));
    els.signInEmail.value = fields.email;
    return;
  }
  els.signUpBtn.disabled = true;
  try {
    const salt = generateSalt();
    const passwordHash = await hashPassword(salt, fields.email, fields.password);
    accounts[fields.email] = {
      email: fields.email,
      userName: fields.userName,
      companyName: fields.companyName,
      salt: salt,
      passwordHash: passwordHash,
      createdAt: new Date().toISOString(),
      tourSeen: false,
      checklist: {},
      checklistDismissed: false
    };
    if (!saveAccounts(accounts)) {
      showAuthError(tr("errSaveAccount"));
      return;
    }
    let seed = null;
    try {
      const legacy = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (legacy) seed = sanitizeSettings(JSON.parse(legacy));
    } catch (err) { seed = null; }
    const initial = seed || Object.assign({}, DEFAULT_SETTINGS);
    initial.companyName = fields.companyName;
    try {
      window.localStorage.setItem(
        SETTINGS_STORAGE_KEY + "." + fields.email, JSON.stringify(initial));
    } catch (err) { /* ignore storage errors */ }
    els.signUpPassword.value = "";
    els.signUpConfirm.value = "";
    enterApp({ type: "account", email: fields.email }, els.signUpRemember.checked, false);
    showToast(tr("toastSignUpOk"));
  } catch (err) {
    showAuthError(tr("errSignUpGeneric"));
  } finally {
    els.signUpBtn.disabled = false;
  }
}

async function handleSignIn(event) {
  event.preventDefault();
  const fields = {
    email: normalizeEmail(els.signInEmail.value),
    password: els.signInPassword.value
  };
  const error = validateSignIn(fields);
  if (error) { showAuthError(error); return; }
  const account = loadAccounts()[fields.email];
  if (!account) {
    showAuthError(tr("errAccountNotFound"));
    return;
  }
  els.signInBtn.disabled = true;
  try {
    const candidate = await hashPassword(account.salt, fields.email, fields.password);
    if (!hashesMatch(candidate, account.passwordHash)) {
      showAuthError(tr("errWrongPassword"));
      return;
    }
    els.signInPassword.value = "";
    enterApp({ type: "account", email: fields.email }, els.signInRemember.checked, false);
    showToast(tr("toastSignInOk", { user: account.userName }));
  } catch (err) {
    showAuthError(tr("errSignInGeneric"));
  } finally {
    els.signInBtn.disabled = false;
  }
}

function getTourSteps() {
  return I18N ? I18N.tourSteps() : [];
}


/* ============================================================
   محرك موضعة بطاقة الجولة: لا تغطي البطاقة العنصر المبرز أبدًا
   الترتيب في RTL: جانب العنصر أولًا (يمين الهدف فوق الشريط المعتم ثم يساره)
   مع تكييف عرض البطاقة الجانبية، ثم أسفل الهدف، ثم أعلاه،
   مع تمرير ذكي يفتح مساحة نظيفة حول العنصر المبرز بلا تداخل.
   ============================================================ */
/* دالة فحص تقاطع مستطيلين مع هامش أمان يراعي هالة الإبراز حول الهدف */
function rectsOverlap(a, b, pad) {
  const gap = pad || 0;
  return a.left < b.right + gap && a.right > b.left - gap &&
    a.top < b.bottom + gap && a.bottom > b.top - gap;
}

/* دالة حصر قيمة بين حدين */
function clampValue(value, min, max) {
  return Math.max(min, Math.min(value, max));
}

/* دالة حساب موضع بطاقة الجولة النقية: قابلة للاختبار دون متصفح
   المدخلات مستطيل الهدف وحجم البطاقة وأبعاد نافذة العرض وخيارات اختيارية
   المخرجات الموضع المختار وإحداثياته وعرضه التكيفي وإزاحة السهم */
function computeTourPlacement(target, size, viewport, options) {
  const opts = options || {};
  const margin = opts.margin === undefined ? 14 : opts.margin;
  const sideMargin = opts.sideMargin === undefined ? 10 : opts.sideMargin;
  const gap = opts.gap === undefined ? 20 : opts.gap;
  const sideGap = opts.sideGap === undefined ? 18 : opts.sideGap;
  /* هامش أمان يغطي حلقة الإبراز (outline 4px + offset 4px = 8px) مع تنفس بصري */
  const haloPad = opts.haloPad === undefined ? 10 : opts.haloPad;
  const minSideWidth = opts.minSideWidth === undefined ? 248 : opts.minSideWidth;
  const maxSideWidth = opts.maxSideWidth === undefined ? 380 : opts.maxSideWidth;

  const baseWidth = Math.min(size.width, viewport.width - margin * 2);
  const height = Math.min(size.height, viewport.height - margin * 2);
  const centerX = target.left + target.width / 2;
  const centerY = target.top + target.height / 2;

  /* المساحة الصافية المتاحة على يمين الهدف (بداية السطر في RTL) ويساره */
  const availRight = viewport.width - sideMargin - (target.right + sideGap);
  const availLeft = (target.left - sideGap) - sideMargin;
  const rightWidth = availRight >= minSideWidth
    ? Math.min(baseWidth, maxSideWidth, Math.floor(availRight))
    : 0;
  const leftWidth = availLeft >= minSideWidth
    ? Math.min(baseWidth, maxSideWidth, Math.floor(availLeft))
    : 0;

  const isRtl = (opts.dir || (typeof document !== "undefined" ? document.documentElement.dir : "rtl")) !== "ltr";
  const rightCandidate = rightWidth >= minSideWidth ? {
    placement: "inline-start",
    width: rightWidth,
    left: target.right + sideGap,
    top: clampValue(centerY - height / 2, margin, viewport.height - margin - height),
    edgeMargin: sideMargin
  } : null;
  const leftCandidate = leftWidth >= minSideWidth ? {
    placement: "inline-end",
    width: leftWidth,
    left: target.left - sideGap - leftWidth,
    top: clampValue(centerY - height / 2, margin, viewport.height - margin - height),
    edgeMargin: sideMargin
  } : null;

  /* Side-first priority: RTL favors right (over dimmed right sidebar), LTR favors left (over dimmed left sidebar) */
  const candidates = [];
  if (isRtl) {
    if (rightCandidate) candidates.push(rightCandidate);
    if (leftCandidate) candidates.push(leftCandidate);
  } else {
    if (leftCandidate) candidates.push(leftCandidate);
    if (rightCandidate) candidates.push(rightCandidate);
  }
  candidates.push({
    placement: "below",
    width: baseWidth,
    left: clampValue(centerX - baseWidth / 2, margin, viewport.width - margin - baseWidth),
    top: target.bottom + gap,
    edgeMargin: margin
  });
  candidates.push({
    placement: "above",
    width: baseWidth,
    left: clampValue(centerX - baseWidth / 2, margin, viewport.width - margin - baseWidth),
    top: target.top - gap - height,
    edgeMargin: margin
  });

  for (let i = 0; i < candidates.length; i += 1) {
    const cand = candidates[i];
    const w = cand.width;
    const m = cand.edgeMargin;
    const rect = {
      left: cand.left, top: cand.top,
      right: cand.left + w, bottom: cand.top + height,
      width: w, height: height
    };
    const fitsViewport = rect.left >= m - 0.5 && rect.top >= margin - 0.5 &&
      rect.right <= viewport.width - m + 0.5 &&
      rect.bottom <= viewport.height - margin + 0.5;
    if (fitsViewport && !rectsOverlap(rect, target, haloPad)) {
      const arrowOffset = (cand.placement === "below" || cand.placement === "above")
        ? clampValue(centerX - cand.left, 28, w - 28)
        : clampValue(centerY - cand.top, 28, height - 28);
      return {
        placement: cand.placement,
        left: cand.left,
        top: cand.top,
        width: w,
        height: height,
        compact: (cand.placement === "inline-start" || cand.placement === "inline-end") && w < 320,
        arrowOffset: arrowOffset
      };
    }
  }

  /* ملاذ أخير عند الشاشات شديدة الضيق: اختيار الموضع الأبعد عن الهدف دون تغطية مركزه */
  const spaceBelow = viewport.height - target.bottom;
  const spaceAbove = target.top;
  const fallbackTop = spaceAbove > spaceBelow
    ? margin
    : Math.max(margin, viewport.height - margin - height);
  return {
    placement: "bottom-sheet",
    left: Math.max(margin, (viewport.width - baseWidth) / 2),
    top: fallbackTop,
    width: baseWidth,
    height: height,
    compact: false,
    arrowOffset: baseWidth / 2
  };
}

/* كشف محرك الموضعة للاختبارات الآلية دون التأثير في الاستخدام */
if (typeof window !== "undefined") {
  window.SmartShippingTourPlacement = {
    computeTourPlacement: computeTourPlacement,
    rectsOverlap: rectsOverlap
  };
}

/* هدف الخطوة الحالي وجدولة إعادة الموضعة عند التمرير وتغيير الحجم */
let tourTargetElement = null;
let tourPositionQueued = false;

/* دالة تمرير ذكية تضمن وجود مساحة واضحة بجانب الهدف أو أسفله/أعلاه قبل الموضعة */
function scrollTourTargetIntoClearView(target, reduceMotion) {
  if (!target) return;
  const r = target.getBoundingClientRect();
  const viewport = { width: window.innerWidth, height: window.innerHeight };
  const sideGap = 18;
  const sideMargin = 10;
  const minSideWidth = 248;
  const availRight = viewport.width - sideMargin - (r.right + sideGap);
  const availLeft = (r.left - sideGap) - sideMargin;
  const hasSideRoom = availRight >= minSideWidth || availLeft >= minSideWidth;
  const behavior = reduceMotion ? "auto" : "smooth";

  if (hasSideRoom) {
    /* تتسع البطاقة الجانبية فوق الخلفية المعتمة: توسيط عمودي مريح للهدف */
    target.scrollIntoView({ behavior: behavior, block: "center", inline: "nearest" });
    return;
  }

  /* في الشاشات المتوسطة/الضيقة: وضع الهدف قرب أعلى الشاشة لفتح مساحة رحبة للبطاقة أسفله */
  const docTop = window.scrollY + r.top;
  const desiredTop = 28;
  const maxScroll = Math.max(0, document.documentElement.scrollHeight - viewport.height);
  const targetScrollY = clampValue(docTop - desiredTop, 0, maxScroll);
  window.scrollTo({ top: Math.round(targetScrollY), behavior: behavior });
}

/* دالة تطبيق موضع البطاقة المحسوب على العنصر فعليًا مع قياس ثنائي المرور للعرض التكيفي */
function positionTourCard() {
  if (!tourOpen || !els.tourCard) return;
  const card = els.tourCard;
  /* المرور الأول: قياس البطاقة بعرضها القياسي */
  card.classList.remove("tour-compact");
  card.style.width = "";
  const bottomNavReserve = window.innerWidth <= 720 ? 74 : 0;
  const viewport = {
    width: window.innerWidth,
    height: Math.max(260, window.innerHeight - bottomNavReserve)
  };
  let size = { width: card.offsetWidth, height: card.offsetHeight };
  let result;

  if (tourTargetElement && document.contains(tourTargetElement)) {
    const r = tourTargetElement.getBoundingClientRect();
    const targetRect = {
      left: r.left, top: r.top, right: r.right, bottom: r.bottom,
      width: r.width, height: r.height
    };
    result = computeTourPlacement(targetRect, size, viewport);

    /* المرور الثاني: إذا اختار المحرك عرضًا جانبيًا مدمجًا نعيد قياس الارتفاع بدقة بعد التفاف النص */
    if (result.compact || Math.abs(result.width - size.width) > 4) {
      card.classList.toggle("tour-compact", Boolean(result.compact));
      card.style.width = Math.round(result.width) + "px";
      size = { width: card.offsetWidth, height: card.offsetHeight };
      result = computeTourPlacement(targetRect, size, viewport);
    }
  } else {
    result = computeTourPlacement(
      { left: -9999, top: -9999, right: -9999, bottom: -9999, width: 0, height: 0 },
      size, viewport);
    result.placement = "bottom-sheet";
  }

  card.classList.toggle("tour-compact", Boolean(result.compact));
  card.setAttribute("data-placement", result.placement);
  card.style.left = Math.round(result.left) + "px";
  card.style.top = Math.round(result.top) + "px";
  card.style.bottom = "auto";
  card.style.width = Math.round(result.width) + "px";
  card.style.setProperty("--arrow-offset", Math.round(result.arrowOffset) + "px");
  card.classList.remove("tour-positioning");
}

/* دالة جدولة إعادة موضعة واحدة في إطار الرسم التالي عند التمرير أو التحجيم */
function queueTourPosition() {
  if (!tourOpen || tourPositionQueued) return;
  tourPositionQueued = true;
  window.requestAnimationFrame(function () {
    tourPositionQueued = false;
    positionTourCard();
  });
}

/* دالة إزالة إبراز الجولة عن كل الأقسام */
function clearTourHighlight() {
  document.querySelectorAll(".tour-highlight").forEach(function (node) {
    node.classList.remove("tour-highlight");
  });
}

function showTourStep(index) {
  const steps = getTourSteps();
  if (!steps.length) return;
  tourStepIndex = Math.max(0, Math.min(index, steps.length - 1));
  const step = steps[tourStepIndex];
  if (els.tourCard) els.tourCard.classList.add("tour-positioning");
  showView(step.view, { updateHash: "replace", keepScroll: true });
  clearTourHighlight();
  let target = document.getElementById(step.targetId);
  if (step.targetId === "resultsPanel" && target && target.hidden && els.resultsEmpty) {
    target = els.resultsEmpty;
  }
  tourTargetElement = target || null;
  const reduceMotion = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (target) {
    target.classList.add("tour-highlight");
    scrollTourTargetIntoClearView(target, reduceMotion);
  }
  els.tourTitle.textContent = step.title;
  if (els.tourStepLabel) {
    els.tourStepLabel.textContent = tr("tourStepCounter", {
      current: I18N ? I18N.toLocalizedDigits(tourStepIndex + 1) : (tourStepIndex + 1),
      total: I18N ? I18N.toLocalizedDigits(steps.length) : steps.length
    });
  }
  els.tourText.textContent = step.text.replace("{name}", displayAvatarName());
  els.tourBackBtn.disabled = tourStepIndex === 0;
  els.tourNextBtn.textContent = tourStepIndex === steps.length - 1 ? tr("tourFinish") : tr("tourNext");
  els.tourDots.innerHTML = "";
  steps.forEach(function (_step, dotIndex) {
    const dot = document.createElement("span");
    dot.className = "tour-dot" + (dotIndex === tourStepIndex ? " active" : "");
    els.tourDots.appendChild(dot);
  });
  window.requestAnimationFrame(function () {
    window.requestAnimationFrame(positionTourCard);
  });
  window.setTimeout(queueTourPosition, reduceMotion ? 60 : 420);
}

function startTour() {
  if (!currentSession) return;
  hideTooltip();
  tourOpen = true;
  els.tourOverlay.hidden = false;
  window.addEventListener("resize", queueTourPosition);
  window.addEventListener("scroll", queueTourPosition, true);
  showTourStep(0);
  els.tourNextBtn.focus();
}

function endTour(markSeen, returnView) {
  tourOpen = false;
  tourTargetElement = null;
  window.removeEventListener("resize", queueTourPosition);
  window.removeEventListener("scroll", queueTourPosition, true);
  els.tourOverlay.hidden = true;
  clearTourHighlight();
  if (markSeen) markTourSeen();
  if (returnView) navigateToView(returnView);
  welcomeSpeech();
}

function tourNext() {
  const steps = getTourSteps();
  if (tourStepIndex >= steps.length - 1) {
    endTour(true, "analysis");
    els.dropZone.focus();
    return;
  }
  showTourStep(tourStepIndex + 1);
}

/* دالة استنساخ الشخصية ثلاثية الأبعاد من البانر إلى بوابة الدخول والجولة وحالة الفراغ */
function cloneAvatarInto(slot, extraClass) {
  if (!slot || slot.firstChild) return;
  const stage = document.querySelector(".avatar-button .avatar-stage");
  if (!stage) return;
  const clone = stage.cloneNode(true);
  clone.classList.add(extraClass);
  slot.appendChild(clone);
}

/* دالة ربط عناصر التنقل الجانبي وأدوات الشريط العلوي وإجراءات لوحة التحكم */
function initSidebarNav() {
  /* النقر على عنصر تنقل: تبديل العرض، أو اختيار وضع فرعي ثم فتح عرض التحليل */
  document.querySelectorAll("[data-nav]").forEach(function (item) {
    const key = item.getAttribute("data-nav");
    /* الجولة والخروج مربوطان أصلًا بمعالجيهما على العنصرين نفسيهما */
    if (key === "tour" || key === "signout") return;
    item.addEventListener("click", function () {
      if (key.indexOf("mode:") === 0) {
        selectMode(item.getAttribute("data-nav-mode"));
        navigateToView("analysis");
      } else {
        navigateToView(key);
      }
    });
  });
  els.topSearchBtn.addEventListener("click", function () {
    if (state.result) {
      navigateToView("results");
      els.searchInput.focus();
    } else {
      navigateToView("analysis");
      showToast(tr("toastSearchNeedFile"));
    }
  });
  els.topNotifyBtn.addEventListener("click", function () {
    showToast(els.healthText.textContent || tr("healthChecking"));
  });
  /* إجراءا البانر: الانتقال إلى عرض التحليل أو بدء الجولة التعريفية */
  els.bannerStartBtn.addEventListener("click", function () {
    navigateToView("analysis");
  });
  els.bannerTourBtn.addEventListener("click", startTour);
  /* إجراءات لوحة التحكم السريعة: تحليل جديد أو تخصيص أو جولة */
  if (els.quickStartBtn) {
    els.quickStartBtn.addEventListener("click", function () { navigateToView("analysis"); });
  }
  if (els.quickCustomizeBtn) {
    els.quickCustomizeBtn.addEventListener("click", function () { navigateToView("settings"); });
  }
  if (els.quickTourBtn) els.quickTourBtn.addEventListener("click", startTour);
  /* زر عرض السجل كاملاً من ملخص أحدث العمليات في لوحة التحكم */
  if (els.viewAllHistoryBtn) {
    els.viewAllHistoryBtn.addEventListener("click", function () { navigateToView("history"); });
  }
  /* اختصارات الأوضاع في لوحة التحكم: اختيار الوضع ثم الانتقال إلى عرض التحليل */
  document.querySelectorAll("[data-mode-shortcut]").forEach(function (item) {
    item.addEventListener("click", function () {
      selectMode(item.getAttribute("data-mode-shortcut"));
      navigateToView("analysis");
    });
  });
  /* زر بدء التحليل في حالة فراغ عرض النتائج ينتقل إلى عرض التحليل */
  if (els.resultsEmptyStartBtn) {
    els.resultsEmptyStartBtn.addEventListener("click", function () { navigateToView("analysis"); });
  }
  /* بنود قائمة البداية تنقل إلى العرض المناسب لكل خطوة بالنقر أو لوحة المفاتيح */
  document.querySelectorAll("[data-checklist-item]").forEach(function (item) {
    const goToStep = function () {
      const key = item.getAttribute("data-checklist-item");
      if (key === "customize") navigateToView("settings");
      else if (key === "analysis" && state.result) navigateToView("results");
      else navigateToView("analysis");
    };
    item.addEventListener("click", goToStep);
    item.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        goToStep();
      }
    });
  });
}

/* دالة تهيئة الحسابات والجلسة والجولة وقائمة البداية وربط أحداثها */
function initAuth() {
  cloneAvatarInto(els.authAvatarSlot, "auth-avatar-stage");
  cloneAvatarInto(els.tourAvatarSlot, "tour-avatar-stage");
  /* شريحة المستخدم تحمل صورة رأس الشخصية جاهزة في HTML فلا تُستنسخ فوقها */
  /* نسخة الشخصية في حالة فراغ عرض النتائج */
  cloneAvatarInto(els.resultsEmptyAvatarSlot, "results-empty-stage");

  /* ربط تبويبي بوابة الدخول ونموذجيها وزر الضيف */
  els.signInTab.addEventListener("click", function () { showAuthTab("signin"); });
  els.signUpTab.addEventListener("click", function () { showAuthTab("signup"); });
  els.signInForm.addEventListener("submit", handleSignIn);
  els.signUpForm.addEventListener("submit", handleSignUp);
  els.guestBtn.addEventListener("click", function () {
    enterApp({ type: "guest" }, false, false);
    showToast(tr("toastGuestWelcome"));
  });

  document.querySelectorAll("[data-toggle-password]").forEach(function (button) {
    button.addEventListener("click", function () {
      const input = document.getElementById(button.getAttribute("data-toggle-password"));
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      button.textContent = show ? tr("authHidePassword") : tr("authShowPassword");
      button.setAttribute("aria-label", show ? tr("authHidePasswordAria") : tr("authShowPasswordAria"));
      input.focus();
    });
  });
  els.signUpPassword.addEventListener("input", updatePasswordStrength);
  updatePasswordStrength();

  els.tourReplayBtn.addEventListener("click", startTour);
  els.signOutBtn.addEventListener("click", signOut);
  if (els.mobileSignOutBtn) els.mobileSignOutBtn.addEventListener("click", signOut);
  els.checklistDismissBtn.addEventListener("click", dismissChecklist);
  initSidebarNav();

  els.tourNextBtn.addEventListener("click", tourNext);
  els.tourBackBtn.addEventListener("click", function () { showTourStep(tourStepIndex - 1); });
  els.tourSkipBtn.addEventListener("click", function () { endTour(true, "dashboard"); });

  /* Direction-aware keyboard shortcuts during tour */
  document.addEventListener("keydown", function (event) {
    if (!tourOpen) return;
    const isRtl = !I18N || I18N.isRtl();
    if (event.key === "Escape") { event.preventDefault(); endTour(true, "dashboard"); }
    else if (event.key === "Enter" || event.key === (isRtl ? "ArrowLeft" : "ArrowRight")) { event.preventDefault(); tourNext(); }
    else if (event.key === (isRtl ? "ArrowRight" : "ArrowLeft")) { event.preventDefault(); showTourStep(tourStepIndex - 1); }
  });

  /* استعادة جلسة محفوظة إن وُجدت، وإلا تبقى بوابة الدخول ظاهرة */
  const stored = loadStoredSession();
  if (stored) {
    /* تذكّرني يُستنتج من مكان الجلسة المحفوظة حتى لا تُرقّى جلسة تبويب لدائمة */
    let remembered = false;
    try { remembered = Boolean(window.localStorage.getItem(SESSION_STORAGE_KEY)); } catch (err) { remembered = false; }
    enterApp(stored, remembered, true);
  } else {
    els.authOverlay.hidden = false;
    document.body.classList.add("auth-locked");
    renderUserMenu();
    renderChecklist();
  }
}

/* دالة بدء الجولة بعد التهيئة إن لم تُشاهد، أو ترحيب الشخصية بالمستخدم */
function maybeStartTourAfterInit() {
  if (!currentSession) return;
  if (!tourAlreadySeen()) startTour();
  else welcomeSpeech();
}


/* قسم ربط أحداث بطاقات اختيار وضع التحليل */
els.modeGrid.querySelectorAll(".mode-card").forEach(function (card) {
  card.addEventListener("click", function () {
    selectMode(card.getAttribute("data-mode"));
  });
});

/* قسم ربط أحداث منطقة الرفع: النقر ولوحة المفاتيح والسحب والإفلات */
els.dropZone.addEventListener("click", function () { els.fileInput.click(); });
els.dropZone.addEventListener("keydown", function (event) {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    els.fileInput.click();
  }
});
els.fileInput.addEventListener("change", function () {
  const chosen = els.fileInput.files && els.fileInput.files[0];
  /* تصفير قيمة الإدخال حتى يعمل اختيار الملف نفسه مرة أخرى */
  els.fileInput.value = "";
  handleFileChosen(chosen);
});
/* زر إغلاق صندوق رسائل الخطأ */
els.errorCloseBtn.addEventListener("click", hideError);
["dragenter", "dragover"].forEach(function (eventName) {
  els.dropZone.addEventListener(eventName, function (event) {
    event.preventDefault();
    els.dropZone.classList.add("drag-over");
  });
});
els.dropZone.addEventListener("dragleave", function (event) {
  event.preventDefault();
  /* لا تُزال حالة السحب عند الانتقال بين العناصر الداخلية للمنطقة */
  if (!els.dropZone.contains(event.relatedTarget)) {
    els.dropZone.classList.remove("drag-over");
  }
});
els.dropZone.addEventListener("drop", function (event) {
  event.preventDefault();
  els.dropZone.classList.remove("drag-over");
});
els.dropZone.addEventListener("drop", function (event) {
  const files = event.dataTransfer && event.dataTransfer.files;
  handleFileChosen(files && files[0]);
});

/* قسم ربط أزرار التحليل والمسح والتصدير */
els.analyzeBtn.addEventListener("click", runAnalysis);
els.clearBtn.addEventListener("click", clearSelection);
els.exportExcelBtn.addEventListener("click", exportExcel);
els.exportCsvBtn.addEventListener("click", exportCsv);

/* قسم ربط مربع البحث في جدول النتائج */
els.searchInput.addEventListener("input", function () {
  state.searchQuery = els.searchInput.value;
  state.page = 1;
  applyFilterAndSort();
  renderTable();
});

/* قسم ربط أزرار التنقل بين صفحات الجدول */
els.prevPageBtn.addEventListener("click", function () {
  if (state.page > 1) { state.page -= 1; renderTable(); }
});
els.nextPageBtn.addEventListener("click", function () {
  const totalPages = Math.max(1, Math.ceil(state.filteredRows.length / PAGE_SIZE));
  if (state.page < totalPages) { state.page += 1; renderTable(); }
});

/* قسم ربط إغلاق نافذة التفاصيل: الزر والخلفية ومفتاح الهروب */
els.modalCloseBtn.addEventListener("click", closeCustomerModal);
els.modalOkBtn.addEventListener("click", closeCustomerModal);
els.modalOverlay.addEventListener("click", function (event) {
  if (event.target === els.modalOverlay) closeCustomerModal();
});
document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !els.modalOverlay.hidden) closeCustomerModal();
});

/* ============================================================
   Light & Dark Theme Controller (Persisted in localStorage)
   ============================================================ */
function updateThemeToggleAria() {
  const dark = isDarkTheme();
  const label = dark ? tr("themeToLightAria") : tr("themeToDarkAria");
  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.setAttribute("aria-label", label);
    btn.setAttribute("aria-pressed", dark ? "true" : "false");
  });
}

function applyTheme(theme, persist) {
  const next = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", next);
  document.documentElement.classList.toggle("dark", next === "dark");
  if (persist) {
    try { window.localStorage.setItem(THEME_STORAGE_KEY, next); } catch (err) { /* ignore */ }
  }
  updateThemeToggleAria();
  applySettings();
}

function initTheme() {
  let saved = "light";
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === "dark" || stored === "light") saved = stored;
  } catch (err) { saved = "light"; }
  document.documentElement.setAttribute("data-theme", saved);
  document.documentElement.classList.toggle("dark", saved === "dark");
  updateThemeToggleAria();
  document.querySelectorAll("[data-theme-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyTheme(isDarkTheme() ? "light" : "dark", true);
    });
  });
}

/* ============================================================
   Bilingual AR / EN Language Switcher (Full RTL / LTR)
   ============================================================ */
function refreshLocalizedUi() {
  if (I18N) I18N.applyDomTranslations();
  updateThemeToggleAria();
  syncSettingsInputs();
  applySettings();
  if (els.viewTitle) els.viewTitle.textContent = viewTitle(state.view);
  renderUserMenu();
  renderChecklist();
  renderDashboardSummary();
  renderHistory(historyRuns);
  updateAnalyzeButton();
  updateSheetVisibility();
  updatePasswordStrength();
  if (state.file && els.fileName) {
    els.fileName.textContent = tr("selectedFilePrefix") + state.file.name;
  }
  document.querySelectorAll("[data-toggle-password]").forEach(function (button) {
    const input = document.getElementById(button.getAttribute("data-toggle-password"));
    if (!input) return;
    const isVisible = input.type === "text";
    button.textContent = isVisible ? tr("authHidePassword") : tr("authShowPassword");
    button.setAttribute("aria-label", isVisible ? tr("authHidePasswordAria") : tr("authShowPasswordAria"));
  });
  if (els.authSpeech && els.authError && els.authError.hidden) {
    els.authSpeech.textContent = tr("authSpeechDefault", { name: displayAvatarName() });
  }
  if (state.result) {
    renderResults();
  }
  if (tourOpen) {
    showTourStep(tourStepIndex);
  }
}

function initLanguage() {
  if (I18N) I18N.applyDomTranslations();
  document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!I18N) return;
      hideTooltip();
      const next = I18N.getLang() === "ar" ? "en" : "ar";
      I18N.setLang(next);
      refreshLocalizedUi();
    });
  });
}

/* ============================================================
   Contextual Hover Tooltips (Smart-Boundary, RTL/LTR Aware)
   ============================================================ */
const tooltipEl = document.getElementById("appTooltip");
const tooltipTitleEl = document.getElementById("appTooltipTitle");
const tooltipDescEl = document.getElementById("appTooltipDesc");
let activeTooltipTarget = null;
let tooltipShowTimer = null;

function hideTooltip() {
  if (tooltipShowTimer) {
    clearTimeout(tooltipShowTimer);
    tooltipShowTimer = null;
  }
  activeTooltipTarget = null;
  if (!tooltipEl) return;
  tooltipEl.classList.remove("visible");
  tooltipEl.hidden = true;
}

function positionTooltip(target) {
  if (!tooltipEl || !target || !document.contains(target)) return;
  const r = target.getBoundingClientRect();
  if (!r.width && !r.height) return;

  const vw = Math.min(window.innerWidth, document.documentElement.clientWidth || window.innerWidth);
  const vh = Math.min(window.innerHeight, document.documentElement.clientHeight || window.innerHeight);
  const margin = 12;
  const gap = 11;

  tooltipEl.style.left = "0px";
  tooltipEl.style.top = "0px";
  tooltipEl.style.right = "auto";
  tooltipEl.hidden = false;
  const tw = tooltipEl.offsetWidth;
  const th = tooltipEl.offsetHeight;
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;

  const isSidebar = Boolean(target.closest(".sidebar"));
  const isRtl = !I18N || I18N.isRtl();
  const order = isSidebar
    ? (isRtl ? ["left", "bottom", "top", "right"] : ["right", "bottom", "top", "left"])
    : ["top", "bottom", "left", "right"];

  let chosen = null;
  for (let i = 0; i < order.length; i += 1) {
    const place = order[i];
    let left = 0, top = 0;
    if (place === "top") {
      left = clampValue(cx - tw / 2, margin, Math.max(margin, vw - margin - tw));
      top = r.top - gap - th;
    } else if (place === "bottom") {
      left = clampValue(cx - tw / 2, margin, Math.max(margin, vw - margin - tw));
      top = r.bottom + gap;
    } else if (place === "left") {
      left = r.left - gap - tw;
      top = clampValue(cy - th / 2, margin, Math.max(margin, vh - margin - th));
    } else {
      left = r.right + gap;
      top = clampValue(cy - th / 2, margin, Math.max(margin, vh - margin - th));
    }
    const fits = left >= margin - 0.5 && top >= margin - 0.5 &&
      left + tw <= vw - margin + 0.5 && top + th <= vh - margin + 0.5;
    if (fits) {
      chosen = { placement: place, left: left, top: top };
      break;
    }
  }
  if (!chosen) {
    chosen = {
      placement: r.top > vh - r.bottom ? "top" : "bottom",
      left: clampValue(cx - tw / 2, margin, Math.max(margin, vw - margin - tw)),
      top: clampValue(r.top > vh - r.bottom ? r.top - gap - th : r.bottom + gap, margin, Math.max(margin, vh - margin - th))
    };
  }

  tooltipEl.setAttribute("data-placement", chosen.placement);
  tooltipEl.style.left = Math.round(chosen.left) + "px";
  tooltipEl.style.top = Math.round(chosen.top) + "px";

  const finalRect = tooltipEl.getBoundingClientRect();
  let adjustedLeft = chosen.left;
  if (finalRect.right > vw - margin) {
    adjustedLeft = Math.max(margin, adjustedLeft - (finalRect.right - (vw - margin)));
    tooltipEl.style.left = Math.round(adjustedLeft) + "px";
  } else if (finalRect.left < margin) {
    adjustedLeft = margin;
    tooltipEl.style.left = Math.round(adjustedLeft) + "px";
  }

  const finalWidth = tooltipEl.offsetWidth || tw;
  const finalHeight = tooltipEl.offsetHeight || th;
  if (chosen.placement === "top" || chosen.placement === "bottom") {
    tooltipEl.style.setProperty("--tip-arrow-x", Math.round(clampValue(cx - adjustedLeft, 16, Math.max(16, finalWidth - 16))) + "px");
  } else {
    tooltipEl.style.setProperty("--tip-arrow-y", Math.round(clampValue(cy - chosen.top, 16, Math.max(16, finalHeight - 16))) + "px");
  }
  tooltipEl.classList.add("visible");
}

function showTooltipFor(target, immediate) {
  if (!tooltipEl || !target || tourOpen) return;
  const key = target.getAttribute("data-tooltip-key");
  const data = key && I18N ? I18N.tooltip(key) : null;
  if (!data) return;
  activeTooltipTarget = target;
  const reveal = function () {
    if (activeTooltipTarget !== target || tourOpen) return;
    tooltipTitleEl.textContent = data.title || "";
    tooltipDescEl.textContent = data.desc || "";
    positionTooltip(target);
  };
  if (tooltipShowTimer) clearTimeout(tooltipShowTimer);
  if (immediate) reveal();
  else tooltipShowTimer = setTimeout(reveal, 140);
}

function initTooltips() {
  if (!tooltipEl) return;
  document.addEventListener("pointerover", function (event) {
    if (event.pointerType === "touch") return;
    const target = event.target && event.target.closest ? event.target.closest("[data-tooltip-key]") : null;
    if (!target) return;
    if (target === activeTooltipTarget && !tooltipEl.hidden) return;
    showTooltipFor(target, false);
  });
  document.addEventListener("pointerout", function (event) {
    if (!activeTooltipTarget) return;
    const leaving = event.target && event.target.closest ? event.target.closest("[data-tooltip-key]") : null;
    if (!leaving || leaving !== activeTooltipTarget) return;
    if (event.relatedTarget && leaving.contains(event.relatedTarget)) return;
    hideTooltip();
  });
  document.addEventListener("focusin", function (event) {
    const target = event.target && event.target.closest ? event.target.closest("[data-tooltip-key]") : null;
    if (target) showTooltipFor(target, true);
  });
  document.addEventListener("focusout", function () {
    hideTooltip();
  });
  document.addEventListener("pointerdown", hideTooltip);
  window.addEventListener("scroll", hideTooltip, true);
  window.addEventListener("resize", hideTooltip);
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") hideTooltip();
  });
}

/* ============================================================
   App Bootstrap
   ============================================================ */
initLanguage();
initTheme();
initTooltips();
initAuth();
initCustomization();
initRouter();
if (els.authSpeech && els.authError && els.authError.hidden) {
  els.authSpeech.textContent = tr("authSpeechDefault", { name: displayAvatarName() });
}
maybeStartTourAfterInit();
checkHealth();
loadHistory();
updateAnalyzeButton();
updateSheetVisibility();
