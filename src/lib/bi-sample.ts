/** Invented figures for the BI concept page. No client data. One unit = 10 customer visits. */
export const UNIT = 10;
export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
export const REGIONS = ["North", "East", "South", "West"];

export type Person = { name: string; region: number; target: number; months: number[]; total: number };

const row = (name: string, region: number, target: number, digits: string): Person => {
  const months = [...digits].map(Number);
  return { name, region, target, months, total: sum(months) };
};

export function sum(list: number[]) {
  return list.reduce((a, b) => a + b, 0);
}

export const PEOPLE: Person[] = [
  row("Amira", 0, 48, "445544335565"),
  row("Daniel", 0, 44, "344433234455"),
  row("Yusuf", 0, 40, "233432224444"),
  row("Priya", 1, 54, "455565556676"),
  row("Kenji", 1, 40, "333443434443"),
  row("Mei", 1, 46, "344434445544"),
  row("Clara", 2, 46, "554554324554"),
  row("Marek", 2, 40, "334334224443"),
  row("Sofia", 2, 42, "434443314554"),
  row("Thabo", 3, 42, "443332222221"),
  row("Elena", 3, 36, "333232222322"),
  row("Lucas", 3, 36, "332322222212"),
];

export const LAST_YEAR = [38, 40, 40, 41, 39, 36, 33, 30, 39, 41, 43, 42];
export const THIS_YEAR = MONTHS.map((_, m) => sum(PEOPLE.map((p) => p.months[m])));
export const TOTAL = sum(THIS_YEAR);
export const GROWTH = Math.round((TOTAL / sum(LAST_YEAR) - 1) * 100);
export const REGION_TOTALS = REGIONS.map((name, i) => {
  const team = PEOPLE.filter((p) => p.region === i);
  return { name, total: sum(team.map((p) => p.total)), target: sum(team.map((p) => p.target)) };
});

export const visits = (units: number) => (units * UNIT).toLocaleString("en-US");
export const percent = (a: number, b: number) => `${Math.round((a / b) * 100)}%`;
