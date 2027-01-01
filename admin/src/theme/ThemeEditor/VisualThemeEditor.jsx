import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronRight,
  Eye,
  EyeOff,
  Layers,
  PanelBottom,
  PanelTop,
  Plus,
  Search,
  Settings2,
  Trash2,
} from "lucide-react";
import themeApi from "../../services/themeApi";

const SETTINGS_PATH = "config/settings_data.json";

function parseJson(content, filePath) {
  try {
    return JSON.parse(content);
  } catch {
    throw new Error(`${filePath} contains invalid JSON.`);
  }
}

function defaultSettings(schema = []) {
  return Object.fromEntries(
    schema
      .filter((setting) => setting.id && setting.default !== undefined)
      .map((setting) => [setting.id, setting.default]),
  );
}

function sectionReferences(source) {
  return [...source.matchAll(/{%\s*section\s+['"]([a-zA-Z0-9_-]+)['"]\s*%}/g)]
    .map((match) => match[1]);
}

function labelForPath(filePath) {
  const fileName = filePath.split("/").pop().replace(/\.(json|liquid)$/, "");
  if (fileName === "index") return "Home page";
  if (fileName.endsWith("-group")) {
    return fileName
      .replace(/-group$/, "")
      .replace(/-/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());
  }
  return fileName.replace(/-/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function makeSectionId(type, sections) {
  let suffix = 1;
  let id = type;
  while (sections[id]) {
    suffix += 1;
    id = `${type}_${suffix}`;
  }
  return id;
}

function createSection(definition) {
  const preset = definition.presets?.[0];
  const blocks = {};
  const blockOrder = [];
  (preset?.blocks || []).forEach((block, index) => {
    const id = `block_${index + 1}`;
    blocks[id] = {
      ...block,
      settings: {
        ...defaultSettings(
          definition.blocks?.find((item) => item.type === block.type)?.settings,
        ),
        ...block.settings,
      },
    };
    blockOrder.push(id);
  });
  return {
    type: definition.type,
    settings: {
      ...defaultSettings(definition.settings),
      ...preset?.settings,
    },
    blocks,
    block_order: blockOrder,
  };
}

function makeBlock(blockDefinition, section) {
  const blockOrder = section.block_order || Object.keys(section.blocks || {});
  let suffix = blockOrder.length + 1;
  let id = `block_${suffix}`;
  while (section.blocks?.[id]) {
    suffix += 1;
    id = `block_${suffix}`;
  }
  return {
    id,
    block: {
      type: blockDefinition.type,
      settings: defaultSettings(blockDefinition.settings),
    },
  };
}

function SettingField({ setting, value, onChange, assetPaths }) {
  const settingType = setting.type || "text";
  const label = setting.label || setting.id;
  const inputClass =
    "mt-1 w-full rounded-md border border-slate-200 bg-white px-2.5 py-2 text-xs text-slate-800 outline-none focus:border-indigo-400";

  if (["paragraph", "header"].includes(settingType)) {
    return (
      <p className="text-[11px] leading-5 text-slate-500">
        {setting.content || label}
      </p>
    );
  }

  if (settingType === "checkbox") {
    return (
      <label className="flex items-center justify-between gap-3 text-xs text-slate-700">
        <span>{label}</span>
        <input
          type="checkbox"
          checked={Boolean(value)}
          onChange={(event) => onChange(event.target.checked)}
          className="h-4 w-4 accent-indigo-600"
        />
      </label>
    );
  }

  if (settingType === "select" || settingType === "radio") {
    return (
      <label className="block text-xs font-medium text-slate-700">
        {label}
        <select
          className={inputClass}
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
        >
          {(setting.options || []).map((option) => (
            <option key={option.value} value={option.value}>
              {option.label || option.value}
            </option>
          ))}
        </select>
      </label>
    );
  }

  if (
    ["textarea", "richtext", "inline_richtext", "html", "liquid"].includes(
      settingType,
    )
  ) {
    return (
      <label className="block text-xs font-medium text-slate-700">
        {label}
        <textarea
          className={`${inputClass} min-h-20 resize-y`}
          value={value ?? ""}
          onChange={(event) => onChange(event.target.value)}
        />
      </label>
    );
  }

  if (settingType === "range" || settingType === "number") {
    return (
      <label className="block text-xs font-medium text-slate-700">
        {label}
        <input
          type="number"
          className={inputClass}
          min={setting.min}
          max={setting.max}
          step={setting.step || 1}
          value={value ?? setting.min ?? 0}
          onChange={(event) =>
            onChange(event.target.value === "" ? "" : Number(event.target.value))
          }
        />
      </label>
    );
  }

  if (settingType === "color") {
    return (
      <label className="block text-xs font-medium text-slate-700">
        {label}
        <div className="mt-1 flex gap-2">
          <input
            type="color"
            aria-label={`${label} color`}
            value={/^#[0-9a-f]{6}$/i.test(value || "") ? value : "#ffffff"}
            onChange={(event) => onChange(event.target.value)}
            className="h-9 w-10 rounded border border-slate-200 p-1"
          />
          <input
            className={`${inputClass} mt-0`}
            value={value ?? ""}
            onChange={(event) => onChange(event.target.value)}
          />
        </div>
      </label>
    );
  }

  if (settingType === "image_picker") {
    return (
      <label className="block text-xs font-medium text-slate-700">
        {label}
        <select
          className={inputClass}
          value={assetPaths.includes(value) ? value : ""}
          onChange={(event) => onChange(event.target.value)}
        >
          <option value="">Choose theme asset</option>
          {assetPaths.map((filePath) => (
            <option key={filePath} value={filePath}>
              {filePath.replace(/^assets\//, "")}
            </option>
          ))}
        </select>
        <input
          className={inputClass}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          placeholder="Or paste an image URL"
        />
      </label>
    );
  }

  return (
    <label className="block text-xs font-medium text-slate-700">
      {label}
      <input
        type={settingType === "url" ? "url" : "text"}
        className={inputClass}
        value={
          typeof value === "string" || typeof value === "number"
            ? value
            : value == null
              ? ""
              : JSON.stringify(value)
        }
        onChange={(event) => onChange(event.target.value)}
      />
      {settingType === "image_picker" && (
        <span className="mt-1 block text-[10px] font-normal text-slate-400">
          Paste an image URL or asset path.
        </span>
      )}
    </label>
  );
}

function SettingsList({ settings, values, onChange, assetPaths }) {
  const fields = (settings || []).filter((setting) => setting.id || setting.type === "header");
  if (!fields.length) {
    return (
      <p className="text-xs leading-5 text-slate-500">
        This section has no editable settings.
      </p>
    );
  }
  return (
    <div className="space-y-4">
      {fields.map((setting, index) => (
        <SettingField
          key={setting.id || `${setting.type}-${index}`}
          setting={setting}
          value={values?.[setting.id] ?? setting.default}
          onChange={(value) => onChange(setting.id, value)}
          assetPaths={assetPaths}
        />
      ))}
    </div>
  );
}

function NavigationLinksEditor({ items = [], onChange }) {
  const updateItem = (index, key, value) => {
    onChange(items.map((item, itemIndex) =>
      itemIndex === index ? { ...item, [key]: value } : item,
    ));
  };

  const moveItem = (index, direction) => {
    const nextIndex = index + direction;
    if (nextIndex < 0 || nextIndex >= items.length) return;
    const nextItems = [...items];
    [nextItems[index], nextItems[nextIndex]] = [nextItems[nextIndex], nextItems[index]];
    onChange(nextItems);
  };

  return (
    <div className="mt-6 border-t border-slate-200 pt-4">
      <h3 className="mb-1 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
        Custom navigation links
      </h3>
      <p className="mb-3 text-[10px] leading-4 text-slate-500">
        Added links appear after the theme’s existing links. Clear an existing menu label above to hide it.
      </p>
      <div className="space-y-3">
        {items.map((item, index) => (
          <div key={`navigation-link-${index}`} className="rounded-md border border-slate-200 p-2">
            <label className="block text-[11px] font-medium text-slate-700">
              Label
              <input
                className="mt-1 w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-indigo-400"
                value={item.label || ""}
                onChange={(event) => updateItem(index, "label", event.target.value)}
                placeholder="Face"
              />
            </label>
            <label className="mt-2 block text-[11px] font-medium text-slate-700">
              Link
              <input
                type="url"
                className="mt-1 w-full rounded-md border border-slate-200 px-2 py-1.5 text-xs outline-none focus:border-indigo-400"
                value={item.url || ""}
                onChange={(event) => updateItem(index, "url", event.target.value)}
                placeholder="/collections/face"
              />
            </label>
            <div className="mt-2 flex justify-end gap-1">
              <button
                type="button"
                aria-label={`Move navigation link ${index + 1} up`}
                disabled={index === 0}
                onClick={() => moveItem(index, -1)}
                className="grid h-7 w-7 place-items-center rounded text-slate-400 hover:bg-slate-100 disabled:opacity-30"
              >
                <ArrowUp size={13} />
              </button>
              <button
                type="button"
                aria-label={`Move navigation link ${index + 1} down`}
                disabled={index === items.length - 1}
                onClick={() => moveItem(index, 1)}
                className="grid h-7 w-7 place-items-center rounded text-slate-400 hover:bg-slate-100 disabled:opacity-30"
              >
                <ArrowDown size={13} />
              </button>
              <button
                type="button"
                aria-label={`Remove navigation link ${index + 1}`}
                onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))}
                className="grid h-7 w-7 place-items-center rounded text-slate-400 hover:bg-rose-50 hover:text-rose-600"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...items, { label: "", url: "" }])}
        className="mt-3 flex w-full items-center justify-center gap-1 rounded-md border border-dashed border-slate-300 py-2 text-xs font-medium text-slate-600 hover:border-indigo-400 hover:text-indigo-700"
      >
        <Plus size={13} />
        Add menu item
      </button>
    </div>
  );
}

export default function VisualThemeEditor({
  themeId,
  files,
  renderPreview,
  onPreviewSectionChange,
  previewSectionHandlerRef,
  onDirtyChange,
  saveRef,
  onSaved,
  onSavingChange,
  previewPath,
  onPreviewChange,
}) {
  const [definitions, setDefinitions] = useState([]);
  const [targetPath, setTargetPath] = useState("");
  const [targetData, setTargetData] = useState(null);
  const [loadedTargetPath, setLoadedTargetPath] = useState("");
  const [savedData, setSavedData] = useState(null);
  const [sectionItems, setSectionItems] = useState([]);
  const [pageTemplateItems, setPageTemplateItems] = useState([]);
  const [selectedSectionId, setSelectedSectionId] = useState("");
  const [selectedBlockId, setSelectedBlockId] = useState("");
  const [selectedThemeGroup, setSelectedThemeGroup] = useState("");
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [settingsDataCreatedForTheme, setSettingsDataCreatedForTheme] =
    useState(null);

  const filePathKey = files
    .map((file) => file.path)
    .sort()
    .join("\0");
  const filePaths = useMemo(
    () => new Set(filePathKey ? filePathKey.split("\0") : []),
    [filePathKey],
  );
  const filePathList = useMemo(() => [...filePaths], [filePaths]);
  const hasSettingsDataFile =
    filePaths.has(SETTINGS_PATH) || settingsDataCreatedForTheme === themeId;
  const targets = useMemo(() => {
    const jsonTargets = filePathList
      .filter(
        (filePath) =>
          /^templates\/[^/]+\.json$/.test(filePath) ||
          /^sections\/[^/]+-group\.json$/.test(filePath),
      )
      .map((filePath) => ({
        path: filePath,
        kind: "json",
        label: labelForPath(filePath),
      }));
    const templateNames = new Set(
      jsonTargets
        .filter((target) => target.path.startsWith("templates/"))
        .map((target) => target.path.replace(/\.json$/, "")),
    );
    const legacyTargets = filePathList
      .filter(
        (filePath) =>
          /^templates\/[^/]+\.liquid$/.test(filePath) &&
          !templateNames.has(filePath.replace(/\.liquid$/, "")),
      )
      .map((filePath) => ({
        path: `legacy:${filePath}`,
        templatePath: filePath,
        kind: "legacy",
        label: `${labelForPath(filePath)} (legacy)`,
      }));
    const themeSettingsTarget = filePaths.has("config/settings_schema.json")
      ? [{ path: "theme-settings", kind: "theme-settings", label: "Theme settings" }]
      : [];
    return [...themeSettingsTarget, ...jsonTargets, ...legacyTargets];
  }, [filePathList, filePaths]);

  const defaultTarget =
    targets.find((target) => target.path === "templates/index.json") ||
    targets.find(
      (target) => target.kind === "json" && target.path.startsWith("templates/"),
    ) ||
    targets.find((target) => target.kind === "legacy") ||
    targets.find((target) => target.kind === "json") ||
    targets[0];
  const activeTarget =
    targets.find((target) => target.path === targetPath) || defaultTarget;
  const pageTargets = targets.filter(
    (target) =>
      target.path.startsWith("templates/") || target.kind === "legacy",
  );
  const selectedPageTarget =
    pageTargets.find((target) => target.path === activeTarget?.path) ||
    pageTargets.find((target) => target.path === defaultTarget?.path) ||
    pageTargets[0];
  const groupTargets = targets.filter(
    (target) =>
      target.kind === "theme-settings" ||
      (target.kind === "json" &&
        /^sections\/[^/]+-group\.json$/.test(target.path)),
  );
  const sectionDefinitions = useMemo(
    () => new Map(definitions.map((definition) => [definition.type, definition])),
    [definitions],
  );
  const assetPaths = useMemo(
    () =>
      filePathList
        .filter((filePath) => filePath.startsWith("assets/") && !filePath.endsWith("/")),
    [filePathList],
  );
  const isDirty = useMemo(
    () => JSON.stringify(targetData) !== JSON.stringify(savedData),
    [targetData, savedData],
  );

  useEffect(() => {
    onDirtyChange(isDirty);
  }, [isDirty, onDirtyChange]);

  useEffect(() => {
    previewSectionHandlerRef.current = (sectionId) => {
      if (activeTarget?.kind !== "json" || !targetData?.sections?.[sectionId]) {
        return;
      }
      setSelectedSectionId(sectionId);
      setSelectedBlockId("");
      setSettingsOpen(true);
      onPreviewSectionChange(sectionId);
    };
    return () => {
      previewSectionHandlerRef.current = null;
    };
  }, [
    activeTarget,
    onPreviewSectionChange,
    previewSectionHandlerRef,
    targetData,
  ]);

  useEffect(() => {
    if (!files.length) return () => {};
    let cancelled = false;
    themeApi
      .listSectionDefinitions(themeId)
      .then((result) => {
        if (!cancelled) setDefinitions(result);
      })
      .catch((loadError) => {
        if (!cancelled) setError(loadError.message || "Theme sections could not be loaded.");
      });
    return () => {
      cancelled = true;
    };
  }, [files.length, themeId]);

  useEffect(() => {
    if (
      !selectedPageTarget ||
      selectedPageTarget.kind !== "json" ||
      activeTarget?.path === selectedPageTarget.path
    ) {
      return;
    }

    let cancelled = false;
    themeApi
      .getFile(themeId, selectedPageTarget.path)
      .then((file) => {
        const template = parseJson(file.content, selectedPageTarget.path);
        const sections = template.sections || {};
        const order = Array.isArray(template.order)
          ? template.order
          : Object.keys(sections);
        if (!cancelled) {
          setPageTemplateItems(
            order
              .filter((id) => sections[id])
              .map((id) => ({ id, type: sections[id].type })),
          );
        }
      })
      .catch((loadError) => {
        if (!cancelled) {
          setPageTemplateItems([]);
          setError(loadError.message || "Template sections could not be loaded.");
        }
      });

    return () => {
      cancelled = true;
    };
  }, [activeTarget?.path, selectedPageTarget, themeId]);

  useEffect(() => {
    let cancelled = false;
    async function loadTarget() {
      if (!activeTarget) {
        setTargetData(null);
        setSavedData(null);
        setLoadedTargetPath("");
        setSectionItems([]);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError("");
      setSelectedBlockId("");
      try {
        if (activeTarget.kind === "json") {
          const file = await themeApi.getFile(themeId, activeTarget.path);
          const parsed = parseJson(file.content, activeTarget.path);
          if (!parsed.sections || typeof parsed.sections !== "object") {
            throw new Error(`${activeTarget.path} has no sections object.`);
          }
          const order = Array.isArray(parsed.order)
            ? parsed.order
            : Object.keys(parsed.sections);
          if (cancelled) return;
          setTargetData(parsed);
          setSavedData(parsed);
          setLoadedTargetPath(activeTarget.path);
          setSectionItems(order.filter((id) => parsed.sections[id]).map((id) => ({
            id,
            type: parsed.sections[id].type,
          })));
          setSelectedSectionId(order.find((id) => parsed.sections[id]) || "");
        } else if (activeTarget.kind === "legacy") {
          const templateFile = await themeApi.getFile(themeId, activeTarget.templatePath);
          const layoutSource = filePaths.has("layout/theme.liquid")
            ? (await themeApi.getFile(themeId, "layout/theme.liquid")).content
            : "";
          const settingsFile = hasSettingsDataFile
            ? await themeApi.getFile(themeId, SETTINGS_PATH)
            : null;
          const settingsData = settingsFile
            ? parseJson(settingsFile.content, SETTINGS_PATH)
            : { current: { settings: {}, sections: {} } };
          const ids = [
            ...sectionReferences(layoutSource),
            ...sectionReferences(templateFile.content),
          ];
          const uniqueIds = [...new Set(ids)];
          if (cancelled) return;
          setTargetData(settingsData);
          setSavedData(settingsData);
          setLoadedTargetPath(activeTarget.path);
          setSectionItems(uniqueIds.map((id) => ({ id, type: id })));
          setSelectedSectionId(uniqueIds[0] || "");
        } else {
          const schemaFile = await themeApi.getFile(themeId, "config/settings_schema.json");
          const settingsFile = hasSettingsDataFile
            ? await themeApi.getFile(themeId, SETTINGS_PATH)
            : null;
          const settingsData = settingsFile
            ? parseJson(settingsFile.content, SETTINGS_PATH)
            : { current: { settings: {}, sections: {} } };
          if (cancelled) return;
          setTargetData({
            settingsData,
            schema: parseJson(schemaFile.content, "config/settings_schema.json"),
          });
          setSavedData({
            settingsData,
            schema: parseJson(schemaFile.content, "config/settings_schema.json"),
          });
          setLoadedTargetPath(activeTarget.path);
          setSectionItems([]);
          setSelectedSectionId("");
          setSelectedThemeGroup("");
        }
      } catch (loadError) {
        if (!cancelled) {
          setTargetData(null);
          setSavedData(null);
          setLoadedTargetPath("");
          setSectionItems([]);
          setError(loadError.message || "Theme editor settings could not be loaded.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    loadTarget();
    return () => {
      cancelled = true;
    };
  }, [themeId, activeTarget, filePaths, hasSettingsDataFile]);

  const previewOverride = useMemo(() => {
    if (!targetData || !activeTarget) return null;
    return {
      path:
        activeTarget.kind === "json"
          ? activeTarget.path
          : SETTINGS_PATH,
      content: JSON.stringify(
        activeTarget.kind === "theme-settings"
          ? targetData.settingsData
          : targetData,
      ),
    };
  }, [activeTarget, targetData]);

  useEffect(() => {
    let cancelled = false;
    let timer;
    if (
      !isDirty ||
      !activeTarget ||
      loadedTargetPath !== activeTarget.path ||
      !previewOverride
    ) {
      onPreviewChange(null);
      return () => {};
    }

    onPreviewChange({ loading: true, error: "" });
    timer = setTimeout(async () => {
      try {
        const result = await themeApi.previewTheme(
          themeId,
          previewPath,
          previewOverride.path,
          previewOverride.content,
        );
        if (!cancelled) {
          onPreviewChange({ html: result.html || "", loading: false, error: "" });
        }
      } catch (previewError) {
        if (!cancelled) {
          onPreviewChange({
            html: "",
            loading: false,
            error: previewError.message || "Live preview could not be rendered.",
          });
        }
      }
    }, 350);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [
    activeTarget,
    isDirty,
    loadedTargetPath,
    onPreviewChange,
    previewOverride,
    previewPath,
    themeId,
  ]);

  const getCurrentSection = useCallback(
    (sectionId) => {
      if (!targetData || !activeTarget) return null;
      if (activeTarget.kind === "legacy") {
        const stored = targetData.current?.sections?.[sectionId];
        return { type: sectionId, settings: stored?.settings || {} };
      }
      return targetData.sections?.[sectionId] || null;
    },
    [activeTarget, targetData],
  );

  const selectedItem = sectionItems.find((item) => item.id === selectedSectionId);
  const selectedSection = getCurrentSection(selectedSectionId);
  const selectedDefinition = selectedItem
    ? sectionDefinitions.get(selectedItem.type)
    : null;
  const selectedBlock =
    selectedSection?.blocks?.[selectedBlockId] || null;
  const selectedBlockDefinition = selectedBlock
    ? selectedDefinition?.blocks?.find((block) => block.type === selectedBlock.type)
    : null;

  const updateSection = useCallback(
    (update) => {
      if (!selectedSectionId || !activeTarget) return;
      setTargetData((previous) => {
        if (activeTarget.kind === "legacy") {
          const current = previous.current || {};
          const sections = current.sections || {};
          const savedSection = sections[selectedSectionId] || {
            type: selectedSectionId,
            settings: {},
          };
          return {
            ...previous,
            current: {
              ...current,
              sections: {
                ...sections,
                [selectedSectionId]: update(savedSection),
              },
            },
          };
        }
        const section = previous.sections?.[selectedSectionId];
        return section
          ? {
              ...previous,
              sections: {
                ...previous.sections,
                [selectedSectionId]: update(section),
              },
            }
          : previous;
      });
    },
    [activeTarget, selectedSectionId],
  );

  const updateSetting = (settingId, value) => {
    updateSection((section) => ({
      ...section,
      settings: { ...section.settings, [settingId]: value },
    }));
  };

  const updateBlockSetting = (settingId, value) => {
    updateSection((section) => ({
      ...section,
      blocks: {
        ...section.blocks,
        [selectedBlockId]: {
          ...section.blocks[selectedBlockId],
          settings: {
            ...section.blocks[selectedBlockId]?.settings,
            [settingId]: value,
          },
        },
      },
    }));
  };

  const updateThemeSetting = (groupName, settingId, value) => {
    setTargetData((previous) => ({
      ...previous,
      settingsData: {
        ...previous.settingsData,
        current: {
          ...previous.settingsData.current,
          settings: {
            ...previous.settingsData.current?.settings,
            [settingId]: value,
          },
        },
      },
    }));
    setSelectedThemeGroup(groupName);
  };

  const reorderSection = (sectionId, direction) => {
    if (!targetData || activeTarget?.kind !== "json") return;
    const order = Array.isArray(targetData.order)
      ? [...targetData.order]
      : Object.keys(targetData.sections);
    const index = order.indexOf(sectionId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= order.length) return;
    [order[index], order[nextIndex]] = [order[nextIndex], order[index]];
    setTargetData((previous) => ({ ...previous, order }));
  };

  const addSection = (type) => {
    if (!type || !targetData || activeTarget?.kind !== "json") return;
    const definition = sectionDefinitions.get(type);
    if (!definition) return;
    if (
      definition.limit &&
      Object.values(targetData.sections || {}).filter((section) => section.type === type)
        .length >= definition.limit
    ) {
      return;
    }
    const id = makeSectionId(type, targetData.sections);
    const section = createSection(definition);
    setTargetData((previous) => ({
      ...previous,
      sections: { ...previous.sections, [id]: section },
      order: [...(previous.order || Object.keys(previous.sections)), id],
    }));
    setSectionItems((previous) => [...previous, { id, type }]);
    setSelectedSectionId(id);
    setSelectedBlockId("");
    onPreviewSectionChange(id);
    setSettingsOpen(true);
  };

  const removeSection = (sectionId) => {
    if (!targetData || activeTarget?.kind !== "json") return;
    const order = (targetData.order || Object.keys(targetData.sections)).filter(
      (id) => id !== sectionId,
    );
    const sections = { ...targetData.sections };
    delete sections[sectionId];
    setTargetData((previous) => ({ ...previous, sections, order }));
    setSectionItems((previous) => previous.filter((item) => item.id !== sectionId));
    if (selectedSectionId === sectionId) {
      setSelectedSectionId(order[0] || "");
      setSelectedBlockId("");
      onPreviewSectionChange(order[0] || "");
      setSettingsOpen(false);
    }
  };

  const toggleSection = (sectionId) => {
    setTargetData((previous) => ({
      ...previous,
      sections: {
        ...previous.sections,
        [sectionId]: {
          ...previous.sections[sectionId],
          disabled: !previous.sections[sectionId].disabled,
        },
      },
    }));
  };

  const addBlock = (blockType) => {
    const definition = selectedDefinition?.blocks?.find(
      (block) => block.type === blockType,
    );
    if (!definition || !selectedSection) return;
    const blockOrder =
      selectedSection.block_order || Object.keys(selectedSection.blocks || {});
    if (
      selectedDefinition.maxBlocks &&
      blockOrder.length >= selectedDefinition.maxBlocks
    ) {
      return;
    }
    const { id, block } = makeBlock(definition, selectedSection);
    updateSection((section) => ({
      ...section,
      blocks: { ...section.blocks, [id]: block },
      block_order: [...(section.block_order || Object.keys(section.blocks || {})), id],
    }));
    setSelectedBlockId(id);
  };

  const removeBlock = (blockId) => {
    updateSection((section) => {
      const blocks = { ...section.blocks };
      delete blocks[blockId];
      return {
        ...section,
        blocks,
        block_order: (section.block_order || Object.keys(section.blocks || {})).filter(
          (id) => id !== blockId,
        ),
      };
    });
    if (selectedBlockId === blockId) setSelectedBlockId("");
  };

  const reorderBlock = (blockId, direction) => {
    const blockOrder = [
      ...(selectedSection?.block_order || Object.keys(selectedSection?.blocks || {})),
    ];
    const index = blockOrder.indexOf(blockId);
    const nextIndex = index + direction;
    if (index < 0 || nextIndex < 0 || nextIndex >= blockOrder.length) return;
    [blockOrder[index], blockOrder[nextIndex]] = [
      blockOrder[nextIndex],
      blockOrder[index],
    ];
    updateSection((section) => ({ ...section, block_order: blockOrder }));
  };

  const save = useCallback(async () => {
    if (!activeTarget || !targetData || !isDirty || saving) return;
    setSaving(true);
    onSavingChange(true);
    setError("");
    try {
      if (activeTarget.kind === "theme-settings") {
        await themeApi.saveFile(
          themeId,
          SETTINGS_PATH,
          JSON.stringify(targetData.settingsData, null, 2),
        );
        setSettingsDataCreatedForTheme(themeId);
        setSavedData(targetData);
      } else {
        const filePath =
          activeTarget.kind === "legacy" ? SETTINGS_PATH : activeTarget.path;
        await themeApi.saveFile(themeId, filePath, JSON.stringify(targetData, null, 2));
        if (activeTarget.kind === "legacy") {
          setSettingsDataCreatedForTheme(themeId);
        }
        setSavedData(targetData);
      }
      await onSaved();
      return true;
    } catch (saveError) {
      setError(saveError.message || "Theme settings could not be saved.");
      return false;
    } finally {
      setSaving(false);
      onSavingChange(false);
    }
  }, [
    activeTarget,
    isDirty,
    onSaved,
    onSavingChange,
    saving,
    targetData,
    themeId,
  ]);

  useEffect(() => {
    saveRef.current = save;
    return () => {
      saveRef.current = null;
    };
  }, [save, saveRef]);

  const switchTarget = (nextPath) => {
    if (isDirty && !window.confirm("Discard your unsaved visual changes?")) return;
    setTargetPath(nextPath);
    setSettingsOpen(false);
    onPreviewSectionChange("");
  };

  const sectionOrder =
    targetData && activeTarget?.kind === "json"
      ? targetData.order || Object.keys(targetData.sections || {})
      : sectionItems.map((item) => item.id);
  const sectionGroupTargets = groupTargets
    .filter((target) => target.kind === "json")
    .sort((left, right) => {
      const order = { Header: 0, Footer: 1 };
      return (order[left.label] ?? 2) - (order[right.label] ?? 2);
    });
  const templateTarget = activeTarget?.path.startsWith("templates/");
  const addableDefinitions = definitions.filter((definition) => {
    if (definition.schemaError) return false;
    if (!definition.limit || !templateTarget) return true;
    return (
      Object.values(targetData?.sections || {}).filter(
        (section) => section.type === definition.type,
      ).length < definition.limit
    );
  });
  const renderSectionRow = (id, index, canManage = false) => {
    const item = sectionItems.find((entry) => entry.id === id);
    if (!item) return null;
    const definition = sectionDefinitions.get(item.type);
    const section = targetData?.sections?.[id];
    const disabled = section?.disabled;
    const blockCount = section?.block_order?.length ||
      Object.keys(section?.blocks || {}).length;
    const label = definition?.name || item.type;
    return (
      <div
        key={id}
        className={`group mb-0.5 flex min-h-9 items-center rounded-md ${
          selectedSectionId === id && activeTarget?.kind === "json"
            ? "bg-indigo-50 text-indigo-700"
            : "text-slate-700 hover:bg-slate-100"
        } ${disabled ? "opacity-50" : ""}`}
      >
        <button
          type="button"
          onClick={() => {
            setSelectedSectionId(id);
            setSelectedBlockId("");
            onPreviewSectionChange(id);
            setSettingsOpen(true);
          }}
          className="flex min-w-0 flex-1 items-center gap-2 px-2 py-2 text-left"
        >
          <Layers size={14} className="shrink-0 text-slate-500" />
          <span className="min-w-0 flex-1 truncate text-xs font-medium">{label}</span>
          {blockCount > 0 && (
            <span className="text-[10px] text-slate-400">{blockCount}</span>
          )}
          <ChevronRight size={13} className="shrink-0 text-slate-400" />
        </button>
        {canManage && (
          <div className="mr-1 flex items-center opacity-0 transition-opacity group-hover:opacity-100 focus-within:opacity-100">
            <button
              type="button"
              aria-label={`Move ${label} up`}
              disabled={index === 0}
              onClick={() => reorderSection(id, -1)}
              className="grid h-7 w-5 place-items-center text-slate-400 hover:text-slate-700 disabled:opacity-30"
            >
              <ArrowUp size={12} />
            </button>
            <button
              type="button"
              aria-label={`Move ${label} down`}
              disabled={index === sectionOrder.length - 1}
              onClick={() => reorderSection(id, 1)}
              className="grid h-7 w-5 place-items-center text-slate-400 hover:text-slate-700 disabled:opacity-30"
            >
              <ArrowDown size={12} />
            </button>
            <button
              type="button"
              aria-label={`${disabled ? "Show" : "Hide"} ${label}`}
              onClick={() => toggleSection(id)}
              className="grid h-7 w-5 place-items-center text-slate-400 hover:text-slate-700"
            >
              {disabled ? <EyeOff size={12} /> : <Eye size={12} />}
            </button>
            <button
              type="button"
              aria-label={`Remove ${label}`}
              onClick={() => removeSection(id)}
              className="grid h-7 w-5 place-items-center text-slate-400 hover:text-rose-600"
            >
              <Trash2 size={12} />
            </button>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-[#f7f8fa] xl:flex-row">
      <aside className="flex max-h-105 w-full shrink-0 flex-col border-b border-slate-200 bg-white xl:max-h-none xl:w-54 xl:border-b-0 xl:border-r">
        <div className="border-b border-slate-200 p-2.5">
          <label className="block text-[10px] font-semibold text-slate-500">
            <select
              aria-label="Page"
              value={selectedPageTarget?.path || ""}
              onChange={(event) => switchTarget(event.target.value)}
              className="h-9 w-full rounded-md border border-slate-200 bg-white px-2 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-400"
            >
              {pageTargets.map((target) => (
                <option key={target.path} value={target.path}>
                  {target.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {settingsOpen ? (
          <div className="flex min-h-0 flex-1 flex-col">
            <div className="sticky top-0 z-10 flex min-h-11 items-center border-b border-slate-200 bg-white px-3">
              <button
                type="button"
                onClick={() => {
                  if (selectedBlockId) setSelectedBlockId("");
                  else setSettingsOpen(false);
                }}
                className="flex min-w-0 items-center gap-2 text-xs font-medium text-slate-600 hover:text-slate-900"
              >
                <ArrowLeft size={14} />
                <span className="truncate">
                  {selectedBlock
                    ? selectedDefinition?.name || selectedSection?.type
                    : activeTarget?.kind === "theme-settings"
                      ? "Theme settings"
                      : "Sections"}
                </span>
              </button>
            </div>
            <div className="min-h-0 flex-1 overflow-auto p-3">
              {loading ? (
                <p className="text-xs text-slate-500">Loading theme settings…</p>
              ) : error && !targetData ? (
                <p role="alert" className="text-xs text-rose-700">{error}</p>
              ) : activeTarget?.kind === "theme-settings" ? (
                <ThemeSettingsPanel
                  targetData={targetData}
                  assetPaths={assetPaths}
                  selectedGroup={selectedThemeGroup}
                  onSelectGroup={setSelectedThemeGroup}
                  onChange={updateThemeSetting}
                />
              ) : selectedSection ? (
                <SectionSettingsPanel
                  definition={selectedDefinition}
                  section={selectedSection}
                  selectedBlockDefinition={selectedBlockDefinition}
                  selectedBlock={selectedBlock}
                  maxBlocks={selectedDefinition?.maxBlocks}
                  assetPaths={assetPaths}
                  canEditBlocks={activeTarget?.kind === "json"}
                  onSelectBlock={setSelectedBlockId}
                  onSettingChange={updateSetting}
                  onBlockSettingChange={updateBlockSetting}
                  onAddBlock={addBlock}
                  onMoveBlock={reorderBlock}
                  onRemoveBlock={removeBlock}
                  onNavigationChange={(items) => updateSetting("custom_menu_items", items)}
                />
              ) : (
                <p className="text-xs leading-5 text-slate-500">
                  {targets.length
                    ? "Choose a section to edit its settings."
                    : "This theme has no editable JSON templates or section groups."}
                </p>
              )}
              {error && targetData && (
                <p role="alert" className="mt-3 text-xs text-rose-700">{error}</p>
              )}
            </div>
          </div>
        ) : (
          <>
            <div className="min-h-0 flex-1 overflow-auto px-2 py-2">
              {sectionGroupTargets.map((target) => {
                const isActive = activeTarget?.path === target.path;
                const GroupIcon = target.label === "Footer" ? PanelBottom : PanelTop;
                return (
                  <div key={target.path} className="mb-1">
                    <button
                      type="button"
                      onClick={() => switchTarget(target.path)}
                      className={`flex min-h-8 w-full items-center gap-2 rounded-md px-2 text-left text-xs font-medium ${
                        isActive
                          ? "bg-indigo-50 text-indigo-700"
                          : "text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {isActive ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                      <GroupIcon size={14} />
                      <span>{target.label}</span>
                    </button>
                    {isActive && (
                      <div className="ml-3 border-l border-slate-200 pl-1 pt-1">
                        {sectionOrder.map((id, index) =>
                          renderSectionRow(id, index),
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {selectedPageTarget?.kind === "json" && (
                <section className="mt-2">
                  <div className="flex items-center justify-between px-2 pb-1 pt-2">
                    <h2 className="text-xs font-semibold text-slate-800">Template</h2>
                    <span className="text-[10px] text-slate-400">
                      {(templateTarget ? sectionItems : pageTemplateItems).length} sections
                    </span>
                  </div>
                  <div className="mt-1">
                    {templateTarget
                      ? sectionOrder.map((id, index) =>
                          renderSectionRow(id, index, true),
                        )
                      : pageTemplateItems.map((item) => {
                          const definition = sectionDefinitions.get(item.type);
                          return (
                            <button
                              type="button"
                              key={item.id}
                              onClick={() => switchTarget(selectedPageTarget.path)}
                              className="flex min-h-9 w-full items-center gap-2 rounded-md px-2 text-left text-xs text-slate-700 hover:bg-slate-100"
                            >
                              <Layers size={14} className="shrink-0 text-slate-500" />
                              <span className="min-w-0 flex-1 truncate font-medium">
                                {definition?.name || item.type}
                              </span>
                              <ChevronRight size={13} className="shrink-0 text-slate-400" />
                            </button>
                          );
                        })}
                  </div>
                </section>
              )}

              {activeTarget?.kind === "legacy" && (
                <section className="mt-2">
                  <h2 className="px-2 pb-1 pt-2 text-xs font-semibold text-slate-800">
                    Template
                  </h2>
                  {sectionItems.map((item, index) =>
                    renderSectionRow(item.id, index),
                  )}
                  <p className="px-2 py-2 text-[10px] leading-4 text-slate-400">
                    This older template has fixed sections.
                  </p>
                </section>
              )}

              {activeTarget?.kind === "theme-settings" && (
                <section className="mt-2">
                  <h2 className="px-2 pb-1 pt-2 text-xs font-semibold text-slate-800">
                    Theme settings
                  </h2>
                  {(targetData?.schema || []).map((group) => (
                    <button
                      type="button"
                      key={group.name}
                      onClick={() => {
                        setSelectedThemeGroup(group.name);
                        setSettingsOpen(true);
                      }}
                      className="flex min-h-8 w-full items-center gap-2 rounded-md px-2 text-left text-xs text-slate-700 hover:bg-slate-100"
                    >
                      <Settings2 size={14} />
                      {group.name}
                    </button>
                  ))}
                </section>
              )}

              {error && !targetData && (
                <p role="alert" className="p-2 text-xs text-rose-700">{error}</p>
              )}
            </div>
            <div className="relative border-t border-slate-200 p-2">
              {templateTarget && activeTarget?.kind === "json" && (
                <AddSectionControl
                  definitions={addableDefinitions}
                  onAdd={addSection}
                />
              )}
              {selectedPageTarget?.kind === "json" && !templateTarget && (
                <button
                  type="button"
                  onClick={() => switchTarget(selectedPageTarget.path)}
                  className="flex h-9 w-full items-center gap-2 rounded-md border border-indigo-200 bg-white px-2.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
                >
                  <Plus size={15} />
                  Add section
                </button>
              )}
              {targets.some((target) => target.kind === "theme-settings") &&
                activeTarget?.kind !== "theme-settings" && (
                  <button
                    type="button"
                    onClick={() => switchTarget("theme-settings")}
                    className="mt-1 flex h-8 w-full items-center gap-2 rounded-md px-2 text-left text-xs text-slate-600 hover:bg-slate-100"
                  >
                    <Settings2 size={14} />
                    Theme settings
                  </button>
                )}
            </div>
          </>
        )}
      </aside>

      <main className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="flex min-h-100 min-w-0 flex-1 flex-col">{renderPreview()}</div>
      </main>
      {saving && (
        <div className="sr-only" aria-live="polite">
          Saving visual changes
        </div>
      )}
    </div>
  );
}

function AddSectionControl({ definitions, onAdd }) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const addable = definitions.filter((definition) =>
    definition.name.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <div className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => {
          setQuery("");
          setOpen((previous) => !previous);
        }}
        className="flex h-9 w-full items-center gap-2 rounded-md border border-indigo-200 bg-white px-2.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50"
      >
        <Plus size={15} />
        Add section
      </button>
      {open && (
        <div className="absolute bottom-11 left-0 z-30 w-full min-w-56 rounded-lg border border-slate-200 bg-white p-2 shadow-xl">
          <label className="flex h-8 items-center gap-2 rounded-md border border-slate-200 px-2 text-slate-400">
            <Search size={13} />
            <input
              autoFocus
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search sections"
              className="min-w-0 flex-1 text-xs text-slate-700 outline-none"
            />
          </label>
          <div className="mt-1 max-h-64 overflow-auto">
            {addable.length ? (
              addable.map((definition) => (
                <button
                  type="button"
                  key={definition.type}
                  onClick={() => {
                    onAdd(definition.type);
                    setOpen(false);
                  }}
                  className="flex min-h-9 w-full items-center gap-2 rounded-md px-2 text-left text-xs text-slate-700 hover:bg-indigo-50 hover:text-indigo-700"
                >
                  <Layers size={14} className="text-slate-400" />
                  {definition.name}
                </button>
              ))
            ) : (
              <p className="px-2 py-3 text-xs text-slate-500">
                No sections are available to add.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function SectionSettingsPanel({
  definition,
  section,
  selectedBlockDefinition,
  selectedBlock,
  maxBlocks,
  assetPaths,
  canEditBlocks,
  onSelectBlock,
  onSettingChange,
  onBlockSettingChange,
  onAddBlock,
  onMoveBlock,
  onRemoveBlock,
  onNavigationChange,
}) {
  const blocks = section.blocks || {};
  const blockOrder = section.block_order || Object.keys(blocks);
  const canAddBlock = !maxBlocks || blockOrder.length < maxBlocks;
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
        {selectedBlock ? "Block settings" : "Section settings"}
      </p>
      <h2 className="mb-4 mt-1 text-sm font-semibold text-slate-800">
        {selectedBlock
          ? selectedBlockDefinition?.name || selectedBlock.type
          : definition?.name || section.type}
      </h2>
      {definition?.schemaError ? (
        <p className="text-xs leading-5 text-amber-700">{definition.schemaError}</p>
      ) : selectedBlock ? (
        <SettingsList
          settings={selectedBlockDefinition?.settings}
          values={selectedBlock.settings}
          onChange={onBlockSettingChange}
          assetPaths={assetPaths}
        />
      ) : (
        <>
          <SettingsList
            settings={definition?.settings}
            values={section.settings}
            onChange={onSettingChange}
            assetPaths={assetPaths}
          />
          {String(section.type).toLowerCase().includes("header") &&
            !(definition?.blocks || []).some((block) => block.type === "menu_link") && (
              <NavigationLinksEditor
                items={Array.isArray(section.settings?.custom_menu_items)
                  ? section.settings.custom_menu_items
                  : []}
                onChange={onNavigationChange}
              />
            )}
          {canEditBlocks && (definition?.blocks || []).length > 0 && (
            <div className="mt-6 border-t border-slate-200 pt-4">
              <h3 className="mb-2 text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                Blocks
              </h3>
              <div className="space-y-1">
                {blockOrder.map((id, index) => (
                  <div key={id} className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onSelectBlock(id)}
                      className="min-w-0 flex-1 truncate rounded-md bg-slate-50 px-2 py-2 text-left text-xs text-slate-700 hover:bg-indigo-50"
                    >
                      {definition.blocks.find((block) => block.type === blocks[id]?.type)?.name ||
                        blocks[id]?.type}
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveBlock(id, -1)}
                      aria-label={`Move ${blocks[id]?.settings?.label || blocks[id]?.type} up`}
                      disabled={index === 0}
                      className="grid h-8 w-6 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onMoveBlock(id, 1)}
                      aria-label={`Move ${blocks[id]?.settings?.label || blocks[id]?.type} down`}
                      disabled={index === blockOrder.length - 1}
                      className="grid h-8 w-6 place-items-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-slate-700 disabled:opacity-30"
                    >
                      <ArrowDown size={12} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveBlock(id)}
                      aria-label="Remove block"
                      className="grid h-8 w-8 place-items-center rounded-md text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <select
                  id="add-theme-block"
                  defaultValue=""
                  disabled={!canAddBlock}
                  onChange={(event) => {
                    if (event.target.value) {
                      onAddBlock(event.target.value);
                      event.target.value = "";
                    }
                  }}
                  className="min-w-0 flex-1 rounded-md border border-slate-200 bg-white px-2 py-2 text-xs text-slate-700"
                >
                  <option value="">Add block</option>
                  {definition.blocks.map((block) => (
                    <option key={block.type} value={block.type}>
                      {block.name || block.type}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function ThemeSettingsPanel({
  targetData,
  assetPaths,
  selectedGroup,
  onSelectGroup,
  onChange,
}) {
  if (!targetData) return null;
  const groups = targetData.schema || [];
  const group = groups.find((item) => item.name === selectedGroup) || groups[0];
  if (!group) {
    return <p className="text-xs text-slate-500">No global theme settings are defined.</p>;
  }
  const values = targetData.settingsData.current?.settings || {};
  return (
    <ThemeSettingsGroup
      group={group}
      values={values}
      assetPaths={assetPaths}
      onSelectGroup={onSelectGroup}
      onChange={onChange}
    />
  );
}

function ThemeSettingsGroup({ group, values, assetPaths, onSelectGroup, onChange }) {
  useEffect(() => {
    onSelectGroup(group.name);
  }, [group.name, onSelectGroup]);
  return (
    <div>
      <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-slate-400">
        Theme settings
      </p>
      <h2 className="mb-4 mt-1 text-sm font-semibold text-slate-800">{group.name}</h2>
      <SettingsList
        settings={group.settings}
        values={values}
        onChange={(settingId, value) => onChange(group.name, settingId, value)}
        assetPaths={assetPaths}
      />
    </div>
  );
}
