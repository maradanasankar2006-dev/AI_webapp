"use client";

import { FormEvent, useState } from "react";

const MAX_INPUT_LENGTH = 15_000;
const STREAM_ERROR_PREFIX = "__SMARTBRIEF_ERROR__:";

type SummaryLength = "short" | "medium" | "detailed";
type SummaryFormat = "paragraph" | "bullets";

const EXAMPLE_TEXT = `Photosynthesis is the process by which plants, algae, and some bacteria convert light energy into chemical energy. In plants, this process takes place mainly in the chloroplasts of leaf cells. Chlorophyll absorbs light, especially red and blue wavelengths, while reflecting much of the green light that reaches the leaf.

The process uses carbon dioxide from the air and water from the soil. Light-dependent reactions split water molecules, release oxygen, and produce energy-rich compounds. These compounds then power the Calvin cycle, which uses carbon dioxide to produce sugars. The sugars support plant growth and can be stored for later use. Photosynthesis is essential not only for plants but also for almost every food chain on Earth because it provides energy and releases oxygen.`;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function readApiError(response: Response): Promise<string> {
  const fallback = "The summarization request failed. Please try again.";

  try {
    const payload: unknown = await response.json();

    if (isRecord(payload) && typeof payload.error === "string") {
      return payload.error;
    }
  } catch {
    return fallback;
  }

  return fallback;
}

