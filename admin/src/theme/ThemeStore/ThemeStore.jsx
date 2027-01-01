import { useState } from "react";
import { useThemeStore } from "./useThemeStore";
import { PreviewModal } from "./PreviewModal";
import { TopBar } from "./TopBar";
import { StoreCard } from "./StoreCard";
import { ThemesSection } from "./ThemesSection";
import { SidekickBar } from "./SidekickBar";

/**
 * Theme Store page – Shopify-style theme browser + live store preview
 *
 * Props:
 *   onEditTheme(theme)  called when "Edit theme" is clicked
 *   previewUrl          opens in a new tab on "Preview store"
 */
export default function ThemeStore({ onEditTheme, previewUrl }) {
  const store = useThemeStore();
  const previewTheme = store.drafts[0] || store.live;
  const [preview, setPreview] = useState(null);

  return (
    <div
      className="theme-store min-h-screen bg-(--bg) text-(--fg)"
      style={{
        fontFamily:
          'Inter, "Segoe UI", system-ui, -apple-system, Arial, sans-serif',
      }}
    >
      {/* Tokens are scoped to .theme-store so they never leak into your app */}
      <style>{`
        .theme-store { --bg:#ffffff; --fg:#303030; --muted:#616161; --line:#e3e3e3; --chip:#ffffff; }
        @media (prefers-color-scheme: dark) {
          .theme-store { --bg:#1a1a1a; --fg:#f3f3f3; --muted:#b5b5b5; --line:#333333; --chip:#242424; }
        }
      `}</style>

      <TopBar
        previewUrl={previewUrl}
        onPreviewStore={
          previewTheme
            ? () => onEditTheme?.(previewTheme, "customize")
            : undefined
        }
      />
      <main className="px-3 py-6 sm:py-5.5">
        <StoreCard live={store.live} onEditTheme={onEditTheme} onPreview={setPreview} />
        <ThemesSection {...store} onEditTheme={onEditTheme} onPreview={setPreview} />
      </main>
      <SidekickBar />
      {preview && (
        <PreviewModal
          title={preview.title}
          themeId={preview.themeId}
          live={preview.live}
          image={preview.image}
          busy={Boolean(store.busy)}
          onClose={() => setPreview(null)}
          onEdit={
            preview.themeId
              ? () => {
                  const theme = preview.theme || store.live;
                  setPreview(null);
                  onEditTheme?.(theme);
                }
              : undefined
          }
          onPublish={
            preview.theme
              ? async () => {
                  await store.actions.publish(preview.theme);
                  setPreview(null);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
