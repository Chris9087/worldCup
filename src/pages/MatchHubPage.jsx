import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { getMatch, meetupsByMatch } from "../data/matches";
import { navy, themeMap } from "../data/theme";
import { useCountdown } from "../hooks/useCountdown";
import { useRides } from "../hooks/useRides";
import { auth } from "../lib/firebase";
import PostRideModal from "../components/PostRideModal";
import ImageLightbox from "../components/ImageLightbox";

function HeroCountdown({ kickoff }) {
  const { d, h, m, s, done } = useCountdown(kickoff);
  if (done) return <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "28px", color: navy.cream }}>KICKED OFF ⚽</div>;
  return (
    <div style={{ display: "flex", gap: "18px", justifyContent: "center" }}>
      {[["DAYS", d], ["HRS", h], ["MIN", m], ["SEC", s]].map(([label, v]) => (
        <div key={label} style={{ textAlign: "center" }}>
          <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "clamp(28px,5vw,46px)", color: navy.cream, lineHeight: 1, letterSpacing: "2px" }}>
            {String(v).padStart(2, "0")}
          </div>
          <div style={{ fontSize: "10px", color: navy.creamSubtle, letterSpacing: "2.5px", marginTop: "4px", fontWeight: 600 }}>{label}</div>
        </div>
      ))}
    </div>
  );
}

