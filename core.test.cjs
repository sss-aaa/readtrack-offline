const test = require("node:test");
const assert = require("node:assert/strict");
const core = require("./core.js");
const book = { id: "one", title: "A book", author: "A writer", pages: 200, read: 50 };

test("validates and trims book details", () => {
  assert.deepEqual(core.validateBook({ ...book, title: "  A book  " }),
    { title: "A book", author: "A writer", pages: 200, read: 50 });
});
test("rejects invalid page counts and titles", () => {
  for (const change of [{ title: "" }, { pages: 0 }, { read: -1 }, { read: 201 }, { pages: 1.5 }]) {
    assert.throws(() => core.validateBook({ ...book, ...change }));
  }
});
test("calculates reading status and progress", () => {
  assert.equal(core.status({ ...book, read: 0 }), "planned");
  assert.equal(core.status(book), "reading");
  assert.equal(core.status({ ...book, read: 200 }), "finished");
  assert.equal(core.percent(book), 25);
});
test("summarizes a library", () => {
  assert.deepEqual(core.stats([book, { ...book, read: 200 }]), { total: 2, finished: 1, pagesRead: 250 });
  assert.deepEqual(core.stats([]), { total: 0, finished: 0, pagesRead: 0 });
});
test("round trips backups and rejects malformed records", () => {
  assert.deepEqual(core.parseBackup(core.makeBackup([book])), [book]);
  assert.throws(() => core.parseBackup("{"));
  assert.throws(() => core.parseBackup(JSON.stringify({ version: 2, books: [] })));
  assert.throws(() => core.parseBackup(core.makeBackup([book, book])));
  assert.throws(() => core.parseBackup(core.makeBackup([{ ...book, read: 999 }])));
});
