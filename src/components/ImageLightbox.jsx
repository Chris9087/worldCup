/* ── Full-size image viewer — click outside or × to close ── */
export default function ImageLightbox({ src, onClose }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 1100,
        background: "rgba(8,12,22,0.85)", backdropFilter: "blur(4px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: "20px",
      }}>
      <button onClick={onClose} aria-label="Close" style={{
        position: "fixed", top: "20px", right: "24px",
        background: "transparent", border: "none", color: "#FBEAD6",
        fontSize: "32px", cursor: "pointer", lineHeight: 1,
      }}>×</button>
      <img
        src={src}
        alt="ride proof"
        onClick={(e) => e.stopPropagation()}
        style={{
          maxWidth: "90vw", maxHeight: "90vh", objectFit: "contain",
          borderRadius: "12px", boxShadow: "0 24px 60px rgba(0,0,0,0.6)",
        }}
      />
    </div>
  );
}
