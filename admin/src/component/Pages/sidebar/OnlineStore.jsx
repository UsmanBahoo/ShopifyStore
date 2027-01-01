import { useState } from "react";
import ThemeEditor from "../../../theme/ThemeEditor/ThemeEditor";
import ThemeStore from "../../../theme/ThemeStore/ThemeStore";

export default function OnlineStore() {
  const [editingTheme, setEditingTheme] = useState(null);

  const openTheme = (theme, initialView = "customize") => {
    setEditingTheme({ theme, initialView });
  };

  if (editingTheme) {
    return (
      <ThemeEditor
        themeId={editingTheme.theme.id || editingTheme.theme._id}
        themeName={editingTheme.theme.name}
        initialStatus={editingTheme.theme.status}
        initialView={editingTheme.initialView}
        title="Theme workspace"
        visualEditor
        onBack={() => setEditingTheme(null)}
      />
    );
  }

  return <ThemeStore onEditTheme={openTheme} />;
}
