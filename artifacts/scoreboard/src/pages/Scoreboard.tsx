import { useState, useRef, useEffect } from "react";
import schoolLogo from "@/school-logo.png";
import { ChevronDown, ChevronUp, Trophy, Plus, Minus, RotateCcw } from "lucide-react";

interface House {
  id: string;
  name: string;
  color: string;
  textColor: string;
  glowColor: string;
  borderColor: string;
  points: number;
}

const INITIAL_HOUSES: House[] = [
  {
    id: "anselm",
    name: "Anselm",
    color: "#7C3AED",
    textColor: "#C4B5FD",
    glowColor: "rgba(124, 58, 237, 0.5)",
    borderColor: "rgba(124, 58, 237, 0.6)",
    points: 0,
  },
  {
    id: "bancroft",
    name: "Bancroft",
    color: "#16A34A",
    textColor: "#86EFAC",
    glowColor: "rgba(22, 163, 74, 0.5)",
    borderColor: "rgba(22, 163, 74, 0.6)",
    points: 0,
  },
  {
    id: "cranmer",
    name: "Cranmer",
    color: "#EC4899",
    textColor: "#F9A8D4",
    glowColor: "rgba(236, 72, 153, 0.5)",
    borderColor: "rgba(236, 72, 153, 0.6)",
    points: 0,
  },
  {
    id: "grindal",
    name: "Grindal",
    color: "#EA580C",
    textColor: "#FDBA74",
    glowColor: "rgba(234, 88, 12, 0.5)",
    borderColor: "rgba(234, 88, 12, 0.6)",
    points: 0,
  },
];

const STORAGE_KEY = "scoreboard_data_v1";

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

const MEDAL_COLORS = ["#FFD700", "#C0C0C0", "#CD7F32"];
const MEDAL_LABELS = ["1st", "2nd", "3rd"];
const PODIUM_HEIGHTS = ["180px", "130px", "90px", "60px"];

