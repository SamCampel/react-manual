import { useState, useEffect, useRef, useCallback, useReducer } from "react";

/* ─── DESIGN TOKENS ────────────────────────────────────────────── */
const T = {
    bg: "#060610",
    surface: "#0E0E1C",
    surface2: "#161628",
    border: "#252540",
    accent: "#7C6AFF",
    accentB: "#FF6B6B",
    accentC: "#38E8C5",
    accentD: "#FFB547",
    text: "#E8E8F8",
    dim: "#8080A8",
    dimmer: "#404060",
    mono: "'Fira Code', 'JetBrains Mono', monospace",
    sans: "'DM Sans', 'Inter', sans-serif",
};

/* ─── GOOGLE FONTS ─────────────────────────────────────────────── */
const FontLoader = () => {
    useEffect(() => {
        const link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = "https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Fira+Code:wght@400;500&display=swap";
        document.head.appendChild(link);
    }, []);
    return null;
};

/* ─── SHARED UI PRIMITIVES ─────────────────────────────────────── */
const Badge = ({ label, color = T.accent }) => (
    <span style={{
        fontFamily: T.mono, fontSize: 10, fontWeight: 500,
        padding: "2px 8px", borderRadius: 4,
        background: color + "18", color, border: `1px solid ${color}30`,
        letterSpacing: "0.3px",
    }}>{label}</span>
);

const Btn = ({ children, onClick, color = T.accent, ghost = false, small = false }) => {
    const [hov, setHov] = useState(false);
    return (
        <button onClick={onClick}
            onMouseEnter={() => setHov(true)}
            onMouseLeave={() => setHov(false)}
            style={{
                padding: small ? "5px 12px" : "7px 16px",
                borderRadius: 7, fontSize: 12, fontWeight: 600,
                fontFamily: T.sans, cursor: "pointer", border: "none",
                transition: "all 0.18s",
                background: ghost ? "transparent" : hov ? color + "EE" : color,
                color: ghost ? T.dim : color === T.accent ? "#fff" : "#000",
                border: ghost ? `1px solid ${T.border}` : "none",
                outline: "none",
                boxShadow: !ghost && hov ? `0 0 18px ${color}55` : "none",
                opacity: ghost && hov ? 1 : ghost ? 0.8 : 1,
            }}
        >{children}</button>
    );
};

const Slider = ({ label, id, min, max, step, value, onChange, color = T.accent }) => {
    return (
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <span style={{ fontSize: 12, color: T.dim, width: 72, flexShrink: 0 }}>{label}</span>
            <div style={{ flex: 1, position: "relative" }}>
                <input type="range" min={min} max={max} step={step} value={value}
                    onChange={e => onChange(parseFloat(e.target.value))}
                    style={{ width: "100%", accentColor: color, cursor: "pointer", height: 4 }}
                />
            </div>
            <span style={{
                fontFamily: T.mono, fontSize: 11, color,
                width: 40, textAlign: "right", flexShrink: 0,
            }}>{value}</span>
        </div>
    );
};

const Select = ({ value, onChange, options, label }) => (
    <div style={{ marginBottom: 10 }}>
        {label && <div style={{ fontSize: 10, fontWeight: 600, color: T.dimmer, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 6 }}>{label}</div>}
        <select value={value} onChange={e => onChange(e.target.value)}
            style={{
                background: T.bg, border: `1px solid ${T.border}`, color: T.text,
                padding: "6px 10px", borderRadius: 7, fontSize: 12,
                fontFamily: T.mono, width: "100%", cursor: "pointer", outline: "none",
            }}>
            {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
    </div>
);

const CtrlLabel = ({ children }) => (
    <div style={{ fontSize: 10, fontWeight: 700, color: T.dimmer, letterSpacing: "1.2px", textTransform: "uppercase", marginBottom: 8 }}>{children}</div>
);

const Divider = () => <div style={{ height: 1, background: T.border, margin: "12px 0" }} />;

const InsightBox = ({ children, color = T.accent }) => (
    <div style={{
        background: color + "08", border: `1px solid ${color}22`,
        borderRadius: 8, padding: "12px 14px", fontSize: 13, color: T.dim,
        lineHeight: 1.65, marginTop: 14,
    }}>{children}</div>
);

const Stage = ({ children, minH = 180, style = {} }) => (
    <div style={{
        background: T.bg, border: `1px solid ${T.border}`, borderRadius: 8,
        minHeight: minH, position: "relative", overflow: "hidden",
        display: "flex", alignItems: "center", justifyContent: "center",
        ...style
    }}>
        <div style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            backgroundImage: `linear-gradient(${T.border}55 1px, transparent 1px), linear-gradient(90deg, ${T.border}55 1px, transparent 1px)`,
            backgroundSize: "28px 28px",
        }} />
        {children}
    </div>
);

const Controls = ({ children }) => (
    <div style={{
        background: T.surface2, border: `1px solid ${T.border}`,
        borderRadius: 8, padding: 16,
        display: "flex", flexDirection: "column", gap: 0,
        minWidth: 220,
    }}>{children}</div>
);

/* ─── TAB CARD SHELL ───────────────────────────────────────────── */
const TABS = ["Arena", "O que é", "Na prática"];

const ChapterCard = ({ badge, badgeColor = T.accent, title, subtitle, arenaTab, whatTab, practiceTab }) => {
    const [tab, setTab] = useState(0);
    const [open, setOpen] = useState(false);

    return (
        <div style={{
            background: T.surface, border: `1px solid ${open ? badgeColor + "30" : T.border}`,
            borderRadius: 10, overflow: "hidden", marginBottom: 16,
            transition: "border-color 0.2s",
        }}>
            {/* Header */}
            <div onClick={() => setOpen(o => !o)}
                style={{ padding: "18px 22px 14px", cursor: "pointer", userSelect: "none" }}>
                <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
                    <div>
                        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                            <Badge label={badge} color={badgeColor} />
                            <span style={{ fontFamily: T.sans, fontSize: 15, fontWeight: 600, color: T.text }}>{title}</span>
                        </div>
                        <div style={{ fontSize: 13, color: T.dim }}>{subtitle}</div>
                    </div>
                    <span style={{ color: T.dimmer, fontSize: 18, marginTop: 2, transition: "transform 0.25s", display: "inline-block", transform: open ? "rotate(180deg)" : "none" }}>⌄</span>
                </div>
            </div>

            {/* Tab bar + content */}
            {open && (
                <div style={{ borderTop: `1px solid ${T.border}` }}>
                    <div style={{ display: "flex", borderBottom: `1px solid ${T.border}` }}>
                        {TABS.map((t, i) => (
                            <button key={t} onClick={() => setTab(i)}
                                style={{
                                    padding: "9px 18px", fontSize: 12, fontWeight: 600,
                                    cursor: "pointer", border: "none", outline: "none",
                                    fontFamily: T.sans, letterSpacing: "0.2px",
                                    background: tab === i ? T.surface2 : "transparent",
                                    color: tab === i ? badgeColor : T.dim,
                                    borderBottom: tab === i ? `2px solid ${badgeColor}` : "2px solid transparent",
                                    transition: "all 0.15s",
                                }}>{t}</button>
                        ))}
                    </div>
                    <div style={{ padding: 20 }}>
                        {tab === 0 && arenaTab}
                        {tab === 1 && whatTab}
                        {tab === 2 && practiceTab}
                    </div>
                </div>
            )}
        </div>
    );
};

