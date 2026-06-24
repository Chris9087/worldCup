import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { auth, db } from "../lib/firebase";
import { GoogleAuthProvider, signInWithPopup } from "firebase/auth";
import { doc, setDoc, serverTimestamp } from "firebase/firestore";

// ── Email/Password auth (commented out — enable when ready) ──
// import {
//   createUserWithEmailAndPassword,
//   signInWithEmailAndPassword,
//   updateProfile,
// } from "firebase/auth";

/* ── Navy palette (matches CopaConnect) ── */
const navy = {
  deepest: "#0E1626",
  deep:    "#152138",
  base:    "#1B2A47",
  mid:     "#243558",
  light:   "#314470",
  slate:   "#6B85A8",
  slateLight: "#90AACB",
  cream:   "#FBEAD6",
  creamMuted:   "rgba(251,234,214,0.78)",
  creamSubtle:  "rgba(251,234,214,0.5)",
  creamFaint:   "rgba(251,234,214,0.18)",
};
// const ACCENT       = "#B8243B";    // re-enable with email/password form
// const ACCENT_LIGHT = "#F5DCC0";

const googleProvider = new GoogleAuthProvider();

export default function LoginPage() {
  const navigate  = useNavigate();
  const [error,   setError]   = useState("");
  const [loading, setLoading] = useState(false);

  // ── Email/Password state (commented out — enable when ready) ──
  // const [mode,     setMode]    = useState("signup"); // "signup" | "login"
  // const [username, setUsername] = useState("");
  // const [email,    setEmail]   = useState("");
  // const [password, setPassword] = useState("");
  // const [confirm,  setConfirm] = useState("");
  // const [success,  setSuccess] = useState("");

  const handleGoogle = async () => {
    setError("");
    setLoading(true);
    try {
      const { user } = await signInWithPopup(auth, googleProvider);
      await setDoc(doc(db, "users", user.uid), {
        name:      user.displayName,
        email:     user.email,
        createdAt: serverTimestamp(),
      }, { merge: true });
      navigate("/");
    } catch (err) {
      if (err.code !== "auth/popup-closed-by-user") {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  // ── Email/Password submit (commented out — enable when ready) ──
  // const handleSubmit = async (e) => {
  //   e.preventDefault();
  //   setError(""); setSuccess("");
  //   if (!email.trim() || !password) { setError("Please enter an email and password."); return; }
  //   if (mode === "signup" && username.trim().length < 3) { setError("Display name must be at least 3 characters."); return; }
  //   if (password.length < 6) { setError("Password must be at least 6 characters."); return; }
  //   if (mode === "signup" && password !== confirm) { setError("Passwords don't match."); return; }
  //   setLoading(true);
  //   if (mode === "signup") {
  //     const { user } = await createUserWithEmailAndPassword(auth, email.trim(), password);
  //     await updateProfile(user, { displayName: username.trim() });
  //     setSuccess("Account created! You're now signed in.");
  //     navigate("/");
  //   } else {
  //     await signInWithEmailAndPassword(auth, email.trim(), password);
  //     navigate("/");
  //   }
  //   setLoading(false);
  // };

  return (
    <div style={{
      minHeight: "100vh",
      background: `radial-gradient(1200px 600px at 50% -10%, ${navy.base}, ${navy.deepest} 60%)`,
      color: navy.cream,
      fontFamily: "'Outfit',sans-serif",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "40px 20px",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Outfit:wght@300;400;500;600;700&family=Playfair+Display:wght@400;700&display=swap');
        * { box-sizing:border-box; margin:0; padding:0 }
        @keyframes fadeUp { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .auth-card { animation: fadeUp .6s ease-out both }
        .google-btn {
          transition: transform .15s ease, box-shadow .2s ease, filter .2s ease;
          display: flex; align-items: center; justify-content: center; gap: 12px;
          width: 100%; padding: 14px 0; border-radius: 12px; border: none;
          cursor: pointer; font-size: 15px; font-weight: 600;
          font-family: 'Outfit', sans-serif;
          background: #fff; color: #1F1F1F;
          box-shadow: 0 2px 12px rgba(0,0,0,0.25);
        }
        .google-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.35); filter: brightness(1.03) }
        .google-btn:active { transform: translateY(0) }
        .google-btn:disabled { opacity: 0.65; cursor: not-allowed }
      `}</style>

      <div className="auth-card" style={{ width: "100%", maxWidth: "420px" }}>
        {/* Brand */}
        <div style={{ textAlign: "center", marginBottom: "28px" }}>
          <div style={{ fontSize: "40px", lineHeight: 1, marginBottom: "10px" }}>🏆</div>
          <div style={{
            fontFamily: "'Bebas Neue',sans-serif",
            fontSize: "30px", letterSpacing: "4px", color: navy.cream,
          }}>COPA CONNECT</div>
          <div style={{ fontSize: "13px", color: navy.creamSubtle, marginTop: "4px" }}>
            World Cup 2026 · MetLife Stadium
          </div>
        </div>

        {/* Card */}
        <div style={{
          background: navy.base,
          border: `1px solid ${navy.mid}`,
          borderRadius: "20px",
          padding: "32px 26px 30px",
          boxShadow: "0 24px 60px rgba(0,0,0,0.45)",
        }}>
          <h1 style={{
            fontFamily: "'Playfair Display',serif",
            fontSize: "24px", fontWeight: 700,
            marginBottom: "6px", color: navy.cream, textAlign: "center",
          }}>Welcome</h1>
          <p style={{
            fontSize: "14px", color: navy.creamSubtle,
            marginBottom: "28px", textAlign: "center",
          }}>
            Sign in to join the matchday community.
          </p>

          {/* Google Sign In */}
          <button
            className="google-btn"
            onClick={handleGoogle}
            disabled={loading}
          >
            {/* Google "G" logo */}
            <svg width="20" height="20" viewBox="0 0 48 48">
              <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/>
              <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/>
              <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/>
              <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/>
              <path fill="none" d="M0 0h48v48H0z"/>
            </svg>
            {loading ? "Signing in…" : "Continue with Google"}
          </button>

          {error && (
            <div style={{
              background: "rgba(184,36,59,0.12)",
              border: `1px solid rgba(184,36,59,0.4)`,
              color: "#FF9DAB", borderRadius: "10px",
              padding: "10px 12px", fontSize: "13px", marginTop: "16px",
            }}>
              {error}
            </div>
          )}

          {/* ── Email/Password form (commented out — enable when ready) ── */}
          {/* <div style={{ display:"flex", alignItems:"center", gap:"12px", margin:"24px 0" }}>
            <div style={{ flex:1, height:"1px", background:navy.mid }} />
            <span style={{ fontSize:"12px", color:navy.slate }}>or</span>
            <div style={{ flex:1, height:"1px", background:navy.mid }} />
          </div>
          <form onSubmit={handleSubmit}> ... email/password fields ... </form> */}
        </div>

        <div style={{ textAlign: "center", marginTop: "22px" }}>
          <Link to="/" style={{
            fontSize: "13px", color: navy.slateLight,
            textDecoration: "none", fontWeight: 600,
          }}>← Continue as guest</Link>
        </div>
      </div>
    </div>
  );
}
