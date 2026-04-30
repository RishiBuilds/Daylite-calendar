"use client";

import { useEffect, useState, useCallback } from "react";

interface ShortcutDef {
  key: string;
  label: string;
  description: string;
}

const SHORTCUTS: ShortcutDef[] = [
  { key: "←", label: "←", description: "Previous month" },
  { key: "→", label: "→", description: "Next month" },
  { key: "T", label: "T", description: "Go to today" },
  { key: "N", label: "N", description: "New event (today)" },
  { key: "⌘K", label: "⌘K", description: "Search events" },
  { key: "?", label: "?", description: "Show shortcuts" },
];

interface KeyboardShortcutsProps {
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onToday: () => void;
  onNewEvent: () => void;
  onSearch: () => void;
}

export default function KeyboardShortcuts({
  onPrevMonth,
  onNextMonth,
  onToday,
  onNewEvent,
  onSearch,
}: KeyboardShortcutsProps) {
  const [showHelp, setShowHelp] = useState(false);

  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Don't fire shortcuts when user is typing in an input
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      // Don't fire when a modal/dialog is open (except for escape)
      const hasModal = document.querySelector(".modal-overlay") || document.querySelector(".search-overlay");

      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        onSearch();
        return;
      }

      if (hasModal) return;

      switch (e.key) {
        case "ArrowLeft":
          e.preventDefault();
          onPrevMonth();
          break;
        case "ArrowRight":
          e.preventDefault();
          onNextMonth();
          break;
        case "t":
        case "T":
          e.preventDefault();
          onToday();
          break;
        case "n":
        case "N":
          e.preventDefault();
          onNewEvent();
          break;
        case "?":
          e.preventDefault();
          setShowHelp((prev) => !prev);
          break;
        case "Escape":
          if (showHelp) setShowHelp(false);
          break;
      }
    },
    [onPrevMonth, onNextMonth, onToday, onNewEvent, onSearch, showHelp]
  );

  useEffect(() => {
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleKeyDown]);

  if (!showHelp) return null;

  return (
    <div
      className="shortcuts-overlay"
      onClick={(e) => { if (e.target === e.currentTarget) setShowHelp(false); }}
    >
      <div className="shortcuts-modal" id="shortcuts-modal">
        <div className="shortcuts-header">
          <h2 className="shortcuts-title">Keyboard Shortcuts</h2>
          <button
            className="modal-close"
            onClick={() => setShowHelp(false)}
            aria-label="Close"
            id="shortcuts-close"
          >
            ✕
          </button>
        </div>
        <div className="shortcuts-list">
          {SHORTCUTS.map((s) => (
            <div key={s.key} className="shortcut-item">
              <kbd className="shortcut-key">{s.label}</kbd>
              <span className="shortcut-desc">{s.description}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