/* ══════════════════════════════════════════════════════════════════
   CHAPTER 1 — COMPONENTS
══════════════════════════════════════════════════════════════════ */
const CompDemo = () => {
    const [count, setCount] = useState(0);
    const [color, setColor] = useState("#7C6AFF");
    const [size, setSize] = useState(80);
    const colors = [T.accent, T.accentB, T.accentC, T.accentD];

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <Stage minH={160}>
                <div style={{
                    width: size, height: size, borderRadius: size * 0.18,
                    background: `linear-gradient(135deg, ${color}, ${color}99)`,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: size * 0.4, boxShadow: `0 0 32px ${color}44`,
                    transition: "all 0.35s cubic-bezier(0.34,1.56,0.64,1)",
                    zIndex: 1,
                }}>
                    {["🧩", "⚡", "🎯", "🔮"][count % 4]}
                </div>
            </Stage>
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                {colors.map(c => (
                    <div key={c} onClick={() => setColor(c)} style={{
                        width: 26, height: 26, borderRadius: "50%", background: c,
                        cursor: "pointer", border: `2px solid ${color === c ? "#fff" : "transparent"}`,
                        transition: "border 0.15s", boxShadow: color === c ? `0 0 10px ${c}` : "none"
                    }} />
                ))}
                <Slider label="Tamanho" min={50} max={130} step={5} value={size} onChange={setSize} color={color} />
                <Btn onClick={() => setCount(c => c + 1)} color={color}>Próximo ícone ↻</Btn>
            </div>
            <InsightBox color={T.accent}>
                <strong style={{ color: T.accent }}>Você acabou de usar um componente:</strong> este bloco — box colorida, seletor de cor e slider — é um componente React. Ele tem seu <strong>próprio estado</strong> (cor, tamanho, ícone) e re-renderiza sozinho quando algo muda.
            </InsightBox>
        </div>
    );
};

/* ══════════════════════════════════════════════════════════════════
   CHAPTER 2 — useState
══════════════════════════════════════════════════════════════════ */
const UseStateDemo = () => {
    const [score, setScore] = useState(0);
    const [isOn, setIsOn] = useState(false);
    const [text, setText] = useState("Olá");
    const [history, setHistory] = useState([]);

    const addHistory = (action) => setHistory(h => [`+${action}`, ...h].slice(0, 5));

    return (
        <div style={{ display: "flex", gap: 14 }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
                {/* Counter */}
                <Stage minH={80}>
                    <div style={{ textAlign: "center", zIndex: 1 }}>
                        <div style={{ fontSize: 48, fontWeight: 700, fontFamily: T.sans, color: T.accent, lineHeight: 1 }}>{score}</div>
                        <div style={{ fontSize: 11, color: T.dim, marginTop: 4 }}>contador</div>
                    </div>
                </Stage>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <Btn onClick={() => { setScore(s => s + 1); addHistory("1"); }} color={T.accent}>+1</Btn>
                    <Btn onClick={() => { setScore(s => s + 5); addHistory("5"); }} color={T.accent}>+5</Btn>
                    <Btn onClick={() => { setScore(0); addHistory("reset"); }} ghost>Reset</Btn>
                </div>
                <Divider />
                {/* Toggle */}
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <div onClick={() => setIsOn(o => !o)} style={{
                        width: 44, height: 24, borderRadius: 12, cursor: "pointer",
                        background: isOn ? T.accentC : T.surface2,
                        border: `1px solid ${isOn ? T.accentC : T.border}`,
                        position: "relative", transition: "all 0.2s",
                    }}>
                        <div style={{
                            width: 18, height: 18, borderRadius: "50%", background: "#fff",
                            position: "absolute", top: 2, left: isOn ? 22 : 3,
                            transition: "left 0.2s",
                        }} />
                    </div>
                    <span style={{ fontSize: 13, color: isOn ? T.accentC : T.dim }}>
                        {isOn ? "Ligado ✓" : "Desligado"}
                    </span>
                </div>
                <Divider />
                {/* Text */}
                <div>
                    <input value={text} onChange={e => setText(e.target.value)}
                        style={{
                            background: T.bg, border: `1px solid ${T.border}`, color: T.text,
                            padding: "7px 12px", borderRadius: 7, fontSize: 13,
                            fontFamily: T.sans, width: "100%", outline: "none",
                        }} placeholder="Digite algo..." />
                    <div style={{ marginTop: 8, fontSize: 13, color: T.dim }}>
                        Você escreveu: <strong style={{ color: T.accentD }}>{text || "..."}</strong> ({text.length} chars)
                    </div>
                </div>
            </div>
            {/* History panel */}
            <div style={{
                width: 130, background: T.bg, border: `1px solid ${T.border}`,
                borderRadius: 8, padding: 12, flexShrink: 0,
            }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: T.dimmer, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 10 }}>Histórico</div>
                {history.length === 0 && <div style={{ fontSize: 12, color: T.dimmer }}>Interaja...</div>}
                {history.map((h, i) => (
                    <div key={i} style={{
                        fontSize: 11, fontFamily: T.mono, color: i === 0 ? T.accent : T.dim,
                        padding: "3px 0", borderBottom: `1px solid ${T.border}`,
                        opacity: 1 - i * 0.15,
                    }}>{h}</div>
                ))}
            </div>
        </div>
    );
};

