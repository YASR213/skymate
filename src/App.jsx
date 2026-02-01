import React, { useMemo, useState } from "react";

/**
 * SkyMate – Prototype de comparateur d’aéronefs
 * - Comparaison uniquement entre aéronefs comparables (même catégorie + même rôle)
 * - Fiche avion + comparateur côte à côte
 * - Score “rapport qualité/prix” (heuristique) avec pondérations ajustables
 *
 * ✅ Prêt à coller dans un projet React (Vite/Next). Tailwind recommandé.
 */

// -----------------------------
// Données (exemple) – remplace/étends via API ou JSON
// -----------------------------

/**
 * Notes sur les champs:
 * - category: "civil" | "military" | "historic"
 * - role: sous-catégorie pour empêcher les comparaisons absurdes
 * - price: on utilise ici un coût “indicatif” (M$) – à normaliser selon tes sources
 * - costs: OPEX indicatif (ex: $/h, maintenance) si tu en as
 */
const AIRCRAFT = [
  {
    id: "a320neo",
    name: "Airbus A320neo",
    manufacturer: "Airbus",
    category: "civil",
    role: "airliner_narrowbody",
    firstFlight: 2014,
    status: "En service",
    description:
      "Avion de ligne monocouloir très répandu. La famille neo vise une meilleure efficacité carburant et un rayon d’action accru.",
    capacity: { typical: 180, max: 194 },
    range_km: 6300,
    cruise_kmh: 840,
    ceiling_m: 12000,
    mtow_t: 79,
    engines: "2 turboréacteurs",
    tech: [
      "Nouvelles motorisations (famille neo)",
      "Sharklets / winglets",
      "Cabine optimisée",
    ],
    price_musd: 110, // indicatif
    quality: {
      reliability: 8.5,
      comfort: 7.5,
      efficiency: 8.8,
      technology: 8.2,
      support: 8.7,
    },
    tags: ["Monocouloir", "Court/Moyen-courrier"],
    image: "",
  },
  {
    id: "a220-300",
    name: "Airbus A220-300",
    manufacturer: "Airbus",
    category: "civil",
    role: "airliner_regional",
    firstFlight: 2015,
    status: "En service",
    description:
      "Avion régional de nouvelle génération, silencieux et efficace, apprécié pour son confort cabine sur les liaisons court/moyen-courrier.",
    capacity: { typical: 130, max: 160 },
    range_km: 6110,
    cruise_kmh: 829,
    ceiling_m: 12500,
    mtow_t: 70.9,
    engines: "2 turboréacteurs",
    tech: ["Cabine large", "Réduction bruit", "Efficacité carburant"],
    price_musd: 95,
    quality: {
      reliability: 8.2,
      comfort: 8.1,
      efficiency: 8.9,
      technology: 8.4,
      support: 8.0,
    },
    tags: ["Régional", "Court/Moyen-courrier"],
    image: "",
  },
  {
    id: "e195-e2",
    name: "Embraer E195-E2",
    manufacturer: "Embraer",
    category: "civil",
    role: "airliner_regional",
    firstFlight: 2017,
    status: "En service",
    description:
      "Jet régional optimisé pour les coûts d’exploitation, avec avionique moderne et confort amélioré en cabine.",
    capacity: { typical: 132, max: 146 },
    range_km: 4816,
    cruise_kmh: 829,
    ceiling_m: 12500,
    mtow_t: 61.5,
    engines: "2 turboréacteurs",
    tech: ["Avionique avancée", "Réduction consommation", "Maintenance simplifiée"],
    price_musd: 60,
    quality: {
      reliability: 8.1,
      comfort: 7.8,
      efficiency: 8.7,
      technology: 8.1,
      support: 7.9,
    },
    tags: ["Régional", "Court/Moyen-courrier"],
    image: "",
  },
  {
    id: "atr-72-600",
    name: "ATR 72-600",
    manufacturer: "ATR",
    category: "civil",
    role: "regional_turboprop",
    firstFlight: 2009,
    status: "En service",
    description:
      "Turbopropulseur régional réputé pour son efficacité sur les courtes distances et ses coûts d’exploitation contenus.",
    capacity: { typical: 70, max: 78 },
    range_km: 1528,
    cruise_kmh: 510,
    ceiling_m: 7620,
    mtow_t: 23,
    engines: "2 turbopropulseurs",
    tech: ["Consommation réduite", "Avionique moderne", "Opérations régionales"],
    price_musd: 26,
    quality: {
      reliability: 8.0,
      comfort: 6.8,
      efficiency: 8.4,
      technology: 7.2,
      support: 7.6,
    },
    tags: ["Régional", "Turboprop"],
    image: "",
  },
  {
    id: "dash-8-q400",
    name: "De Havilland Dash 8 Q400",
    manufacturer: "De Havilland Canada",
    category: "civil",
    role: "regional_turboprop",
    firstFlight: 1998,
    status: "En service",
    description:
      "Turbopropulseur rapide pour liaisons régionales, offrant un compromis entre vitesse et coût d’exploitation.",
    capacity: { typical: 78, max: 90 },
    range_km: 2540,
    cruise_kmh: 667,
    ceiling_m: 8230,
    mtow_t: 29.3,
    engines: "2 turbopropulseurs",
    tech: ["Vitesse élevée", "Confort amélioré", "Performances courtes pistes"],
    price_musd: 32,
    quality: {
      reliability: 7.8,
      comfort: 6.9,
      efficiency: 8.0,
      technology: 7.1,
      support: 7.4,
    },
    tags: ["Régional", "Turboprop"],
    image: "",
  },
  {
    id: "b737max8",
    name: "Boeing 737 MAX 8",
    manufacturer: "Boeing",
    category: "civil",
    role: "airliner_narrowbody",
    firstFlight: 2016,
    status: "En service",
    description:
      "Évolution du 737 avec moteurs à plus haut taux de dilution et améliorations aérodynamiques. Très présent sur le court/moyen-courrier.",
    capacity: { typical: 178, max: 200 },
    range_km: 6570,
    cruise_kmh: 839,
    ceiling_m: 12500,
    mtow_t: 82,
    engines: "2 turboréacteurs",
    tech: ["Moteurs LEAP", "Winglets avancés", "Avionique modernisée"],
    price_musd: 120, // indicatif
    quality: {
      reliability: 8.0,
      comfort: 7.2,
      efficiency: 8.4,
      technology: 7.9,
      support: 8.4,
    },
    tags: ["Monocouloir", "Court/Moyen-courrier"],
    image: "",
  },
  {
    id: "a350-900",
    name: "Airbus A350-900",
    manufacturer: "Airbus",
    category: "civil",
    role: "airliner_widebody",
    firstFlight: 2013,
    status: "En service",
    description:
      "Gros-porteur long-courrier en matériaux composites, optimisé pour l’efficacité et le confort cabine.",
    capacity: { typical: 325, max: 440 },
    range_km: 15000,
    cruise_kmh: 903,
    ceiling_m: 13100,
    mtow_t: 280,
    engines: "2 turboréacteurs",
    tech: ["Structure composite", "Cabine haute humidité", "Avionique avancée"],
    price_musd: 320, // indicatif
    quality: {
      reliability: 8.6,
      comfort: 8.8,
      efficiency: 9.0,
      technology: 9.0,
      support: 8.6,
    },
    tags: ["Gros-porteur", "Long-courrier"],
    image: "",
  },
  {
    id: "b787-9",
    name: "Boeing 787-9 Dreamliner",
    manufacturer: "Boeing",
    category: "civil",
    role: "airliner_widebody",
    firstFlight: 2013,
    status: "En service",
    description:
      "Gros-porteur long-courrier à forte proportion de composites, réputé pour sa cabine (pression/ humidité) et son efficacité.",
    capacity: { typical: 290, max: 330 },
    range_km: 14140,
    cruise_kmh: 903,
    ceiling_m: 13100,
    mtow_t: 254,
    engines: "2 turboréacteurs",
    tech: ["Structure composite", "Cabine optimisée", "Systèmes électriques"],
    price_musd: 300, // indicatif
    quality: {
      reliability: 8.4,
      comfort: 8.6,
      efficiency: 8.9,
      technology: 8.8,
      support: 8.2,
    },
    tags: ["Gros-porteur", "Long-courrier"],
    image: "",
  },
  {
    id: "rafale",
    name: "Dassault Rafale",
    manufacturer: "Dassault Aviation",
    category: "military",
    role: "fighter_multirole",
    firstFlight: 1986,
    status: "En service",
    description:
      "Chasseur multirôle capable d’effectuer des missions air-air, air-sol, reconnaissance et frappe, avec avionique et capteurs avancés.",
    capacity: { crew: 1 },
    range_km: 3700, // avec réservoirs externes, indicatif
    cruise_kmh: 1000,
    ceiling_m: 15200,
    mtow_t: 24.5,
    engines: "2 turboréacteurs",
    tech: ["Radar AESA (selon standard)", "Système de guerre électronique", "Capacité multirôle"],
    price_musd: 110, // très variable selon contrat (indicatif)
    quality: {
      reliability: 8.3,
      comfort: 6.0,
      efficiency: 6.8,
      technology: 9.1,
      support: 7.8,
    },
    tags: ["Chasseur", "Multirôle"],
    image: "",
  },
  {
    id: "f35a",
    name: "F-35A Lightning II",
    manufacturer: "Lockheed Martin",
    category: "military",
    role: "fighter_multirole",
    firstFlight: 2006,
    status: "En service",
    description:
      "Chasseur multirôle furtif intégrant fusion de capteurs et interconnexion avancée. Optimisé pour la pénétration et la supériorité informationnelle.",
    capacity: { crew: 1 },
    range_km: 2200,
    cruise_kmh: 1050,
    ceiling_m: 15200,
    mtow_t: 31.8,
    engines: "1 turboréacteur",
    tech: ["Furtivité", "Fusion de capteurs", "Liaisons de données"],
    price_musd: 90, // indicatif
    quality: {
      reliability: 7.6,
      comfort: 6.2,
      efficiency: 6.5,
      technology: 9.3,
      support: 7.0,
    },
    tags: ["Chasseur", "Furtif", "Multirôle"],
    image: "",
  },
  {
    id: "typhoon",
    name: "Eurofighter Typhoon",
    manufacturer: "Eurofighter",
    category: "military",
    role: "fighter_multirole",
    firstFlight: 1994,
    status: "En service",
    description:
      "Chasseur multirôle européen orienté supériorité aérienne, modernisé pour des missions air-sol et des capteurs avancés.",
    capacity: { crew: 1 },
    range_km: 2900,
    cruise_kmh: 1100,
    ceiling_m: 16750,
    mtow_t: 23.5,
    engines: "2 turboréacteurs",
    tech: ["Radar AESA (selon version)", "Maniabilité élevée", "Supercroisière"],
    price_musd: 125,
    quality: {
      reliability: 7.9,
      comfort: 6.1,
      efficiency: 6.7,
      technology: 8.9,
      support: 7.5,
    },
    tags: ["Chasseur", "Multirôle"],
    image: "",
  },
  {
    id: "concorde",
    name: "Concorde",
    manufacturer: "Aérospatiale / BAC",
    category: "historic",
    role: "supersonic_transport",
    firstFlight: 1969,
    status: "Retiré",
    description:
      "Avion de transport supersonique emblématique. Vitesse Mach 2, mais contraintes économiques et environnementales importantes.",
    capacity: { typical: 92, max: 128 },
    range_km: 7222,
    cruise_kmh: 2140,
    ceiling_m: 18300,
    mtow_t: 185,
    engines: "4 turboréacteurs",
    tech: ["Vol supersonique commercial", "Nez basculant", "Aérodynamique delta"],
    price_musd: 250, // valeur indicative (historique)
    quality: {
      reliability: 6.8,
      comfort: 6.8,
      efficiency: 3.0,
      technology: 9.5,
      support: 3.0,
    },
    tags: ["Supersonique", "Historique"],
    image: "",
  },
  {
    id: "tu-144",
    name: "Tupolev Tu-144",
    manufacturer: "Tupolev",
    category: "historic",
    role: "supersonic_transport",
    firstFlight: 1968,
    status: "Retiré",
    description:
      "Avion supersonique soviétique, pionnier historique avec des performances élevées mais des contraintes opérationnelles fortes.",
    capacity: { typical: 110, max: 140 },
    range_km: 6500,
    cruise_kmh: 2150,
    ceiling_m: 16000,
    mtow_t: 207,
    engines: "4 turboréacteurs",
    tech: ["Supersonique civil", "Aile delta", "Innovation historique"],
    price_musd: 200,
    quality: {
      reliability: 5.8,
      comfort: 6.0,
      efficiency: 2.8,
      technology: 9.0,
      support: 2.5,
    },
    tags: ["Supersonique", "Historique"],
    image: "",
  },
];

