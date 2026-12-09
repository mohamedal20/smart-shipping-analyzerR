/* ============================================================
   Smart Shipping Analyzer — Bilingual i18n Engine (AR / EN)
   Provides full Arabic (RTL) & English (LTR) translations,
   contextual hover tooltips, tour steps, and dynamic strings.
   ============================================================ */

(function () {
  "use strict";

  const LANG_STORAGE_KEY = "smartShippingAnalyzerLang.v1";

  const DICT = {
    ar: {
      productName: "محلّل الشحن الذكي",
      defaultCompany: "شركتك",
      defaultTagline: "تحليل بيانات الشحن الجوي والبحري لأي شركة",
      defaultAvatarName: "فالكو",
      metaDescription: "منصة عامة لتحليل بيانات الشحن الجوي والبحري لأي شركة، مع شخصية ثلاثية الأبعاد قابلة للتخصيص",

      /* Sidebar & Navigation */
      navAria: "التنقل الرئيسي",
      navDashboard: "لوحة التحكم",
      navAnalysis: "التحليل",
      navModesGroup: "أوضاع التحليل",
      navModeShipment: "تحليل الشحنات",
      navModeActivity: "نشاط العملاء",
      navModeComprehensive: "التحليل الشامل",
      navModeSmart: "التقسيم الذكي",
      navResults: "النتائج",
      navHistory: "السجل",
      navSettings: "التخصيص",
      navTour: "جولة تعريفية",
      navSignOut: "تسجيل الخروج",
      healthChecking: "جارٍ التحقق من حالة الخادم…",
      healthOk: "الخادم يعمل — {name} جاهز للتحليل",
      healthDown: "تعذّر الاتصال بالخادم حاليًا",

      /* View Titles & Header */
      view_dashboard: "لوحة التحكم",
      view_analysis: "التحليل",
      view_results: "النتائج",
      view_history: "السجل",
      view_settings: "التخصيص",
      welcomeGuest: "مرحباً بك",
      welcomeBack: "مرحباً بعودتك، {user}",
      guestLabel: "ضيف",
      langToggleLabel: "EN",
      langToggleAria: "التبديل إلى اللغة الإنجليزية",
      themeToDarkAria: "التبديل إلى الوضع الداكن",
      themeToLightAria: "التبديل إلى الوضع الفاتح",
      searchBtnAria: "بحث في النتائج",
      notifyBtnAria: "حالة الخادم والتنبيهات",
      settingsBtnAria: "تخصيص الشركة والشخصية",

      /* Mode Labels */
      mode_shipment: "تحليل الشحنات",
      mode_activity: "نشاط العملاء",
      mode_comprehensive: "التحليل الشامل",
      mode_smart: "التقسيم الذكي",
      mode_generic: "تحليل عام",

      /* Feature Banner */
      bannerAria: "الشخصية المساعدة",
      bannerEyebrowPre: "مساعدك",
      bannerEyebrowPost: "جاهز",
      bannerTitle: "حوّل بيانات الشحن إلى قرارات واضحة",
      bannerStart: "ابدأ التحليل",
      bannerTour: "جولة تعريفية",
      avatarBtnAria: "الشخصية المساعدة: انقر لعرض نصيحة جديدة",

      /* Checklist */
      checklistTitle: "خطواتك الأولى",
      checklistProgressDefault: "أكمل الخطوات التالية لتتعرف على المنصة بسرعة.",
      checklistProgress: "أنجزت {done} من {total} خطوات. أكمل الباقي لتتعرف على المنصة بسرعة.",
      checklistDismiss: "إخفاء القائمة",
      checklistUpload: "ارفع أول ملف بيانات",
      checklistCustomize: "خصّص هوية شركتك والشخصية",
      checklistAnalysis: "شغّل أول تحليل",
      checklistDoneToast: "أحسنت! أكملت خطواتك الأولى، وأنت جاهز للتحليل بثقة.",

      /* Dashboard Cards */
      quickActionsTitle: "إجراءات سريعة",
      quickActionsSub: "اختصر الطريق إلى أهم ما تحتاجه اليوم.",
      quickStartBtn: "ابدأ تحليلاً جديداً",
      quickCustomizeBtn: "خصّص شركتك والشخصية",
      quickTourBtn: "جولة تعريفية",
      lastRunTitle: "آخر تحليل",
      lastRunMetaDefault: "مؤشرات أحدث عملية تحليل نفّذتها بهذا الحساب.",
      lastRunEmpty: "لا يوجد تحليل سابق بعد. ابدأ أول تحليل وستظهر مؤشراته هنا.",
      recentHistoryTitle: "أحدث العمليات",
      recentHistorySub: "آخر عمليات التحليل المسجلة على المنصة.",
      recentHistoryEmpty: "لا توجد عمليات سابقة بعد.",
      viewAllHistoryBtn: "عرض السجل كاملاً",
      modeShortcutsTitle: "أوضاع التحليل",
      modeShortcutsSub: "اختر وضعًا للبدء مباشرة، ويمكنك تغييره لاحقًا من عرض التحليل.",
      shortcutShipmentDesc: "تصنيف العملاء وحركة الشحنات الشهرية.",
      shortcutActivityDesc: "العملاء النشطون والخاملون وحداثة التعامل.",
      shortcutComprehensiveDesc: "الشحنات والنشاط معًا في صورة واحدة.",
      shortcutSmartDesc: "مجموعات عملاء متشابهة بخوارزمية K-Means.",
      recordsUnit: "سجل",
      customersUnit: "عميل",
      analysisFallback: "تحليل",

      /* Analysis View */
      step1Badge: "١",
      step2Badge: "٢",
      step3Badge: "٣",
      modePanelTitle: "اختر وضع التحليل",
      modePanelSub: "اختر نوع التحليل المناسب لملف البيانات الذي ستقوم برفعه.",
      modeShipmentDesc: "تحليل شحنات ملف واحد: تصنيف العملاء حسب حجم الشحنات والوزن، ومتابعة الحركة الشهرية.",
      modeActivityDesc: "قياس حداثة نشاط كل عميل وتكرار تعامله، واكتشاف العملاء النشطين والخاملين.",
      modeComprehensiveDesc: "صورة متكاملة تجمع الشحنات والنشاط معًا لتقييم قيمة كل عميل وتصنيفه العام.",
      modeSmartDesc: "تقسيم العملاء إلى مجموعات متشابهة بخوارزمية K-Means مع قياس جودة التقسيم.",
      uploadPanelTitle: "ارفع ملف البيانات",
      uploadPanelSub: "الملفات المدعومة: إكسل بصيغة ‎.xlsx‎ أو ‎.xls‎ أو ‎.xlsm‎، أو ملف ‎.csv‎.",
      dropZoneAria: "منطقة رفع الملف: اسحب ملف البيانات وأفلته هنا أو انقر للاختيار",
      dropMain: "اسحب ملف البيانات وأفلته هنا",
      dropSubFormats: "الصيغ المدعومة: ‎.xlsx‎ و‎.xls‎ و‎.xlsm‎ و‎.csv‎",
      dropSubClick: "أو انقر للاختيار من جهازك",
      sheetLabel: "ورقة العمل:",
      analyzeBtnIdle: "بدء التحليل",
      analyzeBtnLoading: "جارٍ تحليل البيانات…",
      analyzeBtnReadingSheets: "جارٍ قراءة أوراق الملف…",
      clearBtn: "مسح الاختيار",
      errorPrefix: "تنبيه:",
      errorCloseAria: "إغلاق رسالة التنبيه",
      selectedFilePrefix: "الملف المختار: ",
      sheetReading: "جارٍ قراءة أوراق العمل من الملف…",
      sheetCsvHint: "ملف CSV يحتوي على جدول واحد، وسيُحلَّل مباشرة دون اختيار ورقة.",
      sheetFailedHint: "تعذّرت قراءة قائمة الأوراق، ويمكنك بدء التحليل وسيختار الخادم الورقة الأولى تلقائيًا.",
      sheetMultiHint: "يحتوي الملف على {count} أوراق، اختر الورقة المطلوب تحليلها.",
      sheetSingleHint: "يحتوي الملف على ورقة واحدة.",
      sheetCsvPlaceholder: "جدول CSV الوحيد",
      sheetAutoPlaceholder: "الورقة الأولى (تلقائيًا)",
      sheetLoadingPlaceholder: "جارٍ قراءة أوراق العمل…",
      errUnsupportedFile: "صيغة الملف غير مدعومة. يرجى اختيار ملف بصيغة ‎.xlsx‎ أو ‎.xls‎ أو ‎.xlsm‎ أو ‎.csv‎.",
      errEmptyFile: "الملف المختار فارغ. اختر ملفًا يحتوي على بيانات ثم حاول مرة أخرى.",
      toastCsvSelected: "تم اختيار ملف CSV بنجاح، يمكنك الآن بدء التحليل.",
      toastFileSelected: "تم اختيار الملف بنجاح، يمكنك الآن بدء التحليل.",
      errSheetsRead: "تعذّرت قراءة قائمة أوراق الملف.",
      errSheetsFallbackSuffix: " يمكنك المتابعة وبدء التحليل، وسيختار الخادم الورقة الأولى تلقائيًا.",
      errSheetsNetwork: "تعذّر الاتصال بالخادم لقراءة قائمة الأوراق. يمكنك المتابعة وبدء التحليل، وسيختار الخادم الورقة الأولى تلقائيًا.",
      errAnalyzeFailed: "حدث خطأ أثناء التحليل. تأكد من بنية الملف وحاول مرة أخرى.",
      errAnalyzeNetwork: "تعذّر الاتصال بالخادم أثناء التحليل. تحقق من الاتصال وحاول مرة أخرى.",
      toastAnalyzeDone: "اكتمل التحليل بنجاح.",
      toastSearchNeedFile: "اختر وضع التحليل وارفع ملفًا أولًا، ثم ابحث في جدول النتائج.",

      /* Results View */
      resultsEmptyTitle: "لا توجد نتائج بعد",
      resultsEmptyPre: "لم يُنفَّذ أي تحليل في هذه الجلسة بعد. ارفع ملف بياناتك وسيعرض",
      resultsEmptyPost: "المؤشرات والرسوم والجدول هنا.",
      resultsEmptyStartBtn: "ابدأ تحليلاً",
      resultsDefaultHeading: "نتائج التحليل",
      summaryTitlePrefix: "ملخص {name}",
      notePrefix: "ملاحظة:",
      metaMode: "الوضع: ",
      metaDetected: "النوع المكتشف: ",
      metaRows: "عدد السجلات: ",
      metaCustomers: "عدد العملاء: ",
      metaSilhouette: "معامل سيلويت لجودة التقسيم: ",
      kpiEmpty: "لا توجد مؤشرات أداء متاحة لهذا التحليل.",
      chartClassificationTitle: "توزيع التصنيف",
      chartMonthlyTitle: "الحركة الشهرية",
      chartTotalLabel: "الإجمالي",
      chartClassificationEmpty: "لا توجد بيانات تصنيف لعرضها في هذا التحليل.",
      chartMonthlyEmpty: "لا توجد بيانات شهرية لعرضها في هذا التحليل.",
      searchResultsLabel: "بحث في النتائج:",
      searchResultsPlaceholder: "ابحث باسم العميل أو أي قيمة…",
      exportExcelBtn: "تصدير Excel",
      exportCsvBtn: "تصدير CSV",
      tableHint: "انقر على عنوان أي عمود للترتيب، وانقر على أي صف لعرض تفاصيل العميل كاملة.",
      tableSortTitle: "انقر للترتيب حسب هذا العمود",
      tableRowTitle: "انقر لعرض تفاصيل العميل",
      tableEmptySearch: "لا توجد سجلات مطابقة لبحثك.",
      tableEmptyNoRows: "لا توجد سجلات في نتيجة هذا التحليل.",
      prevPageBtn: "السابق",
      nextPageBtn: "التالي",
      pageInfoText: "عرض {from}–{to} من أصل {total} سجل • الصفحة {page} من {pages}",
      errExportEmpty: "لا توجد سجلات لتصديرها حاليًا. نفّذ تحليلًا أو وسّع نطاق البحث أولًا.",
      errExportExcel: "تعذّر تصدير ملف إكسل. حاول مرة أخرى.",
      errExportNetwork: "تعذّر الاتصال بالخادم أثناء التصدير. حاول مرة أخرى.",
      toastExportExcel: "تم تصدير ملف إكسل بنجاح.",
      toastExportCsv: "تم تصدير ملف CSV بنجاح.",
      modalDefaultTitle: "تفاصيل العميل",
      modalCloseAria: "إغلاق نافذة التفاصيل",
      modalOkBtn: "إغلاق",

      /* History View */
      historyTitle: "سجل عمليات التحليل",
      historySub: "آخر العمليات المنفذة على المنصة (بيانات وصفية فقط، دون محتوى الملفات).",
      historyColDate: "التاريخ والوقت",
      historyColMode: "وضع التحليل",
      historyColFile: "اسم الملف",
      historyColRows: "عدد السجلات",
      historyColCustomers: "عدد العملاء",
      historyColKpis: "ملخص المؤشرات",
      historyEmpty: "لا توجد عمليات تحليل سابقة بعد. ارفع أول ملف لبدء التحليل.",
      privacyStrong: "الخصوصية:",
      privacyText: "تُعالَج بيانات ملفك في ذاكرة الخادم أثناء التحليل فقط ولا تُحفَظ محتويات الملف؛ ما يُخزَّن هو بيانات وصفية عن عملية التحليل فقط (اسم الملف والوضع وعدد السجلات والعملاء) لعرضها في السجل أعلاه.",

      /* Settings View */
      settingsTitle: "تخصيص الشركة والشخصية",
      settingsSub: "اجعل المنصة بهوية شركتك: الاسم والألوان والشعار وشكل الشخصية المساعدة. تُطبَّق التغييرات فورًا وتُحفظ في هذا المتصفح.",
      fieldCompanyName: "اسم الشركة",
      fieldTagline: "الشعار النصي",
      fieldPrimaryColor: "اللون الأساسي",
      fieldAccentColor: "لون التمييز",
      fieldLogoUpload: "شعار الشركة (صورة حتى 512 كيلوبايت)",
      fieldLogoPreview: "معاينة الشعار",
      removeLogoBtn: "إزالة الشعار",
      settingsAvatarSubtitle: "الشخصية المساعدة",
      fieldAvatarName: "اسم الشخصية",
      fieldSkinGlow: "لون توهّج خلفية الشخصية",
      fieldGlowPresets: "درجات توهّج جاهزة",
      fieldDiscColor: "لون قرص خلفية الشخصية",
      fieldFrameColor: "لون إطار الشخصية",
      fieldShadowColor: "لون ظل إطار الشخصية",
      fieldAccessoryBadge: "شارة الإكسسوار",
      fieldCapIconBadge: "شارة أيقونة القبعة",
      accNone: "بدون إكسسوار",
      accGlasses: "نظارات",
      accHeadset: "سماعة رأس",
      accSunglasses: "نظارات شمسية",
      capPlaneShip: "طائرة وسفينة",
      capPlane: "طائرة",
      capShip: "سفينة",
      capBox: "صندوق شحن",
      capChart: "رسم بياني",
      settingsAvatarNote: "الشخصية صورة ثلاثية الأبعاد واقعية؛ تتحكم الألوان أعلاه في هالة الخلفية والإطار، وتُثبَّت شارة الإكسسوار مباشرة على سترة الشخصية وشارة القبعة على مقدمة قبعتها.",
      exportSettingsBtn: "تصدير الإعدادات JSON",
      importSettingsBtn: "استيراد الإعدادات",
      resetSettingsBtn: "إعادة الإعدادات الافتراضية",
      settingsStorageNote: "تُحفظ الإعدادات محليًا في متصفحك فقط، ويمكنك تصديرها كملف JSON لمشاركتها مع فريق شركتك أو نقلها لجهاز آخر.",
      avatarPreviewHint: "معاينة حية للشخصية وشاراتها المثبّتة",
      toastLogoNotImage: "يرجى اختيار ملف صورة لشعار الشركة.",
      toastLogoTooLarge: "حجم الشعار أكبر من 512 كيلوبايت. اختر صورة أصغر.",
      toastLogoApplied: "تم تطبيق شعار الشركة.",
      toastLogoReadError: "تعذّرت قراءة صورة الشعار.",
      toastLogoRemoved: "تمت إزالة شعار الشركة.",
      toastSettingsExported: "تم تصدير إعدادات الشركة والشخصية.",
      toastSettingsTooLarge: "ملف الإعدادات أكبر من اللازم. اختر ملف JSON صالحًا.",
      toastSettingsImported: "تم استيراد الإعدادات وتطبيقها بنجاح.",
      toastSettingsInvalid: "ملف الإعدادات غير صالح. تأكد أنه ملف JSON مُصدَّر من المنصة.",
      toastSettingsReadError: "تعذّرت قراءة ملف الإعدادات.",
      toastSettingsReset: "تمت إعادة الإعدادات الافتراضية.",
      settingsExportFilePrefix: "إعدادات-",

      /* Auth Gate */
      authTagline: "حوّل ملفات شحناتك إلى مؤشرات ورسوم وتصنيف للعملاء في دقائق، بهوية شركتك الخاصة.",
      authSpeechDefault: "أهلًا! أنا {name}. سجّل دخولك أو أنشئ حساب شركتك، وسأرافقك في جولة سريعة.",
      authSpeechError: "لا بأس، خطوة صغيرة ونكمل: راجع الرسالة بالأسفل ثم حاول مرة أخرى.",
      authTabSignIn: "تسجيل الدخول",
      authTabSignUp: "إنشاء حساب",
      authFieldEmail: "البريد الإلكتروني",
      authFieldPassword: "كلمة المرور",
      authFieldConfirmPassword: "تأكيد كلمة المرور",
      authFieldUserName: "اسم المستخدم",
      authPlaceholderCompany: "اسم شركتك",
      authPlaceholderUser: "اسمك",
      authPlaceholderNewPassword: "8 أحرف على الأقل",
      authPlaceholderConfirm: "أعد كتابة كلمة المرور",
      authShowPassword: "إظهار",
      authHidePassword: "إخفاء",
      authShowPasswordAria: "إظهار كلمة المرور",
      authHidePasswordAria: "إخفاء كلمة المرور",
      authRememberMe: "تذكّرني على هذا الجهاز",
      authSignInBtn: "تسجيل الدخول",
      authSignUpBtn: "إنشاء الحساب والبدء",
      authOr: "أو",
      authGuestBtn: "الدخول كضيف للتجربة",
      authLocalNote: "الحسابات في هذه النسخة محلية في متصفحك فقط ولا تُرسل إلى خادم؛ كلمة المرور لا تُحفظ نصيًا أبدًا بل بصمة مشفّرة مملّحة.",
      pwDefaultHint: "استخدم 8 أحرف على الأقل، ويفضّل مزج الحروف والأرقام والرموز.",
      pwStrengthPrefix: "قوة كلمة المرور: {label}. ",
      pwStrengthGood: "ممتاز، أكمل بقية الحقول.",
      pwStrengthImprove: "أضف طولًا وحروفًا كبيرة وصغيرة وأرقامًا ورموزًا لتقويتها.",
      pwLabels: ["ضعيفة جدًا", "ضعيفة", "متوسطة", "قوية", "قوية جدًا"],
      valCompanyShort: "يرجى إدخال اسم الشركة (حرفان على الأقل).",
      valUserShort: "يرجى إدخال اسم المستخدم (حرفان على الأقل).",
      valInvalidEmail: "يرجى إدخال بريد إلكتروني صحيح، مثل name@company.com.",
      valPasswordShort: "كلمة المرور قصيرة: استخدم 8 أحرف على الأقل.",
      valPasswordMismatch: "كلمتا المرور غير متطابقتين. أعد كتابتهما ثم حاول مرة أخرى.",
      valPasswordRequired: "يرجى إدخال كلمة المرور.",
      errAccountExists: "يوجد حساب بهذا البريد الإلكتروني على هذا الجهاز. سجّل الدخول بدلًا من إنشاء حساب جديد.",
      errSaveAccount: "تعذّر حفظ الحساب في متصفحك. تحقق من مساحة التخزين ثم حاول مرة أخرى.",
      errSignUpGeneric: "حدث خطأ أثناء إنشاء الحساب. حاول مرة أخرى.",
      errAccountNotFound: "لا يوجد حساب بهذا البريد الإلكتروني على هذا الجهاز. أنشئ حسابًا جديدًا أو ادخل كضيف للتجربة.",
      errWrongPassword: "كلمة المرور غير صحيحة. تحقق منها ثم حاول مرة أخرى.",
      errSignInGeneric: "حدث خطأ أثناء تسجيل الدخول. حاول مرة أخرى.",
      toastSignUpOk: "تم إنشاء حساب شركتك بنجاح. أهلًا بك في محلّل الشحن الذكي!",
      toastSignInOk: "أهلًا بعودتك يا {user}!",
      toastGuestWelcome: "أهلًا بك كضيف! جرّب المنصة بحرية.",
      toastSignedOut: "تم تسجيل الخروج. إلى اللقاء قريبًا!",

      /* Avatar Speech */
      avatarIdle: "أهلًا! أنا {name}، محلّل بيانات {company}. ارفع ملف الشحنات وسأبدأ التحليل.",
      avatarFile: "رائع! اخترت الملف. تأكد من ورقة العمل ثم اضغط «بدء التحليل» وسأتولى الباقي.",
      avatarAnalyzing: "جارٍ التحليل الآن… أراجع الشحنات والعملاء وأجهّز المؤشرات والرسوم.",
      avatarResults: "اكتمل التحليل! راجع المؤشرات والرسوم والجدول في عرض النتائج، وانقر أي صف لعرض تفاصيل العميل.",
      avatarError: "حدثت مشكلة صغيرة. راجع رسالة التنبيه ثم حاول مرة أخرى.",
      avatarWelcomeUser: "أهلًا بعودتك يا {user}! أنا {name}، جاهز لتحليل بيانات {company}.",
      avatarWelcomeGuest: "أهلًا بك كضيف! جرّب المنصة بحرية، وارفع ملف شحنات لترى التحليل بنفسك.",
      avatarTips: [
        "نصيحة: جرّب وضع «التقسيم الذكي» لاكتشاف مجموعات العملاء المتشابهة بخوارزمية K-Means.",
        "نصيحة: يمكنك البحث في جدول النتائج وترتيب أي عمود بالنقر على عنوانه.",
        "نصيحة: خصّص ألوان المنصة وشعارها وشاراتي من «التخصيص» في القائمة الجانبية أو زر الإعدادات بالأعلى.",
        "نصيحة: صدّر النتائج إلى Excel أو CSV بعد تصفيتها بالبحث للحصول على الجزء الذي يهمك فقط.",
        "نصيحة: راقب العملاء الخاملين في وضع «نشاط العملاء» قبل أن يفقدوا اهتمامهم."
      ],

      /* Onboarding Tour */
      tourStepCounter: "خطوة {current} من {total}",
      tourSkip: "تخطي الجولة",
      tourBack: "السابق",
      tourNext: "التالي",
      tourFinish: "ابدأ التحليل",
      tourSteps: [
        { view: "dashboard", targetId: "featureBanner", title: "أهلًا بك في محلّل الشحن الذكي",
          text: "أنا {name}، محلّل بياناتك. في أقل من دقيقة سأريك كيف تحوّل ملف شحنات إلى قرارات واضحة." },
        { view: "analysis", targetId: "modePanel", title: "١) اختر وضع التحليل",
          text: "ابدأ باختيار الوضع: تحليل الشحنات، نشاط العملاء، التحليل الشامل، أو التقسيم الذكي بخوارزمية K-Means." },
        { view: "analysis", targetId: "uploadPanel", title: "٢) ارفع أي ملف إكسل",
          text: "اسحب ملفك وأفلته هنا أو انقر للاختيار. القارئ الذكي يكتشف صف الترويسة والأعمدة حتى لو اختلفت أسماؤها أو ترتيبها، ويقبل CSV أيضًا." },
        { view: "results", targetId: "resultsPanel", title: "٣) النتائج والمؤشرات والرسوم والجدول",
          text: "هنا تظهر مؤشرات الأداء والرسوم البيانية وجدول العملاء القابل للبحث والترتيب. انقر أي صف لعرض تفاصيل العميل كاملة." },
        { view: "settings", targetId: "settingsPanel", title: "٤) خصّص هوية شركتك",
          text: "من لوحة التخصيص غيّر اسم الشركة والألوان والشعار، وشكّل مظهري وشاراتي واسمي كما يناسب هويتك. تُحفظ إعداداتك في حسابك على هذا الجهاز." },
        { view: "history", targetId: "historyPanel", title: "٥) السجل والتصدير",
          text: "سجل عمليات التحليل يحفظ بيانات وصفية فقط عن كل عملية، ومن جدول النتائج تصدّر إلى Excel أو CSV بهوية شركتك." },
        { view: "analysis", targetId: "dropZone", title: "جاهز؟ ابدأ التحليل",
          text: "هذا كل شيء! ارفع أول ملف الآن ودعني أبدأ. يمكنك إعادة هذه الجولة في أي وقت من «جولة تعريفية» في القائمة الجانبية." }
      ]
    },

    en: {
      productName: "Smart Shipping Analyzer",
      defaultCompany: "Your Company",
      defaultTagline: "Air & sea shipping analytics platform for any logistics business",
      defaultAvatarName: "Falco",
      metaDescription: "White-label shipping & customer analytics platform for air and sea logistics with a customizable 3D specialist",

      /* Sidebar & Navigation */
      navAria: "Primary navigation",
      navDashboard: "Dashboard",
      navAnalysis: "Analysis",
      navModesGroup: "Analysis modes",
      navModeShipment: "Shipment Analysis",
      navModeActivity: "Customer Activity",
      navModeComprehensive: "Comprehensive",
      navModeSmart: "Smart Clustering",
      navResults: "Results",
      navHistory: "History",
      navSettings: "Customization",
      navTour: "Guided Tour",
      navSignOut: "Sign Out",
      healthChecking: "Checking server status…",
      healthOk: "Server online — {name} is ready",
      healthDown: "Unable to reach server right now",

      /* View Titles & Header */
      view_dashboard: "Dashboard",
      view_analysis: "Analysis",
      view_results: "Results",
      view_history: "History",
      view_settings: "Customization",
      welcomeGuest: "Welcome",
      welcomeBack: "Welcome back, {user}",
      guestLabel: "Guest",
      langToggleLabel: "العربية",
      langToggleAria: "Switch language to Arabic",
      themeToDarkAria: "Switch to Dark Mode",
      themeToLightAria: "Switch to Light Mode",
      searchBtnAria: "Search analysis results",
      notifyBtnAria: "Server status & notifications",
      settingsBtnAria: "Company & character customization",

      /* Mode Labels */
      mode_shipment: "Shipment Analysis",
      mode_activity: "Customer Activity",
      mode_comprehensive: "Comprehensive Analysis",
      mode_smart: "Smart Clustering",
      mode_generic: "General Analysis",

      /* Feature Banner */
      bannerAria: "Assistant character",
      bannerEyebrowPre: "Your assistant",
      bannerEyebrowPost: "is ready",
      bannerTitle: "Turn shipping spreadsheets into clear decisions",
      bannerStart: "Start Analysis",
      bannerTour: "Guided Tour",
      avatarBtnAria: "Assistant specialist: click for a helpful tip",

      /* Checklist */
      checklistTitle: "Getting Started",
      checklistProgressDefault: "Complete these quick steps to explore the platform.",
      checklistProgress: "Completed {done} of {total} steps. Finish the rest to get up to speed.",
      checklistDismiss: "Hide checklist",
      checklistUpload: "Upload your first data file",
      checklistCustomize: "Customize company branding & avatar",
      checklistAnalysis: "Run your first analysis",
      checklistDoneToast: "Great job! You completed your setup steps and are ready to analyze.",

      /* Dashboard Cards */
      quickActionsTitle: "Quick Actions",
      quickActionsSub: "Jump directly to the workflows you use most.",
      quickStartBtn: "Start New Analysis",
      quickCustomizeBtn: "Customize Brand & Avatar",
      quickTourBtn: "Guided Tour",
      lastRunTitle: "Latest Analysis",
      lastRunMetaDefault: "Key metrics from the most recent analysis run on this account.",
      lastRunEmpty: "No previous analysis yet. Run your first analysis to view KPIs here.",
      recentHistoryTitle: "Recent Runs",
      recentHistorySub: "Latest analysis runs recorded on the platform.",
      recentHistoryEmpty: "No recorded runs yet.",
      viewAllHistoryBtn: "View Full History",
      modeShortcutsTitle: "Analysis Modes",
      modeShortcutsSub: "Pick a mode to start right away—you can switch anytime in Analysis.",
      shortcutShipmentDesc: "Customer tiers & monthly shipment trends.",
      shortcutActivityDesc: "Active vs. dormant accounts & recency.",
      shortcutComprehensiveDesc: "Shipments and activity combined in one view.",
      shortcutSmartDesc: "Automatic K-Means customer segments.",
      recordsUnit: "records",
      customersUnit: "customers",
      analysisFallback: "Analysis",

      /* Analysis View */
      step1Badge: "1",
      step2Badge: "2",
      step3Badge: "3",
      modePanelTitle: "Choose Analysis Mode",
      modePanelSub: "Select the analysis type that best matches your uploaded file.",
      modeShipmentDesc: "Single-sheet shipment analysis: rank customers by volume and weight, and track monthly movement.",
      modeActivityDesc: "Measure each customer's recency and order frequency to spot active and dormant accounts.",
      modeComprehensiveDesc: "A unified view combining shipments and activity to evaluate overall customer value.",
      modeSmartDesc: "Group customers into similar behavioral clusters using K-Means with silhouette quality scoring.",
      uploadPanelTitle: "Upload Data File",
      uploadPanelSub: "Supported formats: Excel (.xlsx, .xls, .xlsm) or CSV (.csv).",
      dropZoneAria: "File upload dropzone: drag and drop a spreadsheet here or click to browse",
      dropMain: "Drag & drop your spreadsheet here",
      dropSubFormats: "Supported: .xlsx, .xls, .xlsm, and .csv",
      dropSubClick: "Or click to browse from your device",
      sheetLabel: "Worksheet:",
      analyzeBtnIdle: "Run Analysis",
      analyzeBtnLoading: "Analyzing data…",
      analyzeBtnReadingSheets: "Reading workbook sheets…",
      clearBtn: "Clear Selection",
      errorPrefix: "Notice:",
      errorCloseAria: "Dismiss alert",
      selectedFilePrefix: "Selected file: ",
      sheetReading: "Reading worksheets from file…",
      sheetCsvHint: "CSV files contain a single table and are analyzed directly.",
      sheetFailedHint: "Could not read sheet names—you can still run analysis and the server will pick the first sheet automatically.",
      sheetMultiHint: "This workbook has {count} sheets. Choose which sheet to analyze.",
      sheetSingleHint: "This workbook contains a single worksheet.",
      sheetCsvPlaceholder: "Single CSV table",
      sheetAutoPlaceholder: "First sheet (automatic)",
      sheetLoadingPlaceholder: "Reading worksheets…",
      errUnsupportedFile: "Unsupported file format. Please choose an .xlsx, .xls, .xlsm, or .csv file.",
      errEmptyFile: "The selected file is empty. Please choose a file containing data.",
      toastCsvSelected: "CSV file selected. You can run the analysis now.",
      toastFileSelected: "File selected successfully. You can run the analysis now.",
      errSheetsRead: "Could not read the workbook sheet list.",
      errSheetsFallbackSuffix: " You can still continue and the server will analyze the first sheet automatically.",
      errSheetsNetwork: "Could not connect to read worksheets. You can still run analysis using the first sheet automatically.",
      errAnalyzeFailed: "Analysis failed. Please check the file structure and try again.",
      errAnalyzeNetwork: "Connection failed during analysis. Check your network and try again.",
      toastAnalyzeDone: "Analysis completed successfully.",
      toastSearchNeedFile: "Choose an analysis mode and upload a file first, then search results.",

      /* Results View */
      resultsEmptyTitle: "No Results Yet",
      resultsEmptyPre: "No analysis has been run in this session yet. Upload your data file and",
      resultsEmptyPost: "will display KPIs, charts, and customer tables here.",
      resultsEmptyStartBtn: "Start Analysis",
      resultsDefaultHeading: "Analysis Results",
      summaryTitlePrefix: "{name}'s Summary",
      notePrefix: "Note:",
      metaMode: "Mode: ",
      metaDetected: "Detected type: ",
      metaRows: "Records: ",
      metaCustomers: "Customers: ",
      metaSilhouette: "Silhouette score: ",
      kpiEmpty: "No KPIs available for this analysis.",
      chartClassificationTitle: "Classification Breakdown",
      chartMonthlyTitle: "Monthly Activity",
      chartTotalLabel: "Total",
      chartClassificationEmpty: "No classification data available for this run.",
      chartMonthlyEmpty: "No monthly trend data available for this run.",
      searchResultsLabel: "Search results:",
      searchResultsPlaceholder: "Search by customer name or any value…",
      exportExcelBtn: "Export Excel",
      exportCsvBtn: "Export CSV",
      tableHint: "Click any column header to sort, or click a row to inspect full customer details.",
      tableSortTitle: "Click to sort by this column",
      tableRowTitle: "Click to view full customer details",
      tableEmptySearch: "No records match your search query.",
      tableEmptyNoRows: "No rows were returned for this analysis.",
      prevPageBtn: "Previous",
      nextPageBtn: "Next",
      pageInfoText: "Showing {from}–{to} of {total} records • Page {page} of {pages}",
      errExportEmpty: "No rows available to export. Run an analysis or broaden your search filter first.",
      errExportExcel: "Failed to export Excel workbook. Please try again.",
      errExportNetwork: "Server connection failed during export. Please try again.",
      toastExportExcel: "Excel report exported successfully.",
      toastExportCsv: "CSV file exported successfully.",
      modalDefaultTitle: "Customer Details",
      modalCloseAria: "Close details dialog",
      modalOkBtn: "Close",

      /* History View */
      historyTitle: "Analysis History",
      historySub: "Recent analyses executed on the platform (metadata only—file contents are never stored).",
      historyColDate: "Date & Time",
      historyColMode: "Analysis Mode",
      historyColFile: "File Name",
      historyColRows: "Records",
      historyColCustomers: "Customers",
      historyColKpis: "KPI Summary",
      historyEmpty: "No previous analyses yet. Upload your first file to get started.",
      privacyStrong: "Privacy:",
      privacyText: "Your uploaded file is processed in server memory only and its contents are never stored; only run metadata (file name, mode, row and customer counts) is kept for the history table above.",

      /* Settings View */
      settingsTitle: "Company & Character Customization",
      settingsSub: "White-label the platform with your company name, brand colors, logo, and specialist styling. Changes apply immediately and save locally.",
      fieldCompanyName: "Company Name",
      fieldTagline: "Tagline",
      fieldPrimaryColor: "Primary Color",
      fieldAccentColor: "Accent Color",
      fieldLogoUpload: "Company Logo (image up to 512 KB)",
      fieldLogoPreview: "Logo Preview",
      removeLogoBtn: "Remove Logo",
      settingsAvatarSubtitle: "Assistant Specialist",
      fieldAvatarName: "Assistant Name",
      fieldSkinGlow: "Backdrop Glow Color",
      fieldGlowPresets: "Quick Glow Presets",
      fieldDiscColor: "Backdrop Disc Color",
      fieldFrameColor: "Frame Accent Color",
      fieldShadowColor: "Frame Shadow Color",
      fieldAccessoryBadge: "Accessory Pin Badge",
      fieldCapIconBadge: "Cap Emblem Badge",
      accNone: "No Accessory",
      accGlasses: "Glasses",
      accHeadset: "Headset",
      accSunglasses: "Sunglasses",
      capPlaneShip: "Air & Sea",
      capPlane: "Air Freight",
      capShip: "Sea Freight",
      capBox: "Cargo Box",
      capChart: "Analytics Chart",
      settingsAvatarNote: "The specialist is a rendered 3D character; colors above style the backdrop halo and rim, while the accessory pin sits directly on the vest chest and the cap emblem mounts onto the front of the cap.",
      exportSettingsBtn: "Export Settings JSON",
      importSettingsBtn: "Import Settings",
      resetSettingsBtn: "Reset to Defaults",
      settingsStorageNote: "Settings are stored locally in your browser and can be exported as JSON to share across your team or devices.",
      avatarPreviewHint: "Live preview with pinned vest & cap badges",
      toastLogoNotImage: "Please choose a valid image file for the company logo.",
      toastLogoTooLarge: "Logo file exceeds 512 KB. Please pick a smaller image.",
      toastLogoApplied: "Company logo applied.",
      toastLogoReadError: "Could not read logo image.",
      toastLogoRemoved: "Company logo removed.",
      toastSettingsExported: "Company and avatar settings exported.",
      toastSettingsTooLarge: "Settings file is too large. Choose a valid JSON file.",
      toastSettingsImported: "Settings imported and applied successfully.",
      toastSettingsInvalid: "Invalid settings file. Make sure it is a JSON exported from this platform.",
      toastSettingsReadError: "Could not read the settings file.",
      toastSettingsReset: "Settings restored to defaults.",
      settingsExportFilePrefix: "settings-",

      /* Auth Gate */
      authTagline: "Transform your shipping spreadsheets into KPIs, charts, and customer segments in minutes—under your own brand.",
      authSpeechDefault: "Hello! I'm {name}. Sign in or create your company account, and I'll walk you through a quick tour.",
      authSpeechError: "No worries—check the message below and give it another try.",
      authTabSignIn: "Sign In",
      authTabSignUp: "Create Account",
      authFieldEmail: "Email Address",
      authFieldPassword: "Password",
      authFieldConfirmPassword: "Confirm Password",
      authFieldUserName: "Your Name",
      authPlaceholderCompany: "Your company name",
      authPlaceholderUser: "Your full name",
      authPlaceholderNewPassword: "At least 8 characters",
      authPlaceholderConfirm: "Re-enter password",
      authShowPassword: "Show",
      authHidePassword: "Hide",
      authShowPasswordAria: "Show password",
      authHidePasswordAria: "Hide password",
      authRememberMe: "Remember me on this device",
      authSignInBtn: "Sign In",
      authSignUpBtn: "Create Account & Start",
      authOr: "or",
      authGuestBtn: "Continue as Guest",
      authLocalNote: "Accounts in this edition stay local to your browser and are never sent to a server; passwords are stored only as salted SHA-256 hashes.",
      pwDefaultHint: "Use at least 8 characters—mix uppercase, lowercase, numbers, and symbols.",
      pwStrengthPrefix: "Password strength: {label}. ",
      pwStrengthGood: "Great—fill in the remaining fields.",
      pwStrengthImprove: "Add length, uppercase/lowercase letters, digits, and symbols.",
      pwLabels: ["Very Weak", "Weak", "Fair", "Strong", "Very Strong"],
      valCompanyShort: "Please enter a company name (at least 2 characters).",
      valUserShort: "Please enter your name (at least 2 characters).",
      valInvalidEmail: "Please enter a valid email address, e.g. name@company.com.",
      valPasswordShort: "Password is too short: use at least 8 characters.",
      valPasswordMismatch: "Passwords do not match. Please re-enter them.",
      valPasswordRequired: "Please enter your password.",
      errAccountExists: "An account with this email already exists on this device. Sign in instead.",
      errSaveAccount: "Could not save account locally. Check browser storage and try again.",
      errSignUpGeneric: "Something went wrong while creating the account. Please try again.",
      errAccountNotFound: "No account found for this email on this device. Create a new account or continue as guest.",
      errWrongPassword: "Incorrect password. Please check it and try again.",
      errSignInGeneric: "Something went wrong while signing in. Please try again.",
      toastSignUpOk: "Company account created! Welcome to Smart Shipping Analyzer.",
      toastSignInOk: "Welcome back, {user}!",
      toastGuestWelcome: "Welcome! Feel free to explore as a guest.",
      toastSignedOut: "Signed out. See you soon!",

      /* Avatar Speech */
      avatarIdle: "Hi! I'm {name}, {company}'s data analyst. Upload a shipping file and I'll analyze it right away.",
      avatarFile: "File ready! Confirm the worksheet if needed, then click \"Run Analysis\" and I'll handle the rest.",
      avatarAnalyzing: "Analyzing now… reviewing shipments and customers to build KPIs and charts.",
      avatarResults: "Analysis complete! Explore KPIs, charts, and the customer table—click any row for full details.",
      avatarError: "Hit a small snag. Check the alert message and try again.",
      avatarWelcomeUser: "Welcome back, {user}! I'm {name}, ready to analyze {company}'s data.",
      avatarWelcomeGuest: "Welcome as a guest! Explore freely and upload any shipping sheet to see instant analytics.",
      avatarTips: [
        "Tip: Try \"Smart Clustering\" to automatically uncover customer groups using K-Means.",
        "Tip: Search any value in the results table and click column headers to sort.",
        "Tip: Personalize brand colors, logo, and my chest & cap badges under Customization.",
        "Tip: Filter the results table before exporting to Excel or CSV to download only what you need.",
        "Tip: Track dormant accounts in \"Customer Activity\" before they churn."
      ],

      /* Onboarding Tour */
      tourStepCounter: "Step {current} of {total}",
      tourSkip: "Skip Tour",
      tourBack: "Back",
      tourNext: "Next",
      tourFinish: "Start Analysis",
      tourSteps: [
        { view: "dashboard", targetId: "featureBanner", title: "Welcome to Smart Shipping Analyzer",
          text: "I'm {name}, your data analyst. In under a minute, I'll show you how to turn any shipping file into clear decisions." },
        { view: "analysis", targetId: "modePanel", title: "1) Choose an Analysis Mode",
          text: "Start by picking a mode: Shipment Analysis, Customer Activity, Comprehensive Analysis, or Smart K-Means Clustering." },
        { view: "analysis", targetId: "uploadPanel", title: "2) Upload Any Excel or CSV File",
          text: "Drag and drop your file here or click to browse. Our smart parser detects headers and columns automatically even if names or order vary." },
        { view: "results", targetId: "resultsPanel", title: "3) KPIs, Charts & Interactive Table",
          text: "Review performance metrics, interactive charts, and a searchable, sortable customer table. Click any row for full details." },
        { view: "settings", targetId: "settingsPanel", title: "4) Customize Your Brand",
          text: "Change the company name, colors, logo, and my name and badges to match your identity. Everything saves locally to your account." },
        { view: "history", targetId: "historyPanel", title: "5) Run History & Branded Export",
          text: "History stores metadata only about each run, and from Results you can export styled Excel or CSV reports with your branding." },
        { view: "analysis", targetId: "dropZone", title: "Ready? Start Analyzing",
          text: "That's it! Upload your first file now to begin. You can replay this walkthrough anytime from \"Guided Tour\" in the sidebar." }
      ]
    }
  };

  /* Contextual Hover Tooltips ("What is this / What does it do") in AR & EN */
  const TOOLTIPS = {
    ar: {
      nav_dashboard: { title: "لوحة التحكم", desc: "نظرة عامة سريعة على آخر تحليل، أحدث العمليات، واختصارات البدء السريع." },
      nav_analysis: { title: "مساحة التحليل", desc: "اختر وضع التحليل المناسب وارفع ملف Excel أو CSV لبدء معالجة بياناتك." },
      nav_mode_shipment: { title: "تحليل الشحنات", desc: "يحسب أحجام الشحنات والأوزان ويصنّف العملاء ويتتبع الحركة الشهرية." },
      nav_mode_activity: { title: "نشاط العملاء", desc: "يكشف العملاء النشطين والخاملين بناءً على حداثة وتكرار تعاملاتهم." },
      nav_mode_comprehensive: { title: "التحليل الشامل", desc: "يدمج الشحنات والنشاط معًا لتقديم تقييم متكامل لقيمة كل عميل." },
      nav_mode_smart: { title: "التقسيم الذكي (K-Means)", desc: "يقسّم العملاء تلقائيًا إلى شرائح متشابهة مع قياس جودة التقسيم." },
      nav_results: { title: "عرض النتائج", desc: "يعرض مؤشرات الأداء والرسوم البيانية وجدول العملاء مع البحث والتصدير." },
      nav_history: { title: "سجل العمليات", desc: "يعرض سجل التحليلات السابقة (بيانات وصفية فقط دون حفظ محتوى الملفات)." },
      nav_settings: { title: "تخصيص الهوية", desc: "غيّر اسم الشركة والألوان والشعار وشارات الشخصية المساعدة." },
      nav_tour: { title: "جولة تعريفية", desc: "تشغيل الدليل التفاعلي خطوة بخطوة للتعرف على أقسام المنصة." },
      nav_signout: { title: "تسجيل الخروج", desc: "إنهاء الجلسة الحالية والعودة بأمان إلى شاشة تسجيل الدخول." },
      health_status: { title: "حالة الخادم", desc: "يوضح جاهزية خادم التحليل لاستقبال الملفات ومعالجتها الآن." },
      top_lang: { title: "تبديل اللغة", desc: "التبديل الفوري بين العربية (RTL) والإنجليزية (LTR) لجميع عناصر الواجهة." },
      top_theme: { title: "تبديل المظهر", desc: "التبديل بين الوضع الفاتح والوضع الداكن المريح للعين مع حفظ اختيارك." },
      top_search: { title: "بحث سريع في النتائج", desc: "ينقلك مباشرة إلى خانة البحث داخل جدول نتائج التحليل." },
      top_notify: { title: "حالة الاتصال والتنبيهات", desc: "يعرض حالة خادم التحليل الحالية في إشعار سريع." },
      top_settings: { title: "إعدادات التخصيص", desc: "يفتح أو يغلق لوحة تخصيص هوية الشركة والشخصية." },
      top_user: { title: "حساب الجلسة الحالي", desc: "يعرض اسم المستخدم والشركة النشطة حاليًا في هذا المتصفح." },
      banner_start: { title: "ابدأ التحليل الآن", desc: "ينقلك إلى شاشة اختيار الوضع ورفع ملف البيانات فورًا." },
      banner_tour: { title: "ابدأ الجولة التفاعلية", desc: "دليل مرئي سريع يشرح لك كل قسم في أقل من دقيقة." },
      banner_avatar: { title: "مساعد البيانات الذكي", desc: "انقر لعرض نصيحة عملية جديدة تساعدك في تحليل بيانات الشحن." },
      quick_start: { title: "تحليل جديد", desc: "انتقل مباشرة لرفع ملف إكسل أو CSV وتشغيل تحليل جديد." },
      quick_customize: { title: "تخصيص الهوية", desc: "اضبط اسم شركتك وألوانها وشعارها وشارات الشخصية." },
      quick_tour: { title: "إعادة الجولة", desc: "أعد تشغيل الجولة التعريفية التفاعلية في أي وقت." },
      view_all_history: { title: "السجل الكامل", desc: "يعرض جدول كل عمليات التحليل المسجلة مع تفاصيلها الوصفية." },
      checklist_dismiss: { title: "إخفاء قائمة البداية", desc: "يخفي بطاقة الخطوات الأولى من لوحة التحكم لحسابك الحالي." },
      drop_zone: { title: "منطقة رفع الملفات", desc: "اسحب ملف Excel أو CSV وأفلته هنا، أو انقر لاختياره من جهازك." },
      sheet_select: { title: "اختيار ورقة العمل", desc: "حدد ورقة العمل المراد تحليلها داخل ملف الإكسل متعدد الأوراق." },
      analyze_btn: { title: "بدء التحليل", desc: "يرسل الملف المختار للتحليل الفوري وبناء المؤشرات والرسوم والجدول." },
      clear_btn: { title: "مسح الاختيار", desc: "يزيل الملف المختار والنتائج الحالية للبدء من جديد." },
      search_input: { title: "تصفية الجدول", desc: "ابحث فورًا باسم العميل أو التصنيف أو أي قيمة داخل النتائج." },
      export_excel: { title: "تصدير تقرير Excel", desc: "ينزّل ملف .xlsx منسقًا بهوية شركتك وألوانها للنتائج الظاهرة." },
      export_csv: { title: "تصدير ملف CSV", desc: "ينزّل جدول النتائج المصفّى بصيغة CSV متوافقة مع إكسل." },
      prev_page: { title: "الصفحة السابقة", desc: "يعرض الدفعة السابقة من سجلات جدول النتائج." },
      next_page: { title: "الصفحة التالية", desc: "يعرض الدفعة التالية من سجلات جدول النتائج." },
      accessory_select: { title: "شارة الإكسسوار المثبّتة", desc: "تثبّت شارة الإكسسوار مباشرة على سترة الشخصية في كل الشاشات." },
      cap_icon_select: { title: "شارة أيقونة القبعة", desc: "تثبّت شعار الشحن المختار على مقدمة قبعة الشخصية ثلاثية الأبعاد." },
      export_settings: { title: "تصدير الإعدادات", desc: "يحفظ ألوان وهوية شركتك في ملف JSON لمشاركته مع فريقك." },
      import_settings: { title: "استيراد الإعدادات", desc: "يطبق ملف إعدادات JSON مُصدَّر مسبقًا بنقرة واحدة." },
      reset_settings: { title: "استعادة الافتراضي", desc: "يعيد الألوان والشعار واسم الشخصية إلى الإعدادات الأصلية." },
      remove_logo: { title: "إزالة الشعار", desc: "يزيل صورة شعار الشركة ويعود لأيقونة المنصة الافتراضية." }
    },
    en: {
      nav_dashboard: { title: "Dashboard", desc: "Quick overview of your latest run KPIs, recent activity, and shortcuts." },
      nav_analysis: { title: "Analysis Workspace", desc: "Select an analysis mode and upload an Excel or CSV file to process." },
      nav_mode_shipment: { title: "Shipment Analysis", desc: "Ranks customers by shipment volume & weight and tracks monthly trends." },
      nav_mode_activity: { title: "Customer Activity", desc: "Identifies active and dormant accounts based on recency and frequency." },
      nav_mode_comprehensive: { title: "Comprehensive Analysis", desc: "Combines shipments and activity metrics into a single customer score." },
      nav_mode_smart: { title: "Smart Clustering (K-Means)", desc: "Automatically segments customers into behavioral clusters with quality scoring." },
      nav_results: { title: "Results View", desc: "Inspect KPIs, interactive charts, and a searchable, sortable customer table." },
      nav_history: { title: "Run History", desc: "Review past analysis metadata without ever storing your file contents." },
      nav_settings: { title: "Brand Customization", desc: "Customize company name, colors, logo, and specialist pin badges." },
      nav_tour: { title: "Guided Tour", desc: "Launch the interactive step-by-step walkthrough of the workspace." },
      nav_signout: { title: "Sign Out", desc: "End the current session and return safely to the sign-in screen." },
      health_status: { title: "Server Status", desc: "Shows whether the analytics engine is online and ready to process files." },
      top_lang: { title: "Switch Language", desc: "Toggle instantly between Arabic (RTL) and English (LTR) across the entire app." },
      top_theme: { title: "Toggle Theme", desc: "Switch smoothly between Light Mode and Dark Mode (saved automatically)." },
      top_search: { title: "Quick Results Search", desc: "Jumps directly to the search filter inside your analysis results table." },
      top_notify: { title: "Connection Status", desc: "Displays the current analytics server status in a quick notification." },
      top_settings: { title: "Customization Panel", desc: "Open or close company branding and specialist customization settings." },
      top_user: { title: "Active Workspace Account", desc: "Shows the signed-in user and company profile active in this browser." },
      banner_start: { title: "Start Analyzing", desc: "Opens the Analysis view to pick a mode and upload your spreadsheet." },
      banner_tour: { title: "Interactive Tour", desc: "Take a quick guided walkthrough of every section in under a minute." },
      banner_avatar: { title: "Data Specialist", desc: "Click to get a practical analytics tip tailored to shipping workflows." },
      quick_start: { title: "New Analysis", desc: "Go directly to upload an Excel or CSV spreadsheet and run analysis." },
      quick_customize: { title: "Customize Branding", desc: "Configure your company name, palette, logo, and specialist badges." },
      quick_tour: { title: "Replay Tour", desc: "Restart the interactive onboarding walkthrough anytime." },
      view_all_history: { title: "Full History", desc: "Opens the complete log of recorded analysis runs and metadata." },
      checklist_dismiss: { title: "Hide Checklist", desc: "Dismisses the getting-started card from your dashboard." },
      drop_zone: { title: "Spreadsheet Dropzone", desc: "Drag and drop an Excel (.xlsx/.xls/.xlsm) or CSV file, or click to browse." },
      sheet_select: { title: "Worksheet Selector", desc: "Pick which sheet inside a multi-sheet Excel workbook to analyze." },
      analyze_btn: { title: "Run Analysis", desc: "Processes your uploaded file to generate KPIs, charts, and customer rows." },
      clear_btn: { title: "Clear Selection", desc: "Clears the currently selected file and results so you can start fresh." },
      search_input: { title: "Filter Results", desc: "Filter the table live by customer name, tier, or any cell value." },
      export_excel: { title: "Export Excel Report", desc: "Downloads a styled .xlsx workbook branded with your company name and colors." },
      export_csv: { title: "Export CSV", desc: "Downloads the filtered results table as a UTF-8 CSV file." },
      prev_page: { title: "Previous Page", desc: "View the previous page of customer records." },
      next_page: { title: "Next Page", desc: "View the next page of customer records." },
      accessory_select: { title: "Vest Accessory Pin", desc: "Pins your selected accessory badge directly onto the specialist's vest chest." },
      cap_icon_select: { title: "Cap Emblem", desc: "Mounts your chosen logistics emblem onto the front of the 3D cap." },
      export_settings: { title: "Export JSON", desc: "Download your company branding settings as JSON to share with teammates." },
      import_settings: { title: "Import JSON", desc: "Apply a previously exported branding configuration file in one click." },
      reset_settings: { title: "Reset Defaults", desc: "Restore default brand colors, logo, and specialist appearance." },
      remove_logo: { title: "Remove Logo", desc: "Removes the uploaded company logo and restores the default brand mark." }
    }
  };

  let currentLang = "ar";
  try {
    const saved = window.localStorage.getItem(LANG_STORAGE_KEY);
    if (saved === "ar" || saved === "en") currentLang = saved;
  } catch (err) {
    currentLang = "ar";
  }

  function formatTemplate(str, vars) {
    if (!vars || typeof str !== "string") return str;
    return str.replace(/\{(\w+)\}/g, function (_m, key) {
      return vars[key] !== undefined && vars[key] !== null ? String(vars[key]) : "";
    });
  }

  function t(key, vars) {
    const pack = DICT[currentLang] || DICT.ar;
    const val = Object.prototype.hasOwnProperty.call(pack, key) ? pack[key] : (DICT.ar[key] || key);
    return typeof val === "string" ? formatTemplate(val, vars) : val;
  }

  function tooltip(key) {
    const pack = TOOLTIPS[currentLang] || TOOLTIPS.ar;
    return pack[key] || TOOLTIPS.ar[key] || null;
  }

  function toLocalizedDigits(num) {
    const str = String(num);
    if (currentLang !== "ar") return str;
    const arabicDigits = "٠١٢٣٤٥٦٧٨٩";
    return str.replace(/\d/g, function (d) { return arabicDigits[Number(d)]; });
  }

  function applyDomTranslations() {
    const isAr = currentLang === "ar";
    document.documentElement.lang = isAr ? "ar" : "en";
    document.documentElement.dir = isAr ? "rtl" : "ltr";

    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute("content", t("metaDescription"));

    document.querySelectorAll("[data-i18n]").forEach(function (el) {
      const key = el.getAttribute("data-i18n");
      if (!key) return;
      const val = t(key);
      if (typeof val === "string") el.textContent = val;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-placeholder");
      if (!key) return;
      const val = t(key);
      if (typeof val === "string") el.setAttribute("placeholder", val);
    });

    document.querySelectorAll("[data-i18n-aria]").forEach(function (el) {
      const key = el.getAttribute("data-i18n-aria");
      if (!key) return;
      const val = t(key);
      if (typeof val === "string") el.setAttribute("aria-label", val);
    });

    /* Sync language switcher button labels across header and auth overlay */
    document.querySelectorAll("[data-lang-toggle]").forEach(function (btn) {
      const arSpan = btn.querySelector('[data-lang-pill="ar"]');
      const enSpan = btn.querySelector('[data-lang-pill="en"]');
      if (arSpan) arSpan.classList.toggle("active", isAr);
      if (enSpan) enSpan.classList.toggle("active", !isAr);
      btn.setAttribute("aria-label", t("langToggleAria"));
    });
  }

  function setLang(lang) {
    if (lang !== "ar" && lang !== "en") return;
    currentLang = lang;
    try {
      window.localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch (err) { /* ignore storage quota errors */ }
    applyDomTranslations();
  }

  function getLang() {
    return currentLang;
  }

  function isRtl() {
    return currentLang === "ar";
  }

  function modeLabel(mode) {
    return t("mode_" + mode) || mode;
  }

  function viewTitle(view) {
    return t("view_" + view) || t("view_dashboard");
  }

  window.SmartShippingI18n = {
    LANG_STORAGE_KEY: LANG_STORAGE_KEY,
    getLang: getLang,
    setLang: setLang,
    isRtl: isRtl,
    t: t,
    tooltip: tooltip,
    toLocalizedDigits: toLocalizedDigits,
    modeLabel: modeLabel,
    viewTitle: viewTitle,
    applyDomTranslations: applyDomTranslations,
    tourSteps: function () { return (DICT[currentLang] || DICT.ar).tourSteps; },
    avatarTips: function () { return (DICT[currentLang] || DICT.ar).avatarTips; },
    pwLabels: function () { return (DICT[currentLang] || DICT.ar).pwLabels; }
  };
})();