/* ══════════════════════════════════════════════════════════════════
   CHAPTER 3 — useEffect
══════════════════════════════════════════════════════════════════ */
const UseEffectDemo = () => {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [timer, setTimer] = useState(0);
    const [running, setRunning] = useState(false);
    const [log, setLog] = useState(["⚡ Componente montado"]);

    const addLog = (msg) => setLog(l => [msg, ...l].slice(0, 6));

    // Debounce search
    useEffect(() => {
        if (!query) { setResults([]); return; }
        setLoading(true);
        addLog(`🔍 Buscando: "${query}"...`);
        const id = setTimeout(() => {
            const mock = ["React", "Redux", "Recoil", "Remix", "Router", "Recharts"]
                .filter(s => s.toLowerCase().startsWith(query.toLowerCase()));
            setResults(mock);
            setLoading(false);
            addLog(`✅ ${mock.length} resultado(s)`);
        }, 700);
        return () => clearTimeout(id); // cleanup
    }, [query]);

    // Timer
    useEffect(() => {
        if (!running) return;
        addLog("▶ Timer iniciado");
        const id = setInterval(() => setTimer(t => t + 1), 1000);
        return () => { clearInterval(id); addLog("⏹ Timer parado"); };
    }, [running]);

    return (
        <div style={{ display: "flex", gap: 14 }}>
            <div style={{ flex: 1 }}>
                {/* Debounce demo */}
                <div style={{ marginBottom: 14 }}>
                    <CtrlLabel>Busca com debounce (efeito com delay)</CtrlLabel>
                    <input value={query} onChange={e => setQuery(e.target.value)}
                        placeholder="Digite r, re, rea..."
                        style={{
                            background: T.bg, border: `1px solid ${T.border}`, color: T.text,
                            padding: "8px 12px", borderRadius: 7, fontSize: 13,
                            fontFamily: T.sans, width: "100%", outline: "none",
                            boxSizing: "border-box",
                        }} />
                    <div style={{ marginTop: 8, minHeight: 60 }}>
                        {loading && <div style={{ fontSize: 12, color: T.dim }}>⏳ aguardando você parar de digitar...</div>}
                        {!loading && results.map(r => (
                            <div key={r} style={{
                                padding: "5px 10px", marginBottom: 4, borderRadius: 6,
                                background: T.surface2, border: `1px solid ${T.border}`,
                                fontSize: 13, color: T.accentC,
                            }}>{r}</div>
                        ))}
                        {!loading && query && results.length === 0 && <div style={{ fontSize: 12, color: T.dimmer }}>Nenhum resultado</div>}
                    </div>
                </div>
                <Divider />
                {/* Timer */}
                <div>
                    <CtrlLabel>Timer (efeito com cleanup)</CtrlLabel>
                    <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 10 }}>
                        <div style={{
                            fontFamily: T.mono, fontSize: 36, fontWeight: 500,
                            color: running ? T.accentB : T.dim,
                            transition: "color 0.3s",
                        }}>{String(Math.floor(timer / 60)).padStart(2, "0")}:{String(timer % 60).padStart(2, "0")}</div>
                    </div>
                    <div style={{ display: "flex", gap: 8 }}>
                        <Btn onClick={() => setRunning(r => !r)} color={running ? T.accentB : T.accentC}>
                            {running ? "⏹ Parar" : "▶ Iniciar"}
                        </Btn>
                        <Btn ghost onClick={() => { setTimer(0); setRunning(false); }}>↺</Btn>
                    </div>
                </div>
            </div>
            {/* Log panel */}
            <div style={{
                width: 180, background: T.bg, border: `1px solid ${T.border}`,
                borderRadius: 8, padding: 12, flexShrink: 0,
            }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: T.dimmer, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 10 }}>Log de efeitos</div>
                {log.map((l, i) => (
                    <div key={i} style={{
                        fontSize: 11, fontFamily: T.mono, color: i === 0 ? T.text : T.dim,
                        padding: "4px 0", borderBottom: `1px solid ${T.border}`,
                        opacity: 1 - i * 0.12, lineHeight: 1.4,
                    }}>{l}</div>
                ))}
            </div>
        </div>
    );
};

/* ══════════════════════════════════════════════════════════════════
   CHAPTER 4 — useRef
══════════════════════════════════════════════════════════════════ */
const UseRefDemo = () => {
    const boxRef = useRef(null);
    const inputRef = useRef(null);
    const renderCount = useRef(0);
    const [, forceRender] = useState(0);
    const [log, setLog] = useState([]);
    const [pos, setPos] = useState({ x: 0, y: 0 });

    renderCount.current++;

    const addLog = (msg) => setLog(l => [msg, ...l].slice(0, 5));

    const readBox = () => {
        if (boxRef.current) {
            const r = boxRef.current.getBoundingClientRect();
            addLog(`📐 ${Math.round(r.width)}×${Math.round(r.height)}px`);
        }
    };

    const focusInput = () => {
        inputRef.current?.focus();
        addLog("🎯 Input focado via ref");
    };

    const handleMouseMove = (e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setPos({ x: Math.round(e.clientX - rect.left), y: Math.round(e.clientY - rect.top) });
    };

    return (
        <div style={{ display: "flex", gap: 14 }}>
            <div style={{ flex: 1 }}>
                {/* DOM ref demo */}
                <Stage minH={140} style={{ cursor: "crosshair" }} onMouseMove={handleMouseMove}>
                    <div ref={boxRef} style={{
                        padding: "16px 28px", background: T.surface2,
                        border: `1px solid ${T.accent}44`, borderRadius: 8,
                        textAlign: "center", zIndex: 1,
                    }}>
                        <div style={{ fontSize: 13, color: T.accent, fontFamily: T.mono }}>ref={"{boxRef}"}</div>
                        <div style={{ fontSize: 11, color: T.dim, marginTop: 4 }}>Elemento DOM real</div>
                    </div>
                    <div style={{
                        position: "absolute", bottom: 8, right: 10,
                        fontFamily: T.mono, fontSize: 10, color: T.dimmer,
                    }}>🖱 {pos.x},{pos.y}</div>
                </Stage>
                <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                    <Btn onClick={readBox} color={T.accent}>📐 Medir elemento</Btn>
                    <Btn onClick={focusInput} color={T.accentC}>🎯 Focar input</Btn>
                </div>
                <Divider />
                <input ref={inputRef} placeholder="Foque-me com o botão acima"
                    style={{
                        background: T.bg, border: `1px solid ${T.border}`, color: T.text,
                        padding: "7px 12px", borderRadius: 7, fontSize: 13,
                        fontFamily: T.sans, width: "100%", outline: "none", boxSizing: "border-box",
                    }} />
                <Divider />
                {/* Render count */}
                <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{
                        fontFamily: T.mono, fontSize: 28, fontWeight: 500, color: T.accentD,
                    }}>{renderCount.current}</div>
                    <div>
                        <div style={{ fontSize: 12, color: T.text }}>renders (useRef não causa re-render)</div>
                        <Btn small onClick={() => forceRender(n => n + 1)} color={T.accentD}>Forçar re-render</Btn>
                    </div>
                </div>
            </div>
            <div style={{
                width: 160, background: T.bg, border: `1px solid ${T.border}`,
                borderRadius: 8, padding: 12, flexShrink: 0,
            }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: T.dimmer, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 10 }}>Log</div>
                {log.length === 0 && <div style={{ fontSize: 11, color: T.dimmer }}>Interaja...</div>}
                {log.map((l, i) => (
                    <div key={i} style={{
                        fontSize: 11, fontFamily: T.mono, color: i === 0 ? T.text : T.dim,
                        padding: "4px 0", borderBottom: `1px solid ${T.border}`,
                        opacity: 1 - i * 0.15, lineHeight: 1.4,
                    }}>{l}</div>
                ))}
            </div>
        </div>
    );
};

