import React, { useEffect, useMemo, useRef, useState } from "react";

/**
 * SkyMate – comparateur d’aéronefs
 *
 * Objectif: comparer UNIQUEMENT des aéronefs comparables.
 * Règle: même category + même role → sinon comparaison refusée.
 *
 * ✅ UX améliorée (filtres, tri, favoris, sélection rapide)
 * ✅ Cartes avec images + attribution (Wikimedia Commons)
 * ✅ Correction des bugs JSX + rendu stable
 */

// -----------------------------
// Données (exemple) – à remplacer/étendre via API/DB
// Images via Wikimedia Commons (vérifie la licence + attribue l’auteur si nécessaire)
// -----------------------------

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
    tech: ["Nouvelles motorisations (neo)", "Sharklets / winglets", "Cabine optimisée"],
    price_musd: 110,
    quality: {
      reliability: 8.5,
      comfort: 7.5,
      efficiency: 8.8,
      technology: 8.2,
      support: 8.7,
    },
    tags: ["Monocouloir", "Court/Moyen-courrier"],
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Air%20New%20Zealand%20A320neo%20.jpg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Air_New_Zealand_A320neo.jpg",
    sourceLabel: "Wikimedia Commons",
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
    price_musd: 120,
    quality: {
      reliability: 8.0,
      comfort: 7.2,
      efficiency: 8.4,
      technology: 7.9,
      support: 8.4,
    },
    tags: ["Monocouloir", "Court/Moyen-courrier"],
    image:
      "https://commons.wikimedia.org/wiki/Special:FilePath/N8705Q%20-%20Boeing%20737%20MAX%208%20-%20Southwest%20Airlines.jpg",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:N8705Q_-_Boeing_737_MAX_8_-_Southwest_Airlines.jpg",
    sourceLabel: "Wikimedia Commons",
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
    price_musd: 320,
    quality: {
      reliability: 8.6,
      comfort: 8.8,
      efficiency: 9.0,
      technology: 9.0,
      support: 8.6,
    },
    tags: ["Gros-porteur", "Long-courrier"],
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Airbus%20A350-900%2C%20F-WZNK.jpg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Airbus_A350-900,_F-WZNK.jpg",
    sourceLabel: "Wikimedia Commons",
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
      "Gros-porteur long-courrier à forte proportion de composites, réputé pour sa cabine (pression/humidité) et son efficacité.",
    capacity: { typical: 290, max: 330 },
    range_km: 14140,
    cruise_kmh: 903,
    ceiling_m: 13100,
    mtow_t: 254,
    engines: "2 turboréacteurs",
    tech: ["Structure composite", "Cabine optimisée", "Systèmes électriques"],
    price_musd: 300,
    quality: {
      reliability: 8.4,
      comfort: 8.6,
      efficiency: 8.9,
      technology: 8.8,
      support: 8.2,
    },
    tags: ["Gros-porteur", "Long-courrier"],
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Boeing%20787-9%20Dreamliner%20PAE%20(23029482780).jpg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Boeing_787-9_Dreamliner_PAE_(23029482780).jpg",
    sourceLabel: "Wikimedia Commons",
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
      "Chasseur multirôle (air-air, air-sol, reco, frappe). Avionique avancée, forte polyvalence et intégration de capteurs modernes.",
    capacity: { crew: 1 },
    range_km: 3700,
    cruise_kmh: 1000,
    ceiling_m: 15200,
    mtow_t: 24.5,
    engines: "2 turboréacteurs",
    tech: ["Radar AESA (selon standard)", "Guerre électronique", "Capacité multirôle"],
    price_musd: 110,
    quality: {
      reliability: 8.3,
      comfort: 6.0,
      efficiency: 6.8,
      technology: 9.1,
      support: 7.8,
    },
    tags: ["Chasseur", "Multirôle"],
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Dassault%20Rafale%20A.JPG",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Dassault_Rafale_A.JPG",
    sourceLabel: "Wikimedia Commons",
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
      "Chasseur multirôle furtif avec fusion de capteurs et interconnexion avancée. Optimisé pour la pénétration et la supériorité informationnelle.",
    capacity: { crew: 1 },
    range_km: 2200,
    cruise_kmh: 1050,
    ceiling_m: 15200,
    mtow_t: 31.8,
    engines: "1 turboréacteur",
    tech: ["Furtivité", "Fusion de capteurs", "Liaisons de données"],
    price_musd: 90,
    quality: {
      reliability: 7.6,
      comfort: 6.2,
      efficiency: 6.5,
      technology: 9.3,
      support: 7.0,
    },
    tags: ["Chasseur", "Furtif", "Multirôle"],
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/F-35A%20flight%20(cropped).jpg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:F-35A_flight_(cropped).jpg",
    sourceLabel: "Wikimedia Commons",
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
      "Avion supersonique emblématique (Mach 2). Une prouesse technologique, mais coûteuse à exploiter et contrainte par le bruit et la consommation.",
    capacity: { typical: 92, max: 128 },
    range_km: 7222,
    cruise_kmh: 2140,
    ceiling_m: 18300,
    mtow_t: 185,
    engines: "4 turboréacteurs",
    tech: ["Transport supersonique", "Nez basculant", "Aile delta"],
    price_musd: 250,
    quality: {
      reliability: 6.8,
      comfort: 6.8,
      efficiency: 3.0,
      technology: 9.5,
      support: 3.0,
    },
    tags: ["Supersonique", "Historique"],
    image: "https://commons.wikimedia.org/wiki/Special:FilePath/Concorde%2C%20in%20flight%20-%20co-pilot.jpg",
    sourceUrl: "https://commons.wikimedia.org/wiki/File:Concorde,_in_flight_-_co-pilot.jpg",
    sourceLabel: "Wikimedia Commons",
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

