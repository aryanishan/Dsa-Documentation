"use client";

import { Check, Palette, RotateCcw, Settings2, Type } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  DEFAULT_EDITOR_PREFERENCES,
  EDITOR_FONTS,
  EDITOR_FONT_SIZES,
  EDITOR_THEMES,
  type EditorFontId,
  type EditorPreferences,
  type EditorThemeId,
  resolveEditorFontFamily,
} from "@/lib/editor-preferences";
import { cn } from "@/lib/utils";

type EditorAppearancePopoverProps = {
  preferences: EditorPreferences;
  onChange: (next: EditorPreferences) => void;
  buttonSize?: "sm" | "icon";
  className?: string;
};

export function EditorAppearancePopover({
  preferences,
  onChange,
  buttonSize = "icon",
  className,
}: EditorAppearancePopoverProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;

    function handlePointerDown(event: PointerEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
      }
    }

    window.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  const activeTheme = EDITOR_THEMES.find((item) => item.id === preferences.theme) ?? EDITOR_THEMES[0];
  const resolvedPreviewFont = resolveEditorFontFamily(preferences.fontFamily);

  return (
    <div ref={containerRef} className={cn("relative", className)}>
      <Button
        type="button"
        variant="ghost"
        size={buttonSize}
        onClick={() => setOpen((current) => !current)}
        aria-label="Editor theme and font settings"
        aria-expanded={open}
        title="Editor theme & font style"
        className={buttonSize === "icon" ? "size-8" : "h-7 px-2 text-xs"}
      >
        <Settings2 className="size-4" />
      </Button>

      {open ? (
        <div className="absolute right-0 top-10 z-40 w-[21rem] max-w-[90vw] rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-2xl dark:border-zinc-700/90 dark:bg-zinc-900">
          <div className="flex items-center justify-between border-b border-zinc-100 pb-2.5 dark:border-zinc-800">
            <span className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              Editor Appearance
            </span>
            <button
              type="button"
              onClick={() => onChange(DEFAULT_EDITOR_PREFERENCES)}
              className="inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <RotateCcw className="size-3" /> Reset
            </button>
          </div>

          {/* Theme Swatches */}
          <div className="mt-3">
            <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
              <Palette className="size-3" /> Color Theme
            </p>
            <div className="grid max-h-44 grid-cols-2 gap-1.5 overflow-y-auto pr-0.5">
              {EDITOR_THEMES.map((theme) => {
                const selected = preferences.theme === theme.id;
                return (
                  <button
                    key={theme.id}
                    type="button"
                    onClick={() => onChange({ ...preferences, theme: theme.id as EditorThemeId })}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-lg border px-2.5 py-1.5 text-left text-xs transition",
                      selected
                        ? "border-sky-500 bg-sky-50/70 font-semibold text-zinc-950 dark:border-sky-500 dark:bg-sky-950/30 dark:text-white"
                        : "border-zinc-200/80 bg-zinc-50/60 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100/70 dark:border-zinc-800 dark:bg-zinc-950/60 dark:text-zinc-300 dark:hover:border-zinc-700",
                    )}
                  >
                    <span className="flex min-w-0 items-center gap-1.5">
                      <span
                        className="inline-flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded border border-black/15 dark:border-white/15"
                        style={{ backgroundColor: theme.swatches[0] }}
                      >
                        <span
                          className="h-1.5 w-1.5 rounded-full"
                          style={{ backgroundColor: theme.swatches[1] }}
                        />
                      </span>
                      <span className="truncate">{theme.label}</span>
                    </span>
                    {selected ? <Check className="size-3 shrink-0 text-sky-500" /> : null}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Style */}
          <div className="mt-3.5">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <label
                htmlFor="editor-font-family"
                className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400"
              >
                <Type className="size-3" /> Font Style
              </label>
              <select
                id="editor-font-size"
                aria-label="Font size"
                value={preferences.fontSize}
                onChange={(event) => onChange({ ...preferences, fontSize: Number(event.target.value) })}
                className="rounded-md border border-zinc-200 bg-white px-2 py-0.5 text-xs font-medium text-zinc-800 outline-none focus:border-sky-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-200"
              >
                {EDITOR_FONT_SIZES.map((size) => (
                  <option key={size} value={size}>
                    {size}px
                  </option>
                ))}
              </select>
            </div>

            <select
              id="editor-font-family"
              aria-label="Font style"
              value={preferences.fontFamily}
              onChange={(event) => onChange({ ...preferences, fontFamily: event.target.value as EditorFontId })}
              className="w-full rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-800 outline-none focus:border-sky-500 dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
            >
              {EDITOR_FONTS.map((font) => (
                <option key={font.id} value={font.id}>
                  {font.label} — {font.tagline}
                </option>
              ))}
            </select>

            {/* Live Font + Theme Preview Strip */}
            <div
              className="mt-2 rounded-lg border border-black/10 px-2.5 py-1.5 text-xs dark:border-white/10"
              style={{
                backgroundColor: activeTheme.swatches[0],
                color: activeTheme.mode === "dark" ? "#e4e4e7" : "#18181b",
                fontFamily: resolvedPreviewFont,
                fontVariantLigatures: preferences.fontLigatures ? "normal" : "none",
              }}
            >
              <span style={{ color: activeTheme.swatches[2] }}>const</span>{" "}
              <span style={{ color: activeTheme.swatches[1] }}>solve</span> = (a, b) =&gt; a !== b;
            </div>
          </div>

          {/* Toggles */}
          <div className="mt-3 space-y-2 border-t border-zinc-100 pt-2.5 dark:border-zinc-800">
            <label className="flex cursor-pointer items-center justify-between gap-3 text-xs font-medium text-zinc-700 dark:text-zinc-200">
              <span>Font ligatures (=&gt; !==)</span>
              <input
                type="checkbox"
                checked={preferences.fontLigatures}
                onChange={(event) => onChange({ ...preferences, fontLigatures: event.target.checked })}
                className="size-4 rounded border-zinc-300 text-sky-600 focus:ring-sky-500"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-3 text-xs font-medium text-zinc-700 dark:text-zinc-200">
              <span>Word wrap</span>
              <input
                type="checkbox"
                checked={preferences.wordWrap === "on"}
                onChange={(event) => onChange({ ...preferences, wordWrap: event.target.checked ? "on" : "off" })}
                className="size-4 rounded border-zinc-300 text-sky-600 focus:ring-sky-500"
              />
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-3 text-xs font-medium text-zinc-700 dark:text-zinc-200">
              <span>Minimap</span>
              <input
                type="checkbox"
                checked={preferences.minimap}
                onChange={(event) => onChange({ ...preferences, minimap: event.target.checked })}
                className="size-4 rounded border-zinc-300 text-sky-600 focus:ring-sky-500"
              />
            </label>
          </div>
        </div>
      ) : null}
    </div>
  );
}
