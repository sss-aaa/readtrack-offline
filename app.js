/* Browser interface for ReadTrack Offline. No external services are used. */
(function () {
  "use strict";
  const core = globalThis.ReadTrackCore;
  const el = id => document.getElementById(id);
  const words = {
    ar: {
      tagline: "سجل القراءة الشخصي", eyebrow: "مكتبتك الخاصة", heading: "تابع رحلتك مع الكتب",
      description: "سجّل كتبك وتقدمك في القراءة. تعمل المكتبة محليًا على جهازك.",
      formHeading: "إضافة كتاب", editHeading: "تعديل الكتاب", titleLabel: "عنوان الكتاب",
      authorLabel: "المؤلف (اختياري)", pagesLabel: "عدد الصفحات", readLabel: "الصفحات المقروءة",
      save: "إضافة إلى المكتبة", update: "حفظ التعديل", cancel: "إلغاء",
      libraryHeading: "مكتبتي", all: "كل الكتب", planned: "لم يبدأ", reading: "قيد القراءة",
      finished: "مكتمل", total: "الكتب", pagesRead: "صفحات مقروءة", empty: "لا توجد كتب في هذه القائمة بعد.",
      edit: "تعديل", remove: "حذف", advance: "+ صفحة", confirmRemove: "هل تريد حذف هذا الكتاب؟",
      backupHeading: "النسخ الاحتياطي", backupText: "صدّر نسخة من مكتبتك أو استعدها من ملف JSON. الاستعادة تستبدل المكتبة الحالية.",
      export: "تصدير", import: "استيراد", confirmImport: "هل تريد استبدال مكتبتك بالنسخة المستوردة؟",
      invalid: "تحقق من البيانات، ويجب ألا تتجاوز الصفحات المقروءة عدد الصفحات.",
      imported: "تم استيراد المكتبة.", badFile: "ملف النسخ الاحتياطي غير صالح.",
      saved: "تم الحفظ.", removed: "تم حذف الكتاب.", storageError: "تعذر حفظ البيانات على الجهاز. صدّر نسخة احتياطية.",
      filter: "تصفية الكتب", stats: "إحصاءات القراءة", page: "صفحة"
    },
    en: {
      tagline: "Personal reading journal", eyebrow: "Your private library", heading: "Track your reading journey",
      description: "Keep track of books and reading progress. Your library stays on this device.",
      formHeading: "Add a book", editHeading: "Edit book", titleLabel: "Book title",
      authorLabel: "Author (optional)", pagesLabel: "Total pages", readLabel: "Pages read",
      save: "Add to library", update: "Save changes", cancel: "Cancel",
      libraryHeading: "My library", all: "All books", planned: "Not started", reading: "Reading",
      finished: "Finished", total: "Books", pagesRead: "Pages read", empty: "No books in this list yet.",
      edit: "Edit", remove: "Delete", advance: "+ Page", confirmRemove: "Delete this book?",
      backupHeading: "Backup", backupText: "Export your library or restore it from a JSON file. Restoring replaces the current library.",
      export: "Export", import: "Import", confirmImport: "Replace your library with the imported backup?",
      invalid: "Check the values. Pages read cannot exceed total pages.",
      imported: "Library imported.", badFile: "The backup file is invalid.",
      saved: "Saved.", removed: "Book deleted.", storageError: "Could not save on this device. Export a backup.",
      filter: "Filter books", stats: "Reading statistics", page: "pages"
    }
  };
  const storageKey = "readtrack-offline-v1";
  const languageKey = "readtrack-language-v1";
  let lang = "ar", books = [], editing = null;
  try {
    lang = localStorage.getItem(languageKey) === "en" ? "en" : "ar";
    const saved = localStorage.getItem(storageKey);
    if (saved) books = core.parseBackup(saved);
  } catch (_) { /* Start with an empty in-memory library if storage is unavailable. */ }
  const t = key => words[lang][key] || key;
  function notice(key) { el("notice").textContent = t(key); }
  function persist() {
    try { localStorage.setItem(storageKey, core.makeBackup(books)); return true; }
    catch (_) { notice("storageError"); return false; }
  }
  function makeId() {
    return globalThis.crypto && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID() : Date.now().toString(36) + "-" + Math.random().toString(36).slice(2);
  }
  function node(tag, className, value) {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (value !== undefined) n.textContent = value;
    return n;
  }
  function resetForm() {
    editing = null;
    el("bookForm").reset();
    el("cancel").hidden = true;
    el("formHeading").textContent = t("formHeading");
    el("save").textContent = t("save");
  }
  function editBook(book) {
    editing = book.id;
    el("title").value = book.title;
    el("author").value = book.author;
    el("pages").value = book.pages;
    el("read").value = book.read;
    el("cancel").hidden = false;
    el("formHeading").textContent = t("editHeading");
    el("save").textContent = t("update");
    el("title").focus();
  }
  function action(label, callback) {
    const b = node("button", "", t(label));
    b.type = "button";
    b.addEventListener("click", callback);
    return b;
  }
  function render() {
    const s = core.stats(books);
    el("stats").replaceChildren();
    [["total", s.total], ["finished", s.finished], ["pagesRead", s.pagesRead]].forEach(([label, value]) => {
      const card = node("div", "stat");
      card.append(node("strong", "", new Intl.NumberFormat(lang).format(value)), node("span", "", t(label)));
      el("stats").append(card);
    });
    const list = el("books"), filter = el("filter").value || "all";
    list.replaceChildren();
    const shown = books.filter(b => filter === "all" || core.status(b) === filter);
    if (!shown.length) list.append(node("p", "empty", t("empty")));
    shown.forEach(book => {
      const card = node("article", "book");
      card.append(node("h3", "", book.title));
      if (book.author) card.append(node("p", "", book.author));
      const pct = core.percent(book);
      card.append(node("p", "", t(core.status(book)) + " · " + book.read + " / " + book.pages + " " + t("page") + " · " + pct + "%"));
      const track = node("div", "track"), fill = node("div", "fill");
      track.setAttribute("role", "progressbar");
      track.setAttribute("aria-label", book.title);
      track.setAttribute("aria-valuenow", String(pct));
      track.setAttribute("aria-valuemin", "0");
      track.setAttribute("aria-valuemax", "100");
      fill.style.width = pct + "%";
      track.append(fill);
      card.append(track);
      const actions = node("div", "actions");
      if (book.read < book.pages) actions.append(action("advance", () => {
        book.read += 1;
        if (editing === book.id) el("read").value = book.read;
        if (persist()) notice("saved");
        render();
      }));
      actions.append(action("edit", () => editBook(book)));
      actions.append(action("remove", () => {
        if (!confirm(t("confirmRemove"))) return;
        books = books.filter(b => b.id !== book.id);
        if (editing === book.id) resetForm();
        if (persist()) notice("removed");
        render();
      }));
      card.append(actions);
      list.append(card);
    });
  }
  function localize() {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    ["tagline", "eyebrow", "heading", "description", "titleLabel", "authorLabel", "pagesLabel",
      "readLabel", "cancel", "libraryHeading", "backupHeading", "backupText", "export", "import"]
      .forEach(k => { el(k).textContent = t(k); });
    el("formHeading").textContent = t(editing ? "editHeading" : "formHeading");
    el("save").textContent = t(editing ? "update" : "save");
    el("language").textContent = lang === "ar" ? "English" : "العربية";
    el("filter").setAttribute("aria-label", t("filter"));
    el("stats").setAttribute("aria-label", t("stats"));
    const selected = el("filter").value || "all";
    el("filter").replaceChildren();
    ["all", "planned", "reading", "finished"].forEach(k => {
      const o = node("option", "", t(k));
      o.value = k;
      el("filter").append(o);
    });
    el("filter").value = selected;
    el("notice").textContent = "";
    render();
  }
  el("language").addEventListener("click", () => {
    lang = lang === "ar" ? "en" : "ar";
    try { localStorage.setItem(languageKey, lang); } catch (_) {}
    localize();
  });
  el("bookForm").addEventListener("submit", event => {
    event.preventDefault();
    let book;
    try {
      book = core.validateBook({ title: el("title").value, author: el("author").value,
        pages: el("pages").value, read: el("read").value });
    } catch (_) { notice("invalid"); return; }
    if (editing) books = books.map(b => b.id === editing ? { id: editing, ...book } : b);
    else books.unshift({ id: makeId(), ...book });
    resetForm();
    if (persist()) notice("saved");
    render();
  });
  el("cancel").addEventListener("click", resetForm);
  el("filter").addEventListener("change", render);
  el("export").addEventListener("click", () => {
    const blob = new Blob([core.makeBackup(books)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "readtrack-backup.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  el("import").addEventListener("click", () => el("file").click());
  el("file").addEventListener("change", async () => {
    const file = el("file").files[0];
    if (!file) return;
    try {
      if (file.size > 10000000) throw new Error("Too large");
      const restored = core.parseBackup(await file.text());
      if (confirm(t("confirmImport"))) {
        books = restored;
        resetForm();
        if (persist()) notice("imported");
        render();
      }
    } catch (_) { notice("badFile"); }
    finally { el("file").value = ""; }
  });
  localize();
})();