const CATEGORIES = [
  { id: "civil", label: "Civil" },
  { id: "military", label: "Militaire" },
  { id: "historic", label: "Historique" },
];

const ROLE_LABELS = {
  airliner_narrowbody: "Avion de ligne – monocouloir",
  airliner_widebody: "Avion de ligne – gros-porteur",
  airliner_regional: "Avion régional – jet",
  regional_turboprop: "Avion régional – turbopropulseur",
  fighter_multirole: "Chasseur – multirôle",
  supersonic_transport: "Transport supersonique",
};

// -----------------------------
// Helpers
// -----------------------------

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function formatNumber(n) {
  if (n === undefined || n === null) return "—";
  return new Intl.NumberFormat("fr-FR").format(n);
}

function scoreValueForMoney(aircraft, weights) {
  // Heuristique: “qualité” moyenne pondérée / prix
  // ⚠️ Sur les avions militaires, le prix dépend beaucoup du package (armements, MCO, simulateurs…)
  const q = aircraft.quality;
  const qualityScore =
    q.reliability * weights.reliability +
    q.comfort * weights.comfort +
    q.efficiency * weights.efficiency +
    q.technology * weights.technology +
    q.support * weights.support;

  // Normalisation grossière: diviser par prix, puis re-normaliser pour affichage 0–100
  const raw = qualityScore / Math.max(1, aircraft.price_musd);
  // Ajuste l’échelle de sortie: plus stable si tu remplaces par un min/max sur un dataset réel.
  const scaled = clamp(raw * 800, 0, 100);
  return { qualityScore, valueScore: scaled };
}

