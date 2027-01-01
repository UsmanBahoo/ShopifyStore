import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Code2,
  Download,
  Eye,
  File,
  FileCode2,
  Folder,
  FolderOpen,
  Monitor,
  Plus,
  RefreshCw,
  Save,
  Search,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
} from "lucide-react";
import themeApi from "../../services/themeApi";
import { API_BASE } from "../../lib/api";
import CodeEditor from "../CodeEditor/CodeEditor";
import VisualThemeEditor from "./VisualThemeEditor";

function createFileTree(files) {
  const root = { folders: new Map(), files: [] };
  for (const file of files) {
    const segments = file.path.split("/");
    let node = root;
    for (const folderName of segments.slice(0, -1)) {
      if (!node.folders.has(folderName)) {
        node.folders.set(folderName, { folders: new Map(), files: [] });
      }
      node = node.folders.get(folderName);
    }
    node.files.push(file);
  }
  return root;
}

function getPreviewOptions(files) {
  const paths = new Set(files.map((file) => file.path));
  const hasTemplate = (name) =>
    paths.has(`templates/${name}.json`) ||
    paths.has(`templates/${name}.liquid`) ||
    [...paths].some((filePath) =>
      new RegExp(`^templates/${name}\\.[^/]+\\.(json|liquid)$`).test(filePath),
    );
  return [
    hasTemplate("index") && { path: "/", label: "Home page" },
    hasTemplate("product") && { path: "/products/preview", label: "Product" },
    hasTemplate("collection") && { path: "/collections/all", label: "Collection" },
    hasTemplate("list-collections") && {
      path: "/collections",
      label: "Collections",
    },
    hasTemplate("page") && { path: "/pages/preview", label: "Page" },
    hasTemplate("blog") && { path: "/blogs/news", label: "Blog" },
    hasTemplate("article") && {
      path: "/blogs/news/preview",
      label: "Article",
    },
  ].filter(Boolean);
}

function FileIcon({ path }) {
  const extension = path.split(".").pop()?.toLowerCase();
  const Icon = ["liquid", "json", "css", "js"].includes(extension)
    ? FileCode2
    : File;
  return <Icon size={15} strokeWidth={1.8} />;
}

