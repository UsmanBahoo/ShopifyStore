import React, { useState, useRef, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { addCollection, updateCollection } from "../../../lib/collectionsStore";
import SelectFileModal from "./SelectFileModal";
import {
  Tags,
  ChevronRight,
  ChevronsUpDown,
  ChevronDown,
  Upload,
  Plus,
  Search,
  LayoutGrid,
  List as ListIcon,
  BookOpen,
  Pencil,
  Bold,
  Italic,
  Underline,
  AlignLeft,
  AlignCenter,
  AlignRight,
  AlignJustify,
  MoreHorizontal,
  Code2,
  X,
  Link as LinkIcon,
  Image as ImageIcon,
  PlayCircle,
  Table,
  List,
  ListOrdered,
  IndentDecrease,
  IndentIncrease,
  Ban,
} from "lucide-react";

const PARAGRAPH_OPTIONS = [
  { label: "Paragraph", tag: "P" },
  { label: "Heading 1", tag: "H1" },
  { label: "Heading 2", tag: "H2" },
  { label: "Heading 3", tag: "H3" },
  { label: "Heading 4", tag: "H4" },
  { label: "Heading 5", tag: "H5" },
  { label: "Heading 6", tag: "H6" },
  { label: "Blockquote", tag: "BLOCKQUOTE" },
];

const COLOR_OPTIONS = [
  { label: "Default", value: "#111827" },
  { label: "Gray", value: "#6b7280" },
  { label: "Red", value: "#dc2626" },
  { label: "Orange", value: "#ea580c" },
  { label: "Green", value: "#16a34a" },
  { label: "Blue", value: "#2563eb" },
  { label: "Purple", value: "#9333ea" },
];

const TABLE_SIZES = [
  { label: "2 x 2", rows: 2, cols: 2 },
  { label: "3 x 3", rows: 3, cols: 3 },
  { label: "4 x 3", rows: 4, cols: 3 },
];

const ALIGN_OPTIONS = [
  { label: "Left", command: "justifyLeft", icon: AlignLeft },
  { label: "Center", command: "justifyCenter", icon: AlignCenter },
  { label: "Right", command: "justifyRight", icon: AlignRight },
  { label: "Justify", command: "justifyFull", icon: AlignJustify },
];

function ToolbarDropdown({ trigger, isOpen, onToggle, children, align = "left" }) {
  return (
    <div className="relative">
      <button
        type="button"
        onMouseDown={(e) => e.preventDefault()}
        onClick={onToggle}
        className="flex items-center gap-1 rounded px-2 py-1 text-sm hover:bg-gray-100"
      >
        {trigger}
      </button>
      {isOpen && (
        <div
          className={`absolute top-full z-20 mt-1 min-w-40 overflow-hidden rounded-lg border border-gray-100 bg-white py-1 shadow-lg ${
            align === "right" ? "right-0" : "left-0"
          }`}
        >
          {children}
        </div>
      )}
    </div>
  );
}

function DescriptionEditor({ value = "", onChange = () => {} }) {
  const [focused, setFocused] = useState(false);
  const [openMenu, setOpenMenu] = useState(null); // 'paragraph' | 'color' | 'align' | 'more' | null
  const [codeView, setCodeView] = useState(false);
  const [html, setHtml] = useState(value || "");
  const [isEmpty, setIsEmpty] = useState(!value || value.trim().length === 0);
  const editorRef = useRef(null);
  const contentImageInputRef = useRef(null);
  const [subMenu, setSubMenu] = useState(null); // 'table' | null

  const toggleMenu = (name) =>
    setOpenMenu((prev) => (prev === name ? null : name));

  const runCommand = (command, value = null) => {
    editorRef.current && editorRef.current.focus();
    document.execCommand(command, false, value);
    setOpenMenu(null);
    syncHtml();
  };

  // Make the browser wrap new lines in <p> tags (instead of bare <div>s)
  // so typed content is always well-formed HTML.
  useEffect(() => {
    try {
      document.execCommand("defaultParagraphSeparator", false, "p");
    } catch {
      // no-op: unsupported in some browsers, harmless to skip
    }
  }, []);

  useEffect(() => {
    if (!codeView) {
      setHtml(value || "");
      setIsEmpty(!value || value.trim().length === 0);
    }
  }, [value, codeView]);

  const syncHtml = () => {
    const el = editorRef.current;
    if (!el) return;

    // If the user typed directly into the editor without any formatting,
    // the browser leaves a bare text node at the root instead of wrapping
    // it in a block element. Wrap it in a <p> so the stored value is
    // always well-formed HTML, and keep the caret in place.
    const firstChild = el.childNodes[0];
    if (firstChild && firstChild.nodeType === Node.TEXT_NODE) {
      const selection = window.getSelection();
      const hadSelection = selection && selection.rangeCount > 0;
      const savedRange = hadSelection ? selection.getRangeAt(0).cloneRange() : null;

      const p = document.createElement("p");
      while (el.firstChild) {
        p.appendChild(el.firstChild);
      }
      el.appendChild(p);

      if (savedRange && el.contains(savedRange.startContainer) === false) {
        // The original text node moved into <p>; place the caret at the end.
        const range = document.createRange();
        range.selectNodeContents(p);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    }

    const content = el.innerHTML;
    setHtml(content);
    setIsEmpty(el.textContent.trim().length === 0);
    onChange(content);
  };

  const handleCodeToggle = () => {
    if (!codeView && editorRef.current) {
      setHtml(editorRef.current.innerHTML);
    }
    setCodeView((v) => !v);
  };

  const handleCodeChange = (e) => {
    const nextValue = e.target.value;
    setHtml(nextValue);
    onChange(nextValue);
  };

  const insertHtmlAtCursor = (html) => {
    editorRef.current && editorRef.current.focus();
    document.execCommand("insertHTML", false, html);
    syncHtml();
  };

  const handleLink = () => {
    const url = window.prompt("Enter a URL");
    if (!url) return;
    runCommand("createLink", url);
  };

  const insertImageIntoContent = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      // Trailing empty paragraph gives the cursor somewhere typable right
      // after the image, instead of getting stuck inside/after the <img>
      // (which otherwise blocks typing when inserted inside a heading, a
      // list item, or at the end of a paragraph).
      insertHtmlAtCursor(
        `<img src="${reader.result}" alt="${file.name}" style="max-width:100%;border-radius:8px;margin:8px 0;" /><p><br/></p>`
      );
      setOpenMenu(null);
    };
    reader.readAsDataURL(file);
  };

  const onContentImageChange = (e) => {
    const file = e.target.files && e.target.files[0];
    insertImageIntoContent(file);
    e.target.value = "";
  };

  const handleVideo = () => {
    const url = window.prompt("Paste a video URL");
    if (!url) return;
    insertHtmlAtCursor(
      `<video src="${url}" controls style="max-width:100%;border-radius:8px;margin:8px 0;"></video><p><br/></p>`
    );
    setOpenMenu(null);
  };

  const insertTable = (rows, cols) => {
    let tableHtml = '<table style="border-collapse:collapse;width:100%;margin:8px 0;">';
    for (let r = 0; r < rows; r++) {
      tableHtml += "<tr>";
      for (let c = 0; c < cols; c++) {
        tableHtml += `<td style="border:1px solid #d1d5db;padding:6px 8px;min-width:40px;">&nbsp;</td>`;
      }
      tableHtml += "</tr>";
    }
    tableHtml += "</table><p><br/></p>";
    insertHtmlAtCursor(tableHtml);
    setSubMenu(null);
    setOpenMenu(null);
  };

  useEffect(() => {
    if (!codeView && editorRef.current) {
      editorRef.current.innerHTML = html;
      setIsEmpty(editorRef.current.textContent.trim().length === 0);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [codeView]);

  return (
    <div
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) {
          setFocused(false);
          setOpenMenu(null);
        }
      }}
      className={`mt-2 rounded-lg border bg-white transition-colors ${
        focused ? "border-blue-500 ring-1 ring-blue-500" : "border-gray-200"
      }`}
    >
      {/* Toolbar */}
      <input
        ref={contentImageInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onContentImageChange}
      />
      <div className="flex items-center gap-1 px-2 py-1.5 text-gray-600">
        <ToolbarDropdown
          trigger={
            <>
              Paragraph
              <ChevronDown className="h-3.5 w-3.5" strokeWidth={2} />
            </>
          }
          isOpen={openMenu === "paragraph"}
          onToggle={() => toggleMenu("paragraph")}
        >
          {PARAGRAPH_OPTIONS.map((opt) => (
            <button
              key={opt.tag}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => runCommand("formatBlock", opt.tag)}
              className="block w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-50"
            >
              {opt.label}
            </button>
          ))}
        </ToolbarDropdown>

        <span className="mx-1 h-4 w-px bg-gray-200" />

        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand("bold")}
          className="rounded p-1.5 hover:bg-gray-100"
        >
          <Bold className="h-3.5 w-3.5" strokeWidth={2.5} />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand("italic")}
          className="rounded p-1.5 hover:bg-gray-100"
        >
          <Italic className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => runCommand("underline")}
          className="rounded p-1.5 hover:bg-gray-100"
        >
          <Underline className="h-3.5 w-3.5" strokeWidth={2} />
        </button>

        <ToolbarDropdown
          trigger={
            <>
              <span className="text-sm font-medium underline decoration-2 underline-offset-2">
                A
              </span>
              <ChevronDown className="h-3 w-3" strokeWidth={2} />
            </>
          }
          isOpen={openMenu === "color"}
          onToggle={() => toggleMenu("color")}
        >
          <div className="grid grid-cols-4 gap-1.5 p-2">
            {COLOR_OPTIONS.map((c) => (
              <button
                key={c.value}
                type="button"
                title={c.label}
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => runCommand("foreColor", c.value)}
                className="h-6 w-6 rounded-full border border-gray-200"
                style={{ backgroundColor: c.value }}
              />
            ))}
          </div>
        </ToolbarDropdown>

        <span className="mx-1 h-4 w-px bg-gray-200" />

        <ToolbarDropdown
          trigger={
            <>
              <AlignLeft className="h-3.5 w-3.5" strokeWidth={2} />
              <ChevronDown className="h-3 w-3" strokeWidth={2} />
            </>
          }
          isOpen={openMenu === "align"}
          onToggle={() => toggleMenu("align")}
        >
          {ALIGN_OPTIONS.map((opt) => {
            const Icon = opt.icon;
            return (
              <button
                key={opt.command}
                type="button"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => runCommand(opt.command)}
                className="flex w-full items-center gap-2 px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-50"
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={2} />
                {opt.label}
              </button>
            );
          })}
        </ToolbarDropdown>

        <span className="mx-1 h-4 w-px bg-gray-200" />

        {/* More: opens the icon-grid popup shown in the reference screenshot */}
        <div className="relative">
          <button
            type="button"
            title="More"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              toggleMenu("more");
              setSubMenu(null);
            }}
            className={`rounded p-1.5 hover:bg-gray-100 ${
              openMenu === "more" ? "bg-gray-100" : ""
            }`}
          >
            <MoreHorizontal className="h-3.5 w-3.5" strokeWidth={2} />
          </button>

          {openMenu === "more" && (
            <div className="absolute left-0 top-full z-20 mt-1 w-fit rounded-xl border border-gray-100 bg-white p-2 shadow-lg">
              {/* Row 1: link, emoji, video, table */}
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  title="Insert link"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleLink}
                  className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                >
                  <LinkIcon className="h-3.5 w-3.5" strokeWidth={2} />
                </button>

                <button
                  type="button"
                  title="Insert image"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => contentImageInputRef.current?.click()}
                  className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                >
                  <ImageIcon className="h-3.5 w-3.5" strokeWidth={2} />
                </button>

                <button
                  type="button"
                  title="Insert video"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={handleVideo}
                  className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                >
                  <PlayCircle className="h-3.5 w-3.5" strokeWidth={2} />
                </button>

                <div className="relative">
                  <button
                    type="button"
                    title="Insert table"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() =>
                      setSubMenu((prev) => (prev === "table" ? null : "table"))
                    }
                    className={`flex items-center gap-0.5 rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800 ${
                      subMenu === "table" ? "bg-gray-100" : ""
                    }`}
                  >
                    <Table className="h-3.5 w-3.5" strokeWidth={2} />
                    <ChevronDown className="h-3 w-3" strokeWidth={2} />
                  </button>
                  {subMenu === "table" && (
                    <div className="absolute left-0 top-full z-30 mt-1 w-32 overflow-hidden rounded-lg border border-gray-100 bg-white py-1 shadow-lg">
                      {TABLE_SIZES.map((t) => (
                        <button
                          key={t.label}
                          type="button"
                          onMouseDown={(e) => e.preventDefault()}
                          onClick={() => insertTable(t.rows, t.cols)}
                          className="block w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-50"
                        >
                          {t.label} table
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Row 2: bullet list, numbered list, outdent, indent, clear formatting */}
              <div className="mt-1 flex items-center gap-1">
                <button
                  type="button"
                  title="Bulleted list"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runCommand("insertUnorderedList")}
                  className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                >
                  <List className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  title="Numbered list"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runCommand("insertOrderedList")}
                  className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                >
                  <ListOrdered className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  title="Decrease indent"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runCommand("outdent")}
                  className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                >
                  <IndentDecrease className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
                <button
                  type="button"
                  title="Increase indent"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runCommand("indent")}
                  className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                >
                  <IndentIncrease className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
                <span className="mx-0.5 h-4 w-px bg-gray-200" />
                <button
                  type="button"
                  title="Clear formatting"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => runCommand("removeFormat")}
                  className="rounded p-1.5 text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                >
                  <Ban className="h-3.5 w-3.5" strokeWidth={2} />
                </button>
              </div>
            </div>
          )}
        </div>

        <div className="ml-auto">
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={handleCodeToggle}
            className={`rounded p-1.5 hover:bg-gray-100 ${
              codeView ? "bg-gray-100 text-gray-900" : ""
            }`}
          >
            <Code2 className="h-3.5 w-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Editable area */}
      {codeView ? (
        <textarea
          value={html}
          onChange={handleCodeChange}
          rows={5}
          spellCheck={false}
          className="w-full resize-none bg-gray-50 px-3 pb-3 pt-1 font-mono text-xs text-gray-700 outline-none"
        />
      ) : (
        <div className="relative">
          {isEmpty && (
            <span className="pointer-events-none absolute left-3 top-1 text-sm text-gray-300">
              Add description
            </span>
          )}
          <div
            ref={editorRef}
            contentEditable
            suppressContentEditableWarning
            onInput={syncHtml}
            className="min-h-24 w-full bg-transparent px-3 pb-3 pt-1 text-sm text-gray-700 outline-none [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:text-base [&_h3]:font-semibold [&_blockquote]:border-l-2 [&_blockquote]:border-gray-200 [&_blockquote]:pl-3 [&_blockquote]:text-gray-500 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:text-blue-600 [&_a]:underline"
          />
        </div>
      )}
    </div>
  );
}

