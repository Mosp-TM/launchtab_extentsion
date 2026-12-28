import { expect, test } from "bun:test";
import { parseShareProfile } from "../src/lib/shareProfile";

test("a backup made before the settings cleanup still imports", () => {
  const { data } = parseShareProfile({
    version: 1,
    tabs: [{ title: "GitHub", url: "https://github.com" }],
    settings: { theme: "dark", cardSize: 5, layoutPreset: "focus" },
  });
  expect(data?.tabs[0].url).toBe("https://github.com/");
  expect(data?.settings.theme).toBe("dark");
  expect(data?.settings).not.toHaveProperty("cardSize");
});

test("a file without shortcuts or settings is refused", () => {
  expect(parseShareProfile({ hello: 1 }).data).toBeNull();
});
