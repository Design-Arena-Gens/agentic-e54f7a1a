"use client";

import { useCallback, useMemo, useState } from "react";

type LanguageOption = {
  code: string;
  label: string;
};

const languages: LanguageOption[] = [
  { code: "en", label: "English" },
  { code: "es", label: "Spanish" },
  { code: "fr", label: "French" },
  { code: "de", label: "German" },
  { code: "it", label: "Italian" },
  { code: "pt", label: "Portuguese" },
  { code: "ru", label: "Russian" },
  { code: "zh", label: "Mandarin Chinese" },
  { code: "ja", label: "Japanese" },
  { code: "ko", label: "Korean" },
  { code: "ar", label: "Arabic" },
  { code: "hi", label: "Hindi" },
  { code: "tr", label: "Turkish" },
  { code: "pl", label: "Polish" },
  { code: "sv", label: "Swedish" }
];

const gradientBorder = {
  border: "1px solid transparent",
  background:
    "linear-gradient(#0d1117, #0d1117) padding-box, linear-gradient(120deg, rgba(59,130,246,0.8), rgba(56,178,172,0.8)) border-box"
};

export default function Home() {
  const [text, setText] = useState<string>("");
  const [language, setLanguage] = useState<string>(languages[0].code);
  const [customLanguage, setCustomLanguage] = useState<string>("");
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const activeLanguage = useMemo(
    () => (customLanguage.trim() !== "" ? customLanguage.trim() : language),
    [customLanguage, language]
  );

  const resetAudioUrl = useCallback(() => {
    setAudioUrl((prev) => {
      if (prev) {
        URL.revokeObjectURL(prev);
      }
      return null;
    });
  }, []);

  const handleSubmit = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const cleanText = text.trim();

      if (!cleanText) {
        setError("Please provide some text to synthesize.");
        resetAudioUrl();
        return;
      }

      if (!activeLanguage) {
        setError("Please select or enter a language code.");
        resetAudioUrl();
        return;
      }

      try {
        setIsGenerating(true);
        setError(null);
        resetAudioUrl();

        const response = await fetch("/api/tts", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            text: cleanText,
            language: activeLanguage
          })
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => null);
          throw new Error(payload?.error ?? "Unable to generate speech. Try again later.");
        }

        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        setAudioUrl(url);
      } catch (generationError) {
        if (generationError instanceof Error) {
          setError(generationError.message);
        } else {
          setError("Unexpected error occurred while generating audio.");
        }
      } finally {
        setIsGenerating(false);
      }
    },
    [activeLanguage, resetAudioUrl, text]
  );

  const handleDownload = useCallback(() => {
    if (!audioUrl) return;

    const anchor = document.createElement("a");
    anchor.href = audioUrl;
    anchor.download = `tts-${activeLanguage}.mp3`;
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  }, [activeLanguage, audioUrl]);

  const handleClear = useCallback(() => {
    setText("");
    resetAudioUrl();
    setError(null);
  }, [resetAudioUrl]);

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem"
      }}
    >
      <section
        style={{
          width: "min(960px, 100%)",
          padding: "2.5rem",
          borderRadius: "20px",
          backgroundColor: "rgba(13, 17, 23, 0.85)",
          backdropFilter: "blur(12px)",
          boxShadow: "0 30px 60px rgba(0, 0, 0, 0.4)",
          ...gradientBorder
        }}
      >
        <header style={{ marginBottom: "2rem" }}>
          <h1
            style={{
              fontSize: "2.5rem",
              margin: 0,
              fontWeight: 700,
              letterSpacing: "-0.03em"
            }}
          >
            Polyglot TTS Studio
          </h1>
          <p style={{ marginTop: "0.75rem", color: "#9ca3af", lineHeight: 1.6 }}>
            Convert text into natural-sounding speech across dozens of languages. Generate, preview, and
            download audio instantly.
          </p>
        </header>

        <form onSubmit={handleSubmit} style={{ display: "grid", gap: "1.5rem" }}>
          <div style={{ display: "grid", gap: "0.75rem" }}>
            <label htmlFor="text" style={{ fontWeight: 600 }}>
              Text to synthesize
            </label>
            <textarea
              id="text"
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Type or paste text in any language..."
              required
              rows={6}
              style={{
                resize: "vertical",
                width: "100%",
                padding: "1rem",
                borderRadius: "14px",
                border: "1px solid rgba(148, 163, 184, 0.3)",
                backgroundColor: "rgba(15, 23, 42, 0.6)",
                color: "#f8fafc",
                fontSize: "1rem",
                lineHeight: 1.6
              }}
            />
            <div style={{ display: "flex", justifyContent: "space-between", color: "#64748b", fontSize: "0.9rem" }}>
              <span>{text.trim().length} characters</span>
              <button
                type="button"
                onClick={handleClear}
                style={{
                  color: "#60a5fa",
                  background: "none",
                  border: "none",
                  cursor: "pointer"
                }}
              >
                Clear
              </button>
            </div>
          </div>

          <div style={{ display: "grid", gap: "0.75rem" }}>
            <label htmlFor="language" style={{ fontWeight: 600 }}>
              Choose a language
            </label>
            <div
              style={{
                display: "grid",
                gap: "1rem",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))"
              }}
            >
              <select
                id="language"
                value={language}
                onChange={(event) => setLanguage(event.target.value)}
                style={{
                  padding: "0.85rem 1rem",
                  borderRadius: "14px",
                  border: "1px solid rgba(148, 163, 184, 0.3)",
                  backgroundColor: "rgba(15, 23, 42, 0.6)",
                  color: "#e2e8f0",
                  fontSize: "1rem"
                }}
              >
                {languages.map((option) => (
                  <option key={option.code} value={option.code}>
                    {option.label} ({option.code})
                  </option>
                ))}
              </select>
              <div style={{ display: "grid", gap: "0.6rem" }}>
                <label htmlFor="custom-language" style={{ fontWeight: 500 }}>
                  Custom language code (optional)
                </label>
                <input
                  id="custom-language"
                  value={customLanguage}
                  onChange={(event) => setCustomLanguage(event.target.value)}
                  placeholder="e.g. en-US, zh-CN, ar-SA"
                  style={{
                    padding: "0.85rem 1rem",
                    borderRadius: "14px",
                    border: "1px solid rgba(148, 163, 184, 0.3)",
                    backgroundColor: "rgba(15, 23, 42, 0.6)",
                    color: "#e2e8f0",
                    fontSize: "1rem"
                  }}
                />
                <p style={{ color: "#94a3b8", fontSize: "0.85rem", lineHeight: 1.5 }}>
                  Override the dropdown by specifying a BCP-47 language code to use dialect-specific voices.
                </p>
              </div>
            </div>
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: "1rem" }}>
            <button
              type="submit"
              disabled={isGenerating}
              style={{
                padding: "0.95rem 1.75rem",
                borderRadius: "14px",
                border: "none",
                background: isGenerating
                  ? "linear-gradient(120deg, rgba(148, 163, 184, 0.4), rgba(148, 163, 184, 0.2))"
                  : "linear-gradient(120deg, rgba(59, 130, 246, 0.9), rgba(56, 178, 172, 0.9))",
                color: "white",
                fontSize: "1rem",
                fontWeight: 600,
                cursor: isGenerating ? "wait" : "pointer",
                transition: "transform 0.2s ease, box-shadow 0.2s ease",
                boxShadow: isGenerating
                  ? "0 20px 35px rgba(148, 163, 184, 0.15)"
                  : "0 20px 35px rgba(59, 130, 246, 0.25)"
              }}
            >
              {isGenerating ? "Generating audio..." : "Generate speech"}
            </button>

            <button
              type="button"
              onClick={handleDownload}
              disabled={!audioUrl}
              style={{
                padding: "0.95rem 1.75rem",
                borderRadius: "14px",
                border: "1px solid rgba(148, 163, 184, 0.4)",
                background: "rgba(15, 23, 42, 0.6)",
                color: audioUrl ? "#38bdf8" : "#64748b",
                fontSize: "1rem",
                fontWeight: 600,
                cursor: audioUrl ? "pointer" : "not-allowed"
              }}
            >
              Download MP3
            </button>
          </div>
        </form>

        {error && (
          <div
            role="alert"
            style={{
              marginTop: "1.75rem",
              padding: "1rem 1.25rem",
              borderRadius: "12px",
              backgroundColor: "rgba(220, 38, 38, 0.1)",
              color: "#fca5a5",
              border: "1px solid rgba(248, 113, 113, 0.3)"
            }}
          >
            {error}
          </div>
        )}

        {audioUrl && (
          <div
            style={{
              marginTop: "2rem",
              padding: "1.5rem",
              borderRadius: "16px",
              backgroundColor: "rgba(15, 23, 42, 0.6)",
              border: "1px solid rgba(148, 163, 184, 0.25)",
              display: "grid",
              gap: "1rem"
            }}
          >
            <h2 style={{ margin: 0, fontSize: "1.25rem" }}>Preview</h2>
            <audio
              controls
              src={audioUrl}
              style={{ width: "100%" }}
            >
              Your browser does not support the audio element.
            </audio>
            <p style={{ color: "#94a3b8", fontSize: "0.9rem" }}>
              Voice language: <strong style={{ color: "#e5e7eb" }}>{activeLanguage}</strong>
            </p>
          </div>
        )}
      </section>
    </main>
  );
}
