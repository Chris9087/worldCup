import { useState } from "react";

/* ── Post a Ride modal — shared by the home page and match hub ── */
export default function PostRideModal({ theme, navy, onClose, onSubmit }) {
  const [origin, setOrigin]             = useState("NYNJ Stadium");
  const [destination, setDestination]   = useState("");
  const [hour, setHour]                 = useState("");
  const [minute, setMinute]             = useState("");
  const [meridiem, setMeridiem]         = useState("");
  const [carModel, setCarModel]         = useState("");
  const [contact, setContact]           = useState("");
  const [totalSeats, setTotalSeats]     = useState(3);
  const [proofFile, setProofFile]       = useState(null);
  const [proofPreview, setProofPreview] = useState("");
  const [error, setError]               = useState("");
  const [saving, setSaving]             = useState(false);

  const handleFile = (e) => {
    const file = e.target.files?.[0];
    if (!file) { setProofFile(null); setProofPreview(""); return; }
    if (!file.type.startsWith("image/")) {
      setError("Proof must be an image file."); e.target.value = ""; return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("Image must be under 5 MB."); e.target.value = ""; return;
    }
    setError("");
    setProofFile(file);
    setProofPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);
    try {
      if (!hour || !minute || !meridiem) {
        throw new Error("Please select hour, minute, and AM/PM for the departure time.");
      }
      const departureTime = `${hour}:${minute} ${meridiem}`;
      await onSubmit({ origin, destination, departureTime, carModel, contact, totalSeats, proofFile });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  };

  const field = {
    width:"100%", padding:"12px 14px", borderRadius:"10px",
    background:navy.deep, border:`1px solid ${navy.mid}`, color:navy.cream,
    fontSize:"14px", fontFamily:"'Outfit',sans-serif", outline:"none",
  };
  const label = { fontSize:"12px", color:navy.creamMuted, fontWeight:600, marginBottom:"6px", display:"block", letterSpacing:"0.5px" };

  return (
    <div
      onClick={onClose}
      style={{
        position:"fixed", inset:0, zIndex:1000,
        background:"rgba(8,12,22,0.72)", backdropFilter:"blur(4px)",
        display:"flex", alignItems:"center", justifyContent:"center", padding:"20px",
      }}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width:"100%", maxWidth:"440px", background:navy.base,
          border:`1px solid ${navy.mid}`, borderRadius:"20px",
          padding:"28px 26px", boxShadow:"0 24px 60px rgba(0,0,0,0.5)",
        }}>
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:"20px" }}>
          <h2 style={{ fontFamily:"'Playfair Display',serif", fontSize:"22px", color:navy.cream }}>🚗 Offer a Ride</h2>
          <button onClick={onClose} aria-label="Close" style={{
            background:"transparent", border:"none", color:navy.slate,
            fontSize:"22px", cursor:"pointer", lineHeight:1,
          }}>×</button>
        </div>

        <form onSubmit={handleSubmit} style={{ display:"flex", flexDirection:"column", gap:"16px" }}>
          <div>
            <label style={label}>PICKUP LOCATION</label>
            <input style={field} value={origin} onChange={(e) => setOrigin(e.target.value)}
              placeholder="e.g. Newark Penn Station" />
          </div>
          <div>
            <label style={label}>DESTINATION</label>
            <input style={field} value={destination} onChange={(e) => setDestination(e.target.value)}
              placeholder="MetLife Stadium" />
          </div>
          <div>
            <label style={label}>CAR MODEL</label>
            <input style={field} value={carModel} onChange={(e) => setCarModel(e.target.value)}
              placeholder="e.g. Honda Civic 2021" />
          </div>
          <div>
            <label style={label}>PHONE OR INSTAGRAM <span style={{ color:navy.slate, fontWeight:400 }}>(optional)</span></label>
            <input style={field} value={contact} onChange={(e) => setContact(e.target.value)}
              placeholder="e.g. (201) 555-0143 or @your_handle" />
          </div>
          <div>
            <label style={label}>DEPARTURE TIME</label>
            <div style={{ display:"flex", gap:"10px" }}>
              <select style={{ ...field, flex:1 }} value={hour} onChange={(e) => setHour(e.target.value)}>
                <option value="" disabled>Hour</option>
                {Array.from({ length: 12 }, (_, i) => String(i + 1)).map((h) => (
                  <option key={h} value={h}>{h}</option>
                ))}
              </select>
              <select style={{ ...field, flex:1 }} value={minute} onChange={(e) => setMinute(e.target.value)}>
                <option value="" disabled>Min</option>
                {["00","05","10","15","20","25","30","35","40","45","50","55"].map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <select style={{ ...field, width:"90px", flexShrink:0 }} value={meridiem} onChange={(e) => setMeridiem(e.target.value)}>
                <option value="" disabled>AM/PM</option>
                <option value="AM">AM</option>
                <option value="PM">PM</option>
              </select>
            </div>
          </div>
          <div>
            
            <label style={label}>SEATS AVAILABLE</label>

            <div style={{
              marginTop:"8px", fontSize:"12px", color:navy.creamMuted,
              background:navy.deep, border:`1px solid ${navy.mid}`,
              borderRadius:"8px", padding:"8px 10px", lineHeight:1.4,
            }}>
              ⚠️ <strong>OPEN passenger SEATS</strong>, 
              do NOT include yourself or the driver.              
            </div>

            <select style={field} value={totalSeats} onChange={(e) => setTotalSeats(Number(e.target.value))}>
              {[1,2,3,4,5,6,7].map((n) => <option key={n} value={n}>{n} seat{n > 1 ? "s" : ""}</option>)}
            </select>
            
          </div>

          <div>
            <label style={label}>RIDE PROOF <span style={{ color:navy.slate, fontWeight:400 }}>(optional)</span></label>
            <input type="file" accept="image/*" onChange={handleFile}
              style={{ ...field, padding:"10px 12px", cursor:"pointer" }} />
            <div style={{ fontSize:"11px", color:navy.slate, marginTop:"6px", lineHeight:1.4 }}>
              Screenshot of your Uber/Lyft booking, or a photo proving your ride. Max 5 MB.
            </div>
            {proofPreview && (
              <img src={proofPreview} alt="proof preview" style={{
                marginTop:"10px", maxWidth:"100%", maxHeight:"160px",
                borderRadius:"10px", border:`1px solid ${navy.mid}`, display:"block",
              }} />
            )}
          </div>

          {error && (
            <div style={{
              background:"rgba(184,36,59,0.12)", border:"1px solid rgba(184,36,59,0.4)",
              color:"#FF9DAB", borderRadius:"10px", padding:"10px 12px", fontSize:"13px",
            }}>{error}</div>
          )}

          <button type="submit" disabled={saving} style={{
            marginTop:"4px", background:`linear-gradient(135deg, ${theme.light}, ${theme.accent})`,
            border:"none", borderRadius:"12px", padding:"14px", fontSize:"15px",
            fontFamily:"'Outfit',sans-serif", fontWeight:700, color:navy.deepest,
            cursor: saving ? "default" : "pointer", opacity: saving ? 0.7 : 1,
          }}>{saving ? "Posting…" : "Post Ride"}</button>
        </form>
      </div>
    </div>
  );
}
