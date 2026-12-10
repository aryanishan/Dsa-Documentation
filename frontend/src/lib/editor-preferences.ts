import type { Monaco } from "@monaco-editor/react";

export type EditorThemeId =
  | "vs-dark"
  | "algonotes-tokyo-night"
  | "algonotes-dracula"
  | "algonotes-one-dark"
  | "algonotes-monokai"
  | "algonotes-nord"
  | "algonotes-github-dark"
  | "vs"
  | "algonotes-github-light";

export type EditorFontId =
  | "jetbrains-mono"
  | "fira-code"
  | "source-code-pro"
  | "ibm-plex-mono"
  | "inconsolata"
  | "space-mono"
  | "system-mono";

export type EditorThemeOption = {
  id: EditorThemeId;
  label: string;
  mode: "dark" | "light";
  swatches: [string, string, string];
};

export type EditorFontOption = {
  id: EditorFontId;
  label: string;
  cssVar?: string;
  fallbackStack: string;
  supportsLigatures: boolean;
  tagline: string;
};

export type EditorPreferences = {
  theme: EditorThemeId;
  fontFamily: EditorFontId;
  fontSize: number;
  fontLigatures: boolean;
  minimap: boolean;
  wordWrap: "on" | "off";
};

export const EDITOR_FONT_SIZES = [12, 13, 14, 15, 16, 18, 20] as const;

export const EDITOR_THEMES: EditorThemeOption[] = [
  { id: "vs-dark", label: "VS Dark", mode: "dark", swatches: ["#1e1e1e", "#569cd6", "#ce9178"] },
  { id: "algonotes-tokyo-night", label: "Tokyo Night", mode: "dark", swatches: ["#1a1b26", "#7aa2f7", "#bb9af7"] },
  { id: "algonotes-dracula", label: "Dracula", mode: "dark", swatches: ["#282a36", "#ff79c6", "#50fa7b"] },
  { id: "algonotes-one-dark", label: "One Dark Pro", mode: "dark", swatches: ["#282c34", "#61afef", "#c678dd"] },
  { id: "algonotes-monokai", label: "Monokai Pro", mode: "dark", swatches: ["#272822", "#f92672", "#a6e22e"] },
  { id: "algonotes-nord", label: "Nord", mode: "dark", swatches: ["#2e3440", "#88c0d0", "#a3be8c"] },
  { id: "algonotes-github-dark", label: "GitHub Dark", mode: "dark", swatches: ["#0d1117", "#79c0ff", "#ff7b72"] },
  { id: "vs", label: "VS Light", mode: "light", swatches: ["#ffffff", "#0000ff", "#a31515"] },
  { id: "algonotes-github-light", label: "GitHub Light", mode: "light", swatches: ["#f6f8fa", "#0550ae", "#cf222e"] },
];

export const EDITOR_FONTS: EditorFontOption[] = [
  {
    id: "jetbrains-mono",
    label: "JetBrains Mono",
    cssVar: "--font-jetbrains-mono",
    fallbackStack: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    supportsLigatures: true,
    tagline: "Crisp IDE default",
  },
  {
    id: "fira-code",
    label: "Fira Code",
    cssVar: "--font-fira-code",
    fallbackStack: '"Fira Code", ui-monospace, SFMono-Regular, Menlo, monospace',
    supportsLigatures: true,
    tagline: "Rich ligatures",
  },
  {
    id: "source-code-pro",
    label: "Source Code Pro",
    cssVar: "--font-source-code-pro",
    fallbackStack: '"Source Code Pro", ui-monospace, SFMono-Regular, Menlo, monospace',
    supportsLigatures: false,
    tagline: "Balanced geometric",
  },
  {
    id: "ibm-plex-mono",
    label: "IBM Plex Mono",
    cssVar: "--font-ibm-plex-mono",
    fallbackStack: '"IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    supportsLigatures: false,
    tagline: "Technical grotesque",
  },
  {
    id: "inconsolata",
    label: "Inconsolata",
    cssVar: "--font-inconsolata",
    fallbackStack: '"Inconsolata", ui-monospace, SFMono-Regular, Menlo, monospace',
    supportsLigatures: false,
    tagline: "Compact humanist",
  },
  {
    id: "space-mono",
    label: "Space Mono",
    cssVar: "--font-space-mono",
    fallbackStack: '"Space Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
    supportsLigatures: false,
    tagline: "Editorial fixed-width",
  },
  {
    id: "system-mono",
    label: "Cascadia / System",
    fallbackStack: '"Cascadia Code", "Cascadia Mono", Consolas, Menlo, Monaco, ui-monospace, monospace',
    supportsLigatures: true,
    tagline: "Native OS mono",
  },
];

