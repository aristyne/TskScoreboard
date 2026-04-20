import { useState, useEffect } from "react";
import schoolLogo from "@assets/images1.png";
import { Settings, Trophy, Plus, Minus, RotateCcw, X } from "lucide-react";

interface House {
  id: string;
  name: string;
  color: string;
  points: number;
}

const INITIAL_HOUSES: House[] = [
  { id: "anselm",  name: "Anselm",  color: "#7C3AED", points: 0 },
  { id: "bancroft",name: "Bancroft",color: "#16A34A", points: 0 },
  { id: "cranmer", name: "Cranmer", color: "#EC4899", points: 0 },
  { id: "grindal", name: "Grindal", color: "#EA580C", points: 0 },
];

const STORAGE_KEY = "scoreboard_data_v2";

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function saveData(data: { houses: House[]; headline: string; academicYear: string }) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

const MEDAL_LABELS = ["1st", "2nd", "3rd", "4th"];

function getRank(house: House, allHouses: House[]): number {
  return allHouses.filter((h) => h.points > house.points).length;
}
const MAX_BAR = 200;
const MIN_BAR = 48;

function barHeight(points: number, maxPts: number): number {
  if (maxPts === 0) return MIN_BAR;
  return Math.round(MIN_BAR + (points / maxPts) * (MAX_BAR - MIN_BAR));
}

