import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import stadiumImg from "./assets/images/stadiumWC.png";
import { useRides } from "./hooks/useRides";
import { auth } from "./lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import PostRideModal from "./components/PostRideModal";
import ImageLightbox from "./components/ImageLightbox";

/* ── theme color map per country ── */
const themeMap = {
  BRA: { accent: "#009C3B", light: "#FFDF00", glow: "rgba(0,156,59,0.35)" },
  MAR: { accent: "#C1272D", light: "#FF8A8A", glow: "rgba(193,39,45,0.35)" },
  FRA: { accent: "#002395", light: "#8AABFF", glow: "rgba(0,35,149,0.35)" },
  SEN: { accent: "#00853F", light: "#6BFFA8", glow: "rgba(0,133,63,0.35)" },
  NOR: { accent: "#BA0C2F", light: "#FF7A93", glow: "rgba(186,12,47,0.35)" },
  ECU: { accent: "#FFD100", light: "#FFE566", glow: "rgba(255,209,0,0.35)" },
  GER: { accent: "#DD0000", light: "#FF6B6B", glow: "rgba(221,0,0,0.35)" },
  PAN: { accent: "#005EB8", light: "#6BB5FF", glow: "rgba(0,94,184,0.35)" },
  ENG: { accent: "#CF081F", light: "#FF6B7A", glow: "rgba(207,8,31,0.35)" },
  ALL: { accent: "#B8243B", light: "#F5DCC0", glow: "rgba(184,36,59,0.35)" },
};
/* Patriot Red + Heritage Cream default */
const DEFAULT_THEME = { accent: "#B8243B", light: "#F5DCC0", glow: "rgba(184,36,59,0.35)" };