export const DEFAULT_EDITOR_PREFERENCES: EditorPreferences = {
  theme: "vs-dark",
  fontFamily: "jetbrains-mono",
  fontSize: 14,
  fontLigatures: true,
  minimap: false,
  wordWrap: "on",
};

const STORAGE_KEY = "algonotes.editor.prefs.v1";
const PREFS_EVENT = "algonotes-editor-prefs-changed";

const registeredMonacoInstances = new WeakSet<object>();

export function isValidThemeId(value: unknown): value is EditorThemeId {
  return typeof value === "string" && EDITOR_THEMES.some((item) => item.id === value);
}

export function isValidFontId(value: unknown): value is EditorFontId {
  return typeof value === "string" && EDITOR_FONTS.some((item) => item.id === value);
}

export function loadEditorPreferences(): EditorPreferences {
  if (typeof window === "undefined") return DEFAULT_EDITOR_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_EDITOR_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<EditorPreferences>;
    return {
      theme: isValidThemeId(parsed.theme) ? parsed.theme : DEFAULT_EDITOR_PREFERENCES.theme,
      fontFamily: isValidFontId(parsed.fontFamily) ? parsed.fontFamily : DEFAULT_EDITOR_PREFERENCES.fontFamily,
      fontSize:
        typeof parsed.fontSize === "number" && parsed.fontSize >= 11 && parsed.fontSize <= 24
          ? parsed.fontSize
          : DEFAULT_EDITOR_PREFERENCES.fontSize,
      fontLigatures:
        typeof parsed.fontLigatures === "boolean"
          ? parsed.fontLigatures
          : DEFAULT_EDITOR_PREFERENCES.fontLigatures,
      minimap:
        typeof parsed.minimap === "boolean" ? parsed.minimap : DEFAULT_EDITOR_PREFERENCES.minimap,
      wordWrap: parsed.wordWrap === "off" ? "off" : "on",
    };
  } catch {
    return DEFAULT_EDITOR_PREFERENCES;
  }
}

export function saveEditorPreferences(prefs: EditorPreferences): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
    window.dispatchEvent(new CustomEvent<EditorPreferences>(PREFS_EVENT, { detail: prefs }));
  } catch {
    // Ignore storage quota / privacy mode errors.
  }
}

export function subscribeEditorPreferences(listener: (prefs: EditorPreferences) => void): () => void {
  if (typeof window === "undefined") return () => undefined;
  const handler = (event: Event) => {
    const custom = event as CustomEvent<EditorPreferences>;
    if (custom.detail) listener(custom.detail);
  };
  window.addEventListener(PREFS_EVENT, handler);
  return () => window.removeEventListener(PREFS_EVENT, handler);
}

/** Resolves next/font CSS variable values into concrete font-family names for Monaco Canvas metrics. */
export function resolveEditorFontFamily(fontId: EditorFontId): string {
  const font = EDITOR_FONTS.find((item) => item.id === fontId) ?? EDITOR_FONTS[0];
  if (typeof window === "undefined" || !font.cssVar) {
    return font.fallbackStack;
  }
  const resolvedVar = window.getComputedStyle(document.documentElement).getPropertyValue(font.cssVar).trim();
  if (!resolvedVar) {
    return font.fallbackStack;
  }
  return `${resolvedVar}, ${font.fallbackStack}`;
}