function getUserError(error: unknown): string {
  if (error instanceof TypeError) {
    return "Could not reach the server. Check your internet connection and try again.";
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return "An unexpected error occurred. Please try again.";
}

async function copyToClipboard(text: string): Promise<void> {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();

  const copied = document.execCommand("copy");
  textarea.remove();

  if (!copied) {
    throw new Error("Copy failed. Select the summary and copy it manually.");
  }
}

export default function Summarizer() {
  const [text, setText] = useState("");
  const [length, setLength] = useState<SummaryLength>("medium");
  const [format, setFormat] = useState<SummaryFormat>("paragraph");
  const [summary, setSummary] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [copyStatus, setCopyStatus] = useState("");

  async function handleGenerate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setCopyStatus("");

    if (text.trim().length === 0) {
      setError("Please enter some text to summarize.");
      return;
    }

    if (text.length > MAX_INPUT_LENGTH) {
      setError(
        `Text must be ${MAX_INPUT_LENGTH.toLocaleString()} characters or fewer.`,
      );
      return;
    }

    setIsLoading(true);
    setSummary("");

    try {
      const response = await fetch("/api/summarize", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ text, length, format }),
      });

      if (!response.ok) {
        throw new Error(await readApiError(response));
      }

      if (!response.body) {
        throw new Error("The server returned an empty response.");
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamedText = "";

      while (true) {
        const { done, value } = await reader.read();

        if (done) {
          break;
        }

        streamedText += decoder.decode(value, { stream: true });
        const errorIndex = streamedText.indexOf(STREAM_ERROR_PREFIX);

        if (errorIndex >= 0) {
          const safeSummary = streamedText.slice(0, errorIndex);
          const streamError = streamedText
            .slice(errorIndex + STREAM_ERROR_PREFIX.length)
            .trim();
          setSummary(safeSummary);
          throw new Error(streamError || "The summary stream was interrupted.");
        }

        setSummary(streamedText);
      }

      const finalChunk = decoder.decode();
      if (finalChunk) {
        streamedText += finalChunk;
        setSummary(streamedText);
      }
    } catch (caughtError) {
      setError(getUserError(caughtError));
    } finally {
      setIsLoading(false);
    }
  }

  function handleClear() {
    setText("");
    setSummary("");
    setError("");
    setCopyStatus("");
  }

  function handleLoadExample() {
    setText(EXAMPLE_TEXT);
    setSummary("");
    setError("");
    setCopyStatus("");
  }

  async function handleCopy() {
    if (!summary) {
      return;
    }

    try {
      await copyToClipboard(summary);
      setCopyStatus("Copied!");
      window.setTimeout(() => setCopyStatus(""), 2_000);
    } catch (caughtError) {
      setCopyStatus("");
      setError(getUserError(caughtError));
    }
  }

  return (
    <section
      id="summarizer"
      className="mx-auto w-full max-w-7xl px-4 pb-16 sm:px-6 lg:px-8"
      aria-labelledby="summarizer-heading"
    >
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
            AI summarizer
          </p>
          <h2
            id="summarizer-heading"
            className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl"
          >
            Turn long text into clear insights
          </h2>
        </div>
        <p className="max-w-md text-sm leading-6 text-slate-600">
          Paste your source text, choose a level of detail, and receive a
          streaming summary in seconds.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <form
          onSubmit={handleGenerate}
          className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-[0_20px_60px_-32px_rgba(15,23,42,0.32)] sm:p-7"
        >
          <div className="mb-5 flex items-center justify-between gap-4">
            <label
              htmlFor="source-text"
              className="text-base font-semibold text-slate-900"
            >
              Source text
            </label>
            <span
              className={`text-xs font-medium ${
                text.length > MAX_INPUT_LENGTH
                  ? "text-rose-600"
                  : "text-slate-500"
              }`}
              aria-live="polite"
            >
              {text.length.toLocaleString()} /{" "}
              {MAX_INPUT_LENGTH.toLocaleString()}
            </span>
          </div>

          <textarea
            id="source-text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            maxLength={MAX_INPUT_LENGTH}
            rows={12}
            placeholder="Paste an article, study notes, or any text you want to summarize..."
            className="min-h-72 w-full resize-y rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-4 text-[15px] leading-7 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
            aria-describedby="source-text-help"
          />
          <p id="source-text-help" className="mt-2 text-xs text-slate-500">
            Maximum 15,000 characters. Your source text is sent only to the
            secure backend route.
          </p>

          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <fieldset>
              <legend className="mb-3 text-sm font-semibold text-slate-800">
                Summary length
              </legend>
              <div className="grid grid-cols-3 rounded-xl bg-slate-100 p-1">
                {(["short", "medium", "detailed"] as const).map((option) => (
                  <label
                    key={option}
                    className={`cursor-pointer rounded-lg px-2 py-2 text-center text-xs font-semibold capitalize transition ${
                      length === option
                        ? "bg-white text-blue-700 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <input
                      type="radio"
                      name="length"
                      value={option}
                      checked={length === option}
                      onChange={() => setLength(option)}
                      className="sr-only"
                    />
                    {option}
                  </label>
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-3 text-sm font-semibold text-slate-800">
                Summary format
              </legend>
              <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1">
                {(["paragraph", "bullets"] as const).map((option) => (
                  <label
                    key={option}
                    className={`cursor-pointer rounded-lg px-2 py-2 text-center text-xs font-semibold transition ${
                      format === option
                        ? "bg-white text-blue-700 shadow-sm"
                        : "text-slate-600 hover:text-slate-900"
                    }`}
                  >
                    <input
                      type="radio"
                      name="format"
                      value={option}
                      checked={format === option}
                      onChange={() => setFormat(option)}
                      className="sr-only"
                    />
                    {option === "paragraph" ? "Paragraph" : "Bullet points"}
                  </label>
                ))}
              </div>
            </fieldset>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="submit"
              disabled={isLoading}
              className="inline-flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:from-blue-700 hover:to-indigo-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"
                    aria-hidden="true"
                  />
                  Generating...
                </>
              ) : (
                "Generate Summary"
              )}
            </button>
            <button
              type="button"
              onClick={handleLoadExample}
              className="min-h-12 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
            >
              Load Example
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="min-h-12 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-100"
            >
              Clear
            </button>
          </div>
        </form>

        <div className="flex min-h-[560px] flex-col rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-950 via-blue-950 to-indigo-950 p-5 shadow-[0_20px_60px_-32px_rgba(15,23,42,0.45)] sm:p-7">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-blue-300">
                AI output
              </p>
              <h3 className="mt-1 text-lg font-semibold text-white">
                Summary
              </h3>
            </div>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!summary || isLoading}
              className="rounded-xl border border-white/15 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300/40 disabled:cursor-not-allowed disabled:opacity-40"
            >
              {copyStatus || "Copy Summary"}
            </button>
          </div>

          <div
            className="mt-6 flex-1 rounded-2xl border border-white/10 bg-white/[0.06] p-5 sm:p-6"
            aria-live="polite"
            aria-busy={isLoading}
          >
            {error ? (
              <div
                role="alert"
                className="rounded-xl border border-rose-300/30 bg-rose-400/10 px-4 py-4 text-sm leading-6 text-rose-100"
              >
                {error}
              </div>
            ) : isLoading && !summary ? (
              <div className="flex h-full min-h-72 items-center justify-center">
                <div className="text-center">
                  <span
                    className="mx-auto block h-9 w-9 animate-spin rounded-full border-4 border-blue-300/30 border-t-blue-300"
                    aria-hidden="true"
                  />
                  <p className="mt-4 text-sm font-medium text-blue-100">
                    Reading and summarizing your text...
                  </p>
                </div>
              </div>
            ) : summary ? (
              <div className="whitespace-pre-wrap text-[15px] leading-8 text-slate-100">
                {summary}
                {isLoading ? (
                  <span
                    className="ml-1 inline-block h-4 w-1 animate-pulse rounded-sm bg-blue-300 align-middle"
                    aria-label="Summary is streaming"
                  />
                ) : null}
              </div>
            ) : (
              <div className="flex h-full min-h-72 items-center justify-center text-center">
                <div className="max-w-sm">
                  <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-400/10 text-2xl">
                    ✦
                  </div>
                  <p className="mt-5 text-base font-semibold text-white">
                    Your summary will appear here
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-300">
                    Results stream live as the AI generates them.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
