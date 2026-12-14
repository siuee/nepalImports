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