function FileTree({
  node,
  parentPath = "",
  expandedFolders,
  toggleFolder,
  currentPath,
  onOpen,
}) {
  const folders = [...node.folders.entries()].sort(([a], [b]) =>
    a.localeCompare(b),
  );
  const files = [...node.files].sort((a, b) => a.path.localeCompare(b.path));

  return (
    <div>
      {folders.map(([folderName, child]) => {
        const folderPath = parentPath
          ? `${parentPath}/${folderName}`
          : folderName;
        const expanded = expandedFolders.has(folderPath);
        const FolderIcon = expanded ? FolderOpen : Folder;
        return (
          <div key={folderPath}>
            <button
              type="button"
              onClick={() => toggleFolder(folderPath)}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-xs font-medium text-slate-600 hover:bg-slate-100"
              style={{ paddingLeft: `${10 + folderPath.split("/").length * 9}px` }}
              aria-expanded={expanded}
            >
              {expanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
              <FolderIcon size={15} strokeWidth={1.8} />
              <span className="truncate">{folderName}</span>
            </button>
            {expanded && (
              <FileTree
                node={child}
                parentPath={folderPath}
                expandedFolders={expandedFolders}
                toggleFolder={toggleFolder}
                currentPath={currentPath}
                onOpen={onOpen}
              />
            )}
          </div>
        );
      })}
      {files.map((file) => (
        <button
          key={file.path}
          type="button"
          onClick={() => onOpen(file.path)}
          className={`flex w-full items-center gap-2 rounded-md py-1.5 pr-2 text-left text-xs ${
            currentPath === file.path
              ? "bg-indigo-50 font-semibold text-indigo-700"
              : "text-slate-600 hover:bg-slate-100"
          }`}
          style={{
            paddingLeft: `${19 + parentPath.split("/").filter(Boolean).length * 9}px`,
          }}
          title={file.path}
        >
          <FileIcon path={file.path} />
          <span className="truncate">{file.path.split("/").pop()}</span>
        </button>
      ))}
    </div>
  );
}

function PreviewPanel({
  html,
  loading,
  error,
  viewport,
  setViewport,
  previewPath,
  previewOptions,
  setPreviewPath,
  onRefresh,
  expanded = false,
  frameRef,
  selectedSectionId,
  editorMode = false,
}) {
  const apiOrigin = new URL(API_BASE, window.location.origin).origin;
  const frameWidth =
    viewport === "mobile"
      ? "max-w-70"
      : viewport === "tablet"
        ? "max-w-110"
        : expanded
          ? "max-w-none"
          : "max-w-190";
  const editorBridge = editorMode
    ? `<style>.theme-editor-section-selected{outline:2px solid #5b7fff!important;outline-offset:-2px;}</style><script>(function(){document.addEventListener('click',function(event){var section=event.target.closest('[id^="shopify-section-"]');if(!section)return;event.preventDefault();parent.postMessage({type:'theme-editor-select-section',sectionId:section.id.slice('shopify-section-'.length)},'*')},true);window.addEventListener('message',function(event){var data=event.data||{};if(data.type!=='theme-editor-highlight-section')return;document.querySelectorAll('.theme-editor-section-selected').forEach(function(section){section.classList.remove('theme-editor-section-selected')});if(typeof data.sectionId==='string'){var selected=document.getElementById('shopify-section-'+data.sectionId);if(selected)selected.classList.add('theme-editor-section-selected')}})})()</script>`
    : "";
  const srcDoc = html
    ? html
        .replace(
          /<head\b[^>]*>/i,
          (head) => `${head}<base href="${apiOrigin}/">`,
        )
        .replace(/<\/body>/i, `${editorBridge}</body>`)
    : "";

  useEffect(() => {
    if (!editorMode) return;
    frameRef?.current?.contentWindow?.postMessage(
      { type: "theme-editor-highlight-section", sectionId: selectedSectionId },
      "*",
    );
  }, [editorMode, frameRef, selectedSectionId, srcDoc]);

  return (
    <aside
      className={`flex min-h-120 min-w-0 flex-col bg-[#f3f5f8] ${
        expanded
          ? "w-full flex-1"
          : "flex-1 xl:min-w-85 xl:w-92.5 xl:flex-none"
      }`}
    >
      <div className="flex h-12 items-center justify-between border-b border-slate-200 bg-white px-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
          <Eye size={15} />
          Store preview
          {previewOptions.length > 1 && (
            <select
              aria-label="Preview page"
              value={previewPath}
              onChange={(event) => setPreviewPath(event.target.value)}
              className="max-w-36 rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] font-medium text-slate-600"
            >
              {previewOptions.map((option) => (
                <option key={option.path} value={option.path}>
                  {option.label}
                </option>
              ))}
            </select>
          )}
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onRefresh}
            aria-label="Refresh store preview"
            title="Refresh store preview"
            className="grid h-8 w-8 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800"
          >
            <RefreshCw size={14} />
          </button>
          <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
          {[
            ["desktop", Monitor, "Desktop preview"],
            ["tablet", Tablet, "Tablet preview"],
            ["mobile", Smartphone, "Mobile preview"],
          ].map(([size, Icon, label]) => (
            <button
              key={size}
              type="button"
              aria-label={label}
              aria-pressed={viewport === size}
              onClick={() => setViewport(size)}
              className={`grid h-7 w-7 place-items-center rounded-md ${
                viewport === size
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Icon size={15} />
            </button>
          ))}
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 justify-center overflow-auto p-4">
        <div
          className={`h-fit min-h-130 w-full overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-[max-width] ${frameWidth}`}
        >
          {loading ? (
            <div className="grid min-h-130 place-items-center text-xs text-slate-500">
              Rendering theme preview…
            </div>
          ) : error ? (
            <div role="alert" className="p-5 text-xs text-rose-700">{error}</div>
          ) : html ? (
            <iframe
              ref={frameRef}
              title="Draft theme preview"
              className="h-[min(80vh,900px)] min-h-130 w-full border-0 bg-white"
              srcDoc={srcDoc}
              sandbox="allow-scripts allow-forms allow-popups"
              referrerPolicy="no-referrer"
              onLoad={() => {
                if (!editorMode) return;
                frameRef?.current?.contentWindow?.postMessage(
                  {
                    type: "theme-editor-highlight-section",
                    sectionId: selectedSectionId,
                  },
                  "*",
                );
              }}
            />
          ) : (
            <div className="grid min-h-130 place-items-center text-xs text-slate-500">
              Preview is not available for this theme.
            </div>
          )}
        </div>
      </div>

      <p className="border-t border-slate-200 bg-white px-3 py-2 text-[10px] leading-4 text-slate-500">
        Preview updates as you edit. Save to store your changes.
      </p>
    </aside>
  );
}

function BinaryAssetViewer({ file }) {
  const extension = file.path.split(".").pop()?.toLowerCase();
  const imageTypes = {
    avif: "image/avif",
    gif: "image/gif",
    jpeg: "image/jpeg",
    jpg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
  };
  const imageType = imageTypes[extension];

  const download = () => {
    const bytes = Uint8Array.from(window.atob(file.content), (character) =>
      character.charCodeAt(0),
    );
    const url = URL.createObjectURL(
      new Blob([bytes], { type: imageType || "application/octet-stream" }),
    );
    const link = document.createElement("a");
    link.href = url;
    link.download = file.path.split("/").pop();
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="grid min-h-0 flex-1 place-items-center overflow-auto bg-[#f7f8fa] p-8">
      <div className="max-w-md text-center">
        {imageType ? (
          <img
            src={`data:${imageType};base64,${file.content}`}
            alt={file.path.split("/").pop()}
            className="mx-auto max-h-90 max-w-full rounded-xl border border-slate-200 bg-white object-contain p-2 shadow-sm"
          />
        ) : (
          <div className="mx-auto grid h-20 w-20 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
            <File size={32} strokeWidth={1.5} />
          </div>
        )}
        <h2 className="mt-5 text-sm font-semibold text-slate-800">
          Binary asset preserved
        </h2>
        <p className="mt-1 text-xs leading-5 text-slate-500">
          This asset is stored in the theme, but binary files can’t be edited as text.
          Download it to make changes in an image or asset editor.
        </p>
        <button
          type="button"
          onClick={download}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Download size={14} />
          Download asset
        </button>
      </div>
    </div>
  );
}

export default function ThemeEditor({
  themeId,
  prefix = "",
  title = "Theme Editor",
  themeName = "",
  initialStatus = "draft",
  initialView,
  visualEditor = false,
  onBack,
}) {
  const [files, setFiles] = useState([]);
  const [current, setCurrent] = useState(null);
  const [draftContent, setDraftContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [opening, setOpening] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [newFileOpen, setNewFileOpen] = useState(false);
  const [newFilePath, setNewFilePath] = useState("");
  const [expandedFolders, setExpandedFolders] = useState(
    () => new Set(["assets", "config", "layout", "sections", "snippets", "templates"]),
  );
  const [status, setStatus] = useState(initialStatus);
  const [viewport, setViewport] = useState("desktop");
  const [view, setView] = useState(
    initialView || (visualEditor ? "customize" : prefix ? "code" : "preview"),
  );
  const [visualDirty, setVisualDirty] = useState(false);
  const [visualSaving, setVisualSaving] = useState(false);
  const [previewHtml, setPreviewHtml] = useState("");
  const [previewLoading, setPreviewLoading] = useState(true);
  const [previewError, setPreviewError] = useState("");
  const [visualPreview, setVisualPreview] = useState(null);
  const [previewSectionId, setPreviewSectionId] = useState("");
  const [previewPath, setPreviewPath] = useState("/");
  const [previewRevision, setPreviewRevision] = useState(0);
  const visualSaveRef = useRef(null);
  const previewFrameRef = useRef(null);
  const previewSectionHandlerRef = useRef(null);
  const previewOptions = useMemo(() => getPreviewOptions(files), [files]);
  const activePreviewPath = previewOptions.some(
    (option) => option.path === previewPath,
  )
    ? previewPath
    : previewOptions[0]?.path || "/";
  const dirty = Boolean(current && draftContent !== current.content);
  const hasUnsavedChanges = dirty || (visualEditor && visualDirty);

  useEffect(() => {
    const handlePreviewMessage = (event) => {
      if (event.source !== previewFrameRef.current?.contentWindow) return;
      if (
        event.data?.type === "theme-editor-select-section" &&
        typeof event.data.sectionId === "string"
      ) {
        previewSectionHandlerRef.current?.(event.data.sectionId);
      }
    };
    window.addEventListener("message", handlePreviewMessage);
    return () => window.removeEventListener("message", handlePreviewMessage);
  }, []);

  const refreshFiles = useCallback(async () => {
    const nextFiles = await themeApi.listFiles(
      themeId,
      prefix ? { prefix } : {},
    );
    setFiles(nextFiles);
  }, [themeId, prefix]);

  const saveVisualChanges = useCallback(async () => {
    setPreviewRevision((revision) => revision + 1);
    try {
      await refreshFiles();
    } catch (refreshError) {
      setError(`Changes saved, but the file list could not refresh: ${refreshError.message}`);
    }
  }, [refreshFiles]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      setCurrent(null);
      setDraftContent("");
      try {
        const nextFiles = await themeApi.listFiles(
          themeId,
          prefix ? { prefix } : {},
        );
        if (cancelled) return;
        setFiles(nextFiles);
        const firstFile =
          nextFiles.find((file) => file.path === "sections/hero.liquid") ||
          nextFiles.find((file) => file.path === "templates/index.liquid") ||
          nextFiles[0];
        if (firstFile) {
          const file = await themeApi.getFile(themeId, firstFile.path);
          if (!cancelled) {
            setCurrent(file);
            setDraftContent(file.content);
          }
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError.message || "Theme files could not be loaded.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [themeId, prefix]);

  useEffect(() => {
    let cancelled = false;
    async function renderPreview() {
      setPreviewLoading(true);
      setPreviewError("");
      try {
        const result = await themeApi.renderTheme(themeId, activePreviewPath);
        if (!cancelled) setPreviewHtml(result.html || "");
      } catch (previewLoadError) {
        if (!cancelled) {
          setPreviewHtml("");
          setPreviewError(previewLoadError.message || "Theme preview could not be rendered.");
        }
      } finally {
        if (!cancelled) setPreviewLoading(false);
      }
    }

    if (themeId) renderPreview();
    return () => {
      cancelled = true;
    };
  }, [themeId, activePreviewPath, previewRevision]);

  const openFile = async (filePath) => {
    if (dirty && !window.confirm("Discard your unsaved changes and open another file?")) {
      return;
    }
    setOpening(true);
    setError("");
    try {
      const file = await themeApi.getFile(themeId, filePath);
      setCurrent(file);
      setDraftContent(file.content);
    } catch (openError) {
      setError(openError.message || "File could not be opened.");
    } finally {
      setOpening(false);
    }
  };

  const save = async () => {
    if (!current || !dirty) return true;
    if (saving) return false;
    setSaving(true);
    setError("");
    try {
      const saved = await themeApi.saveFile(
        themeId,
        current.path,
        draftContent,
      );
      setCurrent((previous) => ({
        ...previous,
        ...saved,
        path: current.path,
        content: draftContent,
      }));
      try {
        await refreshFiles();
      } catch (refreshError) {
        setError(`File saved, but the file list could not refresh: ${refreshError.message}`);
      }
      setPreviewRevision((revision) => revision + 1);
      return true;
    } catch (saveError) {
      setError(saveError.message || "File could not be saved.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const saveAll = async () => {
    if (saving || visualSaving) return false;
    if (dirty && !(await save())) return false;
    if (visualEditor && visualDirty) {
      if (!visualSaveRef.current) return false;
      return (await visualSaveRef.current()) !== false;
    }
    return true;
  };

  const createFile = async (event) => {
    event.preventDefault();
    if (dirty && !window.confirm("Discard your unsaved changes and create a file?")) {
      return;
    }
    let filePath = newFilePath.trim().replace(/\\/g, "/");
    if (!filePath) return;
    if (prefix && !filePath.startsWith(prefix)) filePath = `${prefix}${filePath}`;
    if (files.some((file) => file.path === filePath)) {
      setError("A file with that path already exists.");
      return;
    }
    setError("");
    try {
      await themeApi.saveFile(themeId, filePath, "");
      await refreshFiles();
      setNewFilePath("");
      setNewFileOpen(false);
      const file = await themeApi.getFile(themeId, filePath);
      setCurrent(file);
      setDraftContent(file.content);
      setPreviewRevision((revision) => revision + 1);
    } catch (createError) {
      setError(createError.message || "File could not be created.");
    }
  };

  const deleteFile = async () => {
    if (!current) return;
    const message = dirty
      ? `Delete ${current.path} and discard unsaved changes?`
      : `Delete ${current.path}?`;
    if (!window.confirm(message)) return;
    setError("");
    try {
      await themeApi.deleteFile(themeId, current.path);
      setCurrent(null);
      setDraftContent("");
      await refreshFiles();
      setPreviewRevision((revision) => revision + 1);
    } catch (deleteError) {
      setError(deleteError.message || "File could not be deleted.");
    }
  };

  const publish = async () => {
    if (hasUnsavedChanges || saving || visualSaving) {
      setError("Save your changes before publishing.");
      return;
    }
    setPublishing(true);
    setError("");
    try {
      await themeApi.publishTheme(themeId);
      setStatus("published");
      setPreviewRevision((revision) => revision + 1);
    } catch (publishError) {
      setError(publishError.message || "Theme could not be published.");
    } finally {
      setPublishing(false);
    }
  };

  const toggleFolder = (folderPath) => {
    setExpandedFolders((previous) => {
      const next = new Set(previous);
      if (next.has(folderPath)) next.delete(folderPath);
      else next.add(folderPath);
      return next;
    });
  };

  const filteredFiles = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query
      ? files.filter((file) => file.path.toLowerCase().includes(query))
      : files;
  }, [files, search]);
  const fileTree = useMemo(() => createFileTree(filteredFiles), [filteredFiles]);

  if (!themeId) {
    return (
      <div className="m-6 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">
        Select a saved theme before opening the editor.
      </div>
    );
  }

  return (
    <section
      className={
        visualEditor
          ? "fixed inset-0 z-100 flex h-dvh min-h-0 flex-col overflow-hidden bg-white text-slate-900"
          : "flex min-h-170 flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white text-slate-900 shadow-sm"
      }
    >
      <header
        className={`relative flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-200 ${
          visualEditor ? "h-12 px-3" : "min-h-17 px-4 py-3"
        }`}
      >
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            disabled={!onBack}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
            aria-label="Back to themes"
            title="Back to themes"
          >
            <ArrowLeft size={17} />
          </button>
          {!visualEditor && (
            <div className="min-w-0">
              <p className="text-[9px] font-semibold uppercase tracking-[0.18em] text-slate-400">
                {title}
              </p>
              <div className="flex items-center gap-2">
                <h1 className="truncate text-sm font-semibold text-slate-900">
                  {themeName || "Untitled theme"}
                </h1>
                <span
                  className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                    status === "published"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {status === "published" ? "LIVE" : "DRAFT"}
                </span>
              </div>
            </div>
          )}
        </div>

        {visualEditor && (
          <div className="pointer-events-none absolute left-1/2 hidden -translate-x-1/2 items-center gap-2 sm:flex">
            <span className="max-w-48 truncate text-xs font-semibold text-slate-700">
              {themeName || "Online Store"}
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[9px] font-semibold ${
                status === "published"
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {status === "published" ? "Active" : "Draft"}
            </span>
          </div>
        )}

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-slate-200 bg-slate-50 p-1">
            {visualEditor && (
              <button
                type="button"
                onClick={() => setView("customize")}
                aria-pressed={view === "customize"}
                className={`flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-medium ${
                  view === "customize"
                    ? "bg-white text-indigo-700 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                <Eye size={14} /> Customize
              </button>
            )}
            <button
              type="button"
              onClick={() => setView("code")}
              aria-pressed={view === "code"}
              className={`flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-medium ${
                view === "code"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Code2 size={14} /> Code
            </button>
            <button
              type="button"
              onClick={() => setView("preview")}
              aria-pressed={view === "preview"}
              className={`flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[11px] font-medium ${
                view === "preview"
                  ? "bg-white text-indigo-700 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              <Eye size={14} /> Preview
            </button>
          </div>
          <button
            type="button"
            onClick={saveAll}
            disabled={!hasUnsavedChanges || saving || visualSaving}
            className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
          >
            {saving || visualSaving ? (
              <RefreshCw className="animate-spin" size={14} />
            ) : (
              <Save size={14} />
            )}
            {saving || visualSaving ? "Saving…" : "Save"}
          </button>
          <button
            type="button"
            onClick={publish}
            disabled={publishing}
            className="flex h-9 items-center gap-2 rounded-lg bg-indigo-600 px-3 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60"
          >
            {publishing ? (
              <RefreshCw className="animate-spin" size={14} />
            ) : status === "published" ? (
              <Check size={14} />
            ) : (
              <Upload size={14} />
            )}
            {publishing ? "Publishing…" : status === "published" ? "Publish update" : "Publish"}
          </button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="flex items-start justify-between gap-3 border-b border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError("")}
            className="shrink-0 font-semibold underline underline-offset-2"
          >
            Dismiss
          </button>
        </div>
      )}

      {visualEditor && (
        <div className={view === "customize" ? "flex min-h-0 flex-1" : "hidden"}>
          <VisualThemeEditor
            themeId={themeId}
            files={files}
            onPreviewSectionChange={setPreviewSectionId}
            previewSectionHandlerRef={previewSectionHandlerRef}
            previewPath={activePreviewPath}
            onPreviewChange={setVisualPreview}
            saveRef={visualSaveRef}
            onDirtyChange={setVisualDirty}
            onSavingChange={setVisualSaving}
            onSaved={saveVisualChanges}
            renderPreview={() => (
              <PreviewPanel
                html={visualPreview?.html || previewHtml}
                loading={visualPreview?.loading || previewLoading}
                error={visualPreview?.error || previewError}
                viewport={viewport}
                setViewport={setViewport}
                previewPath={activePreviewPath}
                previewOptions={previewOptions}
                setPreviewPath={setPreviewPath}
                onRefresh={() => setPreviewRevision((revision) => revision + 1)}
                expanded
                frameRef={previewFrameRef}
                selectedSectionId={previewSectionId}
                editorMode
              />
            )}
          />
        </div>
      )}
      {(!visualEditor || view !== "customize") && (
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {view === "code" && (
          <>
            <aside className="flex h-52.5 shrink-0 flex-col border-b border-slate-200 bg-[#fbfcfd] lg:h-auto lg:w-57 lg:border-b-0 lg:border-r">
              <div className="flex h-11 items-center justify-between px-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-slate-500">
                  Theme files
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => refreshFiles().catch((refreshError) => setError(refreshError.message))}
                    className="grid h-7 w-7 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                    aria-label="Refresh file list"
                    title="Refresh file list"
                  >
                    <RefreshCw size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewFilePath(prefix || "sections/new-section.liquid");
                      setNewFileOpen((open) => !open);
                    }}
                    className="grid h-7 w-7 place-items-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-indigo-700"
                    aria-label="Create file"
                    title="Create file"
                  >
                    <Plus size={16} />
                  </button>
                </div>
              </div>

              {newFileOpen && (
                <form onSubmit={createFile} className="border-y border-slate-200 bg-white p-2">
                  <label htmlFor="new-theme-file" className="mb-1 block text-[10px] font-medium text-slate-500">
                    New file path
                  </label>
                  <input
                    id="new-theme-file"
                    autoFocus
                    value={newFilePath}
                    onChange={(event) => setNewFilePath(event.target.value)}
                    className="h-8 w-full rounded-md border border-slate-200 px-2 font-mono text-[10px] outline-none focus:border-indigo-400"
                    placeholder="sections/new-section.liquid"
                  />
                  <div className="mt-2 flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setNewFileOpen(false)}
                      className="rounded px-2 py-1 text-[10px] text-slate-500 hover:bg-slate-100"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded bg-indigo-600 px-2 py-1 text-[10px] font-semibold text-white hover:bg-indigo-700"
                    >
                      Create
                    </button>
                  </div>
                </form>
              )}

              <label className="mx-3 mb-2 flex h-8 items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 text-slate-400 focus-within:border-indigo-300">
                <Search size={13} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Find a file"
                  className="min-w-0 flex-1 bg-transparent text-[11px] text-slate-700 outline-none placeholder:text-slate-400"
                />
              </label>

              <div className="min-h-0 flex-1 overflow-auto px-1 pb-3">
                {loading ? (
                  <p className="px-3 py-3 text-xs text-slate-400">Loading files…</p>
                ) : filteredFiles.length ? (
                  <FileTree
                    node={fileTree}
                    expandedFolders={expandedFolders}
                    toggleFolder={toggleFolder}
                    currentPath={current?.path}
                    onOpen={openFile}
                  />
                ) : (
                  <p className="px-3 py-3 text-xs text-slate-400">
                    {search ? "No files match your search." : "This theme has no files yet."}
                  </p>
                )}
              </div>
              <div className="border-t border-slate-200 px-3 py-2 text-[9px] text-slate-400">
                {files.length} files · Changes save to this theme
              </div>
            </aside>

            <main className="flex min-h-95 min-w-0 flex-1 flex-col">
              {opening ? (
                <div className="grid flex-1 place-items-center text-xs text-slate-500">
                  Opening file…
                </div>
              ) : current ? (
                <div className="flex min-h-0 flex-1 flex-col">
                  <div className="flex h-10 items-center justify-between border-b border-slate-200 bg-white px-4">
                    <div className="flex min-w-0 items-center gap-2 text-[11px] text-slate-500">
                      <FileIcon path={current.path} />
                      <span className="truncate">{current.path}</span>
                    </div>
                    <button
                      type="button"
                      onClick={deleteFile}
                      className="ml-2 grid h-7 w-7 shrink-0 place-items-center rounded-md text-slate-400 transition hover:bg-rose-50 hover:text-rose-600"
                      aria-label="Delete current file"
                      title="Delete file"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                  <div className="min-h-0 flex-1">
                    {current.encoding === "base64" ? (
                      <BinaryAssetViewer file={current} />
                    ) : (
                      <CodeEditor
                        path={current.path}
                        content={draftContent}
                        onChange={setDraftContent}
                        onSave={save}
                        saving={saving}
                        dirty={dirty}
                      />
                    )}
                  </div>
                </div>
              ) : (
                <div className="grid flex-1 place-items-center p-8 text-center">
                  <div>
                    <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-indigo-50 text-indigo-600">
                      <FileCode2 size={21} />
                    </div>
                    <h2 className="mt-3 text-sm font-semibold text-slate-800">
                      {loading ? "Preparing your workspace" : "Choose a theme file"}
                    </h2>
                    <p className="mt-1 max-w-xs text-xs leading-5 text-slate-500">
                      {loading
                        ? "Theme files are loading."
                        : "Select a file from the explorer to start editing."}
                    </p>
                  </div>
                </div>
              )}
            </main>
          </>
        )}

          {view === "preview" && (
            <div className="flex min-h-140 flex-1">
            <PreviewPanel
              html={previewHtml}
              loading={previewLoading}
              error={previewError}
              viewport={viewport}
              setViewport={setViewport}
                previewPath={activePreviewPath}
                previewOptions={previewOptions}
                setPreviewPath={setPreviewPath}
                onRefresh={() => setPreviewRevision((revision) => revision + 1)}
                expanded
            />
          </div>
        )}

        {view === "code" && (
          <div className="hidden min-h-140 xl:flex">
            <PreviewPanel
              html={previewHtml}
              loading={previewLoading}
              error={previewError}
              viewport={viewport}
              setViewport={setViewport}
              previewPath={activePreviewPath}
              previewOptions={previewOptions}
              setPreviewPath={setPreviewPath}
              onRefresh={() => setPreviewRevision((revision) => revision + 1)}
            />
          </div>
        )}
      </div>
      )}
    </section>
  );
}
