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
const PODIUM_HEIGHTS = [180, 130, 90, 60];

export default function Scoreboard() {
  const [houses, setHouses] = useState<House[]>(INITIAL_HOUSES);
  const [headline, setHeadline] = useState("Inter-House Competition");
  const [academicYear, setAcademicYear] = useState("2025 / 2026");
  const [adminOpen, setAdminOpen] = useState(false);
  const [customAmount, setCustomAmount] = useState<Record<string, string>>({});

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

  const ranked = [...houses].sort((a, b) => b.points - a.points);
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

  const podiumOrder = [ranked[1], ranked[0], ranked[2]].filter(Boolean);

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
          <h2 className="text-center text-xs font-semibold tracking-widest uppercase text-gray-400 mb-8 flex items-center justify-center gap-2">
            <Trophy size={14} />
            Standings
          </h2>

          {/* Bars */}
          <div className="flex items-end justify-center gap-4 mb-10" style={{ minHeight: "220px" }}>
            {podiumOrder.map((house) => {
              const rank = ranked.indexOf(house);
              const height = PODIUM_HEIGHTS[rank] ?? 50;
              return (
                <div key={house.id} className="flex flex-col items-center gap-1" style={{ flex: rank === 0 ? "0 0 130px" : "0 0 100px" }}>
                  <span className="text-sm font-semibold text-gray-700">{house.name}</span>
                  <span className="text-xs font-bold text-gray-400">{MEDAL_LABELS[rank]}</span>
                  <div
                    className="w-full rounded-t flex flex-col items-center justify-end pb-3"
                    style={{
                      height: `${height}px`,
                      background: `linear-gradient(180deg, ${house.color}ff 0%, ${house.color}99 100%)`,
                      transition: "height 0.6s ease",
                    }}
                  >
                    <span className="text-white font-black text-lg">{house.points}</span>
                    <span className="text-white/60 text-xs">pts</span>
                  </div>
                </div>
              );
            })}
            {ranked[3] && (
              <div className="flex flex-col items-center gap-1" style={{ flex: "0 0 80px" }}>
                <span className="text-sm font-semibold text-gray-700">{ranked[3].name}</span>
                <span className="text-xs font-bold text-gray-400">4th</span>
                <div
                  className="w-full rounded-t flex flex-col items-center justify-end pb-3"
                  style={{
                    height: `${PODIUM_HEIGHTS[3]}px`,
                    background: `linear-gradient(180deg, ${ranked[3].color}ff 0%, ${ranked[3].color}99 100%)`,
                  }}
                >
                  <span className="text-white font-black text-lg">{ranked[3].points}</span>
                  <span className="text-white/60 text-xs">pts</span>
                </div>
              </div>
            )}
          </div>

          {/* Score cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {ranked.map((house, rank) => (
              <div
                key={house.id}
                className="rounded-xl p-5 flex flex-col items-center gap-3 border"
                style={{ borderColor: house.color + "55", borderTopWidth: "4px", borderTopColor: house.color }}
              >
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: house.color }} />
                  <span className="font-semibold text-sm text-gray-700">{house.name}</span>
                  {rank === 0 && <Trophy size={13} className="text-yellow-500" />}
                </div>
                <div
                  className="text-5xl font-black tabular-nums"
                  style={{ color: house.color, letterSpacing: "-0.02em" }}
                >
                  {house.points}
                </div>
                {/* Progress bar */}
                <div className="w-full h-1 rounded-full bg-gray-100">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(house.points / maxPoints) * 100}%`,
                      background: house.color,
                      transition: "width 0.5s ease",
                    }}
                  />
                </div>
                <div className="text-xs text-gray-400">#{rank + 1} place</div>
              </div>
            ))}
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
                  <div key={house.id} className="rounded-lg border bg-white p-4" style={{ borderColor: house.color + "44" }}>
                    <div className="flex items-center gap-2 mb-3">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ background: house.color }} />
                      <span className="font-semibold text-gray-800">{house.name}</span>
                      <span className="ml-auto font-black" style={{ color: house.color }}>{house.points} pts</span>
                    </div>

                    {/* Quick add */}
                    <div className="flex gap-1.5 mb-3">
                      {[1, 5, 10, 25].map((n) => (
                        <button
                          key={n}
                          onClick={() => adjustPoints(house.id, n)}
                          className="flex-1 py-1.5 rounded text-xs font-semibold border transition-colors hover:opacity-80"
                          style={{ borderColor: house.color + "66", color: house.color, background: house.color + "0f" }}
                        >
                          +{n}
                        </button>
                      ))}
                    </div>

                    {/* Custom amount */}
                    <div className="flex gap-2 mb-2">
                      <input
                        type="number"
                        min={0}
                        placeholder="Amount..."
                        value={customAmount[house.id] ?? ""}
                        onChange={(e) => setCustomAmount((prev) => ({ ...prev, [house.id]: e.target.value }))}
                        className="flex-1 rounded border border-gray-200 px-3 py-1.5 text-sm text-gray-800 outline-none focus:border-gray-400"
                      />
                      <button
                        onClick={() => {
                          const n = parseInt(customAmount[house.id] ?? "0");
                          if (!isNaN(n)) adjustPoints(house.id, n);
                          setCustomAmount((prev) => ({ ...prev, [house.id]: "" }));
                        }}
                        className="px-3 py-1.5 rounded border text-xs font-semibold transition-colors hover:opacity-80"
                        style={{ borderColor: house.color + "66", color: house.color, background: house.color + "0f" }}
                        title="Add"
                      >
                        <Plus size={13} />
                      </button>
                      <button
                        onClick={() => {
                          const n = parseInt(customAmount[house.id] ?? "0");
                          if (!isNaN(n)) adjustPoints(house.id, -n);
                          setCustomAmount((prev) => ({ ...prev, [house.id]: "" }));
                        }}
                        className="px-3 py-1.5 rounded border border-red-200 text-red-500 text-xs font-semibold hover:bg-red-50 transition-colors"
                        title="Subtract"
                      >
                        <Minus size={13} />
                      </button>
                    </div>

                    {/* Set directly */}
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-gray-400">Set to:</span>
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        className="flex-1 rounded border border-gray-200 px-3 py-1 text-sm text-gray-800 outline-none focus:border-gray-400"
                        onBlur={(e) => {
                          const v = parseInt(e.target.value);
                          if (!isNaN(v)) { setPoints(house.id, v); e.target.value = ""; }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            const v = parseInt((e.target as HTMLInputElement).value);
                            if (!isNaN(v)) { setPoints(house.id, v); (e.target as HTMLInputElement).value = ""; }
                          }
                        }}
                      />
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
