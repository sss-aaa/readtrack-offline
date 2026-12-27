/* Pure reading-journal operations, shared by the browser and Node tests. */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.ReadTrackCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";
  function validateBook(input) {
    if (!input || typeof input !== "object") throw new Error("Invalid book");
    const title = typeof input.title === "string" ? input.title.trim() : "";
    const author = typeof input.author === "string" ? input.author.trim() : "";
    const pages = Number(input.pages), read = Number(input.read);
    if (!title || title.length > 160 || author.length > 120 ||
        !Number.isInteger(pages) || pages < 1 || pages > 100000 ||
        !Number.isInteger(read) || read < 0 || read > pages) {
      throw new Error("Invalid book");
    }
    return { title, author, pages, read };
  }
  function status(book) {
    return book.read === book.pages ? "finished" : book.read === 0 ? "planned" : "reading";
  }
  function percent(book) { return Math.round(book.read / book.pages * 100); }
  function stats(books) {
    return {
      total: books.length,
      finished: books.filter(b => status(b) === "finished").length,
      pagesRead: books.reduce((sum, b) => sum + b.read, 0)
    };
  }
  function parseBackup(text) {
    const data = JSON.parse(text);
    if (!data || data.version !== 1 || !Array.isArray(data.books) || data.books.length > 10000) {
      throw new Error("Invalid backup");
    }
    const ids = new Set();
    return data.books.map(b => {
      if (!b || typeof b.id !== "string" || !b.id || ids.has(b.id)) throw new Error("Invalid ID");
      ids.add(b.id);
      return { id: b.id, ...validateBook(b) };
    });
  }
  function makeBackup(books) { return JSON.stringify({ version: 1, books }, null, 2); }
  return { validateBook, status, percent, stats, parseBackup, makeBackup };
});
