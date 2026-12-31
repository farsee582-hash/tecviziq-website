type Kind = "fact" | "dim" | "bridge" | "measure";
type Table = { x: number; y: number; name: string; kind: Kind; fields: string[] };

const W = 196;
const height = (t: Table) => 50 + t.fields.length * 21;

/** The tables behind the sales dashboard, laid out so each one sits next to what it describes. */
const tables: Record<string, Table> = {
  region: { x: 12, y: 16, name: "Operational Region", kind: "dim", fields: ["Region code", "Region name"] },
  country: { x: 12, y: 166, name: "Country", kind: "dim", fields: ["Country name", "Region name", "Sales area code"] },
  area: { x: 12, y: 337, name: "Sales Area", kind: "dim", fields: ["Area name", "Territory"] },
  unit: { x: 12, y: 487, name: "Business Unit", kind: "dim", fields: ["Unit code", "Unit name"] },
  status: { x: 262, y: 16, name: "Activity Status", kind: "dim", fields: ["Status name"] },
  type: { x: 512, y: 16, name: "Activity Type", kind: "dim", fields: ["Type name"] },
  date: { x: 762, y: 16, name: "Date", kind: "dim", fields: ["Date", "End of month"] },
  goal: { x: 1012, y: 16, name: "Sales Goal", kind: "fact", fields: ["Target", "Goal start", "Goal end"] },
  party: { x: 262, y: 230, name: "Party", kind: "dim", fields: ["Party name", "Key account", "Business unit", "Country"] },
  activity: { x: 512, y: 210, name: "Sales Activity", kind: "fact", fields: ["Activity count", "Duration", "Priority", "Subject", "Date"] },
  meeting: { x: 762, y: 200, name: "Meeting Type", kind: "dim", fields: ["Meeting type name"] },
  target: { x: 1012, y: 210, name: "User Target", kind: "dim", fields: ["User name", "Target"] },
  user: { x: 762, y: 400, name: "User", kind: "dim", fields: ["Account manager", "User title"] },
  measures: { x: 1012, y: 400, name: "Measures", kind: "measure", fields: ["Average visits by party"] },
  teamParty: { x: 262, y: 560, name: "Team Party", kind: "bridge", fields: ["Team", "Party"] },
  team: { x: 512, y: 560, name: "Team", kind: "dim", fields: ["Team name"] },
  teamUser: { x: 762, y: 560, name: "Team User", kind: "bridge", fields: ["Team", "User", "Is active"] },
};

type Side = "l" | "r" | "t" | "b";
/** From the "one" side to the "many" side: table, edge, place along the edge (0 to 1), and dashed when inactive. */
type Link = [string, Side, number, string, Side, number, boolean?];
const links: Link[] = [
  ["region", "r", 0.5, "party", "l", 0.16],
  ["country", "r", 0.5, "party", "l", 0.36],
  ["area", "r", 0.5, "party", "l", 0.6],
  ["unit", "r", 0.5, "party", "l", 0.84],
  ["area", "t", 0.5, "country", "b", 0.5, true],
  ["party", "r", 0.5, "activity", "l", 0.5],
  ["status", "b", 0.5, "activity", "t", 0.2],
  ["type", "b", 0.5, "activity", "t", 0.5],
  ["date", "b", 0.3, "activity", "t", 0.8],
  ["date", "r", 0.5, "goal", "l", 0.41],
  ["meeting", "l", 0.5, "activity", "r", 0.2],
  ["target", "l", 0.72, "activity", "r", 0.55],
  ["target", "t", 0.5, "goal", "b", 0.5],
  ["user", "l", 0.3, "activity", "r", 0.85, true],
  ["user", "l", 0.7, "party", "b", 0.7],
  ["user", "b", 0.5, "teamUser", "t", 0.5],
  ["team", "r", 0.5, "teamUser", "l", 0.4],
  ["team", "l", 0.5, "teamParty", "r", 0.4],
  ["party", "b", 0.35, "teamParty", "t", 0.35],
  ["unit", "b", 0.5, "target", "r", 0.5, true],
];

const point = (id: string, side: Side, at: number): [number, number] => {
  const t = tables[id];
  const h = height(t);
  return side === "l" ? [t.x, t.y + h * at] : side === "r" ? [t.x + W, t.y + h * at] : side === "t" ? [t.x + W * at, t.y] : [t.x + W * at, t.y + h];
};
const out: Record<Side, [number, number]> = { l: [-1, 0], r: [1, 0], t: [0, -1], b: [0, 1] };

