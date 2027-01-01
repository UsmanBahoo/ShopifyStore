const { test } = require("node:test");
const assert = require("node:assert/strict");
const { buildLiveThemeData } = require("../services/themeDataService");

const heroSchema = JSON.stringify({
  name: "Hero",
  settings: [{ id: "heading", default: "Default heading" }],
  blocks: [{ type: "heading", settings: [{ id: "text", default: "Default block heading" }] }],
});
const file = (path, content) => ({ path, content, updatedAt: new Date("2026-01-01") });
const baseFiles = (indexJson, settingsData = { current: { settings: {} } }) => [
  file("sections/hero.liquid", `<h1></h1>{% schema %}${heroSchema}{% endschema %}`),
  file("templates/index.json", JSON.stringify(indexJson)),
  file("config/settings_data.json", JSON.stringify(settingsData)),
  file("config/settings_schema.json", JSON.stringify([{ name: "Colors", settings: [{ id: "accent_color", default: "#111111" }] }])),
];

test("values equal to the schema defaults are not reported as edited", () => {
  const data = buildLiveThemeData(
    { _id: "t1", name: "T" },
    baseFiles({
      sections: { hero: { type: "hero", settings: { heading: "Default heading" }, blocks: { b: { type: "heading", settings: { text: "Default block heading" } } } } },
      order: ["hero"],
    }),
  );
  assert.deepEqual(data.sections.hero.changed, []);
  assert.deepEqual(data.sections.hero.blocks[0].changed, []);
  assert.deepEqual(data.settingsChanged, []);
});

test("edited section, block and theme settings are reported", () => {
  const data = buildLiveThemeData(
    { _id: "t1", name: "T" },
    baseFiles(
      { sections: { hero: { type: "hero", settings: { heading: "New" }, blocks: { b: { type: "heading", settings: { text: "New block" } } } } }, order: ["hero"] },
      { current: { settings: { accent_color: "#ff0000" } } },
    ),
  );
  assert.deepEqual(data.sections.hero.changed, ["heading"]);
  assert.deepEqual(data.sections.hero.blocks[0].changed, ["text"]);
  assert.equal(data.sections.hero.blocks[0].settings.text, "New block");
  assert.deepEqual(data.settingsChanged, ["accent_color"]);
  assert.equal(data.settings.accent_color, "#ff0000");
});

test("version changes when any file changes or is removed", () => {
  const files = baseFiles({ sections: {}, order: [] });
  const v1 = buildLiveThemeData({ _id: "t1" }, files).version;
  const edited = files.map((f, i) => (i === 1 ? { ...f, updatedAt: new Date("2026-02-02") } : f));
  assert.notEqual(buildLiveThemeData({ _id: "t1" }, edited).version, v1);
  assert.notEqual(buildLiveThemeData({ _id: "t1" }, files.slice(1)).version, v1);
});

test("broken JSON in a theme file does not throw", () => {
  const data = buildLiveThemeData({ _id: "t1" }, [file("templates/index.json", "{oops"), file("config/settings_data.json", "nope")]);
  assert.equal(data.published, true);
  assert.deepEqual(data.order, []);
});