function ImageUpload({ value = null, onChange = () => {}, onClick = () => {} }) {
  const [preview, setPreview] = useState(value);

  useEffect(() => {
    setPreview(value || null);
  }, [value]);

  const handleRemove = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setPreview(null);
    onChange(null);
  };

  if (preview) {
    return (
      <div
        className="group relative h-full w-full min-h-37.5 cursor-pointer overflow-hidden rounded-xl border border-gray-100"
        onClick={onClick}
      >
        <img
          src={preview}
          alt="Collection"
          className="block h-full w-full object-cover"
        />
        <button
          type="button"
          onClick={handleRemove}
          className="absolute right-1.5 top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-gray-600 opacity-0 shadow-sm transition-opacity hover:bg-white group-hover:opacity-100"
        >
          <X className="h-3.5 w-3.5" strokeWidth={2} />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-full w-full min-h-37.5 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 text-gray-300 transition-colors hover:border-gray-300 hover:text-gray-400"
    >
      <Upload className="h-5 w-5" strokeWidth={2} />
    </button>
  );
}

function SkeletonCard() {
  return (
    <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-3 h-42.5 flex flex-col justify-end gap-2">
      <div className="flex-1 rounded-lg bg-gray-100" />
      <div className="h-2.5 w-3/4 rounded bg-gray-100" />
      <div className="h-2.5 w-1/2 rounded bg-gray-100" />
    </div>
  );
}

