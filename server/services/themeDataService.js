/**
 * Turns the PUBLISHED theme's files into plain JSON that the client website
 * (React) can read: which sections exist, their settings, and - most important -
 * which values the admin has actually EDITED (differ from the theme's own
 * schema defaults). The client only overrides its built-in design with edited
 * values, so a freshly imported theme never wipes the client's own text.
 */

const SCHEMA_RE = /{%-?\s*schema\s*-?%}([\s\S]*?){%-?\s*endschema\s*-?%}/;

const DATA_FILES =
  /^(config\/(settings_data|settings_schema)\.json|templates\/index\.json|sections\/[^/]+\.liquid)$/;

function parseJson(text, fallback) {
  try {
    return JSON.parse(text);
  } catch {
    return fallback;
  }
}

function defaultsOf(settings) {
  const out = {};
  for (const setting of Array.isArray(settings) ? settings : []) {
    if (setting && setting.id && setting.default !== undefined) out[setting.id] = setting.default;
  }
  return out;
}

function sectionSchema(source) {
  const match = typeof source === "string" ? source.match(SCHEMA_RE) : null;
  const schema = match ? parseJson(match[1], null) : null;
  const blockDefaults = {};
  for (const block of schema?.blocks || []) {
    if (block?.type) blockDefaults[block.type] = defaultsOf(block.settings);
  }
  return { defaults: defaultsOf(schema?.settings), blockDefaults };
}

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/** keys of `values` that the admin changed compared with `defaults` */
function changedKeys(values = {}, defaults = {}) {
  return Object.keys(values).filter(
    (key) => values[key] !== undefined && values[key] !== null && !same(values[key], defaults[key]),
  );
}

function buildLiveThemeData(theme, fileList) {
  const files = Object.fromEntries(fileList.map((file) => [file.path, file.content]));

  const settingsData = parseJson(files["config/settings_data.json"] || "{}", {});
  const current =
    typeof settingsData.current === "string"
      ? settingsData.presets?.[settingsData.current] || {}
      : settingsData.current || {};
  const schemaGroups = parseJson(files["config/settings_schema.json"] || "[]", []);
  const settingDefaults = {};
  for (const group of Array.isArray(schemaGroups) ? schemaGroups : []) {
    Object.assign(settingDefaults, defaultsOf(group?.settings));
  }
  const settings = { ...settingDefaults, ...(current.settings || {}) };

  // Homepage structure: JSON template, or (older themes) settings_data sections.
  const template = parseJson(files["templates/index.json"] || "null", null);
  const rawSections =
    template?.sections && typeof template.sections === "object"
      ? template.sections
      : current.sections || {};
  const order = Array.isArray(template?.order) ? template.order : Object.keys(rawSections);

  const sections = {};
  for (const id of order) {
    const raw = rawSections[id];
    if (!raw || raw.disabled) continue;
    const type = raw.type || id;
    const { defaults, blockDefaults } = sectionSchema(files[`sections/${type}.liquid`]);
    // settings_data.json may also carry per-section overrides (older editor path)
    const values = { ...(current.sections?.[id]?.settings || {}), ...(raw.settings || {}) };
    const blockOrder = Array.isArray(raw.block_order) ? raw.block_order : Object.keys(raw.blocks || {});
    sections[id] = {
      id,
      type,
      settings: { ...defaults, ...values },
      changed: changedKeys(values, defaults),
      blocks: blockOrder
        .filter((blockId) => raw.blocks?.[blockId])
        .map((blockId) => {
          const block = raw.blocks[blockId];
          const blockValues = block.settings || {};
          const defaultsForBlock = blockDefaults[block.type] || {};
          return {
            id: blockId,
            type: block.type,
            settings: { ...defaultsForBlock, ...blockValues },
            changed: changedKeys(blockValues, defaultsForBlock),
          };
        }),
    };
  }

  const newest = fileList.reduce((max, file) => {
    const time = file.updatedAt ? new Date(file.updatedAt).getTime() : 0;
    return time > max ? time : max;
  }, 0);

  return {
    published: true,
    themeId: String(theme._id),
    name: theme.name,
    // changes whenever any theme file is saved, added or deleted
    version: `${newest}:${fileList.length}`,
    settings,
    settingsChanged: changedKeys(current.settings || {}, settingDefaults),
    order: order.filter((id) => sections[id]),
    sections,
  };
}

module.exports = { buildLiveThemeData, DATA_FILES };