function wire([a, as, ap, b, bs, bp]: Link) {
  const [x1, y1] = point(a, as, ap);
  const [x2, y2] = point(b, bs, bp);
  // the one long link runs around the outside, under every table
  if (a === "unit" && b === "target") return `M${x1} ${y1}V690Q${x1} 706 ${x1 + 16} 706H1208Q1224 706 1224 690V${y2 + 16}Q1224 ${y2} 1212 ${y2}H${x2}`;
  const reach = Math.max(24, Math.min(70, (Math.abs(x2 - x1) + Math.abs(y2 - y1)) / 2.4));
  return `M${x1} ${y1}C${x1 + out[as][0] * reach} ${y1 + out[as][1] * reach} ${x2 + out[bs][0] * reach} ${y2 + out[bs][1] * reach} ${x2} ${y2}`;
}

const look: Record<Kind, { fill: string; stroke: string; dash?: string }> = {
  fact: { fill: "#4a47c9", stroke: "#a19eff" },
  dim: { fill: "#15152a", stroke: "#44436e" },
  bridge: { fill: "#0d0d18", stroke: "#a19eff", dash: "5 5" },
  measure: { fill: "#0d0d18", stroke: "#ffffff" },
};

const legend: [Kind, string][] = [
  ["fact", "What happened: visits and goals"],
  ["dim", "Who, where, when and what kind"],
  ["bridge", "Connects people and customers to teams"],
  ["measure", "Shared calculations"],
];

export function DataModel() {
  return (
    <figure>
      <p className="mb-4 text-sm text-cream lg:hidden">Swipe sideways to see the whole model.</p>
      <div tabIndex={0} role="region" aria-label="Data model diagram" className="overflow-x-auto rounded-2xl outline-offset-4">
        <svg viewBox="0 0 1240 722" className="block h-auto w-full min-w-[1000px]" role="img" aria-label="Data model of the sales dashboard. Two fact tables, Sales Activity and Sales Goal, are linked to twelve tables that describe them, two tables that connect teams, and one table of shared calculations.">
          <g fill="none" stroke="#8a87ff" strokeWidth="1.5" strokeOpacity="0.75">
            {links.map((l) => <path key={l[0] + l[3]} d={wire(l)} strokeDasharray={l[6] ? "4 5" : undefined} />)}
          </g>
          {Object.entries(tables).map(([id, t]) => {
            const s = look[t.kind];
            return (
              <g key={id} transform={`translate(${t.x} ${t.y})`}>
                <rect width={W} height={height(t)} rx="14" fill={s.fill} stroke={s.stroke} strokeDasharray={s.dash} />
                <text x="16" y="28" fill="#fff" fontSize="16" fontWeight="500">{t.name}</text>
                {t.fields.map((f, i) => <text key={f} x="16" y={52 + i * 21} fill={t.kind === "fact" ? "#e9e8ff" : "#b3b2c8"} fontSize="13.5">{f}</text>)}
              </g>
            );
          })}
          {/* 1 = one row on this side, * = many rows */}
          {links.map((l) => ([[l[0], l[1], l[2], "1"], [l[3], l[4], l[5], "*"]] as [string, Side, number, string][]).map(([id, side, at, mark]) => {
            const [x, y] = point(id, side, at);
            return (
              <g key={l[0] + l[3] + mark} transform={`translate(${x} ${y})`}>
                <circle r="8.5" fill="#07070c" stroke="#8a87ff" />
                <text y={mark === "*" ? 8 : 4} textAnchor="middle" fill="#fff" fontSize={mark === "*" ? 17 : 11}>{mark}</text>
              </g>
            );
          }))}
        </svg>
      </div>
      <figcaption className="mt-6">
        <ul className="grid gap-3 text-sm text-cream sm:grid-cols-2 lg:grid-cols-4">
          {legend.map(([kind, text]) => (
            <li key={kind} className="flex items-start gap-3">
              <svg viewBox="0 0 20 14" className="mt-1 h-3.5 w-5 shrink-0" aria-hidden="true"><rect x="1" y="1" width="18" height="12" rx="4" fill={look[kind].fill} stroke={look[kind].stroke} strokeDasharray={look[kind].dash && "3 2"} /></svg>
              {text}
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