export default function MatchHubPage() {
  const { matchId } = useParams();
  const navigate = useNavigate();
  const match = getMatch(matchId);
  const { rides, bookedRideIds, requestSeat, postRide, deleteRide } = useRides(matchId);
  const [loadingRideId, setLoadingRideId] = useState(null);
  const [rideError, setRideError] = useState(null);
  const [showPostRide, setShowPostRide] = useState(false);
  const [proofUrl, setProofUrl] = useState(null);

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

  if (!match) {
    return (
      <div style={{ minHeight: "100vh", background: navy.deepest, color: navy.cream, fontFamily: "'Outfit',sans-serif", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "16px", padding: "20px", textAlign: "center" }}>
        <div style={{ fontSize: "48px" }}>🔍</div>
        <h1 style={{ fontFamily: "'Playfair Display',serif" }}>Match not found</h1>
        <Link to="/matches" style={{ color: navy.slateLight }}>← Back to schedule</Link>
      </div>
    );
  }

  const meetups = meetupsByMatch[match.id] || [];
  const homeTheme = themeMap[match.home.code];
  const awayTheme = themeMap[match.away.code];
  const homeColor = homeTheme?.accent || navy.slate;
  const awayColor = awayTheme?.accent || navy.slate;
  const accentLight = homeTheme?.light || navy.cream;

  return (
    <div style={{ minHeight: "100vh", background: navy.deepest, color: navy.cream, fontFamily: "'Outfit',sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@400;700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0 }
        .hub-card { transition: transform .2s ease, box-shadow .2s ease }
        .hub-card:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.28) }
      `}</style>

      <header style={{ padding: "24px clamp(20px,5vw,60px)", borderBottom: `1px solid ${navy.mid}` }}>
        <Link to="/matches" style={{ color: navy.slateLight, textDecoration: "none", fontSize: "14px", fontWeight: 600 }}>
          ← All matches
        </Link>
      </header>

      {/* Match hero */}
      <div style={{
        position: "relative", overflow: "hidden",
        padding: "48px clamp(20px,5vw,60px) 56px",
        background: `linear-gradient(180deg, ${navy.deep}, ${navy.base})`,
      }}>
        <div style={{
          position: "absolute", inset: 0, pointerEvents: "none",
          background: `radial-gradient(ellipse 60% 70% at 30% 30%, ${homeColor}22, transparent 60%), radial-gradient(ellipse 60% 70% at 70% 30%, ${awayColor}22, transparent 60%)`,
        }} />
        <div style={{ position: "relative", textAlign: "center" }}>
          <div style={{ fontSize: "12px", color: navy.slateLight, fontWeight: 600, letterSpacing: "2.5px", textTransform: "uppercase", marginBottom: "20px" }}>
            {match.stage} · MetLife Stadium
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: "clamp(16px,5vw,48px)", marginBottom: "24px" }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "clamp(56px,10vw,84px)", lineHeight: 1 }}>{match.home.flag}</div>
              <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "clamp(20px,3vw,30px)", letterSpacing: "1.5px", marginTop: "8px" }}>
                {match.home.name.toUpperCase()}
              </div>
            </div>
            <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "clamp(24px,4vw,40px)", color: navy.slate, letterSpacing: "3px" }}>VS</div>
            <div style={{ textAlign: "center" }}>
              <div style={{ fontSize: "clamp(56px,10vw,84px)", lineHeight: 1 }}>{match.away.flag}</div>
              <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "clamp(20px,3vw,30px)", letterSpacing: "1.5px", marginTop: "8px" }}>
                {match.away.name.toUpperCase()}
              </div>
            </div>
          </div>
          <div style={{ fontSize: "15px", color: navy.creamMuted, fontWeight: 500, marginBottom: "28px" }}>
            📅 {match.date} · {match.time} ET
          </div>
          <HeroCountdown kickoff={match.kickoff} />
        </div>
      </div>

      <main style={{ padding: "44px clamp(20px,5vw,60px)", display: "grid", gap: "44px" }}>
        {/* Carpools */}
        <section>
          <SectionHead icon="🚗" title="Carpools to MetLife" subtitle="Share a ride, split gas, skip the parking chaos." accent={accentLight} />
          {rideError && (
            <div style={{ background: "rgba(184,36,59,0.12)", border: "1px solid rgba(184,36,59,0.4)", color: "#FF9DAB", borderRadius: "10px", padding: "10px 14px", fontSize: "13px", marginBottom: "12px" }}>
              {rideError}
            </div>
          )}
          {rides.length === 0 ? (
            <EmptyState text="No carpools yet — be the first to offer a ride." />
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {rides.map((ride) => {
                const booked   = bookedRideIds.has(ride.id);
                const full     = ride.availableSeats === 0;
                const isLoading = loadingRideId === ride.id;
                const btnLabel = booked ? "Booked ✓" : full ? "FULL" : isLoading ? "..." : `REQUEST · ${ride.availableSeats} OPEN`;
                const btnActive = !booked && !full && !isLoading;
                return (
                  <div key={ride.id} className="hub-card" style={cardStyle()}>
                    <Avatar bg={ride.driverBg} text={ride.driverInitials} />
                    <div style={{ flex: 1, minWidth: "140px" }}>
                      <div style={{ fontSize: "15px", fontWeight: 600, color: navy.cream }}>
                        {ride.driverName}
                        {ride.driverEmail && (
                          <span style={{ fontSize: "14px", fontWeight: 500, color: navy.cream, marginLeft: "8px" }}>· {ride.driverEmail}</span>
                        )}
                      </div>
                      <div style={{ fontSize: "15px", fontWeight: 600, color: navy.cream }}>📍 {ride.origin}{ride.destination ? ` → ${ride.destination}` : ""}</div>
                      {ride.carModel && (
                        <div style={{ fontSize: "13px", color: navy.slate, marginTop: "2px" }}>🚙 {ride.carModel}</div>
                      )}
                      {ride.contact && (
                        <div style={{ fontSize: "13px", color: navy.slate, marginTop: "2px" }}>📱 {ride.contact}</div>
                      )}
                      {ride.proofUrl && (
                        <div style={{ fontSize: "13px", color: "#4ade80", marginTop: "4px", fontWeight: 600 }}>
                          ✅ Verified ride ·{" "}
                          <span onClick={() => setProofUrl(ride.proofUrl)} style={{ textDecoration: "underline", cursor: "pointer" }}>view proof</span>
                        </div>
                      )}
                      {auth.currentUser?.uid === ride.driverId && (
                        <div onClick={() => deleteRide(ride.id)} style={{ fontSize: "12px", color: navy.slate, marginTop: "6px", cursor: "pointer" }}>
                          🗑 Remove my ride
                        </div>
                      )}
                    </div>
                    <div style={{ textAlign: "center", minWidth: "70px" }}>
                      <div style={{ fontSize: "11px", color: navy.slate, fontWeight: 600, letterSpacing: "0.5px" }}>DEPARTS</div>
                      <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "16px", letterSpacing: "1px", color: navy.cream }}>{ride.departureTime}</div>
                    </div>
                    <button
                      disabled={!btnActive}
                      onClick={() => handleRequestSeat(ride.id)}
                      style={{
                        ...pillBtn(btnActive, accentLight),
                        background: booked ? "rgba(52,168,83,0.18)" : undefined,
                        color: booked ? "#4ade80" : undefined,
                        border: booked ? "1px solid rgba(52,168,83,0.4)" : "none",
                      }}
                    >
                      {btnLabel}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
          <div style={{ marginTop: "18px" }}>
            <button
              onClick={() => { if (!auth.currentUser) { navigate("/login"); return; } setRideError(null); setShowPostRide(true); }}
              style={{
                background: `linear-gradient(135deg, ${accentLight}, ${homeColor})`,
                border: "none", borderRadius: "24px", padding: "12px 28px",
                fontSize: "13px", fontFamily: "'Outfit',sans-serif", fontWeight: 600,
                color: navy.deepest, cursor: "pointer",
              }}>🚗 Offer a Ride</button>
          </div>
        </section>

        {/* Meetups */}
        <section>
          <SectionHead icon="📍" title="Fan Meetups" subtitle="Tailgates, watch-ups, and marches before kickoff." accent={accentLight} />
          {meetups.length === 0 ? (
            <EmptyState text="No meetups posted yet — post the first one." />
          ) : (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: "14px" }}>
              {meetups.map((mu) => (
                <div key={mu.id} className="hub-card" style={{ ...cardStyle(), flexDirection: "column", alignItems: "flex-start", gap: "8px" }}>
                  <div style={{ fontSize: "15px", fontWeight: 600, color: navy.cream }}>{mu.title}</div>
                  <div style={{ fontSize: "13px", color: navy.slate }}>📍 {mu.place} · {mu.time}</div>
                  <div style={{ display: "flex", justifyContent: "space-between", width: "100%", alignItems: "center", marginTop: "4px" }}>
                    <span style={{ fontSize: "12px", color: navy.slateLight }}>by {mu.host}</span>
                    <span style={{ fontSize: "12px", color: accentLight, fontWeight: 600 }}>{mu.going} going</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Group hype */}
        <section>
          <SectionHead icon="🔥" title="Group Hype" subtitle="Rep your colors. Join the crew for this match." accent={accentLight} />
          <div style={{ display: "flex", gap: "14px", flexWrap: "wrap" }}>
            {[match.home, match.away].map((team) => {
              const t = themeMap[team.code];
              const color = t?.accent || navy.slate;
              return (
                <div key={team.code + team.name} className="hub-card" style={{
                  ...cardStyle(), flex: "1 1 240px", justifyContent: "space-between",
                  border: `1px solid ${color}55`,
                }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <div style={{ fontSize: "36px" }}>{team.flag}</div>
                    <div>
                      <div style={{ fontFamily: "'Bebas Neue',sans-serif", fontSize: "20px", letterSpacing: "1px", color: navy.cream }}>
                        {team.name.toUpperCase()}
                      </div>
                      <div style={{ fontSize: "12px", color: navy.slate }}>Fan crew</div>
                    </div>
                  </div>
                  <button style={{
                    border: `1.5px solid ${color}`, background: "transparent", color: t?.light || navy.cream,
                    borderRadius: "10px", padding: "8px 16px", fontSize: "12px", fontWeight: 600,
                    fontFamily: "'Outfit',sans-serif", cursor: "pointer", letterSpacing: "0.5px",
                  }}>JOIN CREW</button>
                </div>
              );
            })}
          </div>
        </section>
      </main>

      {showPostRide && (
        <PostRideModal
          theme={{ accent: homeColor, light: accentLight }}
          navy={navy}
          onClose={() => setShowPostRide(false)}
          onSubmit={async (form) => {
            await postRide(form);
            setShowPostRide(false);
          }}
        />
      )}
      {proofUrl && <ImageLightbox src={proofUrl} onClose={() => setProofUrl(null)} />}
    </div>
  );
}

/* ── small presentational helpers ── */
function SectionHead({ icon, title, subtitle, accent }) {
  return (
    <div style={{ marginBottom: "18px" }}>
      <h2 style={{ fontFamily: "'Playfair Display',serif", fontSize: "clamp(22px,3.5vw,30px)", color: accent }}>
        {icon} {title}
      </h2>
      <p style={{ fontSize: "13px", color: navy.creamMuted, marginTop: "4px" }}>{subtitle}</p>
    </div>
  );
}
function Avatar({ bg, text }) {
  return (
    <div style={{
      width: "48px", height: "48px", borderRadius: "14px", background: bg,
      display: "flex", alignItems: "center", justifyContent: "center",
      color: "#fff", fontWeight: 700, fontSize: "15px", flexShrink: 0,
    }}>{text}</div>
  );
}
function EmptyState({ text }) {
  return <div style={{ color: navy.slate, fontSize: "14px", padding: "20px", textAlign: "center", border: `1px dashed ${navy.mid}`, borderRadius: "12px" }}>{text}</div>;
}
function cardStyle() {
  return {
    background: navy.base, borderRadius: "14px", padding: "18px 20px",
    border: `1px solid ${navy.mid}`, boxShadow: "0 2px 12px rgba(0,0,0,0.15)",
    display: "flex", alignItems: "center", gap: "16px", flexWrap: "wrap",
  };
}
function pillBtn(active, accent) {
  return {
    background: active ? `linear-gradient(135deg, ${navy.mid}, ${navy.light})` : navy.mid,
    color: active ? accent : navy.slate,
    border: "none", borderRadius: "10px", padding: "10px 18px", fontSize: "12px",
    fontWeight: 600, fontFamily: "'Outfit',sans-serif", cursor: active ? "pointer" : "default",
    letterSpacing: "0.5px", flexShrink: 0,
  };
}