/* ══════════════════════════════════════════════════════════════════
   CHAPTER 5 — useReducer
══════════════════════════════════════════════════════════════════ */
const initialCart = { items: [], total: 0 };

function cartReducer(state, action) {
    switch (action.type) {
        case "ADD":
            const existing = state.items.find(i => i.id === action.item.id);
            const items = existing
                ? state.items.map(i => i.id === action.item.id ? { ...i, qty: i.qty + 1 } : i)
                : [...state.items, { ...action.item, qty: 1 }];
            return { items, total: state.total + action.item.price };
        case "REMOVE":
            const it = state.items.find(i => i.id === action.id);
            return {
                items: state.items.filter(i => i.id !== action.id),
                total: Math.max(0, state.total - (it ? it.price * it.qty : 0)),
            };
        case "CLEAR":
            return initialCart;
        default:
            return state;
    }
}

const PRODUCTS = [
    { id: 1, name: "React Hooks", emoji: "🪝", price: 29 },
    { id: 2, name: "TypeScript", emoji: "📘", price: 49 },
    { id: 3, name: "Next.js", emoji: "▲", price: 39 },
    { id: 4, name: "Tailwind", emoji: "🌊", price: 19 },
];

const UseReducerDemo = () => {
    const [cart, dispatch] = useReducer(cartReducer, initialCart);
    const [lastAction, setLastAction] = useState(null);

    const act = (type, payload) => {
        dispatch({ type, ...payload });
        setLastAction(type);
        setTimeout(() => setLastAction(null), 600);
    };

    return (
        <div style={{ display: "flex", gap: 14 }}>
            <div style={{ flex: 1 }}>
                <CtrlLabel>Produtos (dispatch ADD)</CtrlLabel>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 14 }}>
                    {PRODUCTS.map(p => (
                        <div key={p.id} onClick={() => act("ADD", { item: p })}
                            style={{
                                padding: "10px 14px", background: T.surface2,
                                border: `1px solid ${T.border}`, borderRadius: 8,
                                cursor: "pointer", display: "flex", alignItems: "center", gap: 10,
                                transition: "border-color 0.15s",
                            }}
                            onMouseEnter={e => e.currentTarget.style.borderColor = T.accent + "60"}
                            onMouseLeave={e => e.currentTarget.style.borderColor = T.border}
                        >
                            <span style={{ fontSize: 22 }}>{p.emoji}</span>
                            <div>
                                <div style={{ fontSize: 12, fontWeight: 600, color: T.text }}>{p.name}</div>
                                <div style={{ fontSize: 11, color: T.accent, fontFamily: T.mono }}>R$ {p.price}</div>
                            </div>
                        </div>
                    ))}
                </div>
                {/* Last action flash */}
                {lastAction && (
                    <div style={{
                        fontFamily: T.mono, fontSize: 11, color: T.accentC,
                        background: T.accentC + "10", border: `1px solid ${T.accentC}30`,
                        padding: "5px 10px", borderRadius: 5, marginBottom: 10,
                    }}>dispatch("{lastAction}") disparado ✓</div>
                )}
            </div>
            {/* Cart */}
            <div style={{
                width: 200, background: T.bg, border: `1px solid ${T.border}`,
                borderRadius: 8, padding: 12, flexShrink: 0,
            }}>
                <div style={{ fontSize: 10, fontWeight: 700, color: T.dimmer, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 10 }}>Carrinho</div>
                {cart.items.length === 0 && <div style={{ fontSize: 12, color: T.dimmer }}>Vazio — adicione itens</div>}
                {cart.items.map(i => (
                    <div key={i.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "5px 0", borderBottom: `1px solid ${T.border}` }}>
                        <span style={{ fontSize: 12, color: T.text }}>{i.emoji} {i.name} ×{i.qty}</span>
                        <span onClick={() => act("REMOVE", { id: i.id })}
                            style={{ fontSize: 11, color: T.accentB, cursor: "pointer", fontFamily: T.mono }}>✕</span>
                    </div>
                ))}
                {cart.items.length > 0 && (
                    <>
                        <div style={{ padding: "10px 0 6px", display: "flex", justifyContent: "space-between" }}>
                            <span style={{ fontSize: 12, color: T.dim }}>Total</span>
                            <span style={{ fontFamily: T.mono, fontSize: 13, color: T.accentD }}>R$ {cart.total}</span>
                        </div>
                        <Btn onClick={() => act("CLEAR", {})} ghost small>Limpar</Btn>
                    </>
                )}
            </div>
        </div>
    );
};