function formatCurrencyM(n) {
  if (n === undefined || n === null) return "—";
  return `${formatNumber(n)} M$`;
}

function scoreValueForMoney(aircraft, weights) {
  const q = aircraft.quality;
  const qualityScore =
    q.reliability * weights.reliability +
    q.comfort * weights.comfort +
    q.efficiency * weights.efficiency +
    q.technology * weights.technology +
    q.support * weights.support;

  const raw = qualityScore / Math.max(1, aircraft.price_musd);
  const scaled = clamp(raw * 800, 0, 100);
  return { qualityScore, valueScore: scaled };
}

function comparableTo(a, b) {
  return !!a && !!b && a.category === b.category && a.role === b.role;
}

function pickComparableList(base, list) {
  if (!base) return [];
  return list.filter((x) => x.id !== base.id && comparableTo(base, x));
}

function formatCapacity(x) {
  const c = x.capacity || {};
  if (c.crew) return `${c.crew} pilote${c.crew > 1 ? "s" : ""}`;
  if (c.typical && c.max) return `${c.typical} (max ${c.max})`;
  if (c.typical) return `${c.typical}`;
  return "—";
}

function SpecRow({ label, left, right, unit }) {
  return (
    <div className="grid grid-cols-3 gap-3 py-2 border-b border-white/10">
      <div className="text-white/70 text-sm">{label}</div>
      <div className="text-white font-medium">
        {left}
        {unit ? ` ${unit}` : ""}
      </div>
      <div className="text-white font-medium">
        {right}
        {unit ? ` ${unit}` : ""}
      </div>
    </div>
  );
}

