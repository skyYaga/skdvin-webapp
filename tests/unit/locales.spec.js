import { describe, it, expect } from "vitest";
import de from "@/locales/de.json";
import en from "@/locales/en.json";

const flatten = (obj, prefix = "") =>
  Object.entries(obj).flatMap(([k, v]) =>
    v !== null && typeof v === "object"
      ? flatten(v, `${prefix}${k}.`)
      : [[`${prefix}${k}`, v]],
  );

const params = (s) =>
  [...String(s).matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("locales", () => {
  const deMap = Object.fromEntries(flatten(de));
  const enMap = Object.fromEntries(flatten(en));

  it("de and en have the same keys", () => {
    expect(Object.keys(enMap).sort()).toEqual(Object.keys(deMap).sort());
  });

  it("no message is empty", () => {
    const empty = [...flatten(de), ...flatten(en)]
      .filter(([, v]) => v === "")
      .map(([k]) => k);
    expect(empty).toEqual([]);
  });

  it("placeholders match between de and en", () => {
    const mismatched = Object.keys(deMap).filter(
      (k) => k in enMap && params(deMap[k]).join() !== params(enMap[k]).join(),
    );
    expect(mismatched).toEqual([]);
  });
});
