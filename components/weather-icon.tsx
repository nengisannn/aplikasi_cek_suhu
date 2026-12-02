import * as React from "react";
import {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  CloudSunRain,
  CloudMoonRain,
  CloudSnow,
  Snowflake,
  CloudLightning,
  CloudHail,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Sun,
  Moon,
  Cloud,
  CloudSun,
  CloudMoon,
  CloudFog,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  CloudSunRain,
  CloudMoonRain,
  CloudSnow,
  Snowflake,
  CloudLightning,
  CloudHail,
};

export function WeatherIcon({
  name,
  ...props
}: { name: string } & React.ComponentProps<LucideIcon>) {
  const Icon = ICONS[name] ?? Cloud;
  return <Icon {...props} />;
}
