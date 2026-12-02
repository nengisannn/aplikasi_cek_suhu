import { NextResponse } from "next/server";

// API cuaca gratis tanpa API key: https://open-meteo.com
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const WEATHER_URL = "https://api.open-meteo.com/v1/forecast";

const CURRENT_FIELDS = [
  "temperature_2m",
  "apparent_temperature",
  "relative_humidity_2m",
  "is_day",
  "weather_code",
  "wind_speed_10m",
  "wind_direction_10m",
  "precipitation",
  "uv_index",
].join(",");

const DAILY_FIELDS = [
  "weather_code",
  "temperature_2m_max",
  "temperature_2m_min",
  "apparent_temperature_max",
  "apparent_temperature_min",
  "sunrise",
  "sunset",
  "uv_index_max",
  "precipitation_sum",
  "precipitation_probability_max",
  "wind_speed_10m_max",
].join(",");

const HOURLY_FIELDS = [
  "temperature_2m",
  "weather_code",
  "precipitation_probability",
  "precipitation",
  "wind_speed_10m",
  "relative_humidity_2m",
  "is_day",
].join(",");

type Place = {
  name: string;
  country?: string;
  country_code?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
};

async function fetchWeather(
  place: Place,
  unit: string
): Promise<ReturnType<typeof NextResponse.json>> {
  const weatherParams = new URLSearchParams({
    latitude: String(place.latitude),
    longitude: String(place.longitude),
    current: CURRENT_FIELDS,
    daily: DAILY_FIELDS,
    hourly: HOURLY_FIELDS,
    timezone: "auto",
    forecast_days: "7",
    temperature_unit: unit === "fahrenheit" ? "fahrenheit" : "celsius",
    wind_speed_unit: "kmh",
  });

  const weatherRes = await fetch(`${WEATHER_URL}?${weatherParams.toString()}`, {
    next: { revalidate: 60 },
  });

  if (!weatherRes.ok) {
    throw new Error("Gagal mengambil data cuaca.");
  }

  const w = await weatherRes.json();
  const cur = w.current ?? {};
  const daily = w.daily ?? {};
  const hourly = w.hourly ?? {};

  const dailyList = (daily.time ?? []).map((date: string, i: number) => ({
    date,
    weather_code: daily.weather_code?.[i] ?? null,
    temp_max: daily.temperature_2m_max?.[i] ?? null,
    temp_min: daily.temperature_2m_min?.[i] ?? null,
    apparent_max: daily.apparent_temperature_max?.[i] ?? null,
    apparent_min: daily.apparent_temperature_min?.[i] ?? null,
    sunrise: daily.sunrise?.[i] ?? null,
    sunset: daily.sunset?.[i] ?? null,
    uv_index_max: daily.uv_index_max?.[i] ?? null,
    precipitation_sum: daily.precipitation_sum?.[i] ?? null,
    precipitation_probability_max: daily.precipitation_probability_max?.[i] ?? null,
    wind_speed_max: daily.wind_speed_10m_max?.[i] ?? null,
  }));

  // Ambil 24 jam ke depan mulai dari jam saat ini.
  const now = cur.time ? new Date(cur.time).getTime() : Date.now();
  const hourlyTimes: string[] = hourly.time ?? [];
  let startIdx = hourlyTimes.findIndex((t: string) => new Date(t).getTime() >= now - 3600_000);
  if (startIdx < 0) startIdx = 0;

  const hourlyList = hourlyTimes.slice(startIdx, startIdx + 24).map((time: string, idx: number) => {
    const i = startIdx + idx;
    return {
      time,
      temperature: hourly.temperature_2m?.[i] ?? null,
      weather_code: hourly.weather_code?.[i] ?? null,
      precipitation_probability: hourly.precipitation_probability?.[i] ?? null,
      precipitation: hourly.precipitation?.[i] ?? null,
      wind_speed: hourly.wind_speed_10m?.[i] ?? null,
      humidity: hourly.relative_humidity_2m?.[i] ?? null,
      is_day: hourly.is_day?.[i] ?? null,
    };
  });

  const today = dailyList[0] ?? null;

  return NextResponse.json({
    location: {
      name: place.name,
      country: place.country ?? "",
      country_code: place.country_code ?? "",
      admin1: place.admin1 ?? "",
      latitude: place.latitude ?? null,
      longitude: place.longitude ?? null,
      timezone: w.timezone ?? place.timezone ?? "",
    },
    current: {
      temperature: cur.temperature_2m ?? null,
      apparent_temperature: cur.apparent_temperature ?? null,
      humidity: cur.relative_humidity_2m ?? null,
      is_day: cur.is_day ?? null,
      weather_code: cur.weather_code ?? null,
      wind_speed: cur.wind_speed_10m ?? null,
      wind_direction: cur.wind_direction_10m ?? null,
      precipitation: cur.precipitation ?? null,
      uv_index: cur.uv_index ?? null,
      time: cur.time ?? null,
    },
    today,
    daily: dailyList,
    hourly: hourlyList,
    units: w.current_units ?? {},
    daily_units: w.daily_units ?? {},
    source: "Open-Meteo",
  });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const city = searchParams.get("city")?.trim();
  const latParam = searchParams.get("lat");
  const lonParam = searchParams.get("lon");
  const unit = searchParams.get("unit") === "fahrenheit" ? "fahrenheit" : "celsius";

  // Mode koordinat (geolokasi)
  const hasCoords =
    latParam != null && lonParam != null && !Number.isNaN(Number(latParam)) && !Number.isNaN(Number(lonParam));

  if (!city && !hasCoords) {
    return NextResponse.json(
      { error: "Parameter 'city' atau koordinat 'lat' & 'lon' wajib diisi." },
      { status: 400 }
    );
  }

  try {
    let place: Place;

    if (hasCoords) {
      place = {
        name: searchParams.get("name")?.trim() || "Lokasi saya",
        latitude: Number(latParam),
        longitude: Number(lonParam),
      };
    } else {
      // Geocoding: nama kota -> koordinat
      const geoParams = new URLSearchParams({
        name: city!,
        count: "1",
        language: "id",
        format: "json",
      });
      const geoRes = await fetch(`${GEOCODING_URL}?${geoParams.toString()}`, {
        next: { revalidate: 3600 },
      });

      if (!geoRes.ok) {
        throw new Error("Gagal mencari lokasi kota.");
      }

      const geo = await geoRes.json();
      const found = geo?.results?.[0];

      if (!found) {
        return NextResponse.json(
          { error: `Kota "${city}" tidak ditemukan.` },
          { status: 404 }
        );
      }

      place = {
        name: found.name ?? city!,
        country: found.country ?? "",
        country_code: found.country_code ?? "",
        admin1: found.admin1 ?? "",
        latitude: found.latitude,
        longitude: found.longitude,
        timezone: found.timezone ?? "",
      };
    }

    return await fetchWeather(place, unit);
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Terjadi kesalahan." },
      { status: 500 }
    );
  }
}