export default function AddCollection() {
  const navigate = useNavigate();
  const location = useLocation();
  const editingCollection = location.state?.collection;
  const [title, setTitle] = useState(editingCollection?.title || "");
  const [description, setDescription] = useState(editingCollection?.description || "");
  const [image, setImage] = useState(editingCollection?.image || null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [showSelectFileModal, setShowSelectFileModal] = useState(false);

  const saveCollection = async () => {
    if (isSaving) return;
    const trimmedTitle = title.trim();
    const collectionTitle = trimmedTitle || "Untitled collection";

    const payload = {
      title: collectionTitle,
      description,
      image,
      salesChannels: editingCollection?.salesChannels ?? 2,
    };

    setIsSaving(true);
    setSaveError("");
    try {
      if (editingCollection?.id) {
        await updateCollection(editingCollection.id, payload);
      } else {
        await addCollection(payload);
      }
      navigate("/collections");
    } catch (error) {
      setSaveError(error.message || "Collection save nahi ho saki. Dobara koshish karein.");
    } finally {
      setIsSaving(false);
    }
  };

  useEffect(() => {
    const handleSaveEvent = () => saveCollection();
    window.addEventListener("collection:save", handleSaveEvent);

    return () => {
      window.removeEventListener("collection:save", handleSaveEvent);
    };
  }, [title, description, image, editingCollection]);

  return (
    <div className="min-h-screen w-full bg-[#f0f0f1] p-8 font-sans text-gray-900">
      {/* Breadcrumb */}
      <div className="mb-4 flex items-center gap-1.5 text-sm text-gray-500">
        <Tags className="h-4 w-4" strokeWidth={2} />
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-gray-900">Add collection</span>
      </div>

      {saveError && (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {saveError}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-5 items-start">
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-5">
          {/* Title / image card */}
          <div className="rounded-2xl bg-white shadow-sm p-5">
            <div className="flex gap-5 items-stretch">
              <div className="shrink-0 w-56">
                <ImageUpload
                  value={image}
                  onChange={setImage}
                  onClick={() => setShowSelectFileModal(true)}
                />
              </div>

              <div className="flex-1 min-w-0">
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Add title"
                  className="w-full bg-transparent text-2xl font-semibold text-gray-900 placeholder-gray-300 outline-none"
                />
                <DescriptionEditor value={description} onChange={setDescription} />
              </div>
            </div>

            <div className="mt-4 flex justify-end border-t border-gray-100 pt-3">
              <button className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700">
                <span className="text-base leading-none">⛃</span>
                2 channels
                <ChevronsUpDown className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Collection items card */}
          <div className="rounded-2xl bg-white shadow-sm">
            <div className="flex items-center justify-between px-5 pt-5 pb-4">
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-semibold text-gray-900">Collection items</h2>
                <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-gray-100 px-1.5 text-xs font-medium text-gray-500">
                  0
                </span>
              </div>
              <p className="text-sm text-gray-400">Add conditions or products to populate your collection</p>
            </div>

            <div className="px-5">
              <div className="flex w-fit items-center gap-1 rounded-lg bg-gray-100 p-1">
                <button className="flex h-7 w-8 items-center justify-center rounded-md bg-white shadow-sm">
                  <LayoutGrid className="h-4 w-4 text-gray-700" strokeWidth={2} />
                </button>
                <button className="flex h-7 w-8 items-center justify-center rounded-md text-gray-400 hover:text-gray-600">
                  <ListIcon className="h-4 w-4" strokeWidth={2} />
                </button>
                <button className="flex h-7 items-center gap-1 rounded-md px-2 text-gray-400 hover:text-gray-600">
                  <BookOpen className="h-4 w-4" strokeWidth={2} />
                  <span className="text-xs font-medium">4</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          </div>

          {/* Theme template card */}
          <div className="rounded-2xl bg-white shadow-sm p-5">
            <h2 className="text-[15px] font-semibold text-gray-900 mb-3">Theme template</h2>
            <div className="relative">
              <select className="w-full appearance-none rounded-lg border border-gray-200 bg-white py-2 pl-3 pr-9 text-sm text-gray-700 outline-none focus:border-gray-300">
                <option>Default blog post</option>
              </select>
              <ChevronsUpDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-gray-400" />
            </div>
          </div>

          {/* Search engine listing card */}
          <div className="rounded-2xl bg-white shadow-sm p-5">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[15px] font-semibold text-gray-900">Search engine listing</h2>
              <button className="text-gray-400 hover:text-gray-600">
                <Pencil className="h-4 w-4" strokeWidth={2} />
              </button>
            </div>
            <p className="text-sm text-blue-700">My Store</p>
            <p className="text-sm text-gray-400">
              https://d6iqfh-d0.myshopify.com &rsaquo; collections &rsaquo;
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-3">
          <div className="rounded-2xl bg-white shadow-sm p-4">
            <button className="flex w-full items-center justify-between text-sm font-medium text-gray-900">
              <span className="flex items-center gap-1.5">
                <Tags className="h-3.5 w-3.5 text-gray-400" strokeWidth={2} />
                Products
              </span>
              <ChevronsUpDown className="h-3.5 w-3.5 text-gray-400" />
            </button>

            <div className="mt-3 flex gap-2">
              <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 py-2 text-sm text-gray-600 hover:bg-gray-50">
                <Plus className="h-3.5 w-3.5" />
                Add condition
              </button>
              <button className="flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-gray-200 py-2 text-sm text-gray-600 hover:bg-gray-50">
                <Search className="h-3.5 w-3.5" />
                Add products
              </button>
            </div>
          </div>

          <div className="rounded-2xl bg-white shadow-sm p-4">
            <button className="flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-800">
              <Plus className="h-3.5 w-3.5" />
              Exclude
            </button>
          </div>

          <button className="flex items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-transparent py-4 text-gray-400 hover:border-gray-300 hover:text-gray-500 transition-colors">
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {showSelectFileModal && (
        <SelectFileModal
          onClose={() => setShowSelectFileModal(false)}
          onDone={(selectedFiles) => {
            const selectedImage = selectedFiles?.find((file) => file?.src);
            if (selectedImage?.src) setImage(selectedImage.src);
            setShowSelectFileModal(false);
          }}
          onSelect={(selectedFile) => setImage(selectedFile.src)}
        />
      )}
    </div>
  );
}