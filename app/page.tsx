import { CloudSun, Sparkles, Zap } from "lucide-react";

import { TemperatureChecker } from "@/components/temperature-checker";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden">
      {/* Latar aurora + grid */}
      <div className="aurora" aria-hidden />
      <div className="bg-grid pointer-events-none absolute inset-0 -z-10" aria-hidden />
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-px bg-gradient-to-r from-transparent via-foreground/20 to-transparent"
        aria-hidden
      />

      <div className="mx-auto flex w-full max-w-3xl flex-col items-center px-4 py-8 sm:py-12">
        {/* Top bar */}
        <div className="mb-8 flex w-full items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-sm font-semibold">
            <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-gradient-to-br from-indigo-500/15 to-cyan-500/15">
              <CloudSun className="size-4 text-cyan-600 dark:text-cyan-300" />
            </span>
            Cek Suhu
          </span>
          <ThemeToggle />
        </div>

        {/* Hero */}
        <header className="animate-fade-in-up mb-9 text-center">
          <Badge
            variant="secondary"
            className="glass mb-5 gap-1.5 rounded-full px-3 py-1 text-xs font-medium"
          >
            <Sparkles className="size-3.5 text-cyan-600 dark:text-cyan-300" />
            Cuaca Realtime · Gratis · Tanpa API Key
          </Badge>

          <h1 className="text-gradient text-4xl font-bold tracking-tight sm:text-5xl">
            Cek Suhu
          </h1>
          <p className="mx-auto mt-3 max-w-md text-sm text-muted-foreground sm:text-base">
            Suhu, prakiraan per jam &amp; 7 hari, sunrise/sunset, UV, geolokasi,
            dan °C/°F — ditenagai API cuaca{" "}
            <a
              href="https://open-meteo.com"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-foreground underline-offset-4 transition-colors hover:text-cyan-600 hover:underline dark:hover:text-cyan-300"
            >
              Open-Meteo
            </a>
            .
          </p>
        </header>

        {/* Konten utama */}
        <TemperatureChecker />

        {/* Footer */}
        <footer className="mt-12 flex flex-col items-center gap-2 text-center text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <Zap className="size-3.5 text-cyan-600 dark:text-cyan-300" />
            Dibuat dengan Next.js · shadcn/ui · Tailwind CSS · lucide-react
          </span>
          <span className="opacity-70">Data cuaca © Open-Meteo</span>
        </footer>
      </div>
    </main>
  );
}
