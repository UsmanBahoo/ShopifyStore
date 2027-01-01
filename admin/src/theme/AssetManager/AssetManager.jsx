import ThemeEditor from "../ThemeEditor/ThemeEditor";

/**
 * AssetManager – text assets (css, js, svg) under assets/
 * Note: files are stored as text in MongoDB; binary uploads (images/fonts)
 * need GridFS/S3 and are not covered here.
 */
export default function AssetManager({ themeId }) {
  return <ThemeEditor themeId={themeId} prefix="assets/" title="Asset Manager" />;
}