export default function Scoreboard() {
  const [houses, setHouses] = useState<House[]>(INITIAL_HOUSES);
  const [headline, setHeadline] = useState("Inter-House Competition");
  const [academicYear, setAcademicYear] = useState("2025 / 2026");
  const [adminOpen, setAdminOpen] = useState(false);

  useEffect(() => {
    const saved = loadData();
    if (saved) {
      if (saved.houses) {
        setHouses(saved.houses.map((s: Partial<House>, i: number) => ({
          ...INITIAL_HOUSES[i],
          points: s.points ?? 0,
        })));
      }
      if (saved.headline) setHeadline(saved.headline);
      if (saved.academicYear) setAcademicYear(saved.academicYear);
    }
  }, []);

  useEffect(() => {
    saveData({ houses, headline, academicYear });
  }, [houses, headline, academicYear]);

  const maxPoints = Math.max(...houses.map((h) => h.points), 1);

  function adjustPoints(id: string, delta: number) {
    setHouses((prev) =>
      prev.map((h) => (h.id === id ? { ...h, points: Math.max(0, h.points + delta) } : h))
    );
  }

  function setPoints(id: string, value: number) {
    setHouses((prev) =>
      prev.map((h) => (h.id === id ? { ...h, points: Math.max(0, value) } : h))
    );
  }

  function resetAll() {
    if (window.confirm("Reset all scores to 0?")) {
      setHouses((prev) => prev.map((h) => ({ ...h, points: 0 })));
    }
  }


  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Header — unchanged */}
      <header
        style={{
          background: "linear-gradient(135deg, #1a0030 0%, #2d004a 40%, #1a0030 100%)",
          borderBottom: "1px solid rgba(138, 43, 226, 0.4)",
          boxShadow: "0 4px 30px rgba(100, 0, 180, 0.3)",
        }}
        className="px-6 py-4"
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src={schoolLogo}
              alt="School Logo"
              className="h-14 w-14 object-contain rounded-tl-[10px] rounded-tr-[10px] rounded-br-[10px] rounded-bl-[10px]"
              style={{ filter: "drop-shadow(0 0 8px rgba(180, 120, 255, 0.6))" }}
            />
            <div
              contentEditable
              suppressContentEditableWarning
              onBlur={(e) => setHeadline(e.currentTarget.textContent || headline)}
              className="text-2xl md:text-3xl font-bold cursor-text select-text"
              style={{
                color: "#e0c8ff",
                textShadow: "0 0 20px rgba(160, 80, 255, 0.6)",
                letterSpacing: "0.02em",
                minWidth: "20px",
              }}
              title="Click to edit"
            >
              {headline}
            </div>
          </div>
          <div
            contentEditable
            suppressContentEditableWarning
            onBlur={(e) => setAcademicYear(e.currentTarget.textContent || academicYear)}
            className="text-sm md:text-base font-medium cursor-text select-text text-right whitespace-nowrap"
            style={{
              color: "rgba(200, 160, 255, 0.8)",
              border: "1px solid rgba(160, 80, 255, 0.3)",
              borderRadius: "8px",
              padding: "6px 14px",
              background: "rgba(100, 0, 160, 0.2)",
              minWidth: "20px",
            }}
            title="Click to edit"
          >
            {academicYear}
          </div>
        </div>
      </header>
      {/* Main */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-10 flex flex-col gap-10">

        {/* Podium */}
        <section>
          <h2
            className="text-center font-black uppercase mb-8 flex items-center justify-center gap-2"
            style={{ letterSpacing: "0.25em", fontSize: "0.7rem", color: "#7C3AED", opacity: 0.6 }}
          >
            <Trophy size={13} />
            Standings
          </h2>

          {/* Bars — proportional to points */}
          <div className="flex items-end justify-center gap-3 mb-10" style={{ minHeight: "260px" }}>
            {houses.map((house) => {
              const rank = getRank(house, houses);
              const isTied = house.points > 0 && houses.filter(h => h.points === house.points).length > 1;
              const h = barHeight(house.points, maxPoints);
              return (
                <div
                  key={house.id}
                  className="flex flex-col items-center"
                  style={{ width: 104 }}
                >
                  {/* Name above bar */}
                  <div className="mb-1 text-center">
                    <span
                      className="block font-extrabold tracking-wide"
                      style={{ color: house.color, fontSize: "0.85rem", letterSpacing: "0.04em" }}
                    >
                      {house.name.toUpperCase()}
                    </span>
                    {/* Rank badge */}
                    <span
                      className="inline-block text-xs font-bold px-2 py-0.5 rounded-full mt-0.5"
                      style={{ background: house.color + "22", color: house.color, letterSpacing: "0.06em" }}
                    >
                      {MEDAL_LABELS[rank] ?? `${rank + 1}th`}{isTied ? " =" : ""}
                    </span>
                  </div>
                  {/* Bar */}
                  <div
                    className="w-full rounded-t-lg flex flex-col items-center justify-end pb-3"
                    style={{
                      height: `${h}px`,
                      background: `linear-gradient(180deg, ${house.color}ff 0%, ${house.color}88 100%)`,
                      transition: "height 0.7s cubic-bezier(0.4,0,0.2,1)",
                      boxShadow: `0 -2px 12px ${house.color}44`,
                    }}
                  >
                    <span
                      className="font-black tabular-nums leading-none"
                      style={{ color: "#fff", fontSize: "1.2rem", textShadow: "0 1px 4px rgba(0,0,0,0.3)" }}
                    >
                      {house.points}
                    </span>
                    <span className="text-white/70 text-xs font-semibold tracking-widest uppercase">pts</span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Score cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {houses.map((house) => {
              const rank = getRank(house, houses);
              const isTied = house.points > 0 && houses.filter(h => h.points === house.points).length > 1;
              return (
              <div
                key={house.id}
                className="rounded-2xl p-5 flex flex-col items-center gap-3 border bg-white"
                style={{
                  borderColor: house.color + "33",
                  borderTopWidth: "4px",
                  borderTopColor: house.color,
                  boxShadow: `0 4px 20px ${house.color}18`,
                }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: house.color }} />
                  <span
                    className="font-extrabold tracking-widest uppercase text-xs"
                    style={{ color: house.color, letterSpacing: "0.1em" }}
                  >
                    {house.name}
                  </span>
                  {rank === 0 && house.points > 0 && <Trophy size={13} className="text-yellow-500" />}
                  {isTied && rank === 0 && <span className="text-xs font-bold text-yellow-500">=</span>}
                </div>
                <div
                  className="font-black tabular-nums leading-none"
                  style={{ color: house.color, fontSize: "3.5rem", letterSpacing: "-0.03em" }}
                >
                  {house.points}
                </div>
                {/* Progress bar */}
                <div className="w-full h-1.5 rounded-full" style={{ background: house.color + "20" }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(house.points / maxPoints) * 100}%`,
                      background: `linear-gradient(90deg, ${house.color}cc, ${house.color})`,
                      transition: "width 0.6s ease",
                    }}
                  />
                </div>
                <span
                  className="text-xs font-bold tracking-widest uppercase"
                  style={{ color: house.color + "88", letterSpacing: "0.12em" }}
                >
                  {MEDAL_LABELS[rank] ?? `${rank + 1}th`}{isTied ? " =" : ""}
                </span>
              </div>
              );
            })}
          </div>
        </section>
      </main>

      {/* Gear button row — sits in normal flow above footer */}
      <div className="flex justify-end px-6 py-3">
        <button
          onClick={() => setAdminOpen((v) => !v)}
          className="w-10 h-10 rounded-full flex items-center justify-center shadow-md transition-all hover:scale-110 active:scale-95"
          style={{
            background: "linear-gradient(135deg, #2d004a, #1a0030)",
            border: "1px solid rgba(160, 80, 255, 0.4)",
            color: "rgba(200, 160, 255, 0.9)",
          }}
          title="Manage Points"
        >
          <Settings size={17} style={{ transition: "transform 0.3s", transform: adminOpen ? "rotate(45deg)" : "rotate(0deg)" }} />
        </button>
      </div>

      {/* Centred modal — doesn't shift layout */}
      {adminOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/20 z-40"
            onClick={() => setAdminOpen(false)}
          />
          {/* Panel */}
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none">
            <div className="w-full max-w-lg rounded-2xl border border-gray-200 shadow-2xl bg-white overflow-hidden pointer-events-auto">
              <div className="flex items-center justify-between px-5 py-3 border-b border-gray-100 bg-gray-50">
                <span className="font-semibold text-sm text-gray-700">Manage Points</span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={resetAll}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded border border-red-200 text-red-500 text-xs font-medium hover:bg-red-50 transition-colors"
                  >
                    <RotateCcw size={12} />
                    Reset All
                  </button>
                  <button
                    onClick={() => setAdminOpen(false)}
                    className="p-1.5 rounded hover:bg-gray-200 text-gray-400 transition-colors"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              <div className="p-4 grid grid-cols-2 gap-4 max-h-[75vh] overflow-y-auto">
                {houses.map((house) => (
                  <div key={house.id} className="rounded-lg border bg-white p-3" style={{ borderColor: house.color + "44" }}>
                    {/* House name + score */}
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: house.color }} />
                      <span className="font-semibold text-sm text-gray-800">{house.name}</span>
                      <span className="ml-auto font-black text-sm" style={{ color: house.color }}>{house.points}</span>
                    </div>

                    {/* Stepper: − score + */}
                    <div className="flex items-center gap-2 mb-2">
                      <button
                        onClick={() => adjustPoints(house.id, -1)}
                        className="w-8 h-8 flex-shrink-0 rounded border flex items-center justify-center text-gray-500 hover:bg-gray-100 transition-colors"
                        style={{ borderColor: house.color + "44" }}
                      >
                        <Minus size={12} />
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={house.points}
                        onChange={(e) => { const v = parseInt(e.target.value); if (!isNaN(v)) setPoints(house.id, v); }}
                        className="flex-1 min-w-0 text-center rounded border border-gray-200 py-1 text-sm font-bold outline-none focus:border-gray-400"
                        style={{ color: house.color }}
                      />
                      <button
                        onClick={() => adjustPoints(house.id, 1)}
                        className="w-8 h-8 flex-shrink-0 rounded border flex items-center justify-center hover:opacity-80 transition-colors"
                        style={{ borderColor: house.color + "66", color: house.color, background: house.color + "15" }}
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    {/* Quick chips */}
                    <div className="flex gap-1">
                      {[5, 10, 25, 50].map((n) => (
                        <button
                          key={n}
                          onClick={() => adjustPoints(house.id, n)}
                          className="flex-1 py-1 rounded text-xs font-semibold border transition-colors hover:opacity-80"
                          style={{ borderColor: house.color + "55", color: house.color, background: house.color + "0f" }}
                        >
                          +{n}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Footer */}
      <footer
        className="py-4 text-xs text-center"
        style={{
          borderTop: "1px solid rgba(160, 80, 255, 0.15)",
          color: "rgba(160, 120, 220, 0.5)",
        }}
      >
        Made by Izach Tan
      </footer>
    </div>
  );
}
