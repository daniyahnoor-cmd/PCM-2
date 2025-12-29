import React, { useEffect, useMemo, useState } from "react";
import { narrativeChapters } from "../data/narrativeChapters";
import { useAppStore } from "../state/store";

export function StoryMode({ onJump }: { onJump: (chapterId: string) => void }) {
  const storyMode = useAppStore((s) => s.storyMode);
  const setStoryMode = useAppStore((s) => s.setStoryMode);

  const [active, setActive] = useState(narrativeChapters[0]?.id ?? "c2025");

  useEffect(() => {
    if (!storyMode) return;
    onJump(active);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, storyMode]);

  const activeChapter = useMemo(() => narrativeChapters.find((c) => c.id === active) ?? narrativeChapters[0], [active]);

  return (
    <div className="panel">
      <div className="panelHeader">
        <h2>Story mode</h2>
        <button className="btn btnPrimary" onClick={() => setStoryMode(!storyMode)} aria-pressed={storyMode}>
          {storyMode ? "Exit" : "Start"}
        </button>
      </div>
      <div className="panelBody">
        <div className="small">
          Guided chapters with camera transitions + narrative overlays.
        </div>
        <div className="divider" />
        <div className="pillRow">
          {narrativeChapters.map((c) => (
            <button key={c.id} className="pill" aria-pressed={c.id === active} onClick={() => setActive(c.id)}>
              {c.year}
            </button>
          ))}
        </div>
        <div className="divider" />
        <div style={{ fontSize: 14, fontWeight: 800 }}>{activeChapter.title}</div>
        <div className="small" style={{ marginTop: 8, lineHeight: 1.5 }}>{activeChapter.text}</div>
      </div>
    </div>
  );
}
