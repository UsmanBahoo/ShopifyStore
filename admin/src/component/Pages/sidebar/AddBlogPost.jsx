import React, { useState, useRef, useCallback, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { addBlog, updateBlog } from "../../../lib/blogsStore";
import {
  Sparkles,
  History,
  Bold,
  Italic,
  Underline,
  ChevronDown,
  AlignLeft,
  AlignCenter,
  AlignRight,
  Link2,
  Image,
  PlayCircle,
  Table,
  MoreHorizontal,
  Code2,
  Pencil,
  Eye,
  Type,
  Check,
} from "lucide-react";

const PARAGRAPH_STYLES = [
  { label: "Paragraph", tag: "p" },
  { label: "Heading 1", tag: "h1" },
  { label: "Heading 2", tag: "h2" },
  { label: "Heading 3", tag: "h3" },
  { label: "Heading 4", tag: "h4" },
  { label: "Heading 5", tag: "h5" },
   { label: "Heading 6", tag: "h6" },
  { label: "Quote", tag: "blockquote" },
];

const TEXT_COLORS = [
  "#111827",
  "#DC2626",
  "#D97706",
  "#16A34A",
  "#2563EB",
  "#7C3AED",
];

const ALIGN_OPTIONS = [
  { value: "left", icon: AlignLeft, label: "Align left" },
  { value: "center", icon: AlignCenter, label: "Align center" },
  { value: "right", icon: AlignRight, label: "Align right" },
];

function ToolbarButton({ onMouseDown, active, children, title }) {
  return (
    <button
      type="button"
      title={title}
      onMouseDown={(e) => {
        e.preventDefault();
        onMouseDown();
      }}
      className={`rounded p-1.5 hover:bg-gray-100 ${
        active ? "bg-gray-200" : ""
      }`}
    >
      {children}
    </button>
  );
}

export default function AddBlogPost() {
  const navigate = useNavigate();
  const location = useLocation();
  const editingPost = location.state?.post;
  const isEditMode = Boolean(editingPost?.id);

  const [visibility, setVisibility] = useState(editingPost?.visibility === "Visible" ? "visible" : "hidden");
  const editorRef = useRef(null);
  const imageInputRef = useRef(null);
  const contentImageInputRef = useRef(null);
  const [featuredImage, setFeaturedImage] = useState(
    editingPost?.thumbnail
      ? { url: editingPost.thumbnail, name: editingPost.title || "Blog image" }
      : null
  );
  const [isDragging, setIsDragging] = useState(false);
  const [title, setTitle] = useState(editingPost?.title || "");
  const [excerptOpen, setExcerptOpen] = useState(false);
  const [excerpt, setExcerpt] = useState(editingPost?.excerpt || "");

  const [paragraphOpen, setParagraphOpen] = useState(false);
  const [colorOpen, setColorOpen] = useState(false);
  const [alignOpen, setAlignOpen] = useState(false);
  const [tableOpen, setTableOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [showHtml, setShowHtml] = useState(false);
  const [htmlValue, setHtmlValue] = useState("");
  const [currentBlock, setCurrentBlock] = useState("Paragraph");
  const [currentAlign, setCurrentAlign] = useState("left");
  const [activeMarks, setActiveMarks] = useState({
    bold: false,
    italic: false,
    underline: false,
  });
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    if (!editingPost) return;

    setVisibility(editingPost.visibility === "Visible" ? "visible" : "hidden");
    setTitle(editingPost.title || "");
    setExcerpt(editingPost.excerpt || "");
    setFeaturedImage(
      editingPost.thumbnail
        ? { url: editingPost.thumbnail, name: editingPost.title || "Blog image" }
        : null
    );

    if (editingPost.content && editorRef.current) {
      editorRef.current.innerHTML = editingPost.content;
    }
  }, [editingPost]);

  const closeAllMenus = () => {
    setParagraphOpen(false);
    setColorOpen(false);
    setAlignOpen(false);
    setTableOpen(false);
    setMoreOpen(false);
  };

  const focusEditor = () => {
    if (editorRef.current) editorRef.current.focus();
  };

  const refreshState = useCallback(() => {
    setActiveMarks({
      bold: document.queryCommandState("bold"),
      italic: document.queryCommandState("italic"),
      underline: document.queryCommandState("underline"),
    });
    if (document.queryCommandState("justifyCenter")) setCurrentAlign("center");
    else if (document.queryCommandState("justifyRight")) setCurrentAlign("right");
    else setCurrentAlign("left");

    const block = document.queryCommandValue("formatBlock");
    const found = PARAGRAPH_STYLES.find(
      (s) => s.tag.toLowerCase() === (block || "").toLowerCase()
    );
    setCurrentBlock(found ? found.label : "Paragraph");
  }, []);

  const exec = (command, value = null) => {
    focusEditor();
    document.execCommand(command, false, value);
    refreshState();
    closeAllMenus();
  };

  const applyBlock = (tag, label) => {
    focusEditor();
    document.execCommand("formatBlock", false, tag);
    setCurrentBlock(label);
    setParagraphOpen(false);
  };

  const applyAlign = (value) => {
    focusEditor();
    if (value === "left") exec("justifyLeft");
    else if (value === "center") exec("justifyCenter");
    else exec("justifyRight");
    setCurrentAlign(value);
  };

  const insertLink = () => {
    const url = window.prompt("Enter a URL");
    if (url) exec("createLink", url);
  };

  const insertTable = (rows, cols) => {
    focusEditor();
    let html = '<table style="border-collapse:collapse;width:100%">';
    for (let r = 0; r < rows; r++) {
      html += "<tr>";
      for (let c = 0; c < cols; c++) {
        html +=
          '<td style="border:1px solid #d1d5db;padding:6px 8px;min-width:40px">&nbsp;</td>';
      }
      html += "</tr>";
    }
    html += "</table><p><br/></p>";
    document.execCommand("insertHTML", false, html);
    setTableOpen(false);
  };

  const toggleHtmlView = () => {
    if (!showHtml) {
      setHtmlValue(editorRef.current ? editorRef.current.innerHTML : "");
      setShowHtml(true);
    } else {
      if (editorRef.current) editorRef.current.innerHTML = htmlValue;
      setShowHtml(false);
    }
    setMoreOpen(false);
  };

  const handleImageFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      setFeaturedImage({ url: reader.result, name: file.name });
    };
    reader.readAsDataURL(file);
  };

  const onImageInputChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleImageFile(file);
    e.target.value = "";
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleImageFile(file);
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const removeImage = () => {
    setFeaturedImage(null);
  };

  // Insert an image directly into the content editor
  const insertImageIntoContent = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      focusEditor();
      document.execCommand(
        "insertHTML",
        false,
        `<img src="${reader.result}" alt="${file.name}" style="max-width:100%;border-radius:6px;margin:8px 0" /><p><br/></p>`
      );
    };
    reader.readAsDataURL(file);
  };

  const onContentImageChange = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) insertImageIntoContent(file);
    e.target.value = "";
  };

  const canSave = title.trim() !== "";

  const handleSave = async () => {
    if (!canSave || isSaving) return;

    const postPayload = {
      title: title.trim(),
      thumbnail: featuredImage?.url || "",
      visibility,
      excerpt: excerpt.trim(),
      content: editorRef.current ? editorRef.current.innerHTML : "",
    };

    setIsSaving(true);
    setSaveError("");
    try {
      if (isEditMode && editingPost?.id) {
        await updateBlog(editingPost.id, postPayload);
      } else {
        await addBlog(postPayload);
      }
      navigate("/blogs");
    } catch (error) {
      setSaveError(error.message || "Blog post save nahi ho saka. Dobara koshish karein.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#f1f1f1] p-8">
      {/* Breadcrumb / Header */}
      <div className="mb-4 flex items-center gap-2 text-[15px] text-gray-800">
        <Pencil className="h-4 w-4 text-gray-700" />
        <span className="text-gray-500">›</span>
        <h1 className="text-[15px] font-semibold text-gray-900">
          Add blog post
        </h1>
      </div>

      {saveError && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
          {saveError}
        </div>
      )}

      {/* Layout: left main column + right sidebar */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_320px]">
        {/* LEFT COLUMN */}
        <div className="flex flex-col gap-5">
          {/* Title + Content card */}
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <label className="mb-2 block text-sm font-medium text-gray-900">
              Title
            </label>
            <div className="relative mb-5">
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Blog about your latest products or deals"
                className="w-full rounded-md border border-gray-300 px-3 py-2 pr-9 text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-gray-400"
              />
              <Sparkles className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            </div>

            <label className="mb-2 block text-sm font-medium text-gray-900">
              Content
            </label>
            <div className="rounded-md border border-gray-300">
              {/* Toolbar */}
              <div className="relative flex flex-wrap items-center gap-1 border-b border-gray-200 px-2 py-1.5">
                <ToolbarButton title="AI assist" onMouseDown={() => {}}>
                  <Sparkles className="h-4 w-4 text-gray-600" />
                </ToolbarButton>

                {/* Paragraph style dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setParagraphOpen((o) => !o);
                      setColorOpen(false);
                      setAlignOpen(false);
                      setTableOpen(false);
                      setMoreOpen(false);
                    }}
                    className="flex items-center gap-1 rounded px-2 py-1.5 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    {currentBlock}
                    <ChevronDown className="h-3.5 w-3.5" />
                  </button>
                  {paragraphOpen && (
                    <div className="absolute left-0 top-full z-20 mt-1 w-40 rounded-md border border-gray-200 bg-white py-1 shadow-lg">
                      {PARAGRAPH_STYLES.map((s) => (
                        <button
                          key={s.tag}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            applyBlock(s.tag, s.label);
                          }}
                          className="flex w-full items-center justify-between px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100"
                        >
                          {s.label}
                          {currentBlock === s.label && (
                            <Check className="h-3.5 w-3.5 text-gray-500" />
                          )}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="mx-1 h-5 w-px bg-gray-200" />

                <ToolbarButton
                  title="Bold"
                  active={activeMarks.bold}
                  onMouseDown={() => exec("bold")}
                >
                  <Bold className="h-4 w-4 text-gray-700" />
                </ToolbarButton>
                <ToolbarButton
                  title="Italic"
                  active={activeMarks.italic}
                  onMouseDown={() => exec("italic")}
                >
                  <Italic className="h-4 w-4 text-gray-700" />
                </ToolbarButton>
                <ToolbarButton
                  title="Underline"
                  active={activeMarks.underline}
                  onMouseDown={() => exec("underline")}
                >
                  <Underline className="h-4 w-4 text-gray-700" />
                </ToolbarButton>

                {/* Text color dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setColorOpen((o) => !o);
                      setParagraphOpen(false);
                      setAlignOpen(false);
                      setTableOpen(false);
                      setMoreOpen(false);
                    }}
                    className="flex items-center gap-0.5 rounded px-1.5 py-1.5 hover:bg-gray-100"
                  >
                    <Type className="h-4 w-4 text-gray-700" />
                    <ChevronDown className="h-3.5 w-3.5 text-gray-600" />
                  </button>
                  {colorOpen && (
                    <div className="absolute left-0 top-full z-20 mt-1 flex w-40 flex-wrap gap-1.5 rounded-md border border-gray-200 bg-white p-2 shadow-lg">
                      {TEXT_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            exec("foreColor", c);
                          }}
                          style={{ backgroundColor: c }}
                          className="h-5 w-5 rounded-full border border-gray-200"
                          title={c}
                        />
                      ))}
                    </div>
                  )}
                </div>

                <div className="mx-1 h-5 w-px bg-gray-200" />

                {/* Align dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setAlignOpen((o) => !o);
                      setParagraphOpen(false);
                      setColorOpen(false);
                      setTableOpen(false);
                      setMoreOpen(false);
                    }}
                    className="flex items-center gap-0.5 rounded px-1.5 py-1.5 hover:bg-gray-100"
                  >
                    {(() => {
                      const Cur = ALIGN_OPTIONS.find(
                        (a) => a.value === currentAlign
                      ).icon;
                      return <Cur className="h-4 w-4 text-gray-700" />;
                    })()}
                    <ChevronDown className="h-3.5 w-3.5 text-gray-600" />
                  </button>
                  {alignOpen && (
                    <div className="absolute left-0 top-full z-20 mt-1 flex w-32 flex-col rounded-md border border-gray-200 bg-white py-1 shadow-lg">
                      {ALIGN_OPTIONS.map((a) => (
                        <button
                          key={a.value}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            applyAlign(a.value);
                            setAlignOpen(false);
                          }}
                          className="flex items-center gap-2 px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100"
                        >
                          <a.icon className="h-4 w-4" />
                          {a.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <ToolbarButton title="Insert link" onMouseDown={insertLink}>
                  <Link2 className="h-4 w-4 text-gray-700" />
                </ToolbarButton>

                {/* Insert image into content */}
                <input
                  ref={contentImageInputRef}
                  type="file"
                  accept="image/*"
                  onChange={onContentImageChange}
                  className="hidden"
                />
                <ToolbarButton
                  title="Insert image"
                  onMouseDown={() => contentImageInputRef.current?.click()}
                >
                  <Image className="h-4 w-4 text-gray-700" />
                </ToolbarButton>

                <ToolbarButton
                  title="Insert video embed"
                  onMouseDown={() => {
                    const url = window.prompt("Enter a video URL");
                    if (url && editorRef.current) {
                      focusEditor();
                      document.execCommand(
                        "insertHTML",
                        false,
                        `<p><a href="${url}" target="_blank">${url}</a></p>`
                      );
                    }
                  }}
                >
                  <PlayCircle className="h-4 w-4 text-gray-700" />
                </ToolbarButton>

                {/* Table dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setTableOpen((o) => !o);
                      setParagraphOpen(false);
                      setColorOpen(false);
                      setAlignOpen(false);
                      setMoreOpen(false);
                    }}
                    className="flex items-center gap-0.5 rounded px-1.5 py-1.5 hover:bg-gray-100"
                  >
                    <Table className="h-4 w-4 text-gray-700" />
                    <ChevronDown className="h-3.5 w-3.5 text-gray-600" />
                  </button>
                  {tableOpen && (
                    <div className="absolute left-0 top-full z-20 mt-1 w-36 rounded-md border border-gray-200 bg-white py-1 shadow-lg">
                      {[
                        [2, 2],
                        [3, 3],
                        [4, 3],
                      ].map(([r, c]) => (
                        <button
                          key={`${r}x${c}`}
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            insertTable(r, c);
                          }}
                          className="block w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100"
                        >
                          {r} x {c} table
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* More dropdown */}
                <div className="relative">
                  <button
                    type="button"
                    onMouseDown={(e) => {
                      e.preventDefault();
                      setMoreOpen((o) => !o);
                      setParagraphOpen(false);
                      setColorOpen(false);
                      setAlignOpen(false);
                      setTableOpen(false);
                    }}
                    className="rounded p-1.5 hover:bg-gray-100"
                  >
                    <MoreHorizontal className="h-4 w-4 text-gray-700" />
                  </button>
                  {moreOpen && (
                    <div className="absolute left-0 top-full z-20 mt-1 w-44 rounded-md border border-gray-200 bg-white py-1 shadow-lg">
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          exec("insertUnorderedList");
                        }}
                        className="block w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Bullet list
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          exec("insertOrderedList");
                        }}
                        className="block w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Numbered list
                      </button>
                      <button
                        type="button"
                        onMouseDown={(e) => {
                          e.preventDefault();
                          exec("removeFormat");
                        }}
                        className="block w-full px-3 py-1.5 text-left text-sm text-gray-700 hover:bg-gray-100"
                      >
                        Clear formatting
                      </button>
                    </div>
                  )}
                </div>

                <div className="ml-auto">
                  <ToolbarButton title="View HTML" onMouseDown={toggleHtmlView}>
                    <Code2
                      className={`h-4 w-4 ${
                        showHtml ? "text-gray-900" : "text-gray-700"
                      }`}
                    />
                  </ToolbarButton>
                </div>
              </div>

              {/* Editable area */}
              {showHtml ? (
                <textarea
                  rows={6}
                  value={htmlValue}
                  onChange={(e) => setHtmlValue(e.target.value)}
                  className="w-full resize-none rounded-b-md px-3 py-3 font-mono text-xs text-gray-700 outline-none"
                  spellCheck={false}
                />
              ) : (
                <div
                  ref={editorRef}
                  contentEditable
                  suppressContentEditableWarning
                  onMouseUp={refreshState}
                  onKeyUp={refreshState}
                  onFocus={refreshState}
                  onClick={closeAllMenus}
                  data-placeholder="Write your blog post..."
                  className="min-h-37.5 w-full rounded-b-md px-3 py-3 text-sm text-gray-700 outline-none empty:before:text-gray-400 empty:before:content-[attr(data-placeholder)]"
                />
              )}
            </div>
          </div>

          {/* Excerpt card */}
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">Excerpt</h2>
              <button
                type="button"
                onClick={() => setExcerptOpen((o) => !o)}
                className="text-gray-400 hover:text-gray-600"
              >
                <Pencil className="h-4 w-4" />
              </button>
            </div>

            {excerptOpen ? (
              <textarea
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
                rows={3}
                placeholder="Add a summary of the post to appear on your home page or blog."
                className="mt-2 w-full resize-none rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 placeholder-gray-400 outline-none focus:border-gray-400"
              />
            ) : (
              <p className="mt-2 text-sm text-gray-500">
                {excerpt
                  ? excerpt
                  : "Add a summary of the post to appear on your home page or blog."}
              </p>
            )}
          </div>

          {/* Search engine listing card */}
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">
                Search engine listing
              </h2>
              <button className="text-gray-400 hover:text-gray-600">
                <Pencil className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-sm text-gray-500">
              Add a title and description to see how this blog post might
              appear in a search engine listing
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="flex flex-col gap-5">
          {/* Visibility card */}
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">
                Visibility
              </h2>
              <History className="h-4 w-4 text-gray-500" />
            </div>

            <div className="mt-3 flex flex-col gap-2">
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="radio"
                  name="visibility"
                  checked={visibility === "visible"}
                  onChange={() => setVisibility("visible")}
                  className="h-4 w-4 accent-black"
                />
                Visible
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-700">
                <input
                  type="radio"
                  name="visibility"
                  checked={visibility === "hidden"}
                  onChange={() => setVisibility("hidden")}
                  className="h-4 w-4 accent-black"
                />
                Hidden
              </label>
            </div>
          </div>

          {/* Image card */}
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">
              Image
            </h2>

            <input
              ref={imageInputRef}
              type="file"
              accept="image/*"
              onChange={onImageInputChange}
              className="hidden"
            />

            {featuredImage ? (
              <div className="group relative overflow-hidden rounded-md border border-gray-200">
                <img
                  src={featuredImage.url}
                  alt={featuredImage.name}
                  className="h-40 w-full object-cover"
                />
                <div className="absolute inset-0 flex items-center justify-center gap-2 bg-black/0 opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100">
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-gray-800 shadow-sm hover:bg-gray-50"
                  >
                    Replace
                  </button>
                  <button
                    type="button"
                    onClick={removeImage}
                    className="rounded-md bg-white px-3 py-1.5 text-xs font-medium text-red-600 shadow-sm hover:bg-gray-50"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                className={`flex flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-4 py-8 transition-colors ${
                  isDragging
                    ? "border-gray-500 bg-gray-50"
                    : "border-gray-300"
                }`}
              >
                <button
                  type="button"
                  onClick={() => imageInputRef.current?.click()}
                  className="rounded-md border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-800 shadow-sm hover:bg-gray-50"
                >
                  Add image
                </button>
                <p className="text-xs text-gray-500">
                  or drop an image to upload
                </p>
              </div>
            )}
          </div>

          {/* Organization card */}
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <h2 className="mb-3 text-sm font-semibold text-gray-900">
              Organization
            </h2>

            <label className="mb-1 block text-sm text-gray-800">Author</label>
            <input
              type="text"
              defaultValue="usman bahoo"
              className="mb-4 w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 outline-none focus:border-gray-400"
            />

            <label className="mb-1 block text-sm text-gray-800">Blog</label>
            <div className="relative mb-4">
              <select className="w-full appearance-none rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 outline-none focus:border-gray-400">
                <option>News</option>
                <option>Article</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            </div>

            <label className="mb-1 block text-sm text-gray-800">Tags</label>
            <input
              type="text"
              className="w-full rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 outline-none focus:border-gray-400"
            />
          </div>

          {/* Theme template card */}
          <div className="rounded-lg border border-gray-200 bg-white p-5 shadow-sm">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-gray-900">
                Theme template
              </h2>
              <Eye className="h-4 w-4 text-gray-500" />
            </div>
            <div className="relative">
              <select className="w-full appearance-none rounded-md border border-gray-300 px-3 py-2 text-sm text-gray-700 outline-none focus:border-gray-400">
                <option></option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
            </div>
          </div>

          {/* Save button */}
          <div className="flex justify-end">
            <button
              type="button"
              disabled={!canSave || isSaving}
              onClick={handleSave}
              className={`rounded-md px-4 py-2 text-sm font-medium transition-colors ${
                canSave && !isSaving
                  ? "bg-gray-900 text-white hover:bg-gray-800 cursor-pointer"
                  : "bg-gray-300 text-white cursor-not-allowed"
              }`}
            >
              {isSaving ? "Saving..." : "Save"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}