function comparableTo(a, b) {
  return a.category === b.category && a.role === b.role;
}

function pickComparableList(base, list) {
  if (!base) return [];
  return list.filter((x) => x.id !== base.id && comparableTo(base, x));
}

function SpecRow({ label, left, right, unit }) {
  return (
    <div className="grid grid-cols-3 gap-3 py-2 border-b border-white/10">
      <div className="text-white/70 text-sm">{label}</div>
      <div className="text-white font-medium">{left}{unit ? ` ${unit}` : ""}</div>
      <div className="text-white font-medium">{right}{unit ? ` ${unit}` : ""}</div>
    </div>
  );
}

function Pill({ children }) {
  return (
    <span className="inline-flex items-center rounded-full bg-white/10 px-2.5 py-1 text-xs text-white/80">
      {children}
    </span>
  );
}

// -----------------------------
// UI
// -----------------------------

export default function App() {
  const [category, setCategory] = useState("civil");
  const [search, setSearch] = useState("");

  const [aId, setAId] = useState("a320neo");
  const [bId, setBId] = useState("b737max8");

  const [weights, setWeights] = useState({
    reliability: 0.25,
    comfort: 0.15,
    efficiency: 0.25,
    technology: 0.2,
    support: 0.15,
  });

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    return AIRCRAFT.filter((x) => x.category === category).filter((x) => {
      if (!s) return true;
      return (
        x.name.toLowerCase().includes(s) ||
        x.manufacturer.toLowerCase().includes(s) ||
        (x.tags || []).some((t) => t.toLowerCase().includes(s))
      );
    });
  }, [category, search]);

  const a = useMemo(() => AIRCRAFT.find((x) => x.id === aId), [aId]);
  const b = useMemo(() => AIRCRAFT.find((x) => x.id === bId), [bId]);

  const rolesInCategory = useMemo(() => {
    const set = new Set(
      AIRCRAFT.filter((x) => x.category === category).map((x) => x.role)
    );
    return Array.from(set);
  }, [category]);

  // Quand on change de catégorie, on aligne automatiquement la sélection sur une comparaison valide.
  React.useEffect(() => {
    const inCat = AIRCRAFT.filter((x) => x.category === category);
    if (!inCat.length) return;

    // Si l'avion A n'est plus dans la catégorie, on prend le premier
    const a2 = inCat.find((x) => x.id === aId) || inCat[0];

    // Pour B: on prend un comparable si possible
    const comps = pickComparableList(a2, inCat);
    const b2 = comps.find((x) => x.id === bId) || comps[0] || a2;

    setAId(a2.id);
    setBId(b2.id);
  }, [category]); // eslint-disable-line react-hooks/exhaustive-deps

  // Si A change, on force B sur un comparable
  React.useEffect(() => {
    if (!a) return;
    const inCat = AIRCRAFT.filter((x) => x.category === a.category);
    const comps = pickComparableList(a, inCat);
    if (!b || !comparableTo(a, b)) {
      setBId(comps[0]?.id || a.id);
    }
  }, [aId]); // eslint-disable-line react-hooks/exhaustive-deps

  const comparableForA = useMemo(() => pickComparableList(a, AIRCRAFT), [a]);
  const aScore = a ? scoreValueForMoney(a, weights) : null;
  const bScore = b ? scoreValueForMoney(b, weights) : null;
  const winnerId =
    a && b && comparableTo(a, b) && aScore && bScore
      ? aScore.valueScore === bScore.valueScore
        ? null
        : aScore.valueScore > bScore.valueScore
          ? a.id
          : b.id
      : null;

  const topValue = useMemo(() => {
    return AIRCRAFT.filter((x) => x.category === category)
      .map((x) => ({ ...x, score: scoreValueForMoney(x, weights) }))
      .sort((x, y) => y.score.valueScore - x.score.valueScore)
      .slice(0, 3);
  }, [category, weights]);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <Header />

      <main className="mx-auto max-w-6xl px-4 pb-16">
        <Hero
          category={category}
          setCategory={setCategory}
          search={search}
          setSearch={setSearch}
          rolesInCategory={rolesInCategory}
        />

        <section className="mt-10" id="comparateur">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-2xl font-semibold">Comparateur</h2>
              <p className="text-white/70 mt-1">
                Comparaison autorisée uniquement entre aéronefs de même catégorie et
                même rôle.
              </p>
            </div>
            <div className="text-xs text-white/60">
              Prix & scores = indicatifs (à brancher sur tes sources).
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-white/5 border border-white/10 p-4">
            <div className="grid md:grid-cols-[1fr_auto_1fr] gap-3 items-center">
              <select
                className="w-full rounded-xl bg-slate-900/60 border border-white/10 px-3 py-2 outline-none"
                value={aId}
                onChange={(e) => setAId(e.target.value)}
              >
                {AIRCRAFT.filter((x) => x.category === category).map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.name} — {ROLE_LABELS[x.role] || x.role}
                  </option>
                ))}
              </select>

              <div className="text-center font-semibold text-white/70">VS</div>

              <select
                className="w-full rounded-xl bg-slate-900/60 border border-white/10 px-3 py-2 outline-none"
                value={bId}
                onChange={(e) => setBId(e.target.value)}
              >
                {(
                  comparableForA.length
                    ? comparableForA
                    : AIRCRAFT.filter((x) => x.category === category)
                )
                  .filter((x) => x.id !== aId)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name} — {ROLE_LABELS[x.role] || x.role}
                    </option>
                  ))}
              </select>
            </div>

            {a && b && !comparableTo(a, b) && (
              <div className="mt-3 rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-amber-100">
                Comparaison refusée: sélectionne deux aéronefs comparables (même
                catégorie + même rôle).
              </div>
            )}

            <div className="mt-4 grid lg:grid-cols-2 gap-4">
              {a && (
                <AircraftCard
                  aircraft={a}
                  score={aScore}
                  isWinner={winnerId === a.id}
                />
              )}
              {b && (
                <AircraftCard
                  aircraft={b}
                  score={bScore}
                  isWinner={winnerId === b.id}
                />
              )}
            </div>

            {a && b && comparableTo(a, b) && (
              <div className="mt-4 rounded-2xl bg-black/20 border border-white/10 p-4">
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <h3 className="text-lg font-semibold">Comparaison détaillée</h3>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Pill>{CATEGORIES.find((c) => c.id === a.category)?.label}</Pill>
                    <Pill>{ROLE_LABELS[a.role] || a.role}</Pill>
                  </div>
                </div>

                <div className="mt-3 grid grid-cols-3 gap-3 text-sm text-white/70">
                  <div />
                  <div className="font-semibold text-white">{a.name}</div>
                  <div className="font-semibold text-white">{b.name}</div>
                </div>

                <div className="mt-2">
                  <SpecRow
                    label="Capacité"
                    left={formatCapacity(a)}
                    right={formatCapacity(b)}
                  />
                  <SpecRow
                    label="Rayon d’action"
                    left={formatNumber(a.range_km)}
                    right={formatNumber(b.range_km)}
                    unit="km"
                  />
                  <SpecRow
                    label="Croisière"
                    left={formatNumber(a.cruise_kmh)}
                    right={formatNumber(b.cruise_kmh)}
                    unit="km/h"
                  />
                  <SpecRow
                    label="Plafond"
                    left={formatNumber(a.ceiling_m)}
                    right={formatNumber(b.ceiling_m)}
                    unit="m"
                  />
                  <SpecRow
                    label="MTOW"
                    left={formatNumber(a.mtow_t)}
                    right={formatNumber(b.mtow_t)}
                    unit="t"
                  />
                  <SpecRow
                    label="Motorisation"
                    left={a.engines}
                    right={b.engines}
                  />
                  <SpecRow
                    label="Prix indicatif"
                    left={formatNumber(a.price_musd)}
                    right={formatNumber(b.price_musd)}
                    unit="M$"
                  />
                </div>

                <div className="mt-4 grid lg:grid-cols-2 gap-4">
                  <QualityPanel
                    a={a}
                    b={b}
                    weights={weights}
                    setWeights={setWeights}
                  />
                  <WinnerPanel a={a} b={b} aScore={aScore} bScore={bScore} />
                </div>
              </div>
            )}
          </div>
        </section>

        <section className="mt-10">
          <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div>
                <h3 className="text-lg font-semibold">Meilleur rapport qualité/prix</h3>
                <p className="text-white/70 text-sm">
                  Top 3 dans la catégorie actuelle, calculé avec les pondérations
                  sélectionnées.
                </p>
              </div>
              <div className="text-xs text-white/60">Catégorie: {CATEGORIES.find((c) => c.id === category)?.label}</div>
            </div>
            <div className="mt-4 grid md:grid-cols-3 gap-3">
              {topValue.map((x) => (
                <div key={x.id} className="rounded-2xl bg-black/30 border border-white/10 p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-semibold">{x.name}</div>
                      <div className="text-xs text-white/60">{x.manufacturer}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-white/60">Score</div>
                      <div className="text-xl font-bold">{Math.round(x.score.valueScore)}</div>
                    </div>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Pill>{ROLE_LABELS[x.role] || x.role}</Pill>
                    <Pill>{x.status}</Pill>
                  </div>
                  <div className="mt-3 text-sm text-white/70">{x.description}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="mt-10" id="catalogue">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-2xl font-semibold">Catalogue</h2>
              <p className="text-white/70 mt-1">
                Clique sur un aéronef pour le sélectionner en A, puis choisis un
                comparable en B.
              </p>
            </div>
            <div className="text-sm text-white/60">{filtered.length} résultat(s)</div>
          </div>

          <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map((x) => (
              <button
                key={x.id}
                onClick={() => setAId(x.id)}
                className="text-left rounded-2xl bg-white/5 border border-white/10 p-4 hover:bg-white/10 transition"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="font-semibold">{x.name}</div>
                    <div className="text-white/60 text-sm">{x.manufacturer}</div>
                  </div>
                  <div className="text-xs text-white/60">{x.status}</div>
                </div>

                <div className="mt-3 text-sm text-white/70 line-clamp-3">
                  {x.description}
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  <Pill>{ROLE_LABELS[x.role] || x.role}</Pill>
                  {x.tags?.slice(0, 2).map((t) => (
                    <Pill key={t}>{t}</Pill>
                  ))}
                </div>

                <div className="mt-4 grid grid-cols-3 gap-3 text-xs text-white/70">
                  <div>
                    <div className="text-white/50">Capacité</div>
                    <div className="text-white font-medium">{formatCapacity(x)}</div>
                  </div>
                  <div>
                    <div className="text-white/50">Range</div>
                    <div className="text-white font-medium">{formatNumber(x.range_km)} km</div>
                  </div>
                  <div>
                    <div className="text-white/50">Prix</div>
                    <div className="text-white font-medium">{formatNumber(x.price_musd)} M$</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-20 backdrop-blur bg-slate-950/60 border-b border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-xl bg-white/10 grid place-items-center">✈️</div>
          <div className="font-semibold">SkyMate</div>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm text-white/70">
          <a className="hover:text-white" href="#comparateur">Comparateur</a>
          <a className="hover:text-white" href="#catalogue">Catalogue</a>
          <a className="hover:text-white" href="#contact">Contact</a>
        </nav>
        <button className="rounded-xl bg-sky-500/90 hover:bg-sky-500 px-4 py-2 text-sm font-semibold">
          S’inscrire
        </button>
      </div>
    </header>
  );
}

function Hero({ category, setCategory, search, setSearch, rolesInCategory }) {
  return (
    <section className="pt-10">
      <div className="rounded-3xl bg-gradient-to-r from-slate-900/60 to-sky-900/30 border border-white/10 p-6 md:p-10">
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
          Comparez des aéronefs comparables, pas des extrêmes
        </h1>
        <p className="mt-3 text-white/70 max-w-2xl">
          Fiches claires, capacités, coûts indicatifs et un score “rapport qualité/prix”
          personnalisable. Le comparateur bloque automatiquement les comparaisons
          incohérentes (ex: A320 vs Rafale).
        </p>

        <div className="mt-6 grid md:grid-cols-[240px_1fr] gap-3">
          <div className="rounded-2xl bg-black/20 border border-white/10 p-2 flex gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                onClick={() => setCategory(c.id)}
                className={
                  "flex-1 rounded-xl px-3 py-2 text-sm font-semibold transition " +
                  (category === c.id
                    ? "bg-white/15 text-white"
                    : "text-white/70 hover:bg-white/10")
                }
              >
                {c.label}
              </button>
            ))}
          </div>

          <div className="rounded-2xl bg-black/20 border border-white/10 px-4 py-3 flex items-center gap-3">
            <span className="text-white/60">🔎</span>
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un aéronef (nom, constructeur, tags)…"
              className="w-full bg-transparent outline-none text-white placeholder:text-white/40"
            />
          </div>
        </div>

        <div className="mt-4 text-sm text-white/60">
          Rôles disponibles dans cette catégorie :{" "}
          <span className="text-white/80">
            {rolesInCategory.map((r) => ROLE_LABELS[r] || r).join(" • ")}
          </span>
        </div>
      </div>
    </section>
  );
}

