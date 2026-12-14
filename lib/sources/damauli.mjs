import {acquire} from "./http.mjs";
import {parsePoint} from "./narcSoil.mjs";
import {createHash} from "node:crypto";

export const station = {lat:27.973675,lon:84.26509167};
export const stationUrl = "https://dhm.gov.np/hydrology/rainfallSingle/770";
export const soilUrl = "https://soil.narc.gov.np/soil/api/?lat="+station.lat+"&lon="+station.lon;
export const climateUrl = "https://archive-api.open-meteo.com/v1/archive?latitude="+station.lat+
  "&longitude="+station.lon+"&start_date=1991-01-01&end_date=2020-12-31&daily=temperature_2m_mean,precipitation_sum&timezone=Asia%2FKathmandu&models=era5";
export async function publicPoint(transport=fetch) {
  const {data,bytes} = await acquire(soilUrl,{json:true,transport,signal:AbortSignal.timeout(15000)});
  const point = parsePoint(data,station,new Date().toISOString());
  return {...point,sourceUrl:soilUrl,sourceLocator:"DHM 0817 reference point, JSON keys",
    rawHash:createHash("sha256").update(bytes).digest("hex"),stationUrl};
}

import {check} from "../domain/values.mjs";
export function climateSummary(input) {
  const {daily,daily_units:u,latitude,longitude,timezone}=input;
  check(latitude===28 && longitude===84.25 && timezone==="Asia/Kathmandu" &&
    u.time==="iso8601" && u.temperature_2m_mean==="°C" && u.precipitation_sum==="mm","grid");
  const {time,temperature_2m_mean:temp,precipitation_sum:rain}=daily;
  const start=Date.UTC(1991,0,1), n=(Date.UTC(2021,0,1)-start)/86400000;
  check([time,temp,rain].every(a=>Array.isArray(a)&&a.length===n),"days");
  const buckets=Array.from({length:12},()=>({days:0,rain:0,temp:0}));
  for (let i=0;i<n;i++) {
    const date=new Date(start+i*86400000);
    check(time[i]===date.toISOString().slice(0,10) && Number.isFinite(temp[i]) && Math.abs(temp[i])<=90 &&
      Number.isFinite(rain[i]) && rain[i]>=0 && rain[i]<3000,"invalid_day");
    const b=buckets[date.getUTCMonth()];
    b.days++;
    b.rain+=rain[i];
    b.temp+=temp[i];
  }
  return {sourceUrl:climateUrl,model:"ERA5",evidenceType:"reanalysis",stationUrl,latitude,longitude,timezone,
    sourceId:"open-meteo-archive",sourceLocator:"daily.temperature_2m_mean, daily.precipitation_sum",
    referencePeriod:{start:time[0],end:time.at(-1)},days:n,verification:"validated",
    dailyHash:createHash("sha256").update(JSON.stringify([time,temp,rain])).digest("hex"),
    methodVersion:"era5-monthly-v1",months:buckets.map((b,i)=>({month:i+1,days:b.days,
      meanCelsius:Number((b.temp/b.days).toFixed(1)),meanPrecipitationMm:Number((b.rain/30).toFixed(1))}))};
}
