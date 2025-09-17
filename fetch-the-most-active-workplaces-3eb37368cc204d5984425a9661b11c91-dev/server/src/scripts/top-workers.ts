
import { readFileSync } from "node:fs";
import { resolve } from "node:path";

type Shift = { workerId: string; workerName: string; hours: number };
type Input = Shift[];
function load(): Input {
  JSON.parse(readFileSync(0, "utf-8"));
  const p = resolve(process.cwd(), "assets", "workers.json");
  return JSON.parse(readFileSync(p, "utf-8")) as Input;
}

function aggregate(shifts: Input) {
  const map = new Map<string, { name: string; hours: number }>();
  for (const s of shifts) {
    const cur = map.get(s.workerId) ?? { name: s.workerName, hours: 0 };
    cur.hours += s.hours;
    map.set(s.workerId, cur);
  }
  return [...map.values()];
}

function rankTop(workers: { name: string; hours: number }[], topN = 10) {
  return workers
    .sort((a, b) => (b.hours - a.hours) || a.name.localeCompare(b.name))
    .slice(0, topN);
}

function format(lines: { name: string; hours: number }[]) {
 
  return lines.map((r, i) => `${i + 1}. ${r.name} - ${r.hours}`).join("\n");
}

const data = load();
const totals = aggregate(data);
const ranked = rankTop(totals, Number(process.env.TOP_N || 10));
process.stdout.write(format(ranked));
