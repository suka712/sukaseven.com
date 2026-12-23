"use client";

import { useEffect, useState } from "react";
import {
  Sun,
  Cloud,
  CloudRain,
  CloudSnow,
  CloudLightning,
  CloudDrizzle,
  Wind,
  Droplets,
  Thermometer,
  CloudFog,
} from "lucide-react";
import { PanelHeader } from "../../layout/PanelHeader";

interface Weather {
  temp: number;
  feelsLike: number;
  humidity: number;
  condition: string;
  description: string;
  windSpeed: number;
  windDeg: number;
  code: number;
}

function windDir(deg: number) {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

function WeatherIcon({ code, className }: { code: number; className?: string }) {
  if (code >= 200 && code < 300) return <CloudLightning className={className} />;
  if (code >= 300 && code < 400) return <CloudDrizzle className={className} />;
  if (code >= 500 && code < 600) return <CloudRain className={className} />;
  if (code >= 600 && code < 700) return <CloudSnow className={className} />;
  if (code >= 700 && code < 800) return <CloudFog className={className} />;
  if (code === 800) return <Sun className={className} />;
  return <Cloud className={className} />;
}

type KeyTone = "default" | "steel" | "crimson";

function quickCues(w: Weather): { label: string; value: string; tone: KeyTone }[] {
  const isRaining = w.code >= 500 && w.code < 600;
  const isStormy = w.code >= 200 && w.code < 300;
  const hotAF = w.feelsLike >= 34;
  const windy = w.windSpeed > 30;

  return [
    {
      label: "Bike",
      value: isStormy || windy ? "Stay" : isRaining ? "Risky" : "Go",
      tone: isStormy || windy ? "crimson" : isRaining ? "crimson" : "steel",
    },
    {
      label: "AC",
      value: hotAF ? "Full" : w.temp >= 28 ? "On" : "Off",
      tone: hotAF ? "crimson" : w.temp >= 28 ? "steel" : "default",
    },
    {
      label: "Umbrella",
      value: isRaining || isStormy ? "Yes" : w.humidity > 80 ? "Maybe" : "No",
      tone: isRaining || isStormy ? "crimson" : "default",
    },
  ];
}

const keyClass: Record<KeyTone, string> = {
  default:
    "bg-[#10131c] border-[#252c3e] text-[#c0cbe0] shadow-[2px_2px_0_0_#171d2b]",
  steel:
    "bg-[#162540] border-[#335080] text-[#cfe2ff] shadow-[2px_2px_0_0_#0f1a2e]",
  crimson:
    "bg-[#421921] border-[#78313d] text-[#ffd4db] shadow-[2px_2px_0_0_#290f14]",
};

export function WeatherPanel() {
  const [weather, setWeather] = useState<Weather | null>(null);
  const [time, setTime] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    fetch("/api/weather")
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setWeather)
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    const tick = () => {
      setTime(
        new Date().toLocaleTimeString("en-GB", {
          timeZone: "Asia/Taipei",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="px-4 py-3 flex flex-col gap-2.5 text-xs">
      <PanelHeader
        title="Chiayi, TW"
        rightSlot={
          <span className="text-[11px] text-[#8cb8f8] tabular-nums font-mono font-medium">
            {time}
          </span>
        }
      />

      {error ? (
        <span className="text-[#e05d6d] text-xs font-mono">
          weather unavailable
        </span>
      ) : !weather ? (
        <span className="text-muted-foreground/70 text-xs font-mono">
          fetching…
        </span>
      ) : (
        <>
          {/* Primary temperature reading */}
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-center gap-2">
              <WeatherIcon
                code={weather.code}
                className="size-4 text-[#8cb8f8] shrink-0"
              />
              <span className="text-2xl font-semibold text-foreground tracking-tight tabular-nums">
                {weather.temp}°
              </span>
            </div>
            <span className="text-xs text-[#9aa8c4] capitalize truncate">
              {weather.description}
            </span>
          </div>

          {/* Secondary readings */}
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-[#8492ad]">
            <span className="flex items-center gap-1">
              <Thermometer className="size-3 text-[#6c7a96]" />
              {weather.feelsLike}°
            </span>
            <span className="flex items-center gap-1">
              <Droplets className="size-3 text-[#6c7a96]" />
              {weather.humidity}%
            </span>
            <span className="flex items-center gap-1">
              <Wind className="size-3 text-[#6c7a96]" />
              {weather.windSpeed} km/h {windDir(weather.windDeg)}
            </span>
          </div>

          {/* Tactile hardware status keycap row */}
          <div className="grid grid-cols-3 gap-2 pt-1 pb-0.5">
            {quickCues(weather).map(({ label, value, tone }) => (
              <div
                key={label}
                className={`flex flex-col items-center justify-center py-1.5 px-1 rounded-md border font-mono ${keyClass[tone]}`}
              >
                <span className="text-[9px] uppercase tracking-wider opacity-70">
                  {label}
                </span>
                <span className="text-[11px] font-semibold mt-0.5 truncate">
                  {value}
                </span>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
