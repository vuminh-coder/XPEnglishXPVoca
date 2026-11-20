import type { Persona, PersonaId } from "../types";

export const PERSONAS: Persona[] = [
  {
    id: "emma",
    name: "Emma",
    role: "British IELTS Coach",
    accent: "en-GB",
    countryCode: "UK",
    countryName: "Anh Quốc",
    flag: "🇬🇧",
    speakerIndex: 0,
  },
  {
    id: "alex",
    name: "Alex",
    role: "American Business Coach",
    accent: "en-US",
    countryCode: "US",
    countryName: "Hoa Kỳ",
    flag: "🇺🇸",
    speakerIndex: 1,
  },
  {
    id: "chloe",
    name: "Chloe",
    role: "Australian Friendly Tutor",
    accent: "en-AU",
    countryCode: "AU",
    countryName: "Úc",
    flag: "🇦🇺",
    speakerIndex: 2,
  },
];

export function normalizePersonaId(id?: string | null): PersonaId {
  if (id === "alex" || id === "chloe" || id === "emma") return id;
  return "emma";
}

export function getTutorPersona(id?: string | null): Persona {
  const safeId = normalizePersonaId(id);
  return PERSONAS.find((p) => p.id === safeId) || PERSONAS[0];
}