function AircraftCard({ aircraft, score, isWinner }) {
  const { qualityScore, valueScore } = score || { qualityScore: 0, valueScore: 0 };
  return (
    <div
      className={
        "rounded-2xl border p-4 " +
        (isWinner
          ? "bg-emerald-500/10 border-emerald-400/40"
          : "bg-white/5 border-white/10")
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xl font-semibold">{aircraft.name}</div>
          <div className="text-white/60 text-sm">{aircraft.manufacturer}</div>
          <div className="mt-2 flex flex-wrap gap-2">
            <Pill>{ROLE_LABELS[aircraft.role] || aircraft.role}</Pill>
            <Pill>{aircraft.status}</Pill>
            <Pill>Premier vol: {aircraft.firstFlight}</Pill>
            {isWinner && <Pill>Meilleur rapport qualité/prix</Pill>}
          </div>
        </div>
        <div className="text-right">
          <div className="text-xs text-white/60">Rapport qualité/prix</div>
          <div className="text-2xl font-bold">{Math.round(valueScore)}</div>
          <div className="text-xs text-white/50">/100</div>
        </div>
      </div>

      <p className="mt-3 text-white/70 text-sm">{aircraft.description}</p>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <MiniStat label="Capacité" value={formatCapacity(aircraft)} />
        <MiniStat label="Range" value={`${formatNumber(aircraft.range_km)} km`} />
        <MiniStat label="Croisière" value={`${formatNumber(aircraft.cruise_kmh)} km/h`} />
        <MiniStat label="Prix indicatif" value={`${formatNumber(aircraft.price_musd)} M$`} />
      </div>

      <div className="mt-4">
        <div className="text-xs text-white/60">Qualité pondérée</div>
        <div className="text-sm font-semibold">{qualityScore.toFixed(2)}</div>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        {aircraft.tech?.slice(0, 3).map((t) => (
          <Pill key={t}>{t}</Pill>
        ))}
      </div>
    </div>
  );
}

function MiniStat({ label, value }) {
  return (
    <div className="rounded-xl bg-black/20 border border-white/10 p-3">
      <div className="text-xs text-white/50">{label}</div>
      <div className="text-white font-semibold mt-1">{value}</div>
    </div>
  );
}

function QualityPanel({ a, b, weights, setWeights }) {
  const rows = [
    { k: "reliability", label: "Fiabilité" },
    { k: "comfort", label: "Confort" },
    { k: "efficiency", label: "Efficacité" },
    { k: "technology", label: "Technologie" },
    { k: "support", label: "Support/MCO" },
  ];

  const sum = Object.values(weights).reduce((acc, v) => acc + v, 0);

  function setW(k, v) {
    const next = { ...weights, [k]: v };
    setWeights(next);
  }

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
      <div className="flex items-center justify-between gap-3">
        <h4 className="font-semibold">Pondérations & notes</h4>
        <div className="text-xs text-white/60">Somme: {sum.toFixed(2)}</div>
      </div>

      <div className="mt-3 space-y-3">
        {rows.map((r) => (
          <div key={r.k} className="rounded-xl bg-black/20 border border-white/10 p-3">
            <div className="flex items-center justify-between gap-3">
              <div className="text-sm font-semibold">{r.label}</div>
              <div className="text-xs text-white/60">poids: {weights[r.k].toFixed(2)}</div>
            </div>
            <div className="mt-2 grid grid-cols-[1fr_auto] gap-3 items-center">
              <input
                type="range"
                min={0}
                max={0.5}
                step={0.01}
                value={weights[r.k]}
                onChange={(e) => setW(r.k, Number(e.target.value))}
              />
              <div className="text-xs text-white/70 w-28 text-right">
                {a.name}: {a.quality[r.k]} • {b.name}: {b.quality[r.k]}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 text-xs text-white/60">
        Conseil: garde la somme proche de 1.00 (ou normalise automatiquement côté
        backend).
      </div>
    </div>
  );
}

function WinnerPanel({ a, b, aScore, bScore }) {
  if (!aScore || !bScore) return null;

  const winner = aScore.valueScore === bScore.valueScore ? null : aScore.valueScore > bScore.valueScore ? a : b;

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
      <h4 className="font-semibold">Synthèse</h4>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <MiniStat label={`${a.name} – Score`} value={`${Math.round(aScore.valueScore)}/100`} />
        <MiniStat label={`${b.name} – Score`} value={`${Math.round(bScore.valueScore)}/100`} />
      </div>

      <div className="mt-4 rounded-xl bg-black/20 border border-white/10 p-3">
        <div className="text-xs text-white/60">Gagnant (heuristique)</div>
        <div className="text-lg font-bold mt-1">
          {winner ? winner.name : "Égalité"}
        </div>
        <p className="text-sm text-white/70 mt-2">
          Le “rapport qualité/prix” est un indicateur simplifié. Pour un vrai comparateur,
          ajoute: coûts d’exploitation, disponibilité flotte, consommation, revente,
          conditions de contrat, et sources vérifiées.
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-xl bg-black/20 border border-white/10 p-3">
          <div className="text-white/60 text-xs">Points forts</div>
          <ul className="mt-2 list-disc pl-4 text-white/80">
            {(winner?.tech || []).slice(0, 4).map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div className="rounded-xl bg-black/20 border border-white/10 p-3">
          <div className="text-white/60 text-xs">À vérifier</div>
          <ul className="mt-2 list-disc pl-4 text-white/80">
            <li>Prix et configuration réelle (options/contrats)</li>
            <li>Coûts de maintenance / MCO</li>
            <li>Contraintes d’exploitation (pistes, certification, disponibilité)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10" id="contact">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-white/60">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>© {new Date().getFullYear()} SkyMate — Prototype</div>
          <div className="text-white/50">
            Astuce: branche une base de données + sources, et normalise les prix.
          </div>
        </div>
        <div className="mt-4 grid md:grid-cols-3 gap-3 text-xs text-white/60">
          <div className="rounded-xl bg-black/20 border border-white/10 p-3">
            <div className="text-white/80 font-semibold">Contact</div>
            <p className="mt-2">
              Propose des datasets, des sources ou une intégration API.
              <span className="text-white/80"> contact@skymate.fr</span>
            </p>
          </div>
          <div className="rounded-xl bg-black/20 border border-white/10 p-3">
            <div className="text-white/80 font-semibold">Transparence</div>
            <p className="mt-2">
              Les prix et scores sont indicatifs. Compare toujours des modèles
              comparables et vérifie les spécifications.
            </p>
          </div>
          <div className="rounded-xl bg-black/20 border border-white/10 p-3">
            <div className="text-white/80 font-semibold">Méthodo</div>
            <p className="mt-2">
              Pondérations ajustables + fiche descriptive pour contextualiser la
              comparaison.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function formatCapacity(x) {
  const c = x.capacity || {};
  if (c.crew) return `${c.crew} pilote${c.crew > 1 ? "s" : ""}`;
  if (c.typical && c.max) return `${c.typical} (max ${c.max})`;
  if (c.typical) return `${c.typical}`;
  return "—";
}
