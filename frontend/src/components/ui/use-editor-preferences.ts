"use client";

import type { Monaco } from "@monaco-editor/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import {
  DEFAULT_EDITOR_PREFERENCES,
  type EditorPreferences,
  loadEditorPreferences,
  registerCustomEditorThemes,
  resolveEditorFontFamily,
  saveEditorPreferences,
  subscribeEditorPreferences,
} from "@/lib/editor-preferences";

export function useEditorPreferences() {
  const [preferences, setPreferences] = useState<EditorPreferences>(DEFAULT_EDITOR_PREFERENCES);
  const [mounted, setMounted] = useState(false);
  const monacoRef = useRef<Monaco | null>(null);

  useEffect(() => {
    setMounted(true);
    setPreferences(loadEditorPreferences());
    return subscribeEditorPreferences((next) => {
      setPreferences(next);
    });
  }, []);

  const resolvedFontFamily = useMemo(() => {
    if (!mounted) {
      return '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace';
    }
    return resolveEditorFontFamily(preferences.fontFamily);
  }, [mounted, preferences.fontFamily]);

  useEffect(() => {
    if (!mounted) return;
    monacoRef.current?.editor.remeasureFonts();
  }, [mounted, preferences.fontFamily, preferences.fontSize, preferences.fontLigatures]);

  const handleBeforeMount = useCallback((monaco: Monaco) => {
    monacoRef.current = monaco;
    registerCustomEditorThemes(monaco);
  }, []);

  const updatePreferences = useCallback((next: EditorPreferences) => {
    setPreferences(next);
    saveEditorPreferences(next);
  }, []);

  return {
    preferences,
    resolvedFontFamily,
    handleBeforeMount,
    updatePreferences,
  };
}