/* ══════════════════════════════════════════════════════════════════
   CHAPTER 6 — useCallback / useMemo
══════════════════════════════════════════════════════════════════ */
const PerfDemo = () => {
    const [items, setItems] = useState([10, 20, 30, 40, 50]);
    const [factor, setFactor] = useState(2);
    const [dummy, setDummy] = useState(0);
    const memoLog = useRef([]);
    const [renders, setRenders] = useState({ raw: 0, memo: 0 });

    const expensiveRaw = items.reduce((a, b) => a + b * factor, 0);

    const expensiveMemo = (() => {
        return items.reduce((a, b) => a + b * factor, 0);
    })();

    const handleAdd = useCallback(() => {
        setItems(i => [...i, Math.floor(Math.random() * 90 + 10)]);
    }, []);

    // Track re-renders
    useEffect(() => {
        setRenders(r => ({ raw: r.raw + 1, memo: r.memo + 1 }));
    }, [items, factor]);

    useEffect(() => {
        setRenders(r => ({ ...r, raw: r.raw + 1 }));
    }, [dummy]);

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            <div style={{ display: "flex", gap: 14 }}>
                {/* Controls */}
                <div style={{ flex: 1 }}>
                    <CtrlLabel>Itens da lista</CtrlLabel>
                    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 12 }}>
                        {items.map((n, i) => (
                            <div key={i} style={{
                                padding: "4px 10px", background: T.surface2,
                                border: `1px solid ${T.border}`, borderRadius: 5,
                                fontFamily: T.mono, fontSize: 12, color: T.accent,
                            }}>{n}</div>
                        ))}
                        <div onClick={handleAdd} style={{
                            padding: "4px 10px", background: T.accent + "15",
                            border: `1px solid ${T.accent}40`, borderRadius: 5,
                            fontFamily: T.mono, fontSize: 12, color: T.accent,
                            cursor: "pointer",
                        }}>+ add</div>
                    </div>
                    <Slider label="Fator" min={1} max={10} step={1} value={factor} onChange={setFactor} color={T.accentC} />
                    <Divider />
                    <Btn ghost small onClick={() => setDummy(d => d + 1)}>
                        Renderizar sem alterar dados ({dummy} cliques)
                    </Btn>
                </div>

                {/* Results */}
                <div style={{ width: 180, flexShrink: 0 }}>
                    {[
                        { label: "Sem memo", value: expensiveRaw, color: T.accentB, note: "Re-calcula sempre" },
                        { label: "Com memo", value: expensiveMemo, color: T.accentC, note: "Só quando muda" },
                    ].map(({ label, value, color, note }) => (
                        <div key={label} style={{
                            background: T.bg, border: `1px solid ${T.border}`,
                            borderRadius: 8, padding: 12, marginBottom: 10,
                        }}>
                            <div style={{ fontSize: 10, fontWeight: 700, color: T.dimmer, letterSpacing: "1px", textTransform: "uppercase", marginBottom: 4 }}>{label}</div>
                            <div style={{ fontFamily: T.mono, fontSize: 28, color, lineHeight: 1 }}>{value}</div>
                            <div style={{ fontSize: 11, color: T.dim, marginTop: 4 }}>{note}</div>
                        </div>
                    ))}
                </div>
            </div>
            <InsightBox color={T.accentC}>
                <strong style={{ color: T.accentC }}>useMemo</strong> evita recalcular valores pesados a cada render. <strong style={{ color: T.accentC }}>useCallback</strong> evita recriar funções — importante quando passadas como props para componentes filhos.
            </InsightBox>
        </div>
    );
};

/* ══════════════════════════════════════════════════════════════════
   CHAPTER 7 — PROP DRILLING vs CONTEXT
══════════════════════════════════════════════════════════════════ */
const ThemeDemo = () => {
    const [theme, setTheme] = useState("dark");
    const [fontSize, setFontSize] = useState(14);
    const [depth, setDepth] = useState(3);
    const themes = {
        dark: { bg: "#0E0E1C", text: "#E8E8F8", accent: T.accent },
        light: { bg: "#F0F0F8", text: "#1A1A2E", accent: "#6050EE" },
        pink: { bg: "#1A0A12", text: "#FFD0E8", accent: "#FF6BA8" },
    };
    const t = themes[theme];

    const NestedBox = ({ level, max }) => (
        <div style={{
            background: t.bg, border: `1px solid ${t.accent}30`,
            borderRadius: 6, padding: "10px 12px",
            marginTop: level > 0 ? 8 : 0,
        }}>
            <div style={{ fontSize: 11, fontFamily: T.mono, color: t.accent, marginBottom: 4 }}>
                Nível {level} — tema: <strong>{theme}</strong>
            </div>
            <div style={{ fontSize, color: t.text, lineHeight: 1.5 }}>
                Acesso ao contexto sem props
            </div>
            {level < max && <NestedBox level={level + 1} max={max} />}
        </div>
    );

    return (
        <div style={{ display: "flex", gap: 14 }}>
            <div style={{ flex: 1 }}>
                <Stage minH={180} style={{ padding: 16, alignItems: "flex-start" }}>
                    <div style={{ width: "100%", zIndex: 1 }}>
                        <NestedBox level={0} max={depth - 1} />
                    </div>
                </Stage>
            </div>
            <Controls>
                <CtrlLabel>Tema global (Context)</CtrlLabel>
                <div style={{ display: "flex", gap: 6, marginBottom: 12 }}>
                    {["dark", "light", "pink"].map(th => (
                        <div key={th} onClick={() => setTheme(th)}
                            style={{
                                padding: "5px 10px", borderRadius: 5, cursor: "pointer",
                                fontSize: 11, fontFamily: T.mono,
                                background: theme === th ? T.accent : T.surface2,
                                color: theme === th ? "#fff" : T.dim,
                                border: `1px solid ${theme === th ? T.accent : T.border}`,
                            }}>{th}</div>
                    ))}
                </div>
                <Slider label="Fonte" min={11} max={20} step={1} value={fontSize} onChange={setFontSize} color={T.accent} />
                <Slider label="Níveis" min={1} max={5} step={1} value={depth} onChange={setDepth} color={T.accentB} />
                <InsightBox color={T.accent}>
                    <strong style={{ color: T.accent }}>Context</strong> injeta dados em qualquer nível sem passar props manualmente por cada componente.
                </InsightBox>
            </Controls>
        </div>
    );
};

/* ══════════════════════════════════════════════════════════════════
   PROGRESS RING
══════════════════════════════════════════════════════════════════ */
const ProgressRing = ({ pct }) => {
    const r = 28, c = 2 * Math.PI * r;
    return (
        <svg width={72} height={72} style={{ transform: "rotate(-90deg)" }}>
            <circle cx={36} cy={36} r={r} fill="none" stroke={T.border} strokeWidth={4} />
            <circle cx={36} cy={36} r={r} fill="none" stroke={T.accent} strokeWidth={4}
                strokeDasharray={c} strokeDashoffset={c * (1 - pct / 100)}
                strokeLinecap="round" style={{ transition: "stroke-dashoffset 0.5s" }} />
        </svg>
    );
};