function Pill({ children, tone = "neutral" }) {
  const toneCls =
    tone === "accent"
      ? "bg-sky-500/15 text-sky-100 border-sky-400/20"
      : tone === "warn"
      ? "bg-amber-500/15 text-amber-100 border-amber-400/20"
      : tone === "good"
      ? "bg-emerald-500/15 text-emerald-100 border-emerald-400/20"
      : "bg-white/10 text-white/80 border-white/10";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-1 text-xs ${toneCls}`}
    >
      {children}
    </span>
  );
}

function IconButton({ title, onClick, children, active }) {
  return (
    <button
      title={title}
      onClick={onClick}
      className={
        "rounded-xl border px-3 py-2 text-sm transition " +
        (active
          ? "bg-white/15 border-white/20"
          : "bg-black/20 border-white/10 hover:bg-white/10")
      }
    >
      {children}
    </button>
  );
}

// -----------------------------
// App
// -----------------------------

export default function App() {
  const [category, setCategory] = useState("civil");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [sort, setSort] = useState("score_desc");

  const [aId, setAId] = useState("a320neo");
  const [bId, setBId] = useState("b737max8");

  const [weights, setWeights] = useState(() => {
    const saved = safeJsonParse(localStorage.getItem("skymate_weights"));
    return (
      saved || {
        reliability: 0.25,
        comfort: 0.15,
        efficiency: 0.25,
        technology: 0.2,
        support: 0.15,
      }
    );
  });

  const [favorites, setFavorites] = useState(() => {
    const saved = safeJsonParse(localStorage.getItem("skymate_favs"));
    return new Set(saved || []);
  });

  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  function showToast(message) {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }

  useEffect(() => {
    localStorage.setItem("skymate_favs", JSON.stringify(Array.from(favorites)));
  }, [favorites]);

  useEffect(() => {
    localStorage.setItem("skymate_weights", JSON.stringify(weights));
  }, [weights]);

  const a = useMemo(() => AIRCRAFT.find((x) => x.id === aId), [aId]);
  const b = useMemo(() => AIRCRAFT.find((x) => x.id === bId), [bId]);

  const rolesInCategory = useMemo(() => {
    const set = new Set(
      AIRCRAFT.filter((x) => x.category === category).map((x) => x.role)
    );
    return Array.from(set);
  }, [category]);

  // Auto-align quand on change de catégorie
  useEffect(() => {
    const inCat = AIRCRAFT.filter((x) => x.category === category);
    if (!inCat.length) return;

    const a2 = inCat.find((x) => x.id === aId) || inCat[0];
    const comps = pickComparableList(a2, inCat);
    const b2 = comps.find((x) => x.id === bId) || comps[0] || a2;

    setAId(a2.id);
    setBId(b2.id);

    // roleFilter par défaut
    if (roleFilter !== "all" && !rolesInCategory.includes(roleFilter)) {
      setRoleFilter("all");
    }
  }, [category]); // eslint-disable-line react-hooks/exhaustive-deps

  // Si A change, on force B sur un comparable
  useEffect(() => {
    if (!a) return;
    const inCat = AIRCRAFT.filter((x) => x.category === a.category);
    const comps = pickComparableList(a, inCat);
    if (!b || !comparableTo(a, b)) {
      setBId(comps[0]?.id || a.id);
    }
  }, [aId]); // eslint-disable-line react-hooks/exhaustive-deps

  const comparableForA = useMemo(() => pickComparableList(a, AIRCRAFT), [a]);

  const computed = useMemo(() => {
    return AIRCRAFT.map((x) => ({
      ...x,
      __score: scoreValueForMoney(x, weights),
    }));
  }, [weights]);

  const filtered = useMemo(() => {
    const s = search.trim().toLowerCase();
    let list = computed.filter((x) => x.category === category);

    if (roleFilter !== "all") list = list.filter((x) => x.role === roleFilter);

    if (s) {
      list = list.filter((x) => {
        return (
          x.name.toLowerCase().includes(s) ||
          x.manufacturer.toLowerCase().includes(s) ||
          (x.tags || []).some((t) => t.toLowerCase().includes(s))
        );
      });
    }

    const sorters = {
      name_asc: (p, q) => p.name.localeCompare(q.name),
      range_desc: (p, q) => (q.range_km || 0) - (p.range_km || 0),
      price_asc: (p, q) => (p.price_musd || 0) - (q.price_musd || 0),
      score_desc: (p, q) => (q.__score.valueScore || 0) - (p.__score.valueScore || 0),
    };

    return list.slice().sort(sorters[sort] || sorters.score_desc);
  }, [computed, category, roleFilter, search, sort]);

  const aScore = a ? scoreValueForMoney(a, weights) : null;
  const bScore = b ? scoreValueForMoney(b, weights) : null;

  function toggleFav(id) {
    setFavorites((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        showToast("Retiré des favoris");
      } else {
        next.add(id);
        showToast("Ajouté aux favoris");
      }
      return next;
    });
  }

  function setAsA(id) {
    setAId(id);
    showToast("Sélectionné en A");
  }

  function setAsB(id) {
    // refuse si non comparable
    const base = AIRCRAFT.find((x) => x.id === aId);
    const candidate = AIRCRAFT.find((x) => x.id === id);
    if (base && candidate && !comparableTo(base, candidate)) {
      showToast("Pas comparable → change de rôle/catégorie");
      return;
    }
    setBId(id);
    showToast("Sélectionné en B");
  }

  function normalizeWeights() {
    const sum = Object.values(weights).reduce((acc, v) => acc + v, 0) || 1;
    const next = Object.fromEntries(
      Object.entries(weights).map(([k, v]) => [k, Number((v / sum).toFixed(2))])
    );
    setWeights(next);
    showToast("Pondérations normalisées");
  }

  const inCategory = AIRCRAFT.filter((x) => x.category === category);

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white">
      <Header favoritesCount={favorites.size} />

      <main className="mx-auto max-w-6xl px-4 pb-16">
        <Hero
          category={category}
          setCategory={setCategory}
          search={search}
          setSearch={setSearch}
          roleFilter={roleFilter}
          setRoleFilter={setRoleFilter}
          sort={sort}
          setSort={setSort}
          rolesInCategory={rolesInCategory}
        />

        <section id="comparateur" className="mt-10 scroll-mt-24">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h2 className="text-2xl font-semibold">Comparateur</h2>
              <p className="text-white/70 mt-1">
                Comparaison autorisée uniquement entre aéronefs de même <b>catégorie</b> et
                même <b>rôle</b>.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <IconButton title="Normaliser les pondérations" onClick={normalizeWeights}>
                ⚖️ Normaliser
              </IconButton>
            </div>
          </div>

          <div className="mt-5 rounded-2xl bg-white/5 border border-white/10 p-4">
            <div className="grid md:grid-cols-[1fr_auto_1fr] gap-3 items-center">
              <select
                className="w-full rounded-xl bg-slate-900/60 border border-white/10 px-3 py-2 outline-none"
                value={aId}
                onChange={(e) => setAId(e.target.value)}
              >
                {inCategory.map((x) => (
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
                {(comparableForA.length ? comparableForA : inCategory)
                  .filter((x) => x.id !== aId)
                  .map((x) => (
                    <option key={x.id} value={x.id}>
                      {x.name} — {ROLE_LABELS[x.role] || x.role}
                    </option>
                  ))}
              </select>
            </div>

            {!a || !b ? null : !comparableTo(a, b) ? (
              <div className="mt-3 rounded-xl bg-amber-500/10 border border-amber-500/30 p-3 text-amber-100">
                Comparaison refusée: sélectionne deux aéronefs comparables (même catégorie + même rôle).
              </div>
            ) : (
              <div className="mt-3 flex flex-wrap gap-2">
                <Pill tone="good">✅ Comparables</Pill>
                <Pill tone="accent">{CATEGORIES.find((c) => c.id === a.category)?.label}</Pill>
                <Pill>{ROLE_LABELS[a.role] || a.role}</Pill>
              </div>
            )}

            <div className="mt-4 grid lg:grid-cols-2 gap-4">
              {a && (
                <AircraftCard
                  aircraft={a}
                  score={aScore}
                  variant="A"
                  isFav={favorites.has(a.id)}
                  onFav={() => toggleFav(a.id)}
                />
              )}
              {b && (
                <AircraftCard
                  aircraft={b}
                  score={bScore}
                  variant="B"
                  isFav={favorites.has(b.id)}
                  onFav={() => toggleFav(b.id)}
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
                  <SpecRow label="Capacité" left={formatCapacity(a)} right={formatCapacity(b)} />
                  <SpecRow label="Rayon d’action" left={formatNumber(a.range_km)} right={formatNumber(b.range_km)} unit="km" />
                  <SpecRow label="Croisière" left={formatNumber(a.cruise_kmh)} right={formatNumber(b.cruise_kmh)} unit="km/h" />
                  <SpecRow label="Plafond" left={formatNumber(a.ceiling_m)} right={formatNumber(b.ceiling_m)} unit="m" />
                  <SpecRow label="MTOW" left={formatNumber(a.mtow_t)} right={formatNumber(b.mtow_t)} unit="t" />
                  <SpecRow label="Motorisation" left={a.engines} right={b.engines} />
                  <SpecRow label="Prix indicatif" left={formatNumber(a.price_musd)} right={formatNumber(b.price_musd)} unit="M$" />
                </div>

                <div className="mt-4 grid lg:grid-cols-2 gap-4">
                  <QualityPanel a={a} b={b} weights={weights} setWeights={setWeights} />
                  <WinnerPanel a={a} b={b} aScore={aScore} bScore={bScore} />
                </div>
              </div>
            )}
          </div>
        </section>

        <section id="catalogue" className="mt-10 scroll-mt-24">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div>
              <h2 className="text-2xl font-semibold">Catalogue</h2>
              <p className="text-white/70 mt-1">
                Astuce: clique pour sélectionner en <b>A</b>. Utilise <b>Ajouter en B</b> pour
                comparer (si comparable).
              </p>
            </div>
            <div className="text-sm text-white/60">{filtered.length} résultat(s)</div>
          </div>

          {filtered.length === 0 ? (
            <div className="mt-5 rounded-2xl bg-white/5 border border-white/10 p-6 text-white/70">
              Aucun résultat. Essaie un autre mot-clé, ou enlève un filtre.
            </div>
          ) : (
            <div className="mt-5 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((x) => (
                <CatalogCard
                  key={x.id}
                  x={x}
                  aId={aId}
                  bId={bId}
                  baseA={a}
                  isFav={favorites.has(x.id)}
                  onFav={() => toggleFav(x.id)}
                  onSetA={() => setAsA(x.id)}
                  onSetB={() => setAsB(x.id)}
                />
              ))}
            </div>
          )}
        </section>

        <section id="contact" className="mt-12 scroll-mt-24">
          <div className="rounded-3xl bg-white/5 border border-white/10 p-6 md:p-10">
            <h2 className="text-2xl font-semibold">Contact</h2>
            <p className="text-white/70 mt-1 max-w-2xl">
              Une idée de fonctionnalité ? Un avion à ajouter ? Dis-moi ce que tu veux améliorer.
            </p>

            <div className="mt-6 grid md:grid-cols-2 gap-4">
              <div className="rounded-2xl bg-black/20 border border-white/10 p-4">
                <div className="text-sm font-semibold">À propos</div>
                <p className="text-sm text-white/70 mt-2">
                  SkyMate compare des aéronefs par <b>famille</b> (rôle) pour éviter les comparaisons
                  incohérentes. Le score “rapport qualité/prix” est un indicateur simplifié.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Pill>Comparaison par rôle</Pill>
                  <Pill>Fiches & specs</Pill>
                  <Pill>Favoris</Pill>
                </div>
              </div>

              <ContactForm onSent={() => showToast("Message envoyé (démo)")} />
            </div>
          </div>
        </section>
      </main>

      <Footer />

      {toast && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-50">
          <div className="rounded-2xl bg-slate-900/90 border border-white/10 px-4 py-3 text-sm shadow-xl">
            {toast}
          </div>
        </div>
      )}
    </div>
  );
}

// -----------------------------
// UI components
// -----------------------------

function Header({ favoritesCount }) {
  return (
    <header className="sticky top-0 z-20 backdrop-blur bg-slate-950/60 border-b border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-xl bg-white/10 grid place-items-center">✈️</div>
          <div className="font-semibold tracking-tight">SkyMate</div>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm text-white/70">
          <a className="hover:text-white" href="#comparateur">Comparateur</a>
          <a className="hover:text-white" href="#catalogue">Catalogue</a>
          <a className="hover:text-white" href="#contact">Contact</a>
        </nav>

        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm text-white/70">
            ⭐ Favoris <span className="text-white font-semibold">{favoritesCount}</span>
          </div>
          <button className="rounded-xl bg-sky-500/90 hover:bg-sky-500 px-4 py-2 text-sm font-semibold">
            S’inscrire
          </button>
        </div>
      </div>
    </header>
  );
}

function Hero({
  category,
  setCategory,
  search,
  setSearch,
  roleFilter,
  setRoleFilter,
  sort,
  setSort,
  rolesInCategory,
}) {
  return (
    <section className="pt-10">
      <div className="rounded-3xl bg-gradient-to-r from-slate-900/60 to-sky-900/30 border border-white/10 p-6 md:p-10">
        <div className="flex items-start justify-between gap-6 flex-wrap">
          <div>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight">
              Comparez des aéronefs <span className="text-white/70">(vraiment)</span>
            </h1>
            <p className="mt-3 text-white/70 max-w-2xl">
              Fiches claires + specs essentielles + comparaison par rôle pour éviter les
              matchs impossibles (ex: A320 vs Rafale).
            </p>
          </div>

          <div className="rounded-2xl bg-black/20 border border-white/10 p-3 text-sm text-white/70 max-w-md">
            <div className="font-semibold text-white">Règle de comparaison</div>
            <div className="mt-1">Même catégorie + même rôle → comparaison autorisée.</div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Pill tone="good">✅ Comparable</Pill>
              <Pill tone="warn">⛔ Refusé sinon</Pill>
            </div>
          </div>
        </div>

        <div className="mt-6 grid lg:grid-cols-[240px_1fr] gap-3">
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
              placeholder="Rechercher (nom, constructeur, tags)…"
              className="w-full bg-transparent outline-none text-white placeholder:text-white/40"
            />
          </div>
        </div>

        <div className="mt-4 grid md:grid-cols-2 gap-3">
          <div className="rounded-2xl bg-black/20 border border-white/10 p-3 flex items-center gap-3">
            <div className="text-white/60 text-sm">Filtrer par rôle</div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="ml-auto rounded-xl bg-slate-900/60 border border-white/10 px-3 py-2 outline-none text-sm"
            >
              <option value="all">Tous</option>
              {rolesInCategory.map((r) => (
                <option key={r} value={r}>
                  {ROLE_LABELS[r] || r}
                </option>
              ))}
            </select>
          </div>

          <div className="rounded-2xl bg-black/20 border border-white/10 p-3 flex items-center gap-3">
            <div className="text-white/60 text-sm">Trier</div>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="ml-auto rounded-xl bg-slate-900/60 border border-white/10 px-3 py-2 outline-none text-sm"
            >
              <option value="score_desc">Score (desc)</option>
              <option value="name_asc">Nom (A→Z)</option>
              <option value="range_desc">Rayon d’action (desc)</option>
              <option value="price_asc">Prix (asc)</option>
            </select>
          </div>
        </div>

        <div className="mt-4 text-sm text-white/60">
          Rôles disponibles :{" "}
          <span className="text-white/80">
            {rolesInCategory.map((r) => ROLE_LABELS[r] || r).join(" • ")}
          </span>
        </div>
      </div>
    </section>
  );
}

function AircraftCard({ aircraft, score, variant, isFav, onFav }) {
  const { qualityScore, valueScore } = score || { qualityScore: 0, valueScore: 0 };
  const scoreRounded = Math.round(valueScore);

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden">
      {aircraft.image ? (
        <div className="relative">
          <img src={aircraft.image} alt={aircraft.name} className="h-52 w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />

          <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between gap-3">
            <div>
              <div className="text-xs text-white/70">Sélection {variant}</div>
              <div className="text-xl font-semibold leading-tight">{aircraft.name}</div>
              <div className="text-white/70 text-sm">{aircraft.manufacturer}</div>
            </div>

            <div className="text-right">
              <div className="text-xs text-white/70">Rapport qualité/prix</div>
              <div className="text-2xl font-bold">{scoreRounded}</div>
              <div className="text-xs text-white/60">/100</div>
            </div>
          </div>

          <div className="absolute top-3 left-3 flex gap-2 flex-wrap">
            <Pill tone="accent">{ROLE_LABELS[aircraft.role] || aircraft.role}</Pill>
            <Pill>{aircraft.status}</Pill>
          </div>

          <div className="absolute top-3 right-3 flex gap-2">
            <IconButton title={isFav ? "Retirer des favoris" : "Ajouter aux favoris"} onClick={onFav} active={isFav}>
              {isFav ? "⭐" : "☆"}
            </IconButton>
          </div>

          {aircraft.sourceUrl && (
            <a
              href={aircraft.sourceUrl}
              target="_blank"
              rel="noreferrer"
              className="absolute bottom-3 right-3 rounded-xl bg-black/40 border border-white/10 px-3 py-1 text-xs text-white/80 hover:bg-black/60"
              title="Voir la source de l’image"
            >
              Source: {aircraft.sourceLabel || "Lien"}
            </a>
          )}
        </div>
      ) : (
        <div className="p-4">
          <div className="text-xs text-white/70">Sélection {variant}</div>
          <div className="text-xl font-semibold">{aircraft.name}</div>
          <div className="text-white/60 text-sm">{aircraft.manufacturer}</div>
        </div>
      )}

      <div className="p-4">
        <div className="flex flex-wrap gap-2">
          <Pill>Premier vol: {aircraft.firstFlight}</Pill>
          <Pill>{formatCurrencyM(aircraft.price_musd)}</Pill>
        </div>

        <p className="mt-3 text-white/70 text-sm">{aircraft.description}</p>

        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <MiniStat label="Capacité" value={formatCapacity(aircraft)} />
          <MiniStat label="Range" value={`${formatNumber(aircraft.range_km)} km`} />
          <MiniStat label="Croisière" value={`${formatNumber(aircraft.cruise_kmh)} km/h`} />
          <MiniStat label="MTOW" value={`${formatNumber(aircraft.mtow_t)} t`} />
        </div>

        <div className="mt-4">
          <div className="text-xs text-white/60">Qualité pondérée</div>
          <div className="text-sm font-semibold">{qualityScore.toFixed(2)}</div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {aircraft.tech?.slice(0, 4).map((t) => (
            <Pill key={t}>{t}</Pill>
          ))}
        </div>
      </div>
    </div>
  );
}

function CatalogCard({ x, aId, bId, baseA, isFav, onFav, onSetA, onSetB }) {
  const comparable = baseA ? comparableTo(baseA, x) : true;

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 overflow-hidden hover:bg-white/10 transition">
      {x.image && (
        <div className="relative">
          <img src={x.image} alt={x.name} className="h-40 w-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
          <div className="absolute bottom-2 left-2 flex flex-wrap gap-2">
            <Pill tone="accent">{ROLE_LABELS[x.role] || x.role}</Pill>
            {isFav && <Pill tone="good">⭐ Favori</Pill>}
          </div>
          <div className="absolute top-2 right-2 flex gap-2">
            <IconButton title={isFav ? "Retirer des favoris" : "Ajouter aux favoris"} onClick={onFav} active={isFav}>
              {isFav ? "⭐" : "☆"}
            </IconButton>
          </div>
        </div>
      )}

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <div className="font-semibold leading-tight">{x.name}</div>
            <div className="text-white/60 text-sm">{x.manufacturer}</div>
          </div>
          <div className="text-xs text-white/60">{x.status}</div>
        </div>

        <p className="mt-3 text-sm text-white/70 line-clamp-3">{x.description}</p>

        <div className="mt-3 grid grid-cols-3 gap-3 text-xs text-white/70">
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

        <div className="mt-4 flex items-center gap-2">
          <button
            onClick={onSetA}
            className={
              "flex-1 rounded-xl px-3 py-2 text-sm font-semibold border transition " +
              (x.id === aId
                ? "bg-white/15 border-white/20"
                : "bg-black/20 border-white/10 hover:bg-white/10")
            }
          >
            {x.id === aId ? "✓ Sélection A" : "Mettre en A"}
          </button>

          <button
            onClick={onSetB}
            disabled={!comparable || x.id === aId}
            className={
              "flex-1 rounded-xl px-3 py-2 text-sm font-semibold border transition " +
              (x.id === bId
                ? "bg-sky-500/30 border-sky-400/20"
                : !comparable || x.id === aId
                ? "bg-black/20 border-white/10 text-white/40 cursor-not-allowed"
                : "bg-sky-500/20 border-sky-400/20 hover:bg-sky-500/30")
            }
            title={!comparable ? "Non comparable avec A" : x.id === aId ? "Déjà en A" : ""}
          >
            {x.id === bId ? "✓ Sélection B" : "Ajouter en B"}
          </button>
        </div>

        {!comparable && baseA && (
          <div className="mt-3 text-xs text-amber-100/80 rounded-xl bg-amber-500/10 border border-amber-500/20 p-2">
            Non comparable avec <b>{baseA.name}</b> (rôle/catégorie différent).
          </div>
        )}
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
                max={0.6}
                step={0.01}
                value={weights[r.k]}
                onChange={(e) => setW(r.k, Number(e.target.value))}
              />
              <div className="text-xs text-white/70 w-36 text-right">
                {a.name}: {a.quality[r.k]} • {b.name}: {b.quality[r.k]}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-3 text-xs text-white/60">
        Conseil: garde la somme proche de 1.00 (ou normalise).
      </div>
    </div>
  );
}

function WinnerPanel({ a, b, aScore, bScore }) {
  if (!aScore || !bScore) return null;

  const winner =
    aScore.valueScore === bScore.valueScore
      ? null
      : aScore.valueScore > bScore.valueScore
      ? a
      : b;

  const delta = Math.round(Math.abs(aScore.valueScore - bScore.valueScore));

  return (
    <div className="rounded-2xl bg-white/5 border border-white/10 p-4">
      <h4 className="font-semibold">Synthèse</h4>

      <div className="mt-3 grid grid-cols-2 gap-3">
        <MiniStat label={`${a.name} – Score`} value={`${Math.round(aScore.valueScore)}/100`} />
        <MiniStat label={`${b.name} – Score`} value={`${Math.round(bScore.valueScore)}/100`} />
      </div>

      <div className="mt-4 rounded-xl bg-black/20 border border-white/10 p-3">
        <div className="text-xs text-white/60">Gagnant (heuristique)</div>
        <div className="text-lg font-bold mt-1">{winner ? winner.name : "Égalité"}</div>
        <div className="mt-2 flex flex-wrap gap-2">
          {winner ? <Pill tone="good">+{delta} points</Pill> : <Pill>Scores identiques</Pill>}
          <Pill>Indicateur simplifié</Pill>
        </div>
        <p className="text-sm text-white/70 mt-2">
          Le “rapport qualité/prix” est un score simplifié. Pour un comparateur sérieux, ajoute:
          coûts d’exploitation, disponibilité, consommation, revente, conditions de contrat.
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
            <li>Prix réel (options/contrats)</li>
            <li>Coûts de maintenance / MCO</li>
            <li>Contraintes d’exploitation</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

function ContactForm({ onSent }) {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");

  function submit(e) {
    e.preventDefault();
    setName("");
    setMsg("");
    onSent?.();
  }

  return (
    <form onSubmit={submit} className="rounded-2xl bg-black/20 border border-white/10 p-4">
      <div className="text-sm font-semibold">Envoyer un message</div>
      <div className="mt-3 grid gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="rounded-xl bg-slate-900/60 border border-white/10 px-3 py-2 outline-none"
          placeholder="Ton nom"
        />
        <textarea
          value={msg}
          onChange={(e) => setMsg(e.target.value)}
          className="min-h-[110px] rounded-xl bg-slate-900/60 border border-white/10 px-3 py-2 outline-none"
          placeholder="Ton message…"
        />
        <button
          type="submit"
          className="rounded-xl bg-sky-500/90 hover:bg-sky-500 px-4 py-2 text-sm font-semibold"
        >
          Envoyer
        </button>
        <div className="text-xs text-white/50">
          (Formulaire démo — branche un backend si tu veux réellement envoyer.)
        </div>
      </div>
    </form>
  );
}

function Footer() {
  return (
    <footer className="border-t border-white/10">
      <div className="mx-auto max-w-6xl px-4 py-10 text-sm text-white/60">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>© {new Date().getFullYear()} SkyMate</div>
          <div className="text-white/50">
            Images: Wikimedia Commons (voir le lien “Source” sur chaque carte).
          </div>
        </div>
      </div>
    </footer>
  );
}

function safeJsonParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}
