import ThemeEditor from "../ThemeEditor/ThemeEditor";

/** TemplateManager – manage templates/ (index, product, collection, etc.) */
export default function TemplateManager({ themeId }) {
  return <ThemeEditor themeId={themeId} prefix="templates/" title="Template Manager" />;
}
