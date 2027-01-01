import { FOOTER } from "./themeStoreData";
import { Icon } from "./icons";

export function SidekickBar() {
  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center px-3"
      style={{
        paddingBottom: "calc(12px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <div className="pointer-events-auto flex h-13 w-full max-w-94 items-center gap-3 rounded-full border border-(--line) bg-(--chip) px-3.5 shadow-[0_4px_16px_rgba(0,0,0,.12)]">
        <Icon.Avatar />
        <input
          type="text"
          aria-label={FOOTER.sidekick.placeholder}
          placeholder={FOOTER.sidekick.placeholder}
          className="min-w-0 flex-1 bg-transparent text-[13px] outline-none placeholder:text-(--muted)"
        />
        <button
          type="button"
          aria-label="Add"
          className="text-(--muted) hover:text-(--fg)"
        >
          <Icon.Plus />
        </button>
        <button
          type="button"
          aria-label="Voice input"
          className="text-(--muted) hover:text-(--fg)"
        >
          <Icon.Mic />
        </button>
        <span className="h-5 w-px bg-(--line)" />
        <button
          type="button"
          aria-label="Toggle panel"
          className="text-(--muted) hover:text-(--fg)"
        >
          <Icon.Panel />
        </button>
      </div>
    </div>
  );
}
