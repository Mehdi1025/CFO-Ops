/** Développeurs suivis individuellement (login GitHub exact). */
export const TRACKED_DEVELOPERS = [
  { login: "ramzikheli-design", tabValue: "ramzi", label: "Ramzi" },
  { login: "Salaheddine-Djm", tabValue: "salah", label: "Salah" },
] as const;

export type TrackedDeveloper = (typeof TRACKED_DEVELOPERS)[number];
