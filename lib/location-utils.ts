import type { ConferenceLocation, ConferenceRecord } from "./conference-types";

export type ConferenceRegionLabel = "北美" | "亚太" | "亚太（中国大陆）" | "欧洲" | "南美" | "非洲";

interface Coordinate {
  latitude: number;
  longitude: number;
}

export interface ConferenceGeoPoint extends Coordinate {
  label: string;
  precision: "city" | "country" | "region";
  regionLabel: ConferenceRegionLabel;
}

const normalize = (value: string | null | undefined) =>
  (value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLocaleLowerCase();

const CITY_POINTS: Record<string, Coordinate> = {
  amsterdam: { latitude: 52.3676, longitude: 4.9041 },
  atlanta: { latitude: 33.749, longitude: -84.388 },
  austin: { latitude: 30.2672, longitude: -97.7431 },
  bengaluru: { latitude: 12.9716, longitude: 77.5946 },
  barcelona: { latitude: 41.3874, longitude: 2.1686 },
  bellevue: { latitude: 47.6101, longitude: -122.2015 },
  boise: { latitude: 43.615, longitude: -116.2023 },
  bremen: { latitude: 53.0793, longitude: 8.8017 },
  boston: { latitude: 42.3601, longitude: -71.0589 },
  budapest: { latitude: 47.4979, longitude: 19.0402 },
  denver: { latitude: 39.7392, longitude: -104.9903 },
  daegu: { latitude: 35.8714, longitude: 128.6014 },
  dublin: { latitude: 53.3498, longitude: -6.2603 },
  dubai: { latitude: 25.2048, longitude: 55.2708 },
  jeju: { latitude: 33.4996, longitude: 126.5312 },
  "kuala lumpur": { latitude: 3.139, longitude: 101.6869 },
  "los angeles": { latitude: 34.0522, longitude: -118.2437 },
  lisbon: { latitude: 38.7223, longitude: -9.1393 },
  malmo: { latitude: 55.605, longitude: 13.0038 },
  melbourne: { latitude: -37.8136, longitude: 144.9631 },
  minneapolis: { latitude: 44.9778, longitude: -93.265 },
  montreal: { latitude: 45.5017, longitude: -73.5673 },
  paris: { latitude: 48.8566, longitude: 2.3522 },
  pittsburgh: { latitude: 40.4406, longitude: -79.9959 },
  rabat: { latitude: 34.0209, longitude: -6.8416 },
  "rio de janeiro": { latitude: -22.9068, longitude: -43.1729 },
  "san diego": { latitude: 32.7157, longitude: -117.1611 },
  "san francisco": { latitude: 37.7749, longitude: -122.4194 },
  seoul: { latitude: 37.5665, longitude: 126.978 },
  singapore: { latitude: 1.3521, longitude: 103.8198 },
  sydney: { latitude: -33.8688, longitude: 151.2093 },
  tangier: { latitude: 35.7595, longitude: -5.834 },
  tianjin: { latitude: 39.3434, longitude: 117.3616 },
  trento: { latitude: 46.0748, longitude: 11.1217 },
  vienna: { latitude: 48.2082, longitude: 16.3738 },
};

const COUNTRY_POINTS: Record<string, Coordinate> = {
  australia: { latitude: -25.2744, longitude: 133.7751 },
  austria: { latitude: 47.5162, longitude: 14.5501 },
  brazil: { latitude: -14.235, longitude: -51.9253 },
  canada: { latitude: 56.1304, longitude: -106.3468 },
  china: { latitude: 35.8617, longitude: 104.1954 },
  france: { latitude: 46.2276, longitude: 2.2137 },
  germany: { latitude: 51.1657, longitude: 10.4515 },
  hungary: { latitude: 47.1625, longitude: 19.5033 },
  india: { latitude: 20.5937, longitude: 78.9629 },
  ireland: { latitude: 53.1424, longitude: -7.6921 },
  italy: { latitude: 41.8719, longitude: 12.5674 },
  malaysia: { latitude: 4.2105, longitude: 101.9758 },
  morocco: { latitude: 31.7917, longitude: -7.0926 },
  netherlands: { latitude: 52.1326, longitude: 5.2913 },
  portugal: { latitude: 39.3999, longitude: -8.2245 },
  singapore: { latitude: 1.3521, longitude: 103.8198 },
  "south korea": { latitude: 35.9078, longitude: 127.7669 },
  spain: { latitude: 40.4637, longitude: -3.7492 },
  sweden: { latitude: 60.1282, longitude: 18.6435 },
  "united arab emirates": { latitude: 23.4241, longitude: 53.8478 },
  "united states": { latitude: 39.8283, longitude: -98.5795 },
};

const MAINLAND_CHINA = new Set(["china", "mainland china", "people's republic of china", "prc"]);
const NORTH_AMERICA = new Set(["canada", "mexico", "united states", "united states of america", "usa", "u.s."]);
const SOUTH_AMERICA = new Set(["argentina", "bolivia", "brazil", "chile", "colombia", "ecuador", "guyana", "paraguay", "peru", "suriname", "uruguay", "venezuela"]);
const EUROPE = new Set(["austria", "belgium", "croatia", "czech republic", "denmark", "finland", "france", "germany", "greece", "hungary", "ireland", "italy", "netherlands", "norway", "poland", "portugal", "romania", "spain", "sweden", "switzerland", "united kingdom", "uk"]);
const AFRICA = new Set(["algeria", "egypt", "ethiopia", "ghana", "kenya", "morocco", "nigeria", "rwanda", "south africa", "tanzania", "tunisia", "uganda"]);
const ASIA_PACIFIC = new Set(["australia", "hong kong", "india", "indonesia", "japan", "malaysia", "new zealand", "philippines", "singapore", "south korea", "taiwan", "thailand", "united arab emirates", "vietnam"]);

const REGION_POINTS: Record<ConferenceRegionLabel, Coordinate> = {
  北美: { latitude: 45, longitude: -100 },
  亚太: { latitude: 18, longitude: 110 },
  "亚太（中国大陆）": { latitude: 35.8617, longitude: 104.1954 },
  欧洲: { latitude: 51, longitude: 14 },
  南美: { latitude: -16, longitude: -60 },
  非洲: { latitude: 4, longitude: 20 },
};

export function getPrimaryLocation(conference: ConferenceRecord): ConferenceLocation | null {
  return conference.locations.find((location) => location.role === "main") || conference.locations.find((location) => location.role !== "virtual") || conference.locations[0] || null;
}

export function getLocationRegionLabel(location: ConferenceLocation | null): ConferenceRegionLabel | null {
  if (!location) return null;
  const country = normalize(location.country);
  const region = normalize(location.region);

  if (MAINLAND_CHINA.has(country)) return "亚太（中国大陆）";
  if (NORTH_AMERICA.has(country)) return "北美";
  if (SOUTH_AMERICA.has(country)) return "南美";
  if (EUROPE.has(country)) return "欧洲";
  if (AFRICA.has(country)) return "非洲";
  if (ASIA_PACIFIC.has(country)) return "亚太";

  if (region.includes("south america")) return "南美";
  if (region.includes("north america")) return "北美";
  if (region.includes("europe")) return "欧洲";
  if (region.includes("africa")) return "非洲";
  if (region.includes("asia") || region.includes("pacific") || region.includes("oceania")) return "亚太";
  return null;
}

export function getConferenceRegionLabel(conference: ConferenceRecord): ConferenceRegionLabel | null {
  return getLocationRegionLabel(getPrimaryLocation(conference));
}

export function getConferenceGeoPoint(conference: ConferenceRecord): ConferenceGeoPoint | null {
  const location = getPrimaryLocation(conference);
  const regionLabel = getLocationRegionLabel(location);
  if (!location || !regionLabel) return null;

  const city = normalize(location.city);
  const country = normalize(location.country);
  const cityPoint = city ? CITY_POINTS[city] : null;
  if (cityPoint) {
    return {
      ...cityPoint,
      label: [location.city, location.country].filter(Boolean).join(", "),
      precision: "city",
      regionLabel,
    };
  }

  const countryPoint = country ? COUNTRY_POINTS[country] : null;
  if (countryPoint) {
    return {
      ...countryPoint,
      label: location.country || regionLabel,
      precision: "country",
      regionLabel,
    };
  }

  return {
    ...REGION_POINTS[regionLabel],
    label: location.region || regionLabel,
    precision: "region",
    regionLabel,
  };
}
