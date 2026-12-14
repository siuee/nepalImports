import { acquire } from "../sources/http.mjs";
import { check, validDay } from "../domain/values.mjs";

export async function fetchOpenMeteoCurrent(lat,lon) {
  const params = new URLSearchParams({latitude:lat,longitude:lon,timezone:"Asia/Kathmandu",
    current:"temperature_2m,relative_humidity_2m,precipitation,weather_code"});
  const sourceUrl = "https://api.open-meteo.com/v1/forecast?" + params;
  const {data} = await acquire(sourceUrl,{json:true});
  const c = data.current, units = data.current_units;
  check(data.utc_offset_seconds === 20700 && units?.temperature_2m === "°C" &&
    units.relative_humidity_2m === "%" && units.precipitation === "mm" &&
    validDay(c?.time?.slice(0,10)) && /^.{10}T([01]\d|2[0-3]):[0-5]\d$/.test(c.time) &&
    [c.temperature_2m,c.relative_humidity_2m,c.precipitation,c.weather_code].every(Number.isFinite) &&
    c.relative_humidity_2m >= 0 && c.relative_humidity_2m <= 100 && c.precipitation >= 0,"weather");
  return {source:"Open-Meteo",sourceId:"open-meteo",sourceUrl,sourceLocator:"current",
    verification:"validated",evidenceType:"modeled_estimate",scope:"approximate map point, district assignment unverified",
    lat,lon,time:c.time,timezone:"Asia/Kathmandu",retrievedAt:new Date().toISOString(),
    temperatureC:c.temperature_2m,humidity:c.relative_humidity_2m,precipitationMm:c.precipitation,weatherCode:c.weather_code};
}
