import { Link } from "react-router-dom";
import { matches } from "../data/matches";
import { navy, themeMap } from "../data/theme";
import { useCountdown } from "../hooks/useCountdown";

function MiniCountdown({ kickoff }) {
  const { d, h, m, s, done } = useCountdown(kickoff);
  if (done) return <span style={{ color: navy.slateLight, fontWeight: 600 }}>Kicked off</span>;
  return (
    <div style={{ display: "flex", gap: "10px", justifyContent: "center" }}>
      {[["D", d], ["H", h], ["M", m], ["S", s]].map(([label, v]) => (
        <div key={label} style={{ textAlign: "center" }}>
          <div style={{
            fontFamily: "'Bebas Neue',sans-serif", fontSize: "26px",
            color: navy.cream, lineHeight: 1, letterSpacing: "1px",
          }}>{String(v).padStart(2, "0")}</div>
          <div style={{ fontSize: "9px", color: navy.creamSubtle, letterSpacing: "1.5px" }}>{label}</div>
        </div>
      ))}
    </div>
  );
}

function MatchCard({ match }) {
  const homeColor = themeMap[match.home.code]?.accent || navy.slate;
  const awayColor = themeMap[match.away.code]?.accent || navy.slate;
  return (
    <Link to={`/matches/${match.id}`} style={{ textDecoration: "none" }}>
      <div className="match-card" style={{
        background: navy.base,
        border: `1px solid ${navy.mid}`,
        borderRadius: "18px",
        overflow: "hidden",
        boxShadow: "0 2px 14px rgba(0,0,0,0.25)",
      }}>
        <div style={{ height: "5px", background: `linear-gradient(90deg, ${homeColor}, ${awayColor})` }} />
        <div style={{ padding: "22px 20px" }}>
          <div style={{
            fontSize: "11px", color: navy.slateLight, fontWeight: 600,
            letterSpacing: "2px", textTransform: "uppercase", marginBottom: "16px",
          }}>{match.stage}</div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "12px" }}>
            <div style={{ textAlign: "center", flex: 1 }}>
              <div style={{ fontSize: "44px", lineHeight: 1 }}>{match.home.flag}</div>
              <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "18px", color: navy.cream, letterSpacing: "1px", marginTop: "6px" }}>
                {match.home.name.toUpperCase()}
              </div>
            </div>
            <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "20px", color: navy.slate, letterSpacing: "2px" }}>VS</div>
            <div style={{ textAlign: "center", flex: 1 }}>
              <div style={{ fontSize: "44px", lineHeight: 1 }}>{match.away.flag}</div>
              <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "18px", color: navy.cream, letterSpacing: "1px", marginTop: "6px" }}>
                {match.away.name.toUpperCase()}
              </div>
            </div>
          </div>

          <div style={{ textAlign: "center", margin: "16px 0", fontSize: "13px", color: navy.creamMuted, fontWeight: 500 }}>
            📅 {match.date} · {match.time} ET
          </div>

          <div style={{ borderTop: `1px solid ${navy.mid}`, paddingTop: "14px" }}>
            <MiniCountdown kickoff={match.kickoff} />
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function MatchesPage() {
  return (
    <div style={{ minHeight: "100vh", background: navy.deepest, color: navy.cream, fontFamily: "'Outfit',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@400;700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0 }
        .match-card { transition: transform .25s ease, box-shadow .25s ease }
        .match-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.35) }
      `}</style>

      <header style={{
        padding: "28px clamp(20px,5vw,60px)",
        borderBottom: `1px solid ${navy.mid}`,
        display: "flex", alignItems: "center", justifyContent: "space-between", gap: "16px", flexWrap: "wrap",
      }}>
        <Link to="/" style={{
          display: "flex", alignItems: "center", gap: "8px",
          color: navy.slateLight, textDecoration: "none", fontSize: "14px", fontWeight: 600,
        }}>← Back to Copa Connect</Link>
        <span style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "20px", letterSpacing: "2.5px" }}>COPA CONNECT</span>
      </header>

      <main style={{ padding: "48px clamp(20px,5vw,60px)" }}>
        <h1 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(30px,5vw,48px)", marginBottom: "6px" }}>
          MetLife Match Schedule
        </h1>
        <p style={{ color: navy.creamMuted, fontSize: "15px", marginBottom: "36px" }}>
          All 8 World Cup 2026 matches at MetLife Stadium, East Rutherford NJ. Tap a match for carpools, meetups & group hype.
        </p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))",
          gap: "20px",
        }}>
          {matches.map((m) => <MatchCard key={m.id} match={m} />)}
        </div>
      </main>
    </div>
  );
}
