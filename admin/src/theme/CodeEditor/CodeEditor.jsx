import { useRef } from "react";

const languageForPath = (path) => {
  const extension = path.split(".").pop()?.toLowerCase();
  return (
    {
      liquid: "Liquid",
      json: "JSON",
      css: "CSS",
      js: "JavaScript",
      svg: "SVG",
    }[extension] || "Plain text"
  );
};

export default function CodeEditor({
  path = "",
  content = "",
  onChange,
  onSave,
  saving = false,
  dirty = false,
}) {
  const lineNumbers = useRef(null);
  const lines = Math.max(1, content.split("\n").length);

  const handleKeyDown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      onSave?.();
      return;
    }

    if (event.key === "Tab" && !event.shiftKey) {
      event.preventDefault();
      const textarea = event.currentTarget;
      const { selectionStart, selectionEnd } = event.target;
      const next = `${content.slice(0, selectionStart)}  ${content.slice(selectionEnd)}`;
      onChange(next);
      requestAnimationFrame(() => {
        textarea.selectionStart = textarea.selectionEnd = selectionStart + 2;
      });
    }
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-[#101722] text-[#e7edf5]">
      <div className="flex min-h-12 items-center justify-between border-b border-white/10 px-4">
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-mono text-xs text-[#b8c5d6]">
            {path || "Choose a file"}
          </span>
          {dirty && (
            <span className="rounded-full bg-amber-300/15 px-2 py-0.5 text-[10px] font-medium text-amber-200">
              Unsaved
            </span>
          )}
        </div>
        <span className="ml-3 shrink-0 text-[10px] uppercase tracking-[0.14em] text-[#8492a5]">
          {languageForPath(path)}
        </span>
      </div>

      <div className="flex min-h-0 flex-1 overflow-hidden">
        <pre
          ref={lineNumbers}
          aria-hidden="true"
          className="m-0 w-12 shrink-0 overflow-hidden border-r border-white/5 py-5 pr-3 text-right font-mono text-xs leading-6 text-[#637186] select-none"
        >
          {Array.from({ length: lines }, (_, index) => index + 1).join("\n")}
        </pre>
        <textarea
          aria-label={`Edit ${path}`}
          className="min-h-0 min-w-0 flex-1 resize-none overflow-auto bg-transparent px-5 py-5 font-mono text-[13px] leading-6 text-[#dce6f2] outline-none placeholder:text-[#637186] selection:bg-[#526780]/70"
          value={content}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={handleKeyDown}
          onScroll={(event) => {
            if (lineNumbers.current) {
              lineNumbers.current.scrollTop = event.currentTarget.scrollTop;
            }
          }}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
        />
      </div>

      <footer className="flex h-8 items-center justify-between border-t border-white/10 px-4 text-[10px] text-[#8492a5]">
        <span>{lines} lines</span>
        <span>{saving ? "Saving changes…" : dirty ? "Changes not saved" : "All changes saved"}</span>
      </footer>
    </div>
  );
}