export default function Scoreboard() {
  const [houses, setHouses] = useState<House[]>(INITIAL_HOUSES);
  const [headline, setHeadline] = useState("Inter-House Competition");
  const [academicYear, setAcademicYear] = useState("2025 / 2026");
  const [adminOpen, setAdminOpen] = useState(false);
  const [customAmount, setCustomAmount] = useState<Record<string, number>>({});
  const headlineRef = useRef<HTMLDivElement>(null);
  const yearRef = useRef<HTMLDivElement>(null);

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

  const maxPoints = Math.max(...houses.map((h) => h.points), 1);

  const podiumOrder = [ranked[1], ranked[0], ranked[2]].filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(135deg, #0f0a1e 0%, #1a0f2e 50%, #0f0a1e 100%)" }}>
      {/* Header */}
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
              className="h-14 w-14 object-contain drop-shadow-lg"
              style={{ filter: "drop-shadow(0 0 8px rgba(180, 120, 255, 0.6))" }}
            />
            <div
              ref={headlineRef}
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
            ref={yearRef}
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

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-8 flex flex-col gap-10">

        {/* Podium Section */}
        <section>
          <h2 className="text-center text-lg font-semibold mb-6" style={{ color: "rgba(200, 160, 255, 0.7)", letterSpacing: "0.15em", textTransform: "uppercase" }}>
            <Trophy className="inline-block mr-2 mb-1" size={18} />
            Standings
          </h2>

          {/* Podium Visual */}
          <div className="flex items-end justify-center gap-3 mb-8" style={{ minHeight: "260px" }}>
            {podiumOrder.map((house, idx) => {
              const rank = ranked.indexOf(house);
              const barHeight = PODIUM_HEIGHTS[rank] ?? "50px";
              const medalColor = MEDAL_COLORS[rank] ?? "#aaa";
              const isFirst = rank === 0;
              return (
                <div key={house.id} className="flex flex-col items-center gap-2" style={{ flex: isFirst ? "0 0 140px" : "0 0 110px" }}>
                  <div
                    className="text-sm font-bold"
                    style={{ color: house.textColor, textShadow: `0 0 10px ${house.glowColor}` }}
                  >
                    {house.name}
                  </div>
                  <div
                    className="text-lg font-black"
                    style={{ color: medalColor, textShadow: `0 0 12px ${medalColor}` }}
                  >
                    {MEDAL_LABELS[rank] ?? `${rank + 1}th`}
                  </div>
                  <div
                    className="w-full rounded-t-lg flex flex-col items-center justify-end pb-3 podium-bar"
                    style={{
                      height: barHeight,
                      background: `linear-gradient(180deg, ${house.color}cc 0%, ${house.color}66 100%)`,
                      border: `2px solid ${house.borderColor}`,
                      boxShadow: `0 0 20px ${house.glowColor}, inset 0 0 15px rgba(255,255,255,0.05)`,
                    }}
                  >
                    <span className="text-xl font-black" style={{ color: house.textColor }}>
                      {house.points}
                    </span>
                    <span className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>pts</span>
                  </div>
                </div>
              );
            })}
            {/* 4th place if exists */}
            {ranked[3] && (
              <div className="flex flex-col items-center gap-2" style={{ flex: "0 0 90px" }}>
                <div className="text-sm font-bold" style={{ color: ranked[3].textColor }}>
                  {ranked[3].name}
                </div>
                <div className="text-lg font-black" style={{ color: "#888" }}>4th</div>
                <div
                  className="w-full rounded-t-lg flex flex-col items-center justify-end pb-3 podium-bar"
                  style={{
                    height: PODIUM_HEIGHTS[3],
                    background: `linear-gradient(180deg, ${ranked[3].color}99 0%, ${ranked[3].color}44 100%)`,
                    border: `2px solid ${ranked[3].borderColor}`,
                    boxShadow: `0 0 15px ${ranked[3].glowColor}`,
                  }}
                >
                  <span className="text-xl font-black" style={{ color: ranked[3].textColor }}>
                    {ranked[3].points}
                  </span>
                  <span className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>pts</span>
                </div>
              </div>
            )}
          </div>

          {/* Score Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {ranked.map((house, rank) => (
              <div
                key={house.id}
                className="score-card rounded-2xl p-5 flex flex-col items-center gap-3"
                style={{
                  background: `linear-gradient(135deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)`,
                  border: `2px solid ${house.borderColor}`,
                  boxShadow: `0 0 30px ${house.glowColor}, inset 0 0 20px rgba(255,255,255,0.02)`,
                }}
              >
                <div className="flex items-center gap-2">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ background: house.color, boxShadow: `0 0 8px ${house.color}` }}
                  />
                  <span className="font-bold text-sm" style={{ color: house.textColor }}>
                    {house.name}
                  </span>
                  {rank === 0 && <Trophy size={14} style={{ color: MEDAL_COLORS[0] }} />}
                </div>
                <div
                  className="text-5xl font-black tabular-nums"
                  style={{
                    color: house.color,
                    textShadow: `0 0 25px ${house.glowColor}`,
                    letterSpacing: "-0.02em",
                  }}
                >
                  {house.points}
                </div>
                {/* Progress bar */}
                <div className="w-full h-1.5 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${(house.points / maxPoints) * 100}%`,
                      background: house.color,
                      boxShadow: `0 0 8px ${house.color}`,
                      transition: "width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)",
                    }}
                  />
                </div>
                <div className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>
                  #{rank + 1} place
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Admin Panel Toggle */}
        <section>
          <button
            onClick={() => setAdminOpen((v) => !v)}
            className="w-full flex items-center justify-between px-6 py-3 rounded-xl font-semibold text-sm transition-all"
            style={{
              background: adminOpen
                ? "rgba(100, 0, 160, 0.4)"
                : "rgba(100, 0, 160, 0.2)",
              border: "1px solid rgba(160, 80, 255, 0.3)",
              color: "rgba(200, 160, 255, 0.9)",
            }}
          >
            <span>Manage Points</span>
            {adminOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
          </button>

          {adminOpen && (
            <div
              className="mt-3 rounded-xl p-6 rise-up"
              style={{
                background: "rgba(20, 0, 40, 0.8)",
                border: "1px solid rgba(160, 80, 255, 0.25)",
                backdropFilter: "blur(20px)",
              }}
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-6">
                {houses.map((house) => (
                  <div
                    key={house.id}
                    className="rounded-xl p-4"
                    style={{
                      background: "rgba(255,255,255,0.03)",
                      border: `1px solid ${house.borderColor}`,
                    }}
                  >
                    <div className="flex items-center gap-2 mb-3">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ background: house.color }}
                      />
                      <span className="font-bold" style={{ color: house.textColor }}>
                        {house.name}
                      </span>
                      <span className="ml-auto font-black text-lg" style={{ color: house.color }}>
                        {house.points} pts
                      </span>
                    </div>

                    {/* Quick add/subtract */}
                    <div className="flex gap-2 mb-3">
                      {[1, 5, 10, 25].map((n) => (
                        <button
                          key={n}
                          onClick={() => adjustPoints(house.id, n)}
                          className="flex-1 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105 active:scale-95"
                          style={{
                            background: `${house.color}33`,
                            border: `1px solid ${house.borderColor}`,
                            color: house.textColor,
                          }}
                        >
                          +{n}
                        </button>
                      ))}
                    </div>

                    {/* Custom amount */}
                    <div className="flex gap-2">
                      <input
                        type="number"
                        min={0}
                        placeholder="Custom..."
                        value={customAmount[house.id] ?? ""}
                        onChange={(e) =>
                          setCustomAmount((prev) => ({ ...prev, [house.id]: Number(e.target.value) }))
                        }
                        className="flex-1 rounded-lg px-3 py-1.5 text-sm"
                        style={{
                          background: "rgba(255,255,255,0.06)",
                          border: "1px solid rgba(255,255,255,0.15)",
                          color: "white",
                          outline: "none",
                        }}
                      />
                      <button
                        onClick={() => {
                          adjustPoints(house.id, customAmount[house.id] ?? 0);
                          setCustomAmount((prev) => ({ ...prev, [house.id]: 0 }));
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105"
                        style={{
                          background: `${house.color}55`,
                          border: `1px solid ${house.borderColor}`,
                          color: house.textColor,
                        }}
                        title="Add custom points"
                      >
                        <Plus size={14} />
                      </button>
                      <button
                        onClick={() => {
                          adjustPoints(house.id, -(customAmount[house.id] ?? 0));
                          setCustomAmount((prev) => ({ ...prev, [house.id]: 0 }));
                        }}
                        className="px-3 py-1.5 rounded-lg text-xs font-bold transition-all hover:scale-105"
                        style={{
                          background: "rgba(255,50,50,0.2)",
                          border: "1px solid rgba(255,50,50,0.4)",
                          color: "#fca5a5",
                        }}
                        title="Subtract custom points"
                      >
                        <Minus size={14} />
                      </button>
                    </div>

                    {/* Direct set */}
                    <div className="mt-3 flex gap-2 items-center">
                      <span className="text-xs" style={{ color: "rgba(255,255,255,0.4)" }}>Set to:</span>
                      <input
                        type="number"
                        min={0}
                        placeholder="0"
                        className="flex-1 rounded-lg px-3 py-1 text-sm"
                        style={{
                          background: "rgba(255,255,255,0.06)",
                          border: "1px solid rgba(255,255,255,0.12)",
                          color: "white",
                          outline: "none",
                        }}
                        onBlur={(e) => {
                          const v = parseInt(e.target.value);
                          if (!isNaN(v)) {
                            setPoints(house.id, v);
                            e.target.value = "";
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            const v = parseInt((e.target as HTMLInputElement).value);
                            if (!isNaN(v)) {
                              setPoints(house.id, v);
                              (e.target as HTMLInputElement).value = "";
                            }
                          }
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end">
                <button
                  onClick={resetAll}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all hover:scale-105"
                  style={{
                    background: "rgba(255, 50, 50, 0.15)",
                    border: "1px solid rgba(255, 50, 50, 0.3)",
                    color: "#fca5a5",
                  }}
                >
                  <RotateCcw size={14} />
                  Reset All Scores
                </button>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer
        className="text-center py-4 text-xs"
        style={{
          borderTop: "1px solid rgba(160, 80, 255, 0.15)",
          color: "rgba(160, 120, 220, 0.5)",
        }}
      >
        Designed by Izach Tan
      </footer>
    </div>
  );
}
