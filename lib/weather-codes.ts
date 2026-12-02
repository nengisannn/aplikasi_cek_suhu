// Pemetaan kode cuaca WMO (Open-Meteo) ke label Bahasa Indonesia + nama ikon lucide.
// Referensi kode: https://open-meteo.com/en/docs#weathervariables

export type WeatherInfo = {
  label: string;
  iconName: string;
};

export function getWeatherInfo(code: number | null, isDay = true): WeatherInfo {
  const day = isDay;

  switch (code) {
    case 0:
      return { label: "Cerah", iconName: day ? "Sun" : "Moon" };
    case 1:
      return { label: "Sebagian Besar Cerah", iconName: day ? "CloudSun" : "CloudMoon" };
    case 2:
      return { label: "Berawan Sebagian", iconName: day ? "CloudSun" : "CloudMoon" };
    case 3:
      return { label: "Mendung", iconName: "Cloud" };
    case 45:
      return { label: "Berkabut", iconName: "CloudFog" };
    case 48:
      return { label: "Berkabut Beku", iconName: "CloudFog" };
    case 51:
      return { label: "Gerimis Ringan", iconName: "CloudDrizzle" };
    case 53:
      return { label: "Gerimis", iconName: "CloudDrizzle" };
    case 55:
      return { label: "Gerimis Lebat", iconName: "CloudDrizzle" };
    case 56:
      return { label: "Gerimis Beku Ringan", iconName: "CloudDrizzle" };
    case 57:
      return { label: "Gerimis Beku Lebat", iconName: "CloudDrizzle" };
    case 61:
      return { label: "Hujan Ringan", iconName: "CloudRain" };
    case 63:
      return { label: "Hujan", iconName: "CloudRain" };
    case 65:
      return { label: "Hujan Lebat", iconName: "CloudRain" };
    case 66:
      return { label: "Hujan Beku Ringan", iconName: "CloudRain" };
    case 67:
      return { label: "Hujan Beku Lebat", iconName: "CloudRain" };
    case 71:
      return { label: "Salju Ringan", iconName: "CloudSnow" };
    case 73:
      return { label: "Salju", iconName: "CloudSnow" };
    case 75:
      return { label: "Salju Lebat", iconName: "CloudSnow" };
    case 77:
      return { label: "Butiran Salju", iconName: "Snowflake" };
    case 80:
      return { label: "Hujan Singkat Ringan", iconName: day ? "CloudSunRain" : "CloudRain" };
    case 81:
      return { label: "Hujan Singkat", iconName: "CloudRainWind" };
    case 82:
      return { label: "Hujan Singkat Lebat", iconName: "CloudRainWind" };
    case 85:
      return { label: "Hujan Salju Ringan", iconName: "CloudSnow" };
    case 86:
      return { label: "Hujan Salju Lebat", iconName: "CloudSnow" };
    case 95:
      return { label: "Badai Petir", iconName: "CloudLightning" };
    case 96:
      return { label: "Badai Petir + Hujan Es Ringan", iconName: "CloudHail" };
    case 99:
      return { label: "Badai Petir + Hujan Es Lebat", iconName: "CloudHail" };
    default:
      return { label: "Tidak Diketahui", iconName: "Cloud" };
  }
}

// Konversi arah angin (derajat) ke arah kardinal.
export function windDirectionLabel(deg: number | null): string {
  if (deg == null || Number.isNaN(deg)) return "-";
  const dirs = ["U", "TL", "T", "TG", "S", "BD", "B", "BL"];
  const idx = Math.round(((deg % 360) + 360) % 360 / 45) % 8;
  return dirs[idx];
}