/* ── data ── */
const countryGroups = [
  { code: "BRA", name: "Brazil", flag: "🇧🇷", members: 342, color: "#009C3B", accent: "#FFDF00", nextMatch: "Jun 13 · vs Morocco", kickoff: "6 PM" },
  { code: "MAR", name: "Morocco", flag: "🇲🇦", members: 218, color: "#C1272D", accent: "#006233", nextMatch: "Jun 13 · vs Brazil", kickoff: "6 PM" },
  { code: "FRA", name: "France", flag: "🇫🇷", members: 287, color: "#002395", accent: "#ED2939", nextMatch: "Jun 16 · vs Senegal", kickoff: "3 PM" },
  { code: "SEN", name: "Senegal", flag: "🇸🇳", members: 156, color: "#00853F", accent: "#FDEF42", nextMatch: "Jun 16 · vs France", kickoff: "3 PM" },
  { code: "NOR", name: "Norway", flag: "🇳🇴", members: 89, color: "#BA0C2F", accent: "#00205B", nextMatch: "Jun 22 · vs Senegal", kickoff: "8 PM" },
  { code: "ECU", name: "Ecuador", flag: "🇪🇨", members: 134, color: "#FFD100", accent: "#034EA2", nextMatch: "Jun 25 · vs Germany", kickoff: "4 PM" },
  { code: "GER", name: "Germany", flag: "🇩🇪", members: 276, color: "#000000", accent: "#DD0000", nextMatch: "Jun 25 · vs Ecuador", kickoff: "4 PM" },
  { code: "PAN", name: "Panama", flag: "🇵🇦", members: 112, color: "#DA121A", accent: "#005EB8", nextMatch: "Jun 27 · vs England", kickoff: "5 PM" },
  { code: "ENG", name: "England", flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿", members: 298, color: "#CF081F", accent: "#FFFFFF", nextMatch: "Jun 27 · vs Panama", kickoff: "5 PM" },
];

/* Food & culture guides per fanbase — chant, signature dish, and a tri-state spot to find the community. */
const cultureGuides = [
  { code:"BRA", name:"Brazil", flag:"🇧🇷", color:"#009C3B", chant:"Eu sou brasileiro, com muito orgulho!", dishes:["Feijoada","Pão de queijo","Brigadeiro"], spot:"Ironbound, Newark NJ — Little Brazil on Ferry St.", guide:"/guide/brazil" },
  { code:"MAR", name:"Morocco", flag:"🇲🇦", color:"#C1272D", chant:"Dima Maghrib! (Always Morocco)", dishes:["Tagine","Couscous","Mint tea"], spot:"Atlantic Ave, Brooklyn — Moroccan cafés & bakeries." },
  { code:"FRA", name:"France", flag:"🇫🇷", color:"#002395", chant:"Allez les Bleus!", dishes:["Steak-frites","Crêpes","Croissants"], spot:"FiDi, Manhattan — French bistros around Stone St." },
  { code:"SEN", name:"Senegal", flag:"🇸🇳", color:"#00853F", chant:"Sunu Gaal! (Our team)", dishes:["Thieboudienne","Yassa poulet","Bissap juice"], spot:"Le Petit Sénégal, Harlem — 116th St." },
  { code:"NOR", name:"Norway", flag:"🇳🇴", color:"#BA0C2F", chant:"Heia Norge!", dishes:["Kjøttkaker","Brunost","Lefse"], spot:"Bay Ridge, Brooklyn — Scandinavian heritage corner." },
  { code:"ECU", name:"Ecuador", flag:"🇪🇨", color:"#FFD100", chant:"¡Sí se puede, Ecuador!", dishes:["Encebollado","Ceviche","Llapingachos"], spot:"Jackson Heights, Queens — Roosevelt Ave.", guide:"/guide/ecuador" },
  { code:"GER", name:"Germany", flag:"🇩🇪", color:"#DD0000", chant:"Deutschland vor! Noch ein Tor!", dishes:["Bratwurst","Schnitzel","Pretzels & beer"], spot:"Glendale, Queens — German beer halls & Zum Stammtisch." },
  { code:"PAN", name:"Panama", flag:"🇵🇦", color:"#005EB8", chant:"¡Arriba Panamá!", dishes:["Sancocho","Carimañola","Patacones"], spot:"Brooklyn — Sunset Park Latin food scene." },
  { code:"ENG", name:"England", flag:"🏴󠁧󠁢󠁥󠁮󠁧󠁿", color:"#CF081F", chant:"It's coming home! / Three Lions", dishes:["Fish & chips","Sunday roast","Full English"], spot:"Midtown Manhattan — The Churchill Tavern & British pubs." },
];


const users = [
  { name: "Maria S.", initials: "MS", groups: ["🇧🇷"], rides: 2, meetups: 3, bg: "#009C3B" },
  { name: "Youssef A.", initials: "YA", groups: ["🇲🇦"], rides: 1, meetups: 5, bg: "#C1272D" },
  { name: "Thomas L.", initials: "TL", groups: ["🇫🇷"], rides: 3, meetups: 2, bg: "#002395" },
  { name: "Fatou D.", initials: "FD", groups: ["🇸🇳"], rides: 1, meetups: 4, bg: "#00853F" },
  { name: "Erik B.", initials: "EB", groups: ["🇳🇴"], rides: 2, meetups: 1, bg: "#BA0C2F" },
  { name: "Sofia M.", initials: "SM", groups: ["🇪🇨"], rides: 1, meetups: 2, bg: "#034EA2" },
  { name: "Kai W.", initials: "KW", groups: ["🇩🇪", "🏴󠁧󠁢󠁥󠁮󠁧󠁿"], rides: 0, meetups: 6, bg: "#DD0000" },
  { name: "Carlos P.", initials: "CP", groups: ["🇵🇦"], rides: 2, meetups: 3, bg: "#005EB8" },
];

/* ── Match schedule (single source of truth for badge + countdown) ── */
const matchSchedule = [
  { label:"BRAZIL vs MOROCCO",  flags:["🇧🇷","🇲🇦"], date:"JUNE 13",  kickoff:"2026-06-13T18:00:00-04:00" },
  { label:"FRANCE vs SENEGAL",  flags:["🇫🇷","🇸🇳"], date:"JUNE 16",  kickoff:"2026-06-16T15:00:00-04:00" },
  { label:"NORWAY vs SENEGAL",  flags:["🇳🇴","🇸🇳"], date:"JUNE 22",  kickoff:"2026-06-22T20:00:00-04:00" },
  { label:"ECUADOR vs GERMANY", flags:["🇪🇨","🇩🇪"], date:"JUNE 25",  kickoff:"2026-06-25T16:00:00-04:00" },
  { label:"ENGLAND vs PANAMA",  flags:["🏴󠁧󠁢󠁥󠁮󠁧󠁿","🇵🇦"], date:"JUNE 27",  kickoff:"2026-06-27T17:00:00-04:00" },
  { label:"ROUND OF 32",        flags:["⚽","🏆"], date:"JUNE 30",  kickoff:"2026-06-30T19:00:00-04:00" },
  { label:"ROUND OF 16",        flags:["⚽","🏆"], date:"JULY 5",   kickoff:"2026-07-05T16:00:00-04:00" },
  { label:"THE FINAL",          flags:["⚽","🏆"], date:"JULY 19",  kickoff:"2026-07-19T15:00:00-04:00" },
];

/* Returns the match to feature: a match stays "current" until 24h after its
   kickoff, so a game that's live or just finished keeps showing instead of
   jumping ahead. Falls back to the last match once everything has passed. */
function getNextMatch(nowMs = Date.now()) {
  return matchSchedule.find((m) => new Date(m.kickoff).getTime() + 86400000 > nowMs)
      || matchSchedule[matchSchedule.length - 1];
}

/* ── Trophy SVG ── */
function TrophySVG({ size = 180, accentColor, lightColor }) {
  return (
    <svg width={size} height={size * 1.3} viewBox="0 0 200 260" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="World Cup Trophy"
      style={{ filter: "drop-shadow(0 6px 18px rgba(0,0,0,0.55)) drop-shadow(0 0 14px rgba(255,215,0,0.35))", overflow: "visible" }}>
      <defs>
        <radialGradient id="glow" cx="50%" cy="40%" r="50%">
          <stop offset="0%" stopColor="#FFD700" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#FFD700" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#FFE066" />
          <stop offset="40%" stopColor="#DAA520" />
          <stop offset="70%" stopColor="#B8860B" />
          <stop offset="100%" stopColor="#DAA520" />
        </linearGradient>
        <linearGradient id="goldGrad2" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FFE066" />
          <stop offset="100%" stopColor="#B8860B" />
        </linearGradient>
      </defs>
      <circle cx="100" cy="100" r="95" fill="url(#glow)" />
      <rect x="58" y="232" width="84" height="14" rx="4" fill="#6B4F1D" />
      <rect x="62" y="232" width="76" height="8" rx="3" fill="url(#goldGrad)" opacity="0.9" />
      <path d="M72 232 L78 210 L122 210 L128 232 Z" fill="url(#goldGrad2)" />
      <path d="M80 210 L84 210 L82 218 L80 218 Z" fill="#FFE066" opacity="0.3" />
      <rect x="92" y="170" width="16" height="42" rx="4" fill="url(#goldGrad)" />
      <rect x="96" y="175" width="4" height="32" rx="2" fill="#FFE066" opacity="0.25" />
      <path d="M68 174 Q68 155 100 148 Q132 155 132 174 Z" fill="url(#goldGrad)" />
      <path d="M75 170 Q78 158 100 153 Q105 154 108 156" stroke="#FFE066" strokeWidth="1" fill="none" opacity="0.4" />
      <path d="M68 170 Q38 145 42 105 Q46 75 68 58" stroke="url(#goldGrad)" strokeWidth="9" fill="none" strokeLinecap="round" />
      <path d="M68 170 Q42 147 46 110 Q49 82 68 65" stroke="#FFE066" strokeWidth="2" fill="none" strokeLinecap="round" opacity="0.3" />
      <path d="M132 170 Q162 145 158 105 Q154 75 132 58" stroke="url(#goldGrad)" strokeWidth="9" fill="none" strokeLinecap="round" />
      <circle cx="100" cy="55" r="38" fill="url(#goldGrad)" />
      <circle cx="100" cy="55" r="33" fill="#DAA520" />
      <ellipse cx="100" cy="55" rx="16" ry="33" fill="none" stroke="#B8860B" strokeWidth="1.2" opacity="0.5" />
      <ellipse cx="100" cy="55" rx="33" ry="12" fill="none" stroke="#B8860B" strokeWidth="1.2" opacity="0.5" />
      <line x1="67" y1="55" x2="133" y2="55" stroke="#B8860B" strokeWidth="1.2" opacity="0.5" />
      <circle cx="88" cy="42" r="12" fill="#FFE066" opacity="0.2" />
      {[[45,55,2],[155,48,1.5],[60,25,1.5],[140,20,2]].map(([cx,cy,r],i)=>(
        <circle key={i} cx={cx} cy={cy} r={r} fill="#FFE066" opacity="0.5">
          <animate attributeName="opacity" values="0.5;0.08;0.5" dur={`${1.8+i*0.5}s`} repeatCount="indefinite"/>
        </circle>
      ))}
    </svg>
  );
}

/* ── Countdown ── */
function CountdownTimer({ lightColor, mutedColor, kickoff }) {
  const [timeLeft, setTimeLeft] = useState({});
  useEffect(() => {
    const target = new Date(kickoff);
    const tick = () => {
      const diff = target - new Date();
      if (diff <= 0) return setTimeLeft({ d:0,h:0,m:0,s:0 });
      setTimeLeft({
        d: Math.floor(diff/86400000),
        h: Math.floor((diff%86400000)/3600000),
        m: Math.floor((diff%3600000)/60000),
        s: Math.floor((diff%60000)/1000),
      });
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [kickoff]);

  return (
    <div style={{ display:"flex", gap:"20px", justifyContent:"center" }}
      role="timer" aria-label="Countdown to first match">
      {[["DAYS","d"],["HRS","h"],["MIN","m"],["SEC","s"]].map(([label,key])=>(
        <div key={label} style={{ textAlign:"center" }}>
          <div style={{
            fontFamily:"'Bebas Neue',sans-serif",
            fontSize:"clamp(30px,5vw,52px)",
            color: lightColor,
            lineHeight:1, letterSpacing:"2px",
            transition: "color 0.6s ease",
          }}>
            {String(timeLeft[key]??0).padStart(2,"0")}
          </div>
          <div style={{
            fontFamily:"'Outfit',sans-serif",
            fontSize:"11px", fontWeight:600,
            color: mutedColor,
            letterSpacing:"2.5px", marginTop:"5px",
          }}>{label}</div>
        </div>
      ))}
    </div>
  );
}

/* ════════════════════════════════════════
   MAIN COMPONENT — Midnight Navy Theme
   ════════════════════════════════════════ */
export default function CopaConnect() {
  const [joinedGroups, setJoinedGroups] = useState(new Set());
  const [activeTheme, setActiveTheme] = useState(null);
  const [activeSection, setActiveSection] = useState("transportation");
  const [loaded, setLoaded] = useState(false);
  const [now, setNow] = useState(() => Date.now());
  const [menuOpen, setMenuOpen] = useState(false);
  const [loadingRideId, setLoadingRideId] = useState(null);
  const [rideError, setRideError] = useState(null);
  const [user, setUser] = useState(() => auth.currentUser);
  const [showPostRide, setShowPostRide] = useState(false);
  const [proofUrl, setProofUrl] = useState(null);
  const nextMatch = getNextMatch(now);
  const matchLive = now >= new Date(nextMatch.kickoff).getTime();
  const navigate = useNavigate();
  const { rides, bookedRideIds, requestSeat, postRide, deleteRide } = useRides();

  useEffect(() => onAuthStateChanged(auth, setUser), []);
  const displayName = user?.displayName || user?.email?.split("@")[0] || "";
  const userInitials = displayName
    ? displayName.trim().split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase()
    : "";

  const handleRequestSeat = async (rideId) => {
    if (!auth.currentUser) { navigate("/login"); return; }
    setRideError(null);
    setLoadingRideId(rideId);
    try {
      await requestSeat(rideId);
    } catch (err) {
      setRideError(err.message);
    } finally {
      setLoadingRideId(null);
    }
  };

  useEffect(() => { setTimeout(() => setLoaded(true), 100); }, []);

  /* Tick once a minute so expired shuttle tickets drop off automatically. */
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 60000);
    return () => clearInterval(id);
  }, []);

  const theme = activeTheme ? (themeMap[activeTheme] || DEFAULT_THEME) : DEFAULT_THEME;

  const toggleGroup = (code) => {
    setJoinedGroups((prev) => {
      const next = new Set(prev);
      if (next.has(code)) {
        next.delete(code);
        const remaining = [...next];
        setActiveTheme(remaining.length > 0 ? remaining[remaining.length - 1] : null);
      } else {
        next.add(code);
        setActiveTheme(code);
      }
      return next;
    });
  };

  /* Navy palette constants — lightened, same hue family */
  const navy = {
    deepest: "#0E1626",
    deep: "#152138",
    base: "#1B2A47",
    mid: "#243558",
    light: "#314470",
    slate: "#6B85A8",
    slateLight: "#90AACB",
    cream: "#FBEAD6",
    creamMuted: "rgba(251,234,214,0.78)",
    creamSubtle: "rgba(251,234,214,0.5)",
    creamFaint: "rgba(251,234,214,0.18)",
    red: "#B8243B",
  };

  return (
    <div style={{
      "--primary-accent": theme.accent,
      "--accent-light": theme.light,
      "--accent-glow": theme.glow,
      minHeight:"100vh",
      background: navy.deepest,
      fontFamily:"'Outfit',sans-serif",
      color: navy.cream,
      transition: "background 0.5s ease",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:ital,wght@0,400;0,700;1,400&display=swap');

        @keyframes fadeUp { from{opacity:0;transform:translateY(24px)} to{opacity:1;transform:translateY(0)} }
        @keyframes fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-8px)} }
        @keyframes shimmer { 0%{background-position:-200% center} 100%{background-position:200% center} }
        @keyframes pulseGlow { 0%,100%{opacity:0.1} 50%{opacity:0.22} }

        .fade-up { animation:fadeUp 0.7s ease-out forwards; opacity:0 }
        .fade-in { animation:fadeIn 0.5s ease-out forwards; opacity:0 }
        .float { animation:float 4s ease-in-out infinite }

        .country-card {
          transition: all 0.3s cubic-bezier(0.4,0,0.2,1);
          cursor:pointer;
        }
        .country-card:hover {
          transform:translateY(-4px) scale(1.02);
          box-shadow:0 12px 32px rgba(0,0,0,0.3);
        }
        .carpool-card { transition:all 0.25s ease }
        .carpool-card:hover {
          transform:translateY(-2px);
          box-shadow:0 8px 24px rgba(0,0,0,0.25);
        }
        .join-btn { transition:all 0.2s ease }
        .join-btn:hover { transform:scale(1.05) }
        .join-btn:focus-visible { outline:2px solid var(--accent-light); outline-offset:2px }
        .nav-pill { transition:all 0.2s ease; cursor:pointer; border:none; outline:none }
        .nav-pill:focus-visible { outline:2px solid var(--primary-accent); outline-offset:2px }

        .gradient-text {
          display:inline-block;
          background-image:linear-gradient(90deg, var(--accent-light), var(--primary-accent), var(--accent-light));
          background-size:200% auto;
          -webkit-background-clip:text;
          background-clip:text;
          -webkit-text-fill-color:transparent;
          color:transparent;
          animation:shimmer 4s linear infinite;
          transition:none;
        }

        .section-title {
          font-family:'Playfair Display',serif;
          font-size:clamp(24px,4vw,36px);
          font-weight:700;
          color:#F5DCC0;
          margin-bottom:6px;
        }
        .section-subtitle {
          font-size:14px;
          color:rgba(245,220,192,0.5);
          margin-bottom:28px;
          font-weight:400;
        }
        .groups-grid {
          display:grid;
          grid-template-columns:repeat(auto-fill,minmax(200px,1fr));
          gap:16px;
        }
        @media(max-width:640px){
          .groups-grid{grid-template-columns:repeat(2,1fr);gap:10px}
          .shuttle-row { justify-content:center !important }
          .shuttle-row a { width:100%; text-align:center }
        }
        .seat-dot { width:10px;height:10px;border-radius:50%;transition:all 0.2s ease }

        .hero-noise {
          position:absolute;inset:0;pointer-events:none;
          background-image:url("data:image/svg+xml,%3Csvg viewBox='0 0 512 512' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.75' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.06'/%3E%3C/svg%3E");
          opacity:0.6; mix-blend-mode:overlay;
        }
        .hero-halftone {
          position:absolute;inset:0;pointer-events:none;
          background-image:radial-gradient(circle, rgba(74,97,128,0.04) 1px, transparent 1px);
          background-size:18px 18px;
        }
        .hero-vignette {
          position:absolute;inset:0;pointer-events:none;
          background:radial-gradient(ellipse at center, transparent 35%, rgba(8,14,26,0.5) 100%);
        }

        * { box-sizing:border-box; margin:0; padding:0 }
        ::-webkit-scrollbar { height:4px; width:6px }
        ::-webkit-scrollbar-track { background:transparent }
        ::-webkit-scrollbar-thumb { background:rgba(74,97,128,0.3);border-radius:4px }

        .skip-link {
          position:absolute;left:-9999px;top:0;
          background:var(--primary-accent);color:#fff;
          padding:8px 16px;z-index:100;font-weight:600;
          border-radius:0 0 8px 8px;
        }
        .skip-link:focus { left:50%;transform:translateX(-50%) }

        .hamburger-btn {
          display:none;
          background:none;border:none;cursor:pointer;
          padding:6px;border-radius:8px;
          transition:background 0.2s ease;
        }
        .hamburger-btn:hover { background:rgba(251,234,214,0.1) }

        .mobile-menu {
          display:none;
          position:absolute;top:100%;left:0;right:0;
          z-index:50;
          background:#152138;
          border-bottom:1px solid rgba(36,53,88,0.8);
          padding:16px clamp(20px,5vw,60px) 20px;
          flex-direction:column;gap:4px;
          animation:fadeIn 0.2s ease-out;
        }
        .mobile-menu.open { display:flex }
        .mobile-menu a, .mobile-menu span {
          font-family:'Outfit',sans-serif;font-size:15px;
          font-weight:500;letter-spacing:0.5px;
          padding:12px 0;
          border-bottom:1px solid rgba(36,53,88,0.6);
          text-decoration:none;cursor:pointer;
        }
        .mobile-menu a:last-child, .mobile-menu span:last-child { border-bottom:none }

        .nav-links-desktop { display:flex }

        @media(max-width:640px){
          .hamburger-btn { display:flex;align-items:center;justify-content:center }
          .nav-links-desktop { display:none !important }
          .mobile-menu { display:none }
          .mobile-menu.open { display:flex }
        }
      `}</style>

      <a href="#main-content" className="skip-link">Skip to content</a>

      {/* ═══════════ HERO — Midnight Navy ═══════════ */}
      <div style={{
        position:"relative", overflow:"hidden", paddingTop:"40px", paddingBottom:"56px",
      }}>
        {/* Skyline image — full hero background */}
        <div style={{
          position:"absolute", inset:0, zIndex:0,
          backgroundImage:`url(${stadiumImg})`,
          backgroundSize:"cover",
          backgroundPosition:"center bottom",
          backgroundRepeat:"no-repeat",
        }} />
        {/* Navy gradient overlay — keeps text readable over the photo */}
        <div style={{
          position:"absolute", inset:0, zIndex:0,
          background:`linear-gradient(180deg, ${navy.deepest}E6 0%, ${navy.deep}B3 35%, ${navy.base}80 60%, ${navy.deepest}F2 100%)`,
        }} />
        {/* Theme-colored glow that reacts to the active country */}
        <div style={{
          position:"absolute", inset:0, zIndex:0, pointerEvents:"none",
          background:`radial-gradient(ellipse 55% 60% at 50% 78%, ${theme.glow} 0%, transparent 60%)`,
          mixBlendMode:"screen",
          transition:"background 0.8s ease",
        }} />
        <div className="hero-noise" />
        <div className="hero-halftone" />
        <div className="hero-vignette" />

        {/* Accent glow behind trophy */}
        <div style={{
          position:"absolute",
          top:"12%", left:"50%",
          transform:"translateX(-50%)",
          width:"360px", height:"360px",
          borderRadius:"50%",
          background:`radial-gradient(circle, ${theme.glow} 0%, transparent 65%)`,
          animation:"pulseGlow 4s ease-in-out infinite",
          transition:"background 0.8s ease",
          pointerEvents:"none",
        }} />

        {/* Nav */}
        <nav className={loaded?"fade-in":""} style={{
          position:"relative", zIndex:10, animationDelay:"0.1s",
        }} role="navigation" aria-label="Main navigation">
          <div style={{
            display:"flex", justifyContent:"space-between", alignItems:"center",
            padding:"0 clamp(20px,5vw,60px)", marginBottom:"20px",
          }}>
            {/* Logo */}
            <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
              <div style={{
                width:"34px", height:"34px", borderRadius:"8px",
                background:`linear-gradient(135deg, ${theme.light}, ${theme.accent})`,
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:"16px", transition:"background 0.6s ease",
              }}>⚽</div>
              <span style={{
                fontFamily:"'Bebas Neue',sans-serif",
                fontSize:"20px", color:navy.cream, letterSpacing:"2.5px",
              }}>COPA CONNECT</span>
            </div>

            {/* Desktop links */}
            <div className="nav-links-desktop" style={{ gap:"20px", alignItems:"center" }}>
              <Link to="/matches" style={{
                fontFamily:"'Outfit',sans-serif", fontSize:"13px",
                color:theme.light, cursor:"pointer", textDecoration:"none",
                fontWeight:600, letterSpacing:"0.5px", transition:"color 0.6s ease",
              }}>Matches</Link>
              <span onClick={()=>setActiveSection("groups")} style={{
                fontFamily:"'Outfit',sans-serif", fontSize:"13px",
                color:navy.creamMuted, cursor:"pointer",
                fontWeight:500, letterSpacing:"0.5px",
              }}>Groups</span>
              <span onClick={()=>setActiveSection("community")} style={{
                fontFamily:"'Outfit',sans-serif", fontSize:"13px",
                color:navy.creamMuted, cursor:"pointer",
                fontWeight:500, letterSpacing:"0.5px",
              }}>Meetups</span>
              <Link to="/guide/brazil" style={{
                fontFamily:"'Outfit',sans-serif", fontSize:"13px",
                color:navy.creamMuted, cursor:"pointer", textDecoration:"none",
                fontWeight:500, letterSpacing:"0.5px",
              }}>Restaurant Guide</Link>
              {user ? (
                <div style={{ display:"flex", alignItems:"center", gap:"10px" }}>
                  <div style={{
                    width:"32px", height:"32px", borderRadius:"50%",
                    background:`linear-gradient(135deg, ${theme.light}, ${theme.accent})`,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:"12px", fontWeight:700, color:navy.deepest,
                    fontFamily:"'Outfit',sans-serif", flexShrink:0,
                  }}>{userInitials}</div>
                  <span style={{
                    fontFamily:"'Outfit',sans-serif", fontSize:"13px",
                    color:navy.cream, fontWeight:600, maxWidth:"120px",
                    overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap",
                  }}>{displayName}</span>
                  <button onClick={() => signOut(auth)} style={{
                    background:"transparent", border:`1px solid ${navy.creamSubtle}`,
                    borderRadius:"20px", padding:"6px 14px", fontSize:"12px",
                    fontFamily:"'Outfit',sans-serif", fontWeight:600,
                    color:navy.creamMuted, cursor:"pointer",
                  }}>Sign Out</button>
                </div>
              ) : (
                <Link to="/login" style={{
                  background:`linear-gradient(135deg, ${theme.light}, ${theme.accent})`,
                  border:"none", borderRadius:"20px",
                  padding:"8px 20px", fontSize:"13px",
                  fontFamily:"'Outfit',sans-serif", fontWeight:600,
                  color:navy.deepest, cursor:"pointer", textDecoration:"none",
                  transition:"background 0.6s ease",
                }}>Sign Up</Link>
              )}
            </div>

            {/* Hamburger — mobile only */}
            <button
              className="hamburger-btn"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen(o => !o)}
            >
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke={navy.cream} strokeWidth="2" strokeLinecap="round">
                {menuOpen
                  ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>
                  : <><line x1="3" y1="7" x2="21" y2="7"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="17" x2="21" y2="17"/></>
                }
              </svg>
            </button>
          </div>

          {/* Mobile dropdown */}
          <div className={`mobile-menu${menuOpen ? " open" : ""}`}>
            <Link to="/matches" onClick={() => setMenuOpen(false)}
              style={{ color: theme.light }}>Matches</Link>
            <span onClick={() => { setActiveSection("groups"); setMenuOpen(false); }}
              style={{ color: navy.creamMuted }}>Groups</span>
            <span onClick={() => { setActiveSection("community"); setMenuOpen(false); }}
              style={{ color: navy.creamMuted }}>Meetups</span>
            <Link to="/guide/brazil" onClick={() => setMenuOpen(false)}
              style={{ color: navy.creamMuted }}>Restaurant Guide</Link>
            {user ? (
              <>
                <div style={{
                  display:"flex", alignItems:"center", gap:"12px",
                  marginTop:"12px", padding:"12px 14px",
                  background:navy.creamFaint, borderRadius:"14px",
                }}>
                  <div style={{
                    width:"40px", height:"40px", borderRadius:"50%",
                    background:`linear-gradient(135deg, ${theme.light}, ${theme.accent})`,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:"15px", fontWeight:700, color:navy.deepest,
                    fontFamily:"'Outfit',sans-serif", flexShrink:0,
                  }}>{userInitials}</div>
                  <div style={{ minWidth:0 }}>
                    <div style={{ fontSize:"11px", color:navy.creamSubtle, letterSpacing:"0.5px" }}>SIGNED IN AS</div>
                    <div style={{
                      fontSize:"15px", fontWeight:700, color:navy.cream,
                      overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap",
                    }}>{displayName}</div>
                  </div>
                </div>
                <button onClick={() => { signOut(auth); setMenuOpen(false); }}
                  style={{
                    display:"inline-block", marginTop:"10px",
                    background:"transparent",
                    border:`1px solid ${navy.creamSubtle}`,
                    borderRadius:"20px", padding:"10px 24px",
                    fontSize:"14px", fontWeight:600,
                    color:navy.creamMuted, textAlign:"center", cursor:"pointer",
                  }}>Sign Out</button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMenuOpen(false)}
                style={{
                  display:"inline-block", marginTop:"8px",
                  background:`linear-gradient(135deg, ${theme.light}, ${theme.accent})`,
                  borderRadius:"20px", padding:"10px 24px",
                  fontSize:"14px", fontWeight:600,
                  color:navy.deepest, textAlign:"center",
                  border:"none",
                }}>Sign Up</Link>
            )}
          </div>
        </nav>

        {/* Hero content */}
        <div style={{
          display:"flex", flexDirection:"column", alignItems:"center",
          padding:"0 20px", position:"relative", zIndex:2,
        }}>
          {/* First match badge */}
          <div className={loaded?"fade-up":""} style={{
            background: navy.creamFaint,
            border:`1px solid ${navy.creamSubtle}`,
            borderRadius:"20px", padding:"6px 16px",
            fontSize:"12px", color:navy.cream,
            fontWeight:500, letterSpacing:"1px",
            marginBottom:"4px",
          }}>
            {nextMatch.flags[0]} {nextMatch.label} {nextMatch.flags[1]} — {matchLive ? "🔴 LIVE NOW" : nextMatch.date}
          </div>

          {/* Trophy — always gold */}
          {/* <div className={`${loaded?"fade-up":""} float`} style={{ animationDelay:"0.15s" }}>
            <TrophySVG size={145} accentColor="#DAA520" lightColor="#FFE066" />
          </div> */}

          {/* Title */}
          <h1 className={loaded?"fade-up":""} style={{
            fontFamily:"'Playfair Display',serif",
            fontSize:"clamp(34px,7vw,68px)",
            color:navy.cream,
            textAlign:"center",
            lineHeight:1.08,
            marginTop:"40px",
            animationDelay:"0.3s",
          }}>
            Your World Cup.<br/>
            <span className="gradient-text">Your City.</span>
          </h1>

          <p className={loaded?"fade-up":""} style={{
            fontFamily:"'Outfit',sans-serif",
            fontSize:"clamp(15px,2.6vw,19px)",
            color:navy.cream,
            fontWeight:500,
            textAlign:"center",
            maxWidth:"500px",
            lineHeight:1.65,
            marginTop:"14px",
            textShadow:"0 1px 12px rgba(0,0,0,0.45)",
            animationDelay:"0.4s",
          }}>
            Join your country's fan crew in NYC/NJ.
            Find carpools to MetLife. Post meetups.
            Rep your colors.
          </p>

          {/* Countdown */}
          <div className={loaded?"fade-up":""} style={{ marginTop:"26px", animationDelay:"0.5s" }}>
            <div style={{
              fontSize:"11px", color:navy.creamSubtle,
              textAlign:"center", letterSpacing:"3px",
              fontWeight:600, marginBottom:"10px",
            }}>{nextMatch.flags[0]} {nextMatch.label} {nextMatch.flags[1]} {matchLive ? "" : "COUNTDOWN"}</div>
            {matchLive ? (
              <div style={{
                fontFamily:"'Bebas Neue',sans-serif",
                fontSize:"clamp(30px,5vw,52px)",
                color:theme.light, letterSpacing:"3px", textAlign:"center",
              }}>🔴 LIVE NOW</div>
            ) : (
              <CountdownTimer lightColor={theme.light} mutedColor={navy.creamMuted} kickoff={nextMatch.kickoff} />
            )}
          </div>

          {/* CTAs */}
          <div className={loaded?"fade-up":""} style={{
            display:"flex", gap:"12px", marginTop:"30px",
            animationDelay:"0.6s", flexWrap:"wrap", justifyContent:"center",
          }}>
            <button style={{
              background:`linear-gradient(135deg, ${theme.light}, ${theme.accent})`,
              border:"none", borderRadius:"24px",
              padding:"13px 32px", fontSize:"15px",
              fontFamily:"'Outfit',sans-serif", fontWeight:600,
              color:navy.deepest, cursor:"pointer",
              boxShadow:`0 4px 28px ${theme.glow}`,
              transition:"all 0.5s ease",
            }}>Pick Your Country</button>
            <Link to="/matches" style={{
              background:"rgba(74,97,128,0.12)",
              border:`1.5px solid ${navy.slate}`,
              borderRadius:"24px", padding:"13px 32px",
              fontSize:"15px", fontFamily:"'Outfit',sans-serif",
              fontWeight:500, color:navy.slateLight,
              cursor:"pointer",
              backdropFilter:"blur(4px)",
              textDecoration:"none",
              display:"inline-block",
              transition:"all 0.2s ease",
            }}>View Matches</Link>
          </div>

          {/* Joined countries indicator */}
          {joinedGroups.size > 0 && (
            <div style={{
              marginTop:"18px", display:"flex", gap:"6px",
              alignItems:"center", flexWrap:"wrap", justifyContent:"center",
            }}>
              <span style={{
                fontSize:"11px", color:navy.creamSubtle,
                fontWeight:500, letterSpacing:"1px",
              }}>REPPING:</span>
              {[...joinedGroups].map(code => {
                const g = countryGroups.find(x=>x.code===code);
                return g ? (
                  <span key={code} style={{
                    fontSize:"18px",
                    filter: activeTheme===code ? "drop-shadow(0 0 6px rgba(255,255,255,0.4))" : "none",
                    transition:"filter 0.3s ease",
                    cursor:"pointer",
                  }}
                  onClick={()=>setActiveTheme(code)}
                  title={`Switch theme to ${g.name}`}
                  >{g.flag}</span>
                ) : code === "ALL" ? (
                  <span key="ALL" style={{fontSize:"18px",cursor:"pointer"}}
                    onClick={()=>setActiveTheme("ALL")} title="Switch to default theme">🌎</span>
                ) : null;
              })}
            </div>
          )}
        </div>
      </div>

      {/* ═══════════ MAIN CONTENT — Dark Navy Surface ═══════════ */}
      <main id="main-content" style={{
        padding:"48px clamp(20px,5vw,60px)",
        background: navy.deepest,
      }}>

        {/* Section nav */}
        <div style={{ display:"flex", gap:"8px", marginBottom:"36px", flexWrap:"wrap" }}
          role="tablist" aria-label="Content sections">
          {[
            
            { id:"transportation", label:"Transportation", icon:"🚆" },
            { id:"culture", label:"The Grub Guide", icon:"🍽️" },
            { id:"carpools", label:"Carpools", icon:"🚗" },
            { id:"groups", label:"Country Groups", icon:"🌍" },
            { id:"community", label:"Community", icon:"👥" },
          ].map(s=>(
            <button key={s.id} className="nav-pill" role="tab"
              aria-selected={activeSection===s.id}
              onClick={()=>setActiveSection(s.id)}
              style={{
                background: activeSection===s.id
                  ? `linear-gradient(135deg, ${navy.mid}, ${navy.light})` : navy.creamFaint,
                color: activeSection===s.id ? theme.light : navy.slate,
                borderRadius:"20px", padding:"8px 20px",
                fontSize:"13px", fontFamily:"'Outfit',sans-serif",
                fontWeight:600, letterSpacing:"0.3px",
                transition:"all 0.4s ease",
              }}>
              {s.icon} {s.label}
            </button>
          ))}
        </div>

        {/* ═══ COUNTRY GROUPS ═══ */}
        {activeSection==="groups" && (
          <section aria-label="Country groups">
            <h2 className="section-title">Pick Your Side</h2>
            <p className="section-subtitle">9 nations. 5 group stage matches. One stadium. Join your crew.</p>
            <div className="groups-grid">
              {countryGroups.map((g,i)=>{
                const joined = joinedGroups.has(g.code);
                const isActiveTheme = activeTheme===g.code;
                return (
                  <div key={g.code} className="country-card fade-up"
                    style={{
                      animationDelay:`${i*0.06}s`,
                      background: navy.base,
                      borderRadius:"16px",
                      overflow:"hidden",
                      boxShadow: isActiveTheme
                        ? `0 4px 28px ${g.color}35` : "0 2px 12px rgba(0,0,0,0.2)",
                      border: joined ? `2px solid ${g.color}` : `2px solid ${navy.mid}`,
                      position:"relative",
                    }}
                    onClick={()=>toggleGroup(g.code)}
                    role="button" tabIndex={0}
                    aria-pressed={joined}
                    aria-label={`${joined?"Leave":"Join"} ${g.name} fan group`}
                    onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggleGroup(g.code)}}}
                  >
                    {isActiveTheme && <div style={{
                      position:"absolute", top:"10px", right:"10px",
                      width:"8px", height:"8px", borderRadius:"50%",
                      background:g.color,
                      boxShadow:`0 0 10px ${g.color}80`,
                    }}/>}
                    <div style={{
                      height:"5px",
                      background:`linear-gradient(90deg, ${g.color}, ${g.accent})`,
                    }}/>
                    <div style={{ padding:"20px 16px 16px" }}>
                      <div style={{ fontSize:"42px", marginBottom:"8px" }}>{g.flag}</div>
                      <div style={{
                        fontFamily:"'Bebas Neue',sans-serif",
                        fontSize:"22px", letterSpacing:"1.5px", color:navy.cream,
                      }}>{g.name.toUpperCase()}</div>
                      <div style={{
                        fontSize:"12px", color:navy.slate,
                        marginTop:"2px", fontWeight:500,
                      }}>{g.members} fans joined</div>
                      <div style={{
                        fontSize:"12px",
                        color: themeMap[g.code]?.light || navy.cream,
                        marginTop:"10px", fontWeight:600, letterSpacing:"0.3px",
                      }}>⚽ {g.nextMatch} · {g.kickoff}</div>
                      <button className="join-btn"
                        onClick={e=>{e.stopPropagation();toggleGroup(g.code)}}
                        aria-label={`${joined?"Leave":"Join"} ${g.name}`}
                        style={{
                          marginTop:"14px", width:"100%",
                          padding:"8px", borderRadius:"10px",
                          border: joined ? "none" : `1.5px solid ${g.color}`,
                          background: joined ? g.color : "transparent",
                          color: joined ? "#FFFFFF" : g.color,
                          fontSize:"12px", fontWeight:600,
                          fontFamily:"'Outfit',sans-serif",
                          cursor:"pointer", letterSpacing:"0.5px",
                        }}>
                        {joined ? "✓ JOINED" : "JOIN CREW"}
                      </button>
                    </div>
                  </div>
                );
              })}

              {/* All Fans */}
              <div className="country-card fade-up"
                style={{
                  animationDelay:`${countryGroups.length*0.06}s`,
                  background: navy.base, borderRadius:"16px", overflow:"hidden",
                  boxShadow: activeTheme==="ALL"
                    ? "0 4px 24px rgba(184,36,59,0.2)" : "0 2px 12px rgba(0,0,0,0.2)",
                  border: joinedGroups.has("ALL") ? `2px solid ${navy.red}` : `2px solid ${navy.mid}`,
                  position:"relative",
                }}
                onClick={()=>toggleGroup("ALL")}
                role="button" tabIndex={0} aria-pressed={joinedGroups.has("ALL")}
                onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();toggleGroup("ALL")}}}
              >
                {activeTheme==="ALL" && <div style={{
                  position:"absolute",top:"10px",right:"10px",
                  width:"8px",height:"8px",borderRadius:"50%",
                  background:navy.red,boxShadow:`0 0 10px ${navy.red}80`,
                }}/>}
                <div style={{ height:"5px", background:`linear-gradient(90deg,${navy.red},${navy.slate},${navy.red})` }}/>
                <div style={{ padding:"20px 16px 16px" }}>
                  <div style={{ fontSize:"42px", marginBottom:"8px" }}>🌎</div>
                  <div style={{
                    fontFamily:"'Bebas Neue',sans-serif",
                    fontSize:"22px", letterSpacing:"1.5px", color:navy.cream,
                  }}>ALL FANS</div>
                  <div style={{ fontSize:"12px", color:navy.slate, marginTop:"2px", fontWeight:500 }}>
                    For the love of the game
                  </div>
                  <div style={{ fontSize:"11px", color:navy.red, marginTop:"10px", fontWeight:600 }}>
                    ⚽ All 8 MetLife matches
                  </div>
                  <button className="join-btn"
                    onClick={e=>{e.stopPropagation();toggleGroup("ALL")}}
                    style={{
                      marginTop:"14px", width:"100%", padding:"8px",
                      borderRadius:"10px",
                      border: joinedGroups.has("ALL") ? "none" : `1.5px solid ${navy.red}`,
                      background: joinedGroups.has("ALL") ? navy.red : "transparent",
                      color: joinedGroups.has("ALL") ? "#FFF" : navy.red,
                      fontSize:"12px", fontWeight:600,
                      fontFamily:"'Outfit',sans-serif",
                      cursor:"pointer", letterSpacing:"0.5px",
                    }}>
                    {joinedGroups.has("ALL") ? "✓ JOINED" : "JOIN CREW"}
                  </button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ═══ CARPOOLS ═══ */}
        {activeSection==="carpools" && (
          <section aria-label="Carpool listings">
            <h2 className="section-title">Ride Together</h2>
            <p className="section-subtitle">Share a ride to MetLife. Split gas, make friends, skip the parking chaos.</p>
            {rideError && (
              <div style={{
                background:"rgba(184,36,59,0.12)", border:"1px solid rgba(184,36,59,0.4)",
                color:"#FF9DAB", borderRadius:"10px", padding:"10px 14px",
                fontSize:"13px", marginBottom:"12px",
              }}>{rideError}</div>
            )}
            <div style={{ display:"flex", flexDirection:"column", gap:"12px" }}>
              {rides.length === 0 ? (
                <div style={{ color:navy.slate, fontSize:"14px", padding:"20px", textAlign:"center", border:`1px dashed ${navy.mid}`, borderRadius:"12px" }}>
                  No carpools posted yet.
                </div>
              ) : rides.map((ride, i) => {
                const booked    = bookedRideIds.has(ride.id);
                const full      = ride.availableSeats === 0;
                const isLoading = loadingRideId === ride.id;
                const btnLabel  = booked ? "Booked ✓" : full ? "FULL" : isLoading ? "..." : `REQUEST · ${ride.availableSeats} OPEN`;
                const btnActive = !booked && !full && !isLoading;
                return (
                  <div key={ride.id} className="carpool-card fade-up"
                    style={{
                      animationDelay:`${i*0.08}s`,
                      background:navy.base, borderRadius:"14px", padding:"20px",
                      border:`1px solid ${navy.mid}`, boxShadow:"0 2px 12px rgba(0,0,0,0.15)",
                      display:"flex", alignItems:"center", gap:"16px", flexWrap:"wrap",
                    }}>
                    <div style={{
                      width:"48px", height:"48px", borderRadius:"14px",
                      background:ride.driverBg || navy.mid, display:"flex",
                      alignItems:"center", justifyContent:"center",
                      color:"#FFFFFF", fontWeight:700, fontSize:"15px",
                      fontFamily:"'Outfit',sans-serif", flexShrink:0,
                    }}>{ride.driverInitials}</div>
                    <div style={{ flex:1, minWidth:"140px" }}>
                      <div style={{ fontSize:"15px", fontWeight:600, color:navy.cream, marginBottom:"2px" }}>
                        {ride.driverName}
                        {ride.driverEmail && (
                          <span style={{ fontSize:"14px", fontWeight:500, color:navy.cream, marginLeft:"8px" }}>· {ride.driverEmail}</span>
                        )}
                      </div>
                      <div style={{ fontSize:"15px", fontWeight:600, color:navy.cream }}>📍 {ride.origin}{ride.destination ? ` → ${ride.destination}` : ""}</div>
                      {ride.carModel && (
                        <div style={{ fontSize:"13px", color:navy.slate, marginTop:"2px" }}>🚙 {ride.carModel}</div>
                      )}
                      {ride.contact && (
                        <div style={{ fontSize:"13px", color:navy.slate, marginTop:"2px" }}>📱 {ride.contact}</div>
                      )}
                      {ride.proofUrl && (
                        <div style={{ fontSize:"13px", color:"#4ade80", marginTop:"4px", fontWeight:600 }}>
                          ✅ Verified ride ·{" "}
                          <span onClick={() => setProofUrl(ride.proofUrl)} style={{ textDecoration:"underline", cursor:"pointer" }}>view proof</span>
                        </div>
                      )}
                      {auth.currentUser?.uid === ride.driverId && (
                        <div onClick={() => deleteRide(ride.id)} style={{ fontSize:"12px", color:navy.slate, marginTop:"6px", cursor:"pointer" }}>
                          🗑 Remove my ride
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign:"center", minWidth:"70px" }}>
                      <div style={{ fontSize:"11px", color:navy.slate, fontWeight:600, letterSpacing:"0.5px" }}>DEPARTS</div>
                      <div style={{ fontSize:"16px", fontWeight:700, color:navy.cream, fontFamily:"'Bebas Neue',sans-serif", letterSpacing:"1px" }}>
                        {ride.departureTime}
                      </div>
                    </div>
                    <div style={{ textAlign:"center" }}>
                      <div style={{ fontSize:"11px", color:navy.slate, fontWeight:600, letterSpacing:"0.5px", marginBottom:"6px" }}>SEATS</div>
                      <div style={{ display:"flex", gap:"4px" }}>
                        {Array.from({length: ride.totalSeats}).map((_,si) => (
                          <div key={si} style={{
                            width:"10px", height:"10px", borderRadius:"50%",
                            background: si < (ride.totalSeats - ride.availableSeats) ? (ride.driverBg || navy.slate) : navy.mid,
                          }}/>
                        ))}
                      </div>
                      <div style={{ fontSize:"11px", color:navy.slate, marginTop:"4px" }}>
                        {ride.availableSeats} open
                      </div>
                    </div>
                    <button
                      disabled={!btnActive}
                      onClick={() => handleRequestSeat(ride.id)}
                      style={{
                        background: booked ? "rgba(52,168,83,0.18)" : btnActive ? `linear-gradient(135deg, ${navy.mid}, ${navy.light})` : navy.mid,
                        color: booked ? "#4ade80" : btnActive ? theme.light : navy.slate,
                        border: booked ? "1px solid rgba(52,168,83,0.4)" : "none",
                        borderRadius:"10px", padding:"10px 18px", fontSize:"12px",
                        fontWeight:600, fontFamily:"'Outfit',sans-serif",
                        cursor: btnActive ? "pointer" : "default",
                        letterSpacing:"0.5px", flexShrink:0, transition:"color 0.4s ease",
                      }}>
                      {btnLabel}
                    </button>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop:"24px", textAlign:"center" }}>
              <button
                onClick={() => { if (!auth.currentUser) { navigate("/login"); return; } setRideError(null); setShowPostRide(true); }}
                style={{
                background:`linear-gradient(135deg, ${theme.light}, ${theme.accent})`,
                border:"none", borderRadius:"24px",
                padding:"14px 32px", fontSize:"14px",
                fontFamily:"'Outfit',sans-serif", fontWeight:600,
                color:navy.deepest, cursor:"pointer",
                boxShadow:`0 4px 24px ${theme.glow}`,
                transition:"all 0.5s ease",
              }}>🚗 Offer a Ride</button>
            </div>
            {showPostRide && (
              <PostRideModal
                theme={theme}
                navy={navy}
                onClose={() => setShowPostRide(false)}
                onSubmit={async (form) => {
                  await postRide(form);
                  setShowPostRide(false);
                }}
              />
            )}
            {proofUrl && <ImageLightbox src={proofUrl} onClose={() => setProofUrl(null)} />}
          </section>
        )}

        {/* ═══ TRANSPORTATION ═══ */}
        {activeSection==="transportation" && (
          <section aria-label="Transportation options">
            <h2 className="section-title">Get to MetLife</h2>
            <p className="section-subtitle">Skip the parking. Ride the rails or grab the official stadium shuttle straight to the gates.</p>
            {/* NJ TRANSIT rail card */}
            <div className="fade-up" style={{
              background: navy.base, borderRadius:"16px", padding:"24px",
              border:`1px solid ${navy.mid}`, boxShadow:"0 2px 12px rgba(0,0,0,0.15)",
              marginBottom:"16px",
            }}>
              <div style={{ display:"flex", alignItems:"center", gap:"18px", flexWrap:"wrap" }}>
                <div style={{
                  width:"56px", height:"56px", borderRadius:"16px",
                  background:`linear-gradient(135deg, ${navy.mid}, ${navy.light})`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:"26px", flexShrink:0,
                }}>🚆</div>
                <div style={{ flex:1, minWidth:"200px" }}>
                  <div style={{ fontSize:"17px", fontWeight:700, color:navy.cream, marginBottom:"4px" }}>
                    NJ TRANSIT — Meadowlands Rail
                  </div>
                  <div style={{ fontSize:"13px", color:navy.slate, lineHeight:1.6 }}>
                    Train to Secaucus Junction, then transfer to the Meadowlands line direct to the stadium. Buy your matchday ticket in advance — remember: no wristband, no ride.
                  </div>
                </div>
                <a href="https://njtworldcup.com/nynj/" target="_blank" rel="noopener noreferrer"
                  style={{
                    display:"inline-flex", alignItems:"center", gap:"8px", flexShrink:0,
                    background:`linear-gradient(135deg, ${theme.light}, ${theme.accent})`,
                    borderRadius:"20px", padding:"10px 22px",
                    fontSize:"13px", fontFamily:"'Outfit',sans-serif",
                    fontWeight:600, color:navy.deepest, textDecoration:"none",
                    boxShadow:`0 4px 18px ${theme.glow}`,
                  }}>Plan Your Train →</a>
              </div>

              {/* NJ TRANSIT app — buy & store mobile tickets, right under the rail card */}
              <div style={{
                display:"flex", alignItems:"center", gap:"12px", flexWrap:"wrap",
                marginTop:"16px", paddingTop:"16px", borderTop:`1px solid ${navy.mid}`,
              }}>
                <div style={{ flex:1, minWidth:"180px", fontSize:"13px", color:navy.slate, lineHeight:1.6 }}>
                  📱 Get the <strong style={{ color:navy.cream }}>NJ TRANSIT Mobile App</strong> to buy & store tickets on your phone.
                </div>
                <div style={{ display:"flex", gap:"10px", flexShrink:0, flexWrap:"wrap" }}>
                  <a href="https://apps.apple.com/us/app/nj-transit/id589549928"
                  
                    target="_blank" rel="noopener noreferrer"
                    style={{
                      display:"inline-flex", alignItems:"center", gap:"8px",
                      background:navy.creamFaint, border:`1px solid ${navy.mid}`,
                      borderRadius:"20px", padding:"10px 18px",
                      fontSize:"13px", fontFamily:"'Outfit',sans-serif",
                      fontWeight:600, color:navy.cream, textDecoration:"none",
                    }}> App Store</a>
                  <a href="https://play.google.com/store/apps/details?id=com.njtransit.njtapp"
                    target="_blank" rel="noopener noreferrer"
                    style={{
                      display:"inline-flex", alignItems:"center", gap:"8px",
                      background:navy.creamFaint, border:`1px solid ${navy.mid}`,
                      borderRadius:"20px", padding:"10px 18px",
                      fontSize:"13px", fontFamily:"'Outfit',sans-serif",
                      fontWeight:600, color:navy.cream, textDecoration:"none",
                    }}>▶ Google Play</a>
                </div>
              </div>
            </div>

            {/* Carpools — jump to the Carpools tab */}
            <button onClick={()=>setActiveSection("carpools")}
              className="carpool-card fade-up"
              style={{
                width:"100%", textAlign:"left", cursor:"pointer", font:"inherit",
                background: navy.base, borderRadius:"16px", padding:"24px",
                border:`1px solid ${navy.mid}`, boxShadow:"0 2px 12px rgba(0,0,0,0.15)",
                display:"flex", alignItems:"center", gap:"18px",
                flexWrap:"wrap", marginTop:"16px",
              }}>
              <div style={{
                width:"56px", height:"56px", borderRadius:"16px",
                background:`linear-gradient(135deg, ${navy.mid}, ${navy.light})`,
                display:"flex", alignItems:"center", justifyContent:"center",
                fontSize:"26px", flexShrink:0,
              }}>🚗</div>
              <div style={{ flex:1, minWidth:"200px" }}>
                <div style={{ fontSize:"17px", fontWeight:700, color:navy.cream, marginBottom:"4px" }}>
                  Carpools to MetLife
                </div>
                <div style={{ fontSize:"13px", color:navy.slate, lineHeight:1.6 }}>
                  Share a ride with fans from your area — split gas and skip the parking chaos. Browse open seats by match.
                </div>
              </div>
              <div style={{
                display:"inline-flex", alignItems:"center", gap:"8px", flexShrink:0,
                background:`linear-gradient(135deg, ${theme.light}, ${theme.accent})`,
                borderRadius:"20px", padding:"10px 22px",
                fontSize:"13px", fontFamily:"'Outfit',sans-serif",
                fontWeight:600, color:navy.deepest,
                boxShadow:`0 4px 18px ${theme.glow}`,
              }}>Find a Carpool →</div>
            </button>

            {/* Official shuttle — per match */}
            <div className="fade-up" style={{
              background: navy.base, borderRadius:"16px", padding:"24px",
              border:`1px solid ${navy.mid}`, boxShadow:"0 2px 12px rgba(0,0,0,0.15)",
              marginTop:"20px",
            }}>
              <div style={{ display:"flex", alignItems:"center", gap:"14px", marginBottom:"18px" }}>
                <div style={{
                  width:"56px", height:"56px", borderRadius:"16px",
                  background:`linear-gradient(135deg, ${navy.mid}, ${navy.light})`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:"26px", flexShrink:0,
                }}>🚌</div>
                <div>
                  <div style={{ fontSize:"17px", fontWeight:700, color:navy.cream }}>
                    Official NY/NJ Stadium Shuttles
                  </div>
                  <div style={{ fontSize:"13px", color:navy.slate, lineHeight:1.6 }}>
                    Reserve a seat by match — curbside drop-off near the gates.
                  </div>
                </div>
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:"10px" }}>
                {[
                  { date:"Jun 13", match:"Brazil v. Morocco", href:"https://www.gofevo.com/group/NYNJ6-13", kickoff:"2026-06-13T18:00:00-04:00" },
                  { date:"Jun 16", match:"France v. Senegal", href:"https://www.gofevo.com/group/NYNJ6-16", kickoff:"2026-06-16T15:00:00-04:00" },
                  { date:"Jun 22", match:"Norway v. Senegal", href:"https://www.gofevo.com/group/NYNJ6-22", kickoff:"2026-06-22T20:00:00-04:00" },
                  { date:"Jun 25", match:"Ecuador v. Germany", href:"https://www.gofevo.com/group/NYNJ6-25", kickoff:"2026-06-25T16:00:00-04:00" },
                  { date:"Jun 27", match:"Panama v. England", href:"https://www.gofevo.com/group/NYNJ6-27", kickoff:"2026-06-27T17:00:00-04:00" },
                  { date:"Jun 30", match:"Round of 32", href:"https://www.gofevo.com/group/NYNJ6-30", kickoff:"2026-06-30T19:00:00-04:00" },
                  { date:"Jul 5", match:"Round of 16", href:"https://www.gofevo.com/group/NYNJ7-5", kickoff:"2026-07-05T16:00:00-04:00" },
                  { date:"Jul 19", match:"Final", href:"https://www.gofevo.com/group/NYNJ7-19", kickoff:"2026-07-19T15:00:00-04:00" },
                ].filter((s)=> now < new Date(s.kickoff).getTime() + 86400000).map((s)=>(
                  <div key={s.date} className="shuttle-row" style={{
                    display:"flex", alignItems:"center", gap:"14px", flexWrap:"wrap",
                    padding:"12px 16px", borderRadius:"12px",
                    background:navy.creamFaint, border:`1px solid ${navy.mid}`,
                    justifyContent:"space-between",
                  }}>
                    <div style={{
                      minWidth:"56px", textAlign:"center",
                      fontFamily:"'Bebas Neue',sans-serif", letterSpacing:"1px",
                      fontSize:"18px", color:navy.cream,
                    }}>{s.date}</div>
                    <div style={{
                      flex:1, minWidth:"140px",
                      fontSize:"14px", fontWeight:600, color:navy.cream,
                    }}>{s.match}</div>
                    <a href={s.href} target="_blank" rel="noopener noreferrer"
                      style={{
                        flexShrink:0, textDecoration:"none",
                        background:`linear-gradient(135deg, ${theme.light}, ${theme.accent})`,
                        borderRadius:"18px", padding:"8px 18px",
                        fontSize:"12px", fontFamily:"'Outfit',sans-serif",
                        fontWeight:600, color:navy.deepest, letterSpacing:"0.3px",
                        boxShadow:`0 3px 14px ${theme.glow}`,
                      }}>Buy Shuttle Ticket →</a>
                  </div>
                ))}
              </div>
            </div>


          </section>
        )}

        {/* ═══ TASTE & TRADITION (Food & Culture) ═══ */}
        {activeSection==="culture" && (
          <section aria-label="Food and culture guides by fanbase">
            <h2 className="section-title">Taste & Tradition</h2>
            <p className="section-subtitle">Food, chants & culture guides for every fanbase — and where to find your people across the tri-state.</p>
            <div style={{
              display:"grid",
              gridTemplateColumns:"repeat(auto-fill,minmax(300px,1fr))",
              gap:"16px",
            }}>
              {cultureGuides.map((c,i)=>(
                <div key={c.code} className="carpool-card fade-up"
                  style={{
                    background: navy.base, borderRadius:"16px", overflow:"hidden",
                    border:`1px solid ${navy.mid}`, boxShadow:"0 2px 12px rgba(0,0,0,0.15)",
                    animationDelay:`${i*0.05}s`,
                  }}>
                  <div style={{ height:"5px", background:c.color }} />
                  <div style={{ padding:"22px 20px" }}>
                    <div style={{ display:"flex", alignItems:"center", gap:"12px", marginBottom:"16px" }}>
                      <div style={{ fontSize:"40px", lineHeight:1 }}>{c.flag}</div>
                      <div style={{ fontSize:"18px", fontWeight:700, color:navy.cream }}>{c.name}</div>
                    </div>

                    <div style={{ marginBottom:"14px" }}>
                      <div style={{ fontSize:"11px", color:navy.slateLight, fontWeight:600, letterSpacing:"1.5px", textTransform:"uppercase", marginBottom:"6px" }}>📣 Chant</div>
                      <div style={{ fontSize:"14px", color:navy.cream, fontStyle:"italic", lineHeight:1.5 }}>"{c.chant}"</div>
                    </div>

                    <div style={{ marginBottom:"14px" }}>
                      <div style={{ fontSize:"11px", color:navy.slateLight, fontWeight:600, letterSpacing:"1.5px", textTransform:"uppercase", marginBottom:"8px" }}>🍽️ Eat This</div>
                      <div style={{ display:"flex", gap:"6px", flexWrap:"wrap" }}>
                        {c.dishes.map(d=>(
                          <span key={d} style={{
                            background:navy.creamFaint, border:`1px solid ${navy.mid}`,
                            borderRadius:"14px", padding:"5px 12px",
                            fontSize:"12px", color:navy.cream, fontWeight:500,
                          }}>{d}</span>
                        ))}
                      </div>
                    </div>

                    <div style={{ borderTop:`1px solid ${navy.mid}`, paddingTop:"12px" }}>
                      <div style={{ fontSize:"11px", color:navy.slateLight, fontWeight:600, letterSpacing:"1.5px", textTransform:"uppercase", marginBottom:"6px" }}>📍 Find the Fanbase</div>
                      <div style={{ fontSize:"13px", color:navy.slate, lineHeight:1.6 }}>{c.spot}</div>
                    </div>

                    {c.guide && (
                      <Link to={c.guide} style={{
                        display:"flex", alignItems:"center", justifyContent:"center", gap:"8px",
                        marginTop:"14px", textDecoration:"none",
                        background:`linear-gradient(135deg, ${theme.light}, ${theme.accent})`,
                        borderRadius:"20px", padding:"10px 18px",
                        fontSize:"13px", fontFamily:"'Outfit',sans-serif",
                        fontWeight:600, color:navy.deepest,
                        boxShadow:`0 4px 18px ${theme.glow}`,
                      }}>🍽️ View Restaurant Guide →</Link>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ═══ COMMUNITY ═══ */}
        {activeSection==="community" && (
          <section aria-label="Community members">
            <h2 className="section-title">The Squad</h2>
            <p className="section-subtitle">Fans from across the tri-state area, repping their colors.</p>
            <div style={{
              display:"grid",
              gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",
              gap:"14px",
            }}>
              {users.map((u,i)=>(
                <div key={u.name} className="carpool-card fade-up"
                  style={{
                    animationDelay:`${i*0.06}s`,
                    background: navy.base, borderRadius:"14px",
                    padding:"20px", border:`1px solid ${navy.mid}`,
                    boxShadow:"0 2px 12px rgba(0,0,0,0.15)",
                    display:"flex", alignItems:"center", gap:"14px",
                  }}>
                  <div style={{
                    width:"52px", height:"52px", borderRadius:"16px",
                    background:u.bg,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    color:"#FFFFFF", fontWeight:700,
                    fontSize:"17px", fontFamily:"'Outfit',sans-serif",
                    flexShrink:0,
                  }}>{u.initials}</div>
                  <div style={{ flex:1 }}>
                    <div style={{
                      display:"flex", alignItems:"center", gap:"6px", marginBottom:"4px",
                    }}>
                      <span style={{ fontSize:"15px", fontWeight:600, color:navy.cream }}>{u.name}</span>
                      {u.groups.map((f,fi)=>(
                        <span key={fi} style={{ fontSize:"16px" }}>{f}</span>
                      ))}
                    </div>
                    <div style={{ display:"flex", gap:"12px", fontSize:"12px", color:navy.slate }}>
                      <span>🚗 {u.rides} rides</span>
                      <span>📍 {u.meetups} meetups</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Stats bar */}
            <div style={{
              marginTop:"32px",
              background:`linear-gradient(135deg, ${navy.base}, ${navy.mid})`,
              border:`1px solid ${navy.light}`,
              borderRadius:"16px",
              padding:"28px 32px",
              display:"flex",
              justifyContent:"space-around",
              flexWrap:"wrap",
              gap:"16px",
              position:"relative", overflow:"hidden",
            }}>
              <div style={{
                position:"absolute", inset:0, pointerEvents:"none",
                backgroundImage:"radial-gradient(circle, rgba(74,97,128,0.05) 1px, transparent 1px)",
                backgroundSize:"14px 14px",
              }}/>
              {[
                { val:"1,912", label:"Fans Joined" },
                { val:"47", label:"Carpools Active" },
                { val:"83", label:"Meetups Planned" },
                { val:"9", label:"Country Crews" },
              ].map(s=>(
                <div key={s.label} style={{ textAlign:"center", position:"relative" }}>
                  <div style={{
                    fontFamily:"'Bebas Neue',sans-serif",
                    fontSize:"clamp(28px,4vw,40px)",
                    color:theme.light,
                    letterSpacing:"2px", lineHeight:1,
                    transition:"color 0.5s ease",
                  }}>{s.val}</div>
                  <div style={{
                    fontSize:"11px", color:navy.creamSubtle,
                    letterSpacing:"1.5px", marginTop:"4px", fontWeight:600,
                  }}>{s.label.toUpperCase()}</div>
                </div>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* ═══════════ FOOTER ═══════════ */}
      <footer style={{
        background:navy.deepest,
        borderTop:`1px solid ${navy.mid}`,
        padding:"32px clamp(20px,5vw,60px)",
        display:"flex", justifyContent:"space-between",
        alignItems:"center", flexWrap:"wrap", gap:"16px",
        position:"relative",
      }}>
        <div style={{
          position:"absolute", inset:0, pointerEvents:"none",
          backgroundImage:"radial-gradient(circle, rgba(74,97,128,0.02) 1px, transparent 1px)",
          backgroundSize:"20px 20px",
        }}/>
        <div style={{ display:"flex", alignItems:"center", gap:"10px", position:"relative" }}>
          <span style={{
            fontFamily:"'Bebas Neue',sans-serif",
            fontSize:"18px", color:navy.cream, letterSpacing:"2px",
          }}>COPA CONNECT</span>
          <span style={{ fontSize:"11px", color:navy.slate }}>
            NYC/NJ · WC26
          </span>
        </div>
        <div style={{ fontSize:"11px", color:navy.slate, position:"relative" }}>
          Made for ⚽ the beautiful game
        </div>
      </footer>
    </div>
  );
}
