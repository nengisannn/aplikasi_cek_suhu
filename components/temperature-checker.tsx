"use client";

import * as React from "react";
import {
  Search,
  MapPin,
  MapPinned,
  Thermometer,
  ThermometerSun,
  Droplets,
  Wind,
  CloudRain,
  Navigation2,
  Clock,
  AlertCircle,
  Loader2,
  Sparkles,
  Sun,
  Moon,
  Gauge,
  CalendarDays,
  CalendarClock,
  Sunrise,
  Sunset,
  Crosshair,
  RefreshCw,
  Scale,
  Activity,
  Umbrella,
  Percent,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { WeatherIcon } from "@/components/weather-icon";
import { getWeatherInfo, windDirectionLabel } from "@/lib/weather-codes";
import { cn } from "@/lib/utils";

type Unit = "celsius" | "fahrenheit";

type WeatherResponse = {
  location: {
    name: string;
    country: string;
    country_code: string;
    admin1: string;
    latitude: number | null;
    longitude: number | null;
    timezone: string;
  };
  current: {
    temperature: number | null;
    apparent_temperature: number | null;
    humidity: number | null;
    is_day: number | null;
    weather_code: number | null;
    wind_speed: number | null;
    wind_direction: number | null;
    precipitation: number | null;
    uv_index: number | null;
    time: string | null;
  };
  today: DailyItem | null;
  daily: DailyItem[];
  hourly: HourlyItem[];
  units: Record<string, string>;
  daily_units: Record<string, string>;
  source: string;
};

type DailyItem = {
  date: string;
  weather_code: number | null;
  temp_max: number | null;
  temp_min: number | null;
  apparent_max: number | null;
  apparent_min: number | null;
  sunrise: string | null;
  sunset: string | null;
  uv_index_max: number | null;
  precipitation_sum: number | null;
  precipitation_probability_max: number | null;
  wind_speed_max: number | null;
};

type HourlyItem = {
  time: string;
  temperature: number | null;
  weather_code: number | null;
  precipitation_probability: number | null;
  precipitation: number | null;
  wind_speed: number | null;
  humidity: number | null;
  is_day: number | null;
};

type Source =
  | { type: "city"; city: string }
  | { type: "coords"; lat: number; lon: number; name?: string };

const EXAMPLE_CITIES = [
  "Jakarta",
  "Bandung",
  "Surabaya",
  "Yogyakarta",
  "Medan",
  "Makassar",
  "Denpasar",
  "Balikpapan",
];

const STAT_ACCENTS = [
  "from-amber-400/20 to-orange-400/5",
  "from-sky-400/20 to-blue-400/5",
  "from-emerald-400/20 to-teal-400/5",
  "from-violet-400/20 to-fuchsia-400/5",
  "from-cyan-400/20 to-blue-400/5",
  "from-rose-400/20 to-pink-400/5",
];

function formatNumber(value: number | null, digits = 0): string {
  if (value == null || Number.isNaN(value)) return "-";
  return value.toLocaleString("id-ID", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

function formatTime(iso: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("id-ID", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatClock(iso: string | null): string {
  if (!iso) return "-";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

function formatHour(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
}

function dayLabel(date: string, index: number): string {
  if (index === 0) return "Hari ini";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return date;
  return d.toLocaleDateString("id-ID", { weekday: "short", day: "numeric", month: "short" });
}

function uvLevel(uv: number | null): { label: string; className: string } {
  if (uv == null) return { label: "-", className: "text-muted-foreground" };
  if (uv < 3) return { label: "Rendah", className: "text-emerald-600 dark:text-emerald-300" };
  if (uv < 6) return { label: "Sedang", className: "text-amber-600 dark:text-amber-300" };
  if (uv < 8) return { label: "Tinggi", className: "text-orange-600 dark:text-orange-300" };
  if (uv < 11) return { label: "Sangat Tinggi", className: "text-rose-600 dark:text-rose-300" };
  return { label: "Ekstrem", className: "text-fuchsia-600 dark:text-fuchsia-300" };
}

export function TemperatureChecker() {
  const [city, setCity] = React.useState("");
  const [unit, setUnit] = React.useState<Unit>("celsius");
  const [source, setSource] = React.useState<Source | null>(null);
  const [data, setData] = React.useState<WeatherResponse | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [locating, setLocating] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const load = React.useCallback(async (src: Source, u: Unit) => {
    setLoading(true);
    setError(null);

    try {
      let url: string;
      if (src.type === "city") {
        url = `/api/weather?city=${encodeURIComponent(src.city)}&unit=${u}`;
      } else {
        const p = new URLSearchParams({
          lat: String(src.lat),
          lon: String(src.lon),
          unit: u,
        });
        if (src.name) p.set("name", src.name);
        url = `/api/weather?${p.toString()}`;
      }

      const res = await fetch(url);
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json?.error ?? "Gagal mengambil data cuaca.");
      }

      setData(json as WeatherResponse);
      setSource(src);
    } catch (err) {
      setData(null);
      setError(err instanceof Error ? err.message : "Terjadi kesalahan.");
    } finally {
      setLoading(false);
    }
  }, []);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const q = city.trim();
    if (!q) return;
    load({ type: "city", city: q }, unit);
  }

  function useMyLocation() {
    if (typeof navigator === "undefined" || !navigator.geolocation) {
      setError("Browser tidak mendukung geolokasi.");
      return;
    }
    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        load(
          {
            type: "coords",
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            name: "Lokasi saya",
          },
          unit
        );
      },
      (err) => {
        setLocating(false);
        setError(`Tidak bisa mengakses lokasi: ${err.message}`);
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 60000 }
    );
  }

  function changeUnit(u: Unit) {
    setUnit(u);
    if (source) load(source, u);
  }

  function refresh() {
    if (source) load(source, unit);
  }

  const isDay = (data?.current.is_day ?? 1) === 1;
  const weatherInfo = getWeatherInfo(data?.current.weather_code ?? null, isDay);
  const tempUnit = data?.units.temperature_2m ?? (unit === "fahrenheit" ? "°F" : "°C");
  const speedUnit = data?.units.wind_speed_10m ?? "km/h";
  const precipUnit = data?.units.precipitation ?? "mm";
  const uv = uvLevel(data?.current.uv_index ?? null);
  const today = data?.today ?? data?.daily?.[0] ?? null;

  return (
    <div className="w-full max-w-xl space-y-5">
      {/* Form pencarian */}
      <div className="glass animate-fade-in-up rounded-2xl p-5 shadow-2xl sm:p-6">
        <form onSubmit={onSubmit} className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="city" className="text-xs font-medium text-muted-foreground">
                Nama kota
              </Label>
              {/* Toggle °C / °F */}
              <div className="inline-flex rounded-full border border-border bg-muted/30 p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => changeUnit("celsius")}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 font-medium transition-colors",
                    unit === "celsius" ? "bg-foreground text-background" : "text-muted-foreground"
                  )}
                >
                  °C
                </button>
                <button
                  type="button"
                  onClick={() => changeUnit("fahrenheit")}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 font-medium transition-colors",
                    unit === "fahrenheit" ? "bg-foreground text-background" : "text-muted-foreground"
                  )}
                >
                  °F
                </button>
              </div>
            </div>

            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="city"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Cari kota… mis. Jakarta"
                  className="h-11 rounded-xl border-border bg-background/50 pl-10"
                  autoComplete="off"
                  disabled={loading}
                />
              </div>
              <Button
                type="submit"
                disabled={loading || !city.trim()}
                className="h-11 rounded-xl bg-gradient-to-r from-indigo-500 to-cyan-500 px-5 font-medium text-white shadow-lg shadow-indigo-500/25 transition-all hover:opacity-95 disabled:opacity-50"
              >
                {loading ? <Loader2 className="animate-spin" /> : <Search />}
                <span className="hidden sm:inline">Cek</span>
              </Button>
            </div>
          </div>

          {/* Geolokasi + contoh kota */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={useMyLocation}
              disabled={loading || locating}
              className="rounded-full border-border bg-background/50"
            >
              {locating ? <Loader2 className="animate-spin" /> : <Crosshair />}
              Lokasi saya
            </Button>
            {EXAMPLE_CITIES.map((c) => (
              <Badge
                key={c}
                variant="outline"
                className="cursor-pointer rounded-full border-border bg-muted/30 px-3 py-1 text-xs font-normal text-muted-foreground transition-all hover:border-foreground/25 hover:bg-accent hover:text-foreground"
                onClick={() => {
                  setCity(c);
                  load({ type: "city", city: c }, unit);
                }}
              >
                {c}
              </Badge>
            ))}
          </div>
        </form>
      </div>

      {/* Pesan error */}
      {error && (
        <div className="glass animate-fade-in-up rounded-2xl border-destructive/30 p-4 text-destructive">
          <div className="flex items-center gap-3">
            <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-destructive/15">
              <AlertCircle className="size-5" />
            </div>
            <p className="text-sm font-medium">{error}</p>
          </div>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div className="glass rounded-2xl p-6 shadow-2xl">
          <div className="space-y-5">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-14 w-32" />
            <div className="grid grid-cols-2 gap-3">
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
              <Skeleton className="h-20 w-full" />
            </div>
          </div>
        </div>
      )}

      {/* Hasil */}
      {!loading && data && (
        <div className="space-y-5" key={`${data.location.name}-${data.current.time}`}>
          {/* Kartu utama */}
          <div className="glass animate-fade-in-up overflow-hidden rounded-2xl shadow-2xl">
            <div
              className={cn(
                "relative border-b border-border p-6",
                isDay
                  ? "bg-gradient-to-br from-amber-400/15 via-orange-400/5 to-transparent"
                  : "bg-gradient-to-br from-indigo-500/15 via-violet-500/5 to-transparent"
              )}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    {data.location.name === "Lokasi saya" ? (
                      <MapPinned className="size-4 text-cyan-600 dark:text-cyan-300" />
                    ) : (
                      <MapPin className="size-4 text-cyan-600 dark:text-cyan-300" />
                    )}
                    <h2 className="text-lg font-semibold leading-none">{data.location.name}</h2>
                    {data.location.country_code && (
                      <Badge variant="secondary" className="rounded-md px-1.5 py-0 text-[10px] font-medium">
                        {data.location.country_code}
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {[data.location.admin1, data.location.country].filter(Boolean).join(", ")}
                  </p>
                </div>

                <div className="flex shrink-0 flex-col items-end gap-2">
                  <div className="flex size-12 items-center justify-center rounded-xl border border-border bg-muted/40 backdrop-blur">
                    <WeatherIcon name={weatherInfo.iconName} className="size-7 text-cyan-600 dark:text-cyan-200" strokeWidth={1.5} />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] text-muted-foreground">
                    {isDay ? <Sun className="size-3 text-amber-500" /> : <Moon className="size-3 text-indigo-400" />}
                    {isDay ? "Siang" : "Malam"}
                  </span>
                  <button
                    type="button"
                    onClick={refresh}
                    className="inline-flex items-center gap-1 rounded-full border border-border bg-background/50 px-2 py-1 text-[11px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
                    title="Segarkan data"
                  >
                    <RefreshCw className="size-3" /> Refresh
                  </button>
                </div>
              </div>

              {/* Suhu utama */}
              <div className="mt-6 flex flex-wrap items-end gap-4">
                <div className="flex items-start">
                  <span className="text-gradient text-7xl font-bold leading-none tracking-tighter">
                    {formatNumber(data.current.temperature, 1)}
                  </span>
                  <span className="mt-2 text-2xl font-medium text-muted-foreground">{tempUnit}</span>
                </div>
                <Badge variant="secondary" className="mb-2 gap-1.5 rounded-full px-3 py-1 text-xs font-medium">
                  <Sparkles className="size-3 text-cyan-600 dark:text-cyan-300" />
                  {weatherInfo.label}
                </Badge>
              </div>
            </div>

            {/* Statistik */}
            <div className="grid grid-cols-2 gap-3 p-6">
              <StatCard icon={<ThermometerSun className="size-4" />} label="Terasa seperti" value={`${formatNumber(data.current.apparent_temperature, 1)} ${tempUnit}`} accent={STAT_ACCENTS[0]} />
              <StatCard icon={<Droplets className="size-4" />} label="Kelembapan" value={`${formatNumber(data.current.humidity)} %`} accent={STAT_ACCENTS[1]} />
              <StatCard icon={<Wind className="size-4" />} label="Kecepatan angin" value={`${formatNumber(data.current.wind_speed, 1)} ${speedUnit}`} accent={STAT_ACCENTS[2]} />
              <StatCard icon={<Navigation2 className="size-4" />} label="Arah angin" value={`${windDirectionLabel(data.current.wind_direction)}${data.current.wind_direction != null ? ` · ${formatNumber(data.current.wind_direction)}°` : ""}`} accent={STAT_ACCENTS[3]} />
              <StatCard icon={<CloudRain className="size-4" />} label="Presipitasi" value={`${formatNumber(data.current.precipitation, 1)} ${precipUnit}`} accent={STAT_ACCENTS[4]} />
              <StatCard icon={<Activity className="size-4" />} label="UV Index" value={`${formatNumber(data.current.uv_index, 1)} · ${uv.label}`} accent={STAT_ACCENTS[5]} />
            </div>

            {/* Sunrise / sunset + min/max */}
            <div className="grid grid-cols-2 gap-3 border-t border-border px-6 py-4 sm:grid-cols-4">
              <MiniStat icon={<Sunrise className="size-4 text-amber-500" />} label="Sunrise" value={formatClock(today?.sunrise ?? null)} />
              <MiniStat icon={<Sunset className="size-4 text-orange-500" />} label="Sunset" value={formatClock(today?.sunset ?? null)} />
              <MiniStat icon={<ThermometerSun className="size-4 text-rose-500" />} label={`Tertinggi ${tempUnit}`} value={formatNumber(today?.temp_max ?? null, 1)} />
              <MiniStat icon={<Thermometer className="size-4 text-sky-500" />} label={`Terendah ${tempUnit}`} value={formatNumber(today?.temp_min ?? null, 1)} />
            </div>

            {/* Footer kartu */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border bg-muted/20 px-6 py-3 text-[11px] text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Clock className="size-3" />
                {formatTime(data.current.time)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Gauge className="size-3" />
                {data.source} · {data.location.timezone || "-"}
              </span>
            </div>
          </div>

          {/* Prakiraan per jam */}
          {data.hourly.length > 0 && (
            <section className="glass animate-fade-in-up rounded-2xl p-5 shadow-xl">
              <SectionTitle icon={<CalendarClock className="size-4" />} title="Prakiraan Per Jam" subtitle="24 jam ke depan" />
              <div className="-mx-1 mt-4 flex snap-x gap-3 overflow-x-auto px-1 pb-2">
                {data.hourly.map((h, i) => {
                  const info = getWeatherInfo(h.weather_code, (h.is_day ?? 1) === 1);
                  return (
                    <div
                      key={h.time}
                      className={cn(
                        "flex w-[72px] shrink-0 snap-start flex-col items-center gap-1.5 rounded-xl border px-2 py-3 text-center transition-colors",
                        i === 0 ? "border-foreground/30 bg-accent" : "border-border bg-muted/30 hover:bg-accent"
                      )}
                    >
                      <span className="text-[11px] font-medium text-muted-foreground">{i === 0 ? "Kini" : formatHour(h.time)}</span>
                      <WeatherIcon name={info.iconName} className="size-5 text-cyan-600 dark:text-cyan-200" />
                      <span className="text-sm font-semibold">{formatNumber(h.temperature, 1)}°</span>
                      <span className="inline-flex items-center gap-0.5 text-[10px] text-sky-600 dark:text-sky-300">
                        <Umbrella className="size-3" />
                        {formatNumber(h.precipitation_probability)}%
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Prakiraan 7 hari */}
          {data.daily.length > 0 && (
            <section className="glass animate-fade-in-up rounded-2xl p-5 shadow-xl">
              <SectionTitle icon={<CalendarDays className="size-4" />} title="Prakiraan 7 Hari" subtitle="min & max" />
              <div className="mt-4 space-y-1.5">
                {data.daily.map((d, i) => {
                  const info = getWeatherInfo(d.weather_code, true);
                  return (
                    <div key={d.date} className="flex items-center gap-3 rounded-xl border border-border bg-muted/20 px-3 py-2.5 transition-colors hover:bg-accent">
                      <span className="w-24 shrink-0 text-xs font-medium sm:w-28">{dayLabel(d.date, i)}</span>
                      <WeatherIcon name={info.iconName} className="size-5 shrink-0 text-cyan-600 dark:text-cyan-200" />
                      <span className="hidden flex-1 truncate text-xs text-muted-foreground sm:inline">{info.label}</span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-sky-600 dark:text-sky-300" title="Peluang hujan">
                        <Percent className="size-3" />
                        {formatNumber(d.precipitation_probability_max)}
                      </span>
                      <span className="ml-auto flex items-center gap-2 text-xs font-medium tabular-nums">
                        <span className="text-sky-600 dark:text-sky-300">{formatNumber(d.temp_min, 0)}°</span>
                        <span className="text-muted-foreground">/</span>
                        <span className="text-rose-600 dark:text-rose-300">{formatNumber(d.temp_max, 0)}°</span>
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Skala unit */}
          <div className="flex items-center justify-center gap-2 text-[11px] text-muted-foreground">
            <Scale className="size-3" />
            Semua suhu dalam {tempUnit} · angin {speedUnit} · presipitasi {precipUnit}
          </div>
        </div>
      )}

      {/* State kosong */}
      {!loading && !data && !error && (
        <div className="glass animate-fade-in-up rounded-2xl border-dashed px-6 py-10 text-center">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-full border border-border bg-muted/30">
            <Thermometer className="size-6 text-muted-foreground" />
          </div>
          <p className="text-sm font-medium">Belum ada data</p>
          <p className="mx-auto mt-1 max-w-xs text-xs text-muted-foreground">
            Ketik nama kota, pakai lokasi Anda, atau pilih contoh kota untuk melihat suhu, prakiraan per jam &amp; 7 hari.
          </p>
        </div>
      )}
    </div>
  );
}

function SectionTitle({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="flex size-8 items-center justify-center rounded-lg border border-border bg-muted/30 text-cyan-600 dark:text-cyan-300">
        {icon}
      </span>
      <div>
        <h3 className="text-sm font-semibold leading-none">{title}</h3>
        {subtitle && <p className="mt-1 text-[11px] text-muted-foreground">{subtitle}</p>}
      </div>
    </div>
  );
}

function MiniStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center gap-2">
      {icon}
      <div>
        <div className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="text-sm font-semibold">{value}</div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, accent }: { icon: React.ReactNode; label: string; value: string; accent?: string }) {
  return (
    <div className="group relative overflow-hidden rounded-xl border border-border bg-muted/20 p-3.5 transition-all duration-300 hover:-translate-y-0.5 hover:border-foreground/20 hover:bg-accent">
      <div className={cn("pointer-events-none absolute inset-0 bg-gradient-to-br opacity-0 transition-opacity duration-300 group-hover:opacity-100", accent)} />
      <div className="relative">
        <div className="mb-1.5 flex items-center gap-1.5 text-xs text-muted-foreground">
          <span className="text-cyan-600 dark:text-cyan-300">{icon}</span>
          {label}
        </div>
        <div className="text-sm font-semibold">{value}</div>
      </div>
    </div>
  );
}