export function registerCustomEditorThemes(monaco: Monaco): void {
  if (registeredMonacoInstances.has(monaco as object)) return;
  registeredMonacoInstances.add(monaco as object);

  monaco.editor.defineTheme("algonotes-tokyo-night", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "565f89", fontStyle: "italic" },
      { token: "keyword", foreground: "bb9af7" },
      { token: "keyword.control", foreground: "bb9af7" },
      { token: "type", foreground: "2ac3de" },
      { token: "number", foreground: "ff9e64" },
      { token: "string", foreground: "9ece6a" },
      { token: "identifier", foreground: "c0caf5" },
      { token: "delimiter", foreground: "89ddff" },
      { token: "operator", foreground: "89ddff" },
    ],
    colors: {
      "editor.background": "#1a1b26",
      "editor.foreground": "#c0caf5",
      "editor.lineHighlightBackground": "#24283b",
      "editor.selectionBackground": "#33467c",
      "editorLineNumber.foreground": "#565f89",
      "editorLineNumber.activeForeground": "#7aa2f7",
      "editorCursor.foreground": "#c0caf5",
    },
  });

  monaco.editor.defineTheme("algonotes-dracula", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "6272a4", fontStyle: "italic" },
      { token: "keyword", foreground: "ff79c6" },
      { token: "type", foreground: "8be9fd", fontStyle: "italic" },
      { token: "number", foreground: "bd93f9" },
      { token: "string", foreground: "f1fa8c" },
      { token: "identifier", foreground: "f8f8f2" },
      { token: "operator", foreground: "ff79c6" },
    ],
    colors: {
      "editor.background": "#282a36",
      "editor.foreground": "#f8f8f2",
      "editor.lineHighlightBackground": "#343746",
      "editor.selectionBackground": "#44475a",
      "editorLineNumber.foreground": "#6272a4",
      "editorLineNumber.activeForeground": "#f8f8f2",
      "editorCursor.foreground": "#f8f8f0",
    },
  });

  monaco.editor.defineTheme("algonotes-one-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "7f848e", fontStyle: "italic" },
      { token: "keyword", foreground: "c678dd" },
      { token: "type", foreground: "e5c07b" },
      { token: "number", foreground: "d19a66" },
      { token: "string", foreground: "98c379" },
      { token: "identifier", foreground: "abb2bf" },
      { token: "delimiter", foreground: "56b6c2" },
      { token: "operator", foreground: "56b6c2" },
    ],
    colors: {
      "editor.background": "#282c34",
      "editor.foreground": "#abb2bf",
      "editor.lineHighlightBackground": "#2c313c",
      "editor.selectionBackground": "#3e4451",
      "editorLineNumber.foreground": "#4b5263",
      "editorLineNumber.activeForeground": "#abb2bf",
      "editorCursor.foreground": "#528bff",
    },
  });

  monaco.editor.defineTheme("algonotes-monokai", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "75715e", fontStyle: "italic" },
      { token: "keyword", foreground: "f92672" },
      { token: "type", foreground: "66d9ef", fontStyle: "italic" },
      { token: "number", foreground: "ae81ff" },
      { token: "string", foreground: "e6db74" },
      { token: "identifier", foreground: "f8f8f2" },
      { token: "operator", foreground: "f92672" },
    ],
    colors: {
      "editor.background": "#272822",
      "editor.foreground": "#f8f8f2",
      "editor.lineHighlightBackground": "#3e3d32",
      "editor.selectionBackground": "#49483e",
      "editorLineNumber.foreground": "#90908a",
      "editorLineNumber.activeForeground": "#f8f8f2",
      "editorCursor.foreground": "#f8f8f0",
    },
  });

  monaco.editor.defineTheme("algonotes-nord", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "616e88", fontStyle: "italic" },
      { token: "keyword", foreground: "81a1c1" },
      { token: "type", foreground: "8fbcbb" },
      { token: "number", foreground: "b48ead" },
      { token: "string", foreground: "a3be8c" },
      { token: "identifier", foreground: "d8dee9" },
      { token: "operator", foreground: "81a1c1" },
    ],
    colors: {
      "editor.background": "#2e3440",
      "editor.foreground": "#d8dee9",
      "editor.lineHighlightBackground": "#3b4252",
      "editor.selectionBackground": "#434c5e",
      "editorLineNumber.foreground": "#4c566a",
      "editorLineNumber.activeForeground": "#d8dee9",
      "editorCursor.foreground": "#88c0d0",
    },
  });

  monaco.editor.defineTheme("algonotes-github-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "8b949e", fontStyle: "italic" },
      { token: "keyword", foreground: "ff7b72" },
      { token: "type", foreground: "ffa657" },
      { token: "number", foreground: "79c0ff" },
      { token: "string", foreground: "a5d6ff" },
      { token: "identifier", foreground: "e6edf3" },
      { token: "operator", foreground: "ff7b72" },
    ],
    colors: {
      "editor.background": "#0d1117",
      "editor.foreground": "#e6edf3",
      "editor.lineHighlightBackground": "#161b22",
      "editor.selectionBackground": "#1f6feb44",
      "editorLineNumber.foreground": "#6e7681",
      "editorLineNumber.activeForeground": "#e6edf3",
      "editorCursor.foreground": "#58a6ff",
    },
  });

  monaco.editor.defineTheme("algonotes-github-light", {
    base: "vs",
    inherit: true,
    rules: [
      { token: "comment", foreground: "6e7781", fontStyle: "italic" },
      { token: "keyword", foreground: "cf222e" },
      { token: "type", foreground: "953800" },
      { token: "number", foreground: "0550ae" },
      { token: "string", foreground: "0a3069" },
      { token: "identifier", foreground: "24292f" },
      { token: "operator", foreground: "cf222e" },
    ],
    colors: {
      "editor.background": "#ffffff",
      "editor.foreground": "#24292f",
      "editor.lineHighlightBackground": "#f6f8fa",
      "editor.selectionBackground": "#0969da24",
      "editorLineNumber.foreground": "#8c959f",
      "editorLineNumber.activeForeground": "#24292f",
      "editorCursor.foreground": "#0969da",
    },
  });
}