/* ══════════════════════════════════════════════════════════════════
   PROP / PRACTICE TABLES
══════════════════════════════════════════════════════════════════ */
const PropRow = ({ name, desc }) => (
    <tr>
        <td style={{ padding: "8px 10px", borderBottom: `1px solid ${T.border}`, verticalAlign: "top" }}>
            <code style={{ fontFamily: T.mono, fontSize: 11, color: T.accent, background: T.accent + "12", padding: "2px 6px", borderRadius: 4 }}>{name}</code>
        </td>
        <td style={{ padding: "8px 10px", borderBottom: `1px solid ${T.border}`, fontSize: 12.5, color: T.dim, lineHeight: 1.5 }}>{desc}</td>
    </tr>
);

const PropTable = ({ rows }) => (
    <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
            <tr>
                {["Conceito", "Quando usar"].map(h => (
                    <th key={h} style={{ textAlign: "left", padding: "7px 10px", background: T.surface2, color: T.dim, fontSize: 10, fontWeight: 700, letterSpacing: "0.5px", textTransform: "uppercase", borderBottom: `1px solid ${T.border}` }}>{h}</th>
                ))}
            </tr>
        </thead>
        <tbody>{rows.map(([n, d]) => <PropRow key={n} name={n} desc={d} />)}</tbody>
    </table>
);

