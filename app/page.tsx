import Summarizer from "@/components/Summarizer";

export default function Home() {
  return (
    <div className="min-h-screen overflow-hidden bg-white text-slate-950">
      <header className="border-b border-slate-200/80 bg-white/90 backdrop-blur">
        <nav
          className="mx-auto flex h-18 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
          aria-label="Main navigation"
        >
          <a
            href="#"
            className="flex items-center gap-3 rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-indigo-600 text-lg font-bold text-white shadow-lg shadow-blue-600/20">
              S
            </span>
            <span>
              <span className="block text-base font-bold tracking-tight text-slate-950">
                SmartBrief AI
              </span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-500">
                Intelligent summarizer
              </span>
            </span>
          </a>
          <a
            href="#summarizer"
            className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-100"
          >
            Start summarizing
          </a>
        </nav>
      </header>

      <main>
        <section className="hero-grid relative border-b border-slate-200/70">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
            <div className="mx-auto max-w-4xl text-center">
              <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-xs font-semibold text-blue-700">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                Powered by Groq&apos;s fast LLM inference
              </div>
              <h1 className="text-balance text-4xl font-extrabold tracking-tight text-slate-950 sm:text-6xl lg:text-7xl">
                Understand more in{" "}
                <span className="gradient-text">less time.</span>
              </h1>
              <p className="mx-auto mt-6 max-w-2xl text-pretty text-base leading-7 text-slate-600 sm:text-lg sm:leading-8">
                SmartBrief AI turns articles, study notes, and long documents
                into accurate, easy-to-read summaries while preserving the
                information that matters.
              </p>
              <div className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-3 text-sm font-medium text-slate-600">
                <span>✓ Accurate source-based summaries</span>
                <span>✓ Live streaming output</span>
                <span>✓ Short, medium, or detailed</span>
              </div>
            </div>
          </div>
        </section>

        <div className="-mt-5 pt-10">
          <Summarizer />
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-slate-50">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-8 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
          <p>© 2026 SmartBrief AI. Built for university assignment AI-4.</p>
          <p>Next.js · React · TypeScript · Groq AI</p>
        </div>
      </footer>
    </div>
  );
}
