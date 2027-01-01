# ThemeStore

Shopify Admin style theme browser + live store preview (wired to `/api/themes`).

## Files

| File | Purpose |
|------|---------|
| `ThemeStore.jsx` | Main page component |
| `useThemeStore.js` | Loads drafts/gallery from API + publish/add/create/delete/generate actions |
| `styles.js` | Shared Tailwind class helpers (`pill`, `card`, `focusRing`) |
| `themeStoreData.js` | Static copy/labels + offline demo data |
| `icons.jsx` | SVG icons |
| `HeroArt.jsx` | Hero landscape SVG |
| `TopBar.jsx` | Admin top bar |
| `StoreCard.jsx` | Live store preview card |
| `ThemesSection.jsx` | Drafts + Discover + AI + Gallery |
| `SidekickBar.jsx` | Bottom Sidekick input |

## Usage

```jsx
import ThemeStore from "./features/themes/ThemeStore";

<ThemeStore
  onEditTheme={(theme) => navigate(`/admin/themes/${theme.id}/edit`)}
  previewUrl="/"
/>
```

Agar server down ho to demo data dikhta hai aur upar warning banner aata hai.
