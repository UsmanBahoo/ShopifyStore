import { useCallback, useEffect, useState } from "react";
import themeApi from "../../services/themeApi";

/**
 * ThemeLibrary – list / manage installed & draft themes
 * Props: onEditTheme(theme)
 */
export default function ThemeLibrary({ onEditTheme }) {
  const [themes, setThemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      setThemes(await themeApi.listDrafts());
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    Promise.resolve().then(load);
  }, [load]);

  const act = async (fn) => {
    try {
      await fn();
      await load();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-xl font-semibold">Theme Library</h1>
      {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
      {loading ? (
        <p className="mt-3 text-sm text-neutral-500">Loading…</p>
      ) : themes.length === 0 ? (
        <p className="mt-3 text-sm text-neutral-500">No themes yet.</p>
      ) : (
        <ul className="mt-4 divide-y rounded border">
          {themes.map((t) => (
            <li key={t._id} className="flex items-center justify-between gap-3 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{t.name}</p>
                <p className="text-xs text-neutral-500">
                  {t.status === "published" ? "Live" : "Draft"} · updated{" "}
                  {new Date(t.updatedAt).toLocaleString()}
                </p>
              </div>
              <div className="flex shrink-0 gap-2 text-xs">
                {t.status !== "published" && (
                  <button
                    type="button"
                    className="rounded border px-3 py-1"
                    onClick={() => act(() => themeApi.publishTheme(t._id))}
                  >
                    Publish
                  </button>
                )}
                <button
                  type="button"
                  className="rounded border px-3 py-1"
                  onClick={() => onEditTheme?.({ ...t, id: t._id })}
                >
                  Edit
                </button>
                {t.status !== "published" && (
                  <button
                    type="button"
                    className="rounded border px-3 py-1 text-red-600"
                    onClick={() =>
                      window.confirm(`Delete "${t.name}"?`) &&
                      act(() => themeApi.deleteTheme(t._id))
                    }
                  >
                    Delete
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
