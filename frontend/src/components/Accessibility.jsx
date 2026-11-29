import { useState, useEffect, useRef } from "react";

import {
  Accessibility as AccessIcon,
  Plus,
  Minus,
  Contrast,
  Volume2,
  VolumeX,
  RotateCcw,
  X
} from "lucide-react";

function Accessibility() {
  const [open, setOpen] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const [contrast, setContrast] = useState(false);

  const toggleRef = useRef(null);

  const speechSupported = "speechSynthesis" in window;

  useEffect(() => {
    document.documentElement.style.fontSize = `${fontSize}px`;

    document.body.classList.toggle(
      "high-contrast",
      contrast
    );
  }, [fontSize, contrast]);

  const readPage = () => {
    if (!speechSupported) return;

    window.speechSynthesis.cancel();

    const content = document.getElementById("main-content");

    if (content) {
      const speech = new SpeechSynthesisUtterance(
        content.innerText
      );

      speech.lang = "en-IN";
      speech.rate = 0.9;

      window.speechSynthesis.speak(speech);
    }
  };

  const stopReading = () => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
  };

  const resetSettings = () => {
    setFontSize(16);
    setContrast(false);
    stopReading();
  };

  const closePanel = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  const buttonStyle =
    "flex w-full items-center gap-3 rounded-lg border border-slate-200 bg-slate-50 p-3 text-left text-sm font-medium text-slate-800 hover:bg-blue-50 disabled:opacity-50";

  return (
    <div
      className="fixed right-5 bottom-5 z-50"
      onKeyDown={(event) => {
        if (event.key === "Escape" && open) {
          closePanel();
        }
      }}
    >

      {open && (
        <section
          id="accessibility-panel"
          aria-label="Accessibility settings"
          className="mb-4 max-h-[65vh] w-[min(19rem,85vw)] overflow-y-auto rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl"
        >

          <div className="mb-5 flex items-center justify-between gap-3">

            <h2 className="text-lg font-bold text-slate-900">
              Accessibility Options
            </h2>

            <button
              aria-label="Close accessibility settings"
              onClick={closePanel}
              className="rounded-lg p-2 hover:bg-slate-100"
            >
              <X size={20} />
            </button>

          </div>

          <div className="space-y-3">

            <button
              className={buttonStyle}
              onClick={() =>
                setFontSize((size) => Math.min(size + 2, 26))
              }
            >
              <Plus size={20} />
              Increase Text
            </button>

            <button
              className={buttonStyle}
              onClick={() =>
                setFontSize((size) => Math.max(size - 2, 16))
              }
            >
              <Minus size={20} />
              Decrease Text
            </button>

            <button
              className={buttonStyle}
              aria-pressed={contrast}
              onClick={() => setContrast(!contrast)}
            >
              <Contrast size={20} />
              High Contrast: {contrast ? "On" : "Off"}
            </button>

            <button
              className={buttonStyle}
              disabled={!speechSupported}
              onClick={readPage}
            >
              <Volume2 size={20} />
              Read Page Aloud
            </button>

            <button
              className={buttonStyle}
              disabled={!speechSupported}
              onClick={stopReading}
            >
              <VolumeX size={20} />
              Stop Reading
            </button>

            <button
              className={buttonStyle}
              onClick={resetSettings}
            >
              <RotateCcw size={20} />
              Reset Settings
            </button>

          </div>
        </section>
      )}

      <button
        ref={toggleRef}
        aria-label="Accessibility options"
        aria-expanded={open}
        aria-controls={open ? "accessibility-panel" : undefined}
        onClick={() => setOpen(!open)}
        className="ml-auto flex h-16 w-16 items-center justify-center rounded-full border-2 border-white bg-blue-600 text-white shadow-xl hover:bg-blue-700"
      >
        <AccessIcon size={32} />
      </button>

    </div>
  );
}

export default Accessibility;