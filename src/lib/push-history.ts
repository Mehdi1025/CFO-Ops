/** Heure effective du « push du jour » pour un rapport (nouvelle donnée ou repli sur date d’audit). */
export function effectivePushAt(report: {
  pushAt: Date | null;
  date: Date;
}): Date {
  return report.pushAt ?? report.date;
}

export function formatPushHourFr(d: Date): string {
  const h = d.getHours();
  const m = d.getMinutes();
  const mm = m < 10 ? `0${m}` : `${m}`;
  return `${h}h${mm}`;
}

/** Jour de la semaine capitalisé + heure (ex. « Lundi: push à 18h00 »). */
export function formatWeekdayPushLine(d: Date): string {
  const weekday =
    d
      .toLocaleDateString("fr-FR", { weekday: "long" })
      .replace(/^\w/, (c) => c.toUpperCase());
  return `${weekday}: push à ${formatPushHourFr(d)}`;
}

/** Chaîne pour le prompt IA à partir des derniers rapports (ordre chronologique ancien → récent). */
export function buildHistoriqueSemaineForPrompt(
  reports: { pushAt: Date | null; date: Date }[],
): string {
  if (reports.length === 0) {
    return "Aucun historique en base pour ce développeur (premiers audits).";
  }
  const sorted = [...reports].sort(
    (a, b) => effectivePushAt(a).getTime() - effectivePushAt(b).getTime(),
  );
  return sorted.map((r) => formatWeekdayPushLine(effectivePushAt(r))).join(", ");
}

/** Minutes depuis minuit (fuseau local serveur / même référence que les dates stockées). */
function minutesSinceMidnight(d: Date): number {
  return d.getHours() * 60 + d.getMinutes();
}

/**
 * Tendance courte à partir des horaires de push sur plusieurs jours.
 */
export function computeScheduleTrendLabel(
  reports: { pushAt: Date | null; date: Date }[],
): string {
  if (reports.length < 2) {
    return "Pas assez de jours pour une tendance — attendez plusieurs audits.";
  }
  const sorted = [...reports].sort(
    (a, b) => effectivePushAt(a).getTime() - effectivePushAt(b).getTime(),
  );
  const mins = sorted.map((r) => minutesSinceMidnight(effectivePushAt(r)));
  const n = mins.length;
  const mid = Math.floor(n / 2);
  const firstAvg =
    mins.slice(0, mid).reduce((s, x) => s + x, 0) / Math.max(1, mid);
  const secondAvg =
    mins.slice(mid).reduce((s, x) => s + x, 0) / Math.max(1, n - mid);
  const diff = secondAvg - firstAvg;

  const variance =
    mins.reduce((s, x) => {
      const m = mins.reduce((a, b) => a + b, 0) / n;
      return s + (x - m) ** 2;
    }, 0) / n;
  const stdMin = Math.sqrt(variance);

  if (stdMin < 25) {
    return "Stable et régulier";
  }
  if (diff > 35) {
    return "De plus en plus tard";
  }
  if (diff < -35) {
    return "Horaires qui avancent (plus tôt en fin de semaine)";
  }
  return "Horaires variables sur la période";
}

/** Moyenne circulaire simplifiée sur une fenêtre étroite (évite la zone minuit si tous entre 15h–23h). */
export function averagePushHourLabel(
  reports: { pushAt: Date | null; date: Date }[],
): string {
  if (reports.length === 0) {
    return "—";
  }
  const mins = reports.map((r) => minutesSinceMidnight(effectivePushAt(r)));
  const avg = mins.reduce((s, x) => s + x, 0) / mins.length;
  const h = Math.floor(avg / 60);
  const m = Math.round(avg % 60);
  const mm = m < 10 ? `0${m}` : `${m}`;
  return `${h}h${mm} (moy. sur ${reports.length} jour${reports.length > 1 ? "s" : ""})`;
}
