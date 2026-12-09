export type HazardId = "kvikkleire" | "flom" | "radon";

export type RiskTone = "low" | "medium" | "high";

export interface LegendItem {
  tone: RiskTone;
  label: string;
  text: string;
}

export interface Hazard {
  id: HazardId;
  title: string;
  source: string;
  summary: string;
  /** WMS endpoint without query string. */
  wmsUrl: string;
  wmsLayer: string;
  legend: [LegendItem, LegendItem, LegendItem];
  buyerAdvice: string;
}

export const HAZARDS: Hazard[] = [
  {
    id: "kvikkleire",
    title: "Kvikkleire",
    source: "NVE",
    summary: "Kartlagte kvikkleiresoner med faregrad",
    wmsUrl: "https://kart.nve.no/enterprise/services/SkredKvikkleire2/MapServer/WMSServer",
    wmsLayer: "KvikkleireFaregrad",
    legend: [
      { tone: "low", label: "Grønn", text: "Ingen markering – ingen kartlagt faresone her." },
      { tone: "medium", label: "Gul", text: "Gul eller oransje skravur – lav til middels faregrad." },
      { tone: "high", label: "Rød", text: "Rød skravur – høy faregrad." },
    ],
    buyerAdvice:
      "Kvikkleire er leire som kan bli flytende hvis den forstyrres, for eksempel ved graving. Mange boliger står trygt i slike soner, men ligger boligen i en markert sone bør du spørre kommunen om grunnforholdene og regne med krav om geoteknisk vurdering før du graver eller bygger ut. Ikke alle områder er kartlagt, så et umerket område er ingen garanti.",
  },
  {
    id: "flom",
    title: "Flomfare",
    source: "NVE",
    summary: "Aktsomhetsområder for flom langs elver og bekker",
    wmsUrl: "https://kart.nve.no/enterprise/services/FlomAktsomhet/MapServer/WMSServer",
    wmsLayer: "Flom_aktsomhetsomrade",
    legend: [
      { tone: "low", label: "Grønn", text: "Ingen markering – utenfor aktsomhetsområdet." },
      { tone: "medium", label: "Gul", text: "Tett inntil et markert felt – bør undersøkes nærmere." },
      { tone: "high", label: "Rød", text: "Lilla prikket felt – innenfor aktsomhetsområde for flom." },
    ],
    buyerAdvice:
      "Kartet viser hvor det kan være flomfare, men sier ikke hvor ofte eller hvor høyt vannet kan komme. Ligger boligen i eller nær et markert felt, spør selger om tidligere vannskader, se nøye på kjeller og drenering, og sjekk vilkårene hos forsikringsselskapet før du legger inn bud.",
  },
  {
    id: "radon",
    title: "Radon-aktsomhet",
    source: "NGU",
    summary: "Sannsynlighet for høye radonnivåer ut fra berggrunnen",
    wmsUrl: "https://geo.ngu.no/mapserver/RadonWMS2",
    wmsLayer: "Radon_aktsomhet",
    legend: [
      { tone: "low", label: "Grønn", text: "Lysegult felt – moderat til lav aktsomhet." },
      { tone: "medium", label: "Gul", text: "Grått felt – usikkert, for lite data i området." },
      { tone: "high", label: "Rød", text: "Rosa eller lilla felt – høy eller særlig høy aktsomhet." },
    ],
    buyerAdvice:
      "Radon er en usynlig og luktfri gass fra grunnen som øker risikoen for lungekreft over tid. Kartet viser bare sannsynligheten i området – det eneste som gir svar for en bestemt bolig er en måling. Be selger om måleresultater, eller mål selv i vinterhalvåret. Høye verdier kan som regel løses med radonsug eller bedre ventilasjon.",
  },
];

export function wmsTileUrl(hazard: Hazard): string {
  const params = new URLSearchParams({
    service: "WMS",
    request: "GetMap",
    version: "1.3.0",
    layers: hazard.wmsLayer,
    styles: "",
    format: "image/png",
    transparent: "true",
    crs: "EPSG:3857",
    width: "256",
    height: "256",
  });
  // MapLibre fills in the bbox token itself, so it must stay unencoded.
  return `${hazard.wmsUrl}?${params.toString()}&bbox={bbox-epsg-3857}`;
}

export type LayerState = Record<HazardId, boolean>;

export interface SelectedPlace {
  label: string;
  detail: string | null;
  lat: number;
  lon: number;
}
