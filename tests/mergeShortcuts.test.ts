import { describe, expect, test } from "bun:test";
import {
  firstMerge,
  mergeShortcuts,
  sameShortcuts,
  type SyncedShortcut,
} from "../src/lib/account/mergeShortcuts";

const item = (id: string, change: Partial<SyncedShortcut> = {}) => ({
  id,
  title: id,
  url: `https://${id}.test/`,
  shortcut: "",
  open_in_new_window: false,
  ...change,
});
const [a, b, c, d] = ["a", "b", "c", "d"].map((id) => item(id));
const ids = (list: SyncedShortcut[]) => list.map((s) => s.id).join("");

describe("merging after both sides had the same list", () => {
  const base = [a, b, c];

  test("nothing changed", () => {
    expect(mergeShortcuts(base, base, base)).toEqual(base);
  });

  test("a shortcut added on each side: both stay", () => {
    expect(ids(mergeShortcuts(base, [a, b, c, d], [a, b, c, item("e")]))).toBe(
      "abced",
    );
  });

  test("a removed shortcut stays removed, whoever removed it", () => {
    expect(ids(mergeShortcuts(base, [a, c], base))).toBe("ac");
    expect(ids(mergeShortcuts(base, base, [a, c]))).toBe("ac");
    expect(ids(mergeShortcuts(base, [a, b], [b, c]))).toBe("b");
  });

  test("edits of different shortcuts both stay", () => {
    const mine = item("a", { title: "mine" });
    const theirs = item("b", { title: "theirs" });
    expect(mergeShortcuts(base, [mine, b, c], [a, theirs, c])).toEqual([
      mine,
      theirs,
      c,
    ]);
  });

  test("the same shortcut edited on both sides: this browser's stays", () => {
    const mine = item("a", { title: "mine" });
    const theirs = item("a", { title: "theirs" });
    expect(mergeShortcuts(base, [mine, b, c], [theirs, b, c])[0]).toEqual(mine);
  });

  test("an edit is not lost when the other side removed the shortcut", () => {
    const edited = item("a", { title: "new" });
    expect(ids(mergeShortcuts(base, [edited, b, c], [b, c]))).toContain("a");
    expect(ids(mergeShortcuts(base, [b, c], [edited, b, c]))).toContain("a");
  });

  test("a new order is taken from the side that moved something", () => {
    expect(ids(mergeShortcuts(base, [c, a, b], base))).toBe("cab");
    expect(ids(mergeShortcuts(base, base, [c, a, b]))).toBe("cab");
    expect(ids(mergeShortcuts(base, [c, a, b], [a, b, c, d]))).toBe("cabd");
  });

  test("everything removed here", () => {
    expect(mergeShortcuts(base, [], base)).toEqual([]);
  });
});

describe("signing in for the first time in this browser", () => {
  const isDefault = (s: SyncedShortcut) => s.id === "b";

  test("an empty account takes what is here, starting shortcuts too", () => {
    expect(firstMerge([a, b], [], 0, isDefault)).toEqual([a, b]);
  });

  test("nothing is lost, and the same address is not there twice", () => {
    const sameAddress = item("x", { url: "https://a.test" });
    expect(ids(firstMerge([sameAddress, c], [a, d], 3, isDefault))).toBe("adc");
  });

  test("starting shortcuts do not come back to an account without them", () => {
    expect(ids(firstMerge([a, b], [c], 3, isDefault))).toBe("ca");
    expect(ids(firstMerge([b], [], 3, isDefault))).toBe("");
  });
});

test("lists are the same only with the same order and contents", () => {
  expect(sameShortcuts([a, b], [{ ...a }, { ...b }])).toBe(true);
  expect(sameShortcuts([a, b], [b, a])).toBe(false);
  expect(sameShortcuts([a], [item("a", { shortcut: "k" })])).toBe(false);
});