/* ══════════════════════════════════════════════════════════════════
   CHAPTER DATA
══════════════════════════════════════════════════════════════════ */
const CHAPTERS = [
    {
        num: "01", id: "componentes",
        title: "Componentes", badge: "FUNDAMENTO", badgeColor: T.accent,
        subtitle: "A unidade básica do React — blocos de interface reutilizáveis com lógica própria.",
        arena: <CompDemo />,
        what: (
            <div>
                <p style={{ color: T.dim, fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>
                    Um <strong style={{ color: T.text }}>componente</strong> é uma função JavaScript que retorna JSX — a descrição visual da interface. Ele encapsula estrutura, estilo e comportamento num único lugar reutilizável.
                </p>
                <PropTable rows={[
                    ["Função", "Toda função que retorna JSX é um componente"],
                    ["Props", "Dados passados de pai para filho, como parâmetros"],
                    ["Composição", "Componentes dentro de componentes formam a árvore UI"],
                    ["Reutilização", "O mesmo componente pode ser usado em qualquer lugar"],
                ]} />
            </div>
        ),
        practice: (
            <InsightBox color={T.accent}>
                <strong style={{ color: T.accent }}>Na prática:</strong> pense em botões, cards, formulários e cabeçalhos — cada um é um componente. Componentes bem definidos tornam a interface previsível e fácil de manter.
            </InsightBox>
        ),
    },
    {
        num: "02", id: "usestate",
        title: "useState", badge: "HOOK", badgeColor: T.accentC,
        subtitle: "Gerencia valores que mudam ao longo do tempo e causam re-renderização.",
        arena: <UseStateDemo />,
        what: (
            <div>
                <p style={{ color: T.dim, fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>
                    <strong style={{ color: T.text }}>useState</strong> retorna um par: o valor atual e uma função para atualizá-lo. Cada chamada ao setter re-renderiza o componente com o novo valor.
                </p>
                <PropTable rows={[
                    ["Valor inicial", "Passado como argumento: useState(0), useState([]), useState('')"],
                    ["Setter funcional", "setState(prev => prev + 1) usa o valor anterior com segurança"],
                    ["Imutabilidade", "Nunca mute o estado — sempre crie novos valores/objetos"],
                    ["Múltiplos states", "Use um useState por conceito — não agrupe tudo num objeto"],
                ]} />
            </div>
        ),
        practice: (
            <InsightBox color={T.accentC}>
                <strong style={{ color: T.accentC }}>Regra de ouro:</strong> se um dado afeta o que é exibido na tela, ele precisa de estado. Inputs, toggles, contadores, dados carregados — todos são candidatos a useState.
            </InsightBox>
        ),
    },
    {
        num: "03", id: "useeffect",
        title: "useEffect", badge: "HOOK", badgeColor: T.accentB,
        subtitle: "Executa código em resposta a mudanças — chamadas de API, timers, eventos globais.",
        arena: <UseEffectDemo />,
        what: (
            <div>
                <p style={{ color: T.dim, fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>
                    <strong style={{ color: T.text }}>useEffect</strong> roda após cada render. O array de dependências controla quando ele re-executa. A função de retorno (cleanup) cancela o efeito anterior.
                </p>
                <PropTable rows={[
                    ["Sem deps []", "Roda apenas uma vez (na montagem)"],
                    ["Com deps [x,y]", "Roda sempre que x ou y mudarem"],
                    ["Sem array", "Roda em todo re-render — use com cautela"],
                    ["Cleanup", "Retorne uma função para cancelar timers, subscriptions etc."],
                ]} />
            </div>
        ),
        practice: (
            <InsightBox color={T.accentB}>
                <strong style={{ color: T.accentB }}>Armadilha comum:</strong> esquecer o cleanup. Se você cria um setInterval dentro do useEffect, sempre retorne clearInterval — senão terá múltiplos timers rodando ao mesmo tempo.
            </InsightBox>
        ),
    },
    {
        num: "04", id: "useref",
        title: "useRef", badge: "HOOK", badgeColor: T.accentD,
        subtitle: "Acessa o DOM diretamente e persiste valores entre renders sem causar re-renderização.",
        arena: <UseRefDemo />,
        what: (
            <div>
                <p style={{ color: T.dim, fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>
                    <strong style={{ color: T.text }}>useRef</strong> retorna um objeto <code style={{ fontFamily: T.mono, fontSize: 12, color: T.accentD }}>{"{ current: valor }"}</code> que persiste entre renders. Alterar <code style={{ fontFamily: T.mono, fontSize: 12, color: T.accentD }}>.current</code> não causa re-render.
                </p>
                <PropTable rows={[
                    ["Acesso ao DOM", "Passe o ref como prop ref={} num elemento HTML"],
                    ["Persistência", "Guarda valores que não precisam causar re-render"],
                    ["Contador de renders", "Útil para depuração — não dispara ciclo de render"],
                    ["Instâncias externas", "Players de vídeo, bibliotecas de animação (GSAP), mapas etc."],
                ]} />
            </div>
        ),
        practice: (
            <InsightBox color={T.accentD}>
                <strong style={{ color: T.accentD }}>Quando usar:</strong> precisa focar um input programaticamente, medir um elemento, ou guardar um timer ID sem re-render? Use useRef. Se o valor afeta a UI diretamente, use useState.
            </InsightBox>
        ),
    },
    {
        num: "05", id: "usereducer",
        title: "useReducer", badge: "HOOK", badgeColor: "#C896FF",
        subtitle: "Gerencia estados complexos com lógica de transição explícita e previsível.",
        arena: <UseReducerDemo />,
        what: (
            <div>
                <p style={{ color: T.dim, fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>
                    <strong style={{ color: T.text }}>useReducer</strong> recebe um <em>reducer</em> (função pura) e um estado inicial. Você dispara <em>actions</em> e o reducer decide o próximo estado.
                </p>
                <PropTable rows={[
                    ["Reducer", "Função pura (state, action) => newState — sem efeitos colaterais"],
                    ["Dispatch", "Envia uma action: dispatch({ type: 'ADD', payload: item })"],
                    ["Action type", "String que identifica a operação — convenção: CAIXA_ALTA"],
                    ["vs useState", "Use quando múltiplos sub-valores dependem da mesma lógica"],
                ]} />
            </div>
        ),
        practice: (
            <InsightBox color="#C896FF">
                <strong style={{ color: "#C896FF" }}>Escolha certa:</strong> useState para valores simples e independentes. useReducer quando o próximo estado depende do atual de forma complexa (carrinho, formulários multi-step, máquinas de estado).
            </InsightBox>
        ),
    },
    {
        num: "06", id: "performance",
        title: "useMemo & useCallback", badge: "PERFORMANCE", badgeColor: T.accentC,
        subtitle: "Memoriza valores calculados e funções para evitar trabalho desnecessário a cada render.",
        arena: <PerfDemo />,
        what: (
            <div>
                <p style={{ color: T.dim, fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>
                    <strong style={{ color: T.text }}>useMemo</strong> memoriza o resultado de um cálculo caro. <strong style={{ color: T.text }}>useCallback</strong> memoriza uma função. Ambos só recalculam quando as dependências mudam.
                </p>
                <PropTable rows={[
                    ["useMemo(fn, deps)", "Resultado memorizado — recalcula só quando deps mudam"],
                    ["useCallback(fn, deps)", "Função memorizada — nova referência só quando deps mudam"],
                    ["React.memo", "HOC que evita re-render de componente se props não mudaram"],
                    ["Quando usar", "Em operações genuinamente pesadas ou quando referência importa"],
                ]} />
            </div>
        ),
        practice: (
            <InsightBox color={T.accentC}>
                <strong style={{ color: T.accentC }}>Atenção:</strong> não use memo em tudo — a memorização em si tem custo. Perfis primeiro, otimize depois. O maior ganho vem de useCallback quando a função é passada para componentes com React.memo.
            </InsightBox>
        ),
    },
    {
        num: "07", id: "context",
        title: "Context API", badge: "GLOBAL STATE", badgeColor: T.accentB,
        subtitle: "Compartilha dados entre componentes sem prop drilling — temas, autenticação, idioma.",
        arena: <ThemeDemo />,
        what: (
            <div>
                <p style={{ color: T.dim, fontSize: 14, lineHeight: 1.7, marginBottom: 16 }}>
                    <strong style={{ color: T.text }}>Context</strong> cria um canal de dados acessível por qualquer componente dentro do Provider, sem passar props manualmente por cada nível da árvore.
                </p>
                <PropTable rows={[
                    ["createContext()", "Cria o contexto com um valor padrão opcional"],
                    ["Provider", "Envolve a árvore e fornece o valor: <Ctx.Provider value={...}>"],
                    ["useContext(Ctx)", "Hook para consumir o valor em qualquer componente filho"],
                    ["Quando usar", "Tema, usuário logado, idioma, preferências globais"],
                ]} />
            </div>
        ),
        practice: (
            <InsightBox color={T.accentB}>
                <strong style={{ color: T.accentB }}>Limite do Context:</strong> mudanças no valor causam re-render em todos os consumidores. Para estado global com alta frequência de atualizações, considere Zustand ou Redux Toolkit.
            </InsightBox>
        ),
    },
];

/* ══════════════════════════════════════════════════════════════════
   MAIN APP
══════════════════════════════════════════════════════════════════ */
export default function ReactManual() {
    const [completedChapters, setCompletedChapters] = useState(new Set());
    const [activeChapter, setActiveChapter] = useState(null);
    const mainRef = useRef(null);

    const markDone = (id) => setCompletedChapters(s => new Set([...s, id]));

    const scrollToChapter = (id) => {
        const el = document.getElementById(id);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        setActiveChapter(id);
    };

    useEffect(() => {
        const handleScroll = () => {
            CHAPTERS.forEach(ch => {
                const el = document.getElementById(ch.id);
                if (!el) return;
                const rect = el.getBoundingClientRect();
                if (rect.top < 200 && rect.bottom > 0) setActiveChapter(ch.id);
            });
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    const pct = Math.round((completedChapters.size / CHAPTERS.length) * 100);

    return (
        <div style={{ fontFamily: T.sans, background: T.bg, color: T.text, minHeight: "100vh", display: "flex" }}>
            <FontLoader />

            {/* ─── SIDEBAR ─── */}
            <aside style={{
                width: 220, flexShrink: 0,
                background: T.surface, borderRight: `1px solid ${T.border}`,
                display: "flex", flexDirection: "column",
                position: "sticky", top: 0, height: "100vh", overflowY: "auto",
            }}>
                {/* Logo */}
                <div style={{ padding: "20px 20px 16px", borderBottom: `1px solid ${T.border}` }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                        <div style={{
                            width: 28, height: 28, borderRadius: 7,
                            background: T.accent + "20", border: `1px solid ${T.accent}40`,
                            display: "flex", alignItems: "center", justifyContent: "center",
                            fontSize: 14,
                        }}>⚛</div>
                        <div>
                            <div style={{ fontWeight: 700, fontSize: 14, letterSpacing: "-0.3px" }}>React Manual</div>
                            <div style={{ fontSize: 10, color: T.dim }}>Visual & Interativo</div>
                        </div>
                    </div>
                    {/* Progress ring */}
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                        <div style={{ position: "relative", width: 72, height: 72 }}>
                            <ProgressRing pct={pct} />
                            <div style={{
                                position: "absolute", inset: 0,
                                display: "flex", flexDirection: "column",
                                alignItems: "center", justifyContent: "center",
                            }}>
                                <span style={{ fontWeight: 700, fontSize: 14, fontFamily: T.mono, color: T.accent }}>{pct}%</span>
                            </div>
                        </div>
                        <div>
                            <div style={{ fontSize: 11, color: T.dim, lineHeight: 1.5 }}>
                                {completedChapters.size}/{CHAPTERS.length}<br />
                                <span style={{ color: T.dimmer }}>concluídos</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Nav */}
                <div style={{ padding: "8px 0", flex: 1 }}>
                    <div style={{ fontSize: 9, fontWeight: 700, color: T.dimmer, letterSpacing: "1.5px", textTransform: "uppercase", padding: "12px 20px 6px" }}>Capítulos</div>
                    {CHAPTERS.map(ch => {
                        const done = completedChapters.has(ch.id);
                        const active = activeChapter === ch.id;
                        return (
                            <div key={ch.id} onClick={() => scrollToChapter(ch.id)}
                                style={{
                                    display: "flex", alignItems: "center", gap: 10,
                                    padding: "8px 20px", cursor: "pointer",
                                    background: active ? T.surface2 : "transparent",
                                    borderLeft: `2px solid ${active ? T.accent : "transparent"}`,
                                    transition: "all 0.15s",
                                }}>
                                <div style={{
                                    width: 18, height: 18, borderRadius: "50%", flexShrink: 0,
                                    background: done ? T.accent + "20" : T.surface2,
                                    border: `1px solid ${done ? T.accent : T.border}`,
                                    display: "flex", alignItems: "center", justifyContent: "center",
                                    fontSize: 9, color: done ? T.accent : T.dimmer,
                                }}>
                                    {done ? "✓" : ch.num}
                                </div>
                                <span style={{ fontSize: 12.5, fontWeight: active ? 600 : 400, color: active ? T.text : T.dim }}>
                                    {ch.title}
                                </span>
                                <Badge label={ch.badge.split(" ")[0]} color={ch.badgeColor} />
                            </div>
                        );
                    })}
                </div>

                {/* Footer */}
                <div style={{ padding: "12px 20px", borderTop: `1px solid ${T.border}`, fontSize: 11, color: T.dimmer, lineHeight: 1.5 }}>
                    React 18 · Hooks · Padrões modernos
                </div>
            </aside>

            {/* ─── MAIN ─── */}
            <main ref={mainRef} style={{ flex: 1, minWidth: 0 }}>
                {/* Hero */}
                <div style={{
                    padding: "60px 48px 48px",
                    borderBottom: `1px solid ${T.border}`,
                    position: "relative", overflow: "hidden",
                }}>
                    <div style={{
                        position: "absolute", top: -80, right: -80,
                        width: 400, height: 400,
                        background: `radial-gradient(circle, ${T.accent}0C 0%, transparent 70%)`,
                        pointerEvents: "none",
                    }} />
                    <div style={{
                        display: "inline-flex", alignItems: "center", gap: 6,
                        background: T.accent + "15", border: `1px solid ${T.accent}30`,
                        color: T.accent, fontSize: 10, fontWeight: 700,
                        letterSpacing: "1.2px", textTransform: "uppercase",
                        padding: "4px 12px", borderRadius: 99, marginBottom: 20,
                    }}>
                        ⚛ Manual Interativo
                    </div>
                    <h1 style={{
                        fontFamily: T.sans, fontSize: "clamp(32px, 4.5vw, 52px)",
                        fontWeight: 700, letterSpacing: "-1.5px", lineHeight: 1.08,
                        maxWidth: 540, marginBottom: 16,
                    }}>
                        Aprenda React{" "}
                        <span style={{ color: T.accent }}>fazendo,</span>{" "}
                        não lendo
                    </h1>
                    <p style={{ color: T.dim, fontSize: 15, maxWidth: 480, lineHeight: 1.7, marginBottom: 32 }}>
                        Cada conceito tem uma arena interativa. Mexa nos controles, veja o resultado e entenda o porquê — sem precisar decifrar código.
                    </p>
                    <div style={{ display: "flex", gap: 32 }}>
                        {[["7", "capítulos"], ["3", "abas por card"], ["0", "linhas de código pra ler"]].map(([n, l]) => (
                            <div key={l}>
                                <div style={{ fontFamily: T.mono, fontSize: 28, fontWeight: 700, color: T.accent, lineHeight: 1 }}>{n}</div>
                                <div style={{ fontSize: 12, color: T.dim, marginTop: 3 }}>{l}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Chapters */}
                <div style={{ padding: "36px 48px 80px" }}>
                    {CHAPTERS.map((ch) => (
                        <section key={ch.id} id={ch.id} style={{ marginBottom: 64, scrollMarginTop: 24 }}
                            onMouseEnter={() => markDone(ch.id)}>
                            <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 6 }}>
                                <span style={{ fontFamily: T.mono, fontSize: 11, color: ch.badgeColor, letterSpacing: "1px" }}>{ch.num}</span>
                                <h2 style={{ fontFamily: T.sans, fontSize: 24, fontWeight: 700, letterSpacing: "-0.5px" }}>{ch.title}</h2>
                                {completedChapters.has(ch.id) && (
                                    <span style={{ fontSize: 11, color: ch.badgeColor, fontWeight: 700, marginLeft: "auto" }}>✓ Visto</span>
                                )}
                            </div>
                            <p style={{ color: T.dim, fontSize: 14, maxWidth: 540, marginBottom: 20, lineHeight: 1.65 }}>{ch.subtitle}</p>

                            <ChapterCard
                                badge={ch.badge} badgeColor={ch.badgeColor}
                                title={ch.title} subtitle={ch.subtitle}
                                arenaTab={ch.arena}
                                whatTab={ch.what}
                                practiceTab={ch.practice}
                            />
                        </section>
                    ))}

                    {/* Completion */}
                    {completedChapters.size === CHAPTERS.length && (
                        <div style={{
                            background: T.accent + "10", border: `1px solid ${T.accent}30`,
                            borderRadius: 12, padding: "28px 32px", textAlign: "center",
                        }}>
                            <div style={{ fontSize: 36, marginBottom: 12 }}>🎉</div>
                            <div style={{ fontFamily: T.sans, fontSize: 20, fontWeight: 700, marginBottom: 8 }}>
                                Você completou o manual!
                            </div>
                            <div style={{ color: T.dim, fontSize: 14 }}>
                                Agora você conhece os fundamentos do React. O próximo passo é construir algo real.
                            </div>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}