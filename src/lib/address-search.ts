import { z } from "zod";

const responseSchema = z.object({
  adresser: z.array(
    z.object({
      adressetekst: z.string(),
      postnummer: z.string().nullish(),
      poststed: z.string().nullish(),
      kommunenavn: z.string().nullish(),
      representasjonspunkt: z.object({ lat: z.number(), lon: z.number() }),
    }),
  ),
});

export interface AddressHit {
  id: string;
  label: string;
  detail: string;
  lat: number;
  lon: number;
}

function titleCase(value: string): string {
  return value
    .toLowerCase()
    .replace(/(^|[\s-])(\p{L})/gu, (_match, lead: string, letter: string) => lead + letter.toUpperCase());
}

/** Kartverket's open address search (ws.geonorge.no). */
export async function searchAddresses(query: string, signal?: AbortSignal): Promise<AddressHit[]> {
  const url = new URL("https://ws.geonorge.no/adresser/v1/sok");
  url.searchParams.set("sok", query);
  url.searchParams.set("fuzzy", "true");
  url.searchParams.set("treffPerSide", "6");

  const response = await fetch(url, signal ? { signal } : {});
  if (!response.ok) {
    throw new Error(`Adressesøk feilet (${response.status})`);
  }
  const parsed = responseSchema.parse(await response.json());

  return parsed.adresser.map((hit, index) => {
    const place = [hit.postnummer, hit.poststed ? titleCase(hit.poststed) : null]
      .filter(Boolean)
      .join(" ");
    const municipality = hit.kommunenavn ? titleCase(hit.kommunenavn) : "";
    const detail = [place, municipality && !place.includes(municipality) ? municipality : ""]
      .filter(Boolean)
      .join(" · ");
    return {
      id: `${hit.adressetekst}-${hit.postnummer ?? ""}-${index}`,
      label: hit.adressetekst,
      detail,
      lat: hit.representasjonspunkt.lat,
      lon: hit.representasjonspunkt.lon,
    };
  });
}
