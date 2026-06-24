import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
if (MAPBOX_TOKEN) mapboxgl.accessToken = MAPBOX_TOKEN;

/* Ecuadorian restaurants across Queens, Manhattan & North Jersey.
   Region: "nyc" (Queens + Manhattan) or "nj". */
const restaurants = [
  {
    id: 1, name: "Rincon Melania", region: "nyc",
    neighborhood: "Long Island City, Queens", address: "35-19 Queens Blvd, Long Island City, NY 11101",
    phone: "(718) 361-1905", website: "https://www.rinconmelanianyc.com",
    rating: 4.5, reviewCount: 210, priceLevel: "$$", style: "Coastal Ecuadorian", since: null,
    lat: 40.7459, lng: -73.9305,
    vibe: "A homey Queens Blvd spot where coastal Ecuadorian classics come out generous and unfussy. Tables fill up with families on weekends and the kitchen leans into seafood done the Manabí way.",
    mustTry: ["Encebollado", "Ceviche de Camarón", "Arroz con Menestra y Carne", "Bolón de Verde", "Jugo de Naranjilla"],
    reviewSnippets: [
      "Encebollado tasted like home — the broth was rich and the fish perfectly cooked.",
      "Huge portions for the price. The menestra with steak is a must.",
      "Friendly service and authentic coastal flavors. We come back every weekend.",
    ],
    tags: ["Seafood", "Family-Friendly", "Cash-Friendly", "Coastal"],
  },
  {
    id: 2, name: "Leticia's Restaurant", region: "nyc",
    neighborhood: "Corona, Queens", address: "40-32 National St, Corona, NY 11368",
    phone: "(718) 577-8180", website: "https://www.leticiasrestaurant.com",
    rating: 4.4, reviewCount: 340, priceLevel: "$$$", style: "Modern Ecuadorian", since: null,
    lat: 40.7494, lng: -73.8688,
    vibe: "A modern, NYT-featured take on Ecuadorian cuisine in Corona, pairing elevated sierra and coastal plates with craft cocktails. A polished setting with a strong local following.",
    mustTry: ["Hornado", "Seco de Pollo", "Guatita", "Llapingachos", "Morocho"],
    reviewSnippets: [
      "The hornado here is the real deal — crispy pork with mote and llapingachos.",
      "Tastes exactly like my grandmother's cooking. Generous plates, fair prices.",
      "Guatita was creamy and comforting. A true taste of Ecuador in Queens.",
    ],
    tags: ["Modern", "NYT-Featured", "Cocktails", "Group-Friendly"],
  },
  {
    id: 3, name: "Barzola Restaurant", region: "nyc",
    neighborhood: "Jackson Heights, Queens", address: "92-12 37th Ave, Jackson Heights, NY 11372",
    phone: "(718) 205-6900", website: "https://barzola1987.com",
    rating: 4.3, reviewCount: 520, priceLevel: "$$", style: "Guayaquil-Style Ecuadorian", since: null,
    lat: 40.7493, lng: -73.8755,
    vibe: "Named for the famous Guayaquil market, this Jackson Heights staple is a go-to for big plates of coastal cooking and a lively, soccer-on-the-TV atmosphere on match days.",
    mustTry: ["Ceviche Mixto", "Arroz Marinero", "Cazuela de Mariscos", "Patacones", "Cerveza Pilsener"],
    reviewSnippets: [
      "Cazuela de mariscos was packed with seafood and full of flavor.",
      "Great spot to watch the Ecuador match with a Pilsener and a big ceviche.",
      "Authentic Guayaco cooking — the arroz marinero is excellent.",
    ],
    tags: ["Seafood", "Match Day", "Roosevelt Ave", "Full Bar"],
  },
  {
    id: 4, name: "La Hueca EPA", region: "nyc",
    neighborhood: "Corona, Queens", address: "104-22 Northern Blvd, Corona, NY 11368",
    phone: "(347) 527-2939", website: "https://lahuecaepanyc.com",
    rating: 4.5, reviewCount: 180, priceLevel: "$$", style: "Ecuadorian Comfort Food", since: null,
    lat: 40.7556, lng: -73.8625,
    vibe: "A 'hueca' is a hole-in-the-wall favorite, and this Corona spot earns the name — unpretentious, packed at lunch, and beloved for hearty daily specials.",
    mustTry: ["Caldo de Bola", "Seco de Chivo", "Bandera (Mixed Plate)", "Empanadas de Verde", "Colada Morada"],
    reviewSnippets: [
      "Caldo de bola was outstanding — the plantain dumpling was perfect.",
      "Daily specials are huge and cheap. A real hidden gem in Corona.",
      "Seco de chivo melted off the bone. Felt like eating back home.",
    ],
    tags: ["Hidden Gem", "Lunch Specials", "Comfort Food", "Cash-Friendly"],
  },
  {
    id: 5, name: "La Casa Del Cuy", region: "nyc",
    neighborhood: "Corona, Queens", address: "105-07 Northern Blvd, Corona, NY 11368",
    phone: "(347) 777-4410", website: null,
    rating: 4.6, reviewCount: 260, priceLevel: "$$$", style: "Andean Specialty (Cuy)", since: null,
    lat: 40.7559, lng: -73.8607,
    vibe: "One of the few spots in the city serving cuy (roast guinea pig), the Andean delicacy. A destination restaurant for the highland Ecuadorian community and the adventurous.",
    mustTry: ["Cuy Asado", "Fritada", "Mote con Chicharrón", "Yahuarlocro", "Chicha"],
    reviewSnippets: [
      "Came specifically for the cuy and it did not disappoint — crispy and traditional.",
      "Rare to find authentic Andean food like this in NYC. Worth the trip to Corona.",
      "Fritada and mote were spot on. A real piece of the sierra.",
    ],
    tags: ["Cuy", "Andean", "Destination", "Traditional"],
  },
  {
    id: 6, name: "La Morenita Ecuatoriana Restaurant", region: "nyc",
    neighborhood: "Corona, Queens", address: "100-08 Northern Blvd, Corona, NY 11368",
    phone: "(718) 699-2797", website: null,
    rating: 4.4, reviewCount: 195, priceLevel: "$$", style: "Homestyle Ecuadorian", since: null,
    lat: 40.7551, lng: -73.8662,
    vibe: "A bright, welcoming Corona dining room serving generous home-cooked plates. Known for breakfast bolones and a steady stream of regulars who treat it like a second kitchen.",
    mustTry: ["Bolón Mixto", "Encebollado", "Churrasco", "Tigrillo", "Batido de Mora"],
    reviewSnippets: [
      "Best bolón in the neighborhood — comes with a great cup of coffee.",
      "Churrasco plate was loaded and delicious. Super friendly staff.",
      "Tigrillo for breakfast is a treat. Authentic and filling.",
    ],
    tags: ["Breakfast", "Homestyle", "Bolones", "Family-Friendly"],
  },
  {
    id: 7, name: "Cuencanito Sport Bar Restaurant", region: "nyc",
    neighborhood: "Woodside, Queens", address: "47-61 47th St, Woodside, NY 11377",
    phone: "(718) 472-0101", website: "https://cuencanito.com",
    rating: 4.2, reviewCount: 150, priceLevel: "$$", style: "Ecuadorian Sports Bar", since: null,
    lat: 40.7440, lng: -73.9087,
    vibe: "Named for Cuenca, this Woodside sports bar pairs cold Pilseners with full Ecuadorian plates. The place to be when the Tri plays — screens everywhere, flags up, crowd loud.",
    mustTry: ["Ceviche", "Alitas (Wings)", "Salchipapas", "Seco de Pollo", "Pilsener Bucket"],
    reviewSnippets: [
      "Packed for every Ecuador match — best atmosphere to watch the game.",
      "Good food, cold beer, and the games on every screen. What more do you need?",
      "Salchipapas and a Pilsener while watching La Tri — perfect night.",
    ],
    tags: ["Match Day", "Sports Bar", "Late Night", "Full Bar"],
  },
  {
    id: 8, name: "Restaurante Ecuatoriano Genesis", region: "nyc",
    neighborhood: "Inwood, Manhattan", address: "538 W 207th St, New York, NY 10034",
    phone: "(212) 942-1222", website: null,
    rating: 4.4, reviewCount: 230, priceLevel: "$$", style: "Homestyle Ecuadorian", since: null,
    lat: 40.8674, lng: -73.9201,
    vibe: "An uptown Manhattan favorite in Inwood, serving the Dominican-Ecuadorian neighborhood with big plates of seco, hornado, and weekend caldos. Casual, friendly, and always busy.",
    mustTry: ["Hornado", "Caldo de Salchicha", "Seco de Carne", "Llapingachos", "Maduro Frito"],
    reviewSnippets: [
      "Uptown gem — the hornado on weekends sells out fast, get there early.",
      "Generous, comforting, and authentic. The seco is fantastic.",
      "A taste of Ecuador in Inwood. Friendly owners and great prices.",
    ],
    tags: ["Uptown", "Weekend Caldos", "Homestyle", "Hornado"],
  },
  {
    id: 9, name: "El Sabroso", region: "nyc",
    neighborhood: "Garment District, Manhattan", address: "265 W 37th St, New York, NY 10018",
    phone: "(917) 528-2380", website: "https://elsabrosony.com",
    rating: 4.6, reviewCount: 410, priceLevel: "$", style: "Lunch Counter (Latin/Ecuadorian)", since: null,
    lat: 40.7536, lng: -73.9912,
    vibe: "A legendary cash-only lunch counter hidden in the Garment District. Tiny, fast, and famous among workers for an unbeatable-value combo plate. Get there before the midday rush.",
    mustTry: ["Combo Plate (Pernil + Rice + Beans)", "Roast Chicken", "Sweet Plantains", "Avocado Salad", "Fresh Juice"],
    reviewSnippets: [
      "Best lunch deal in Midtown — a massive plate for a few dollars, cash only.",
      "Line out the door at noon for a reason. Pernil is incredible.",
      "A Garment District secret. Fast, cheap, and genuinely delicious.",
    ],
    tags: ["Cash Only", "Lunch Deal", "Quick Bite", "Best Value"],
  },
  {
    id: 10, name: "Conchy's Restaurant", region: "nj",
    neighborhood: "Union City, NJ", address: "612 New York Ave, Union City, NJ 07087",
    phone: null, website: null,
    rating: 4.5, reviewCount: 175, priceLevel: "$$", style: "Coastal Ecuadorian", since: null,
    lat: 40.7649, lng: -74.0263,
    vibe: "A Union City coastal spot named for the conchas (clams) it does so well. Bergenline Avenue's Ecuadorian community packs in for ceviche and encebollado on the weekends.",
    mustTry: ["Ceviche de Concha", "Encebollado", "Arroz con Camarones", "Bolón de Verde", "Cerveza"],
    reviewSnippets: [
      "The conchas ceviche is the best in North Jersey, hands down.",
      "Authentic coastal Ecuadorian — encebollado on Sunday is a tradition here.",
      "Generous seafood plates and a warm, welcoming room.",
    ],
    tags: ["Seafood", "Bergenline", "Weekend Favorite", "Coastal"],
  },
  {
    id: 11, name: "Las Peñas Restaurant", region: "nj",
    neighborhood: "West New York, NJ", address: "5408 Bergenline Ave, West New York, NJ 07093",
    phone: null, website: null,
    rating: 4.4, reviewCount: 160, priceLevel: "$$", style: "Homestyle Ecuadorian", since: null,
    lat: 40.7889, lng: -74.0103,
    vibe: "Named for the historic Guayaquil neighborhood of Las Peñas, this West New York spot serves hearty home cooking to a loyal crowd. Comfort food, big plates, family vibes.",
    mustTry: ["Guatita", "Caldo de Bola", "Seco de Pollo", "Patacones", "Morocho"],
    reviewSnippets: [
      "Guatita and rice took me straight back to Guayaquil.",
      "Family-run and it shows — everything tastes homemade and loving.",
      "Big portions, great prices, and the caldo de bola is a must.",
    ],
    tags: ["Homestyle", "Family-Run", "Comfort Food", "Coastal"],
  },
  {
    id: 12, name: "Sabor 593 Ecuadorian Restaurant", region: "nj",
    neighborhood: "Union City, NJ", address: "3417 Bergenline Ave, Union City, NJ 07087",
    phone: null, website: null,
    rating: 4.6, reviewCount: 240, priceLevel: "$$", style: "Modern Ecuadorian", since: null,
    lat: 40.7592, lng: -74.0277,
    vibe: "The '593' is Ecuador's country code, and this Union City spot wears its pride proudly — a brighter, more modern take on Ecuadorian classics with a strong coastal lineup.",
    mustTry: ["Encebollado", "Ceviche Mixto", "Churrasco", "Bolón Mixto", "Jugo de Maracuyá"],
    reviewSnippets: [
      "Modern, clean, and the food is excellent — encebollado is top tier.",
      "Proud Ecuadorian flavors with a fresh presentation. Loved the churrasco.",
      "A great addition to Union City's Latin food scene. Will be back.",
    ],
    tags: ["Modern", "Seafood", "Bergenline", "Proudly Ecuadorian"],
  },
  {
    id: 13, name: "La Casita Del Bolon", region: "nj",
    neighborhood: "Newark — Ironbound", address: "42 Fleming Ave, Newark, NJ 07105",
    phone: "(973) 998-9260", website: null,
    rating: 4.5, reviewCount: 200, priceLevel: "$$", style: "Ecuadorian Breakfast & Coast", since: null,
    lat: 40.7327, lng: -74.1567,
    vibe: "A bolón specialist tucked into Newark's Ironbound, surrounded by the city's Brazilian and Portuguese scene. The morning destination for green-plantain bolones and strong coffee.",
    mustTry: ["Bolón de Chicharrón", "Bolón de Queso", "Encebollado", "Tigrillo", "Café Pasado"],
    reviewSnippets: [
      "The name says it all — the bolones are perfect, crispy and stuffed.",
      "Best Ecuadorian breakfast in Newark. The tigrillo is incredible.",
      "Cozy, authentic, and close to MetLife. A great pre-match breakfast stop.",
    ],
    tags: ["Breakfast", "Bolones", "Near Stadium", "Ironbound"],
  },
  {
    id: 14, name: "Chulla Vida", region: "nj",
    neighborhood: "Union City, NJ", address: "3019 Bergenline Ave, Union City, NJ 07087",
    phone: null, website: null,
    rating: 4.5, reviewCount: 185, priceLevel: "$$", style: "Contemporary Ecuadorian", since: null,
    lat: 40.7565, lng: -74.0285,
    vibe: "'Una chulla vida' — you only live once — and this Union City spot makes the most of it with vibrant, contemporary Ecuadorian plates and a lively, colorful room.",
    mustTry: ["Ceviche de Camarón", "Encocado", "Seco de Chivo", "Patacones con Queso", "Canelazo"],
    reviewSnippets: [
      "Encocado was rich and coconutty — a coastal dish done beautifully.",
      "Fun, colorful spot with seriously good food. The ceviche is fresh.",
      "Great vibe and authentic flavors. Perfect for a celebratory dinner.",
    ],
    tags: ["Contemporary", "Seafood", "Bergenline", "Lively"],
  },
  {
    id: 15, name: "Okey Restaurant", region: "nj",
    neighborhood: "West New York, NJ", address: "6114 Bergenline Ave, West New York, NJ 07093",
    phone: null, website: null,
    rating: 4.3, reviewCount: 140, priceLevel: "$$", style: "Ecuadorian Seafood & Grill", since: null,
    lat: 40.7929, lng: -74.0080,
    vibe: "A friendly Bergenline Avenue spot known for Ecuadorian seafood and grilled dishes. Casual and welcoming, the kind of place regulars treat like a kitchen away from home.",
    mustTry: ["Ceviche Mixto", "Parrillada", "Encebollado", "Churrasco", "Batido"],
    reviewSnippets: [
      "Great grilled plates and fresh seafood — the parrillada is a feast.",
      "Reliable, friendly, and always tasty. A neighborhood staple.",
      "Encebollado and a batido hit the spot every time.",
    ],
    tags: ["Seafood", "Grill", "Bergenline", "Casual"],
  },
];

const METLIFE = { lat: 40.8128, lng: -74.0742, name: "MetLife Stadium" };

/* ─── Shared helpers ─── */

function StarRating({ rating, size = 18 }) {
  const full = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.3;
  const stars = [];
  for (let i = 0; i < 5; i++) {
    if (i < full) stars.push(<span key={i} style={{ color: "#FFD100", fontSize: size }}>★</span>);
    else if (i === full && hasHalf) stars.push(
      <span key={i} style={{ position: "relative", display: "inline-block", width: size, fontSize: size }}>
        <span style={{ color: "#3a3a3a20" }}>★</span>
        <span style={{ position: "absolute", left: 0, top: 0, overflow: "hidden", width: "50%", color: "#FFD100" }}>★</span>
      </span>
    );
    else stars.push(<span key={i} style={{ color: "#3a3a3a20", fontSize: size }}>★</span>);
  }
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>{stars}</span>;
}

/* ─── Reusable Mapbox GL map ───
   Renders all (filtered) restaurants + MetLife as markers. Flies to `selectedId`
   when it changes and opens that marker's popup. Calls onSelect when a pin is clicked. */

const REGION_COLOR = { nj: "#034EA2", nyc: "#CE1126" };

function MapboxMap({ items, selectedId, onSelect, fitPreset, style = "mapbox://styles/mapbox/streets-v12" }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersRef = useRef({});      // id -> { marker, popup }
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;
  const [ready, setReady] = useState(false);

  // Init map once
  useEffect(() => {
    if (!MAPBOX_TOKEN || !containerRef.current || mapRef.current) return;
    const map = new mapboxgl.Map({
      container: containerRef.current,
      style,
      center: [METLIFE.lng, METLIFE.lat],
      zoom: 10.5,
    });
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), "top-right");
    map.on("load", () => setReady(true));
    mapRef.current = map;
    return () => { map.remove(); mapRef.current = null; markersRef.current = {}; };
  }, [style]);

  // (Re)build markers when the item set changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;

    // Clear old markers
    Object.values(markersRef.current).forEach(({ marker }) => marker.remove());
    markersRef.current = {};

    // MetLife stadium marker
    const stadiumEl = document.createElement("div");
    stadiumEl.style.cssText = "font-size:26px;line-height:1;cursor:default;filter:drop-shadow(0 2px 3px rgba(0,0,0,.3))";
    stadiumEl.textContent = "🏟️";
    new mapboxgl.Marker({ element: stadiumEl, anchor: "center" })
      .setLngLat([METLIFE.lng, METLIFE.lat])
      .setPopup(new mapboxgl.Popup({ offset: 18, closeButton: false })
        .setHTML(`<strong style="font-family:Georgia,serif">MetLife Stadium</strong><br/><span style="font-size:11px;color:#6B6355">FIFA World Cup 2026</span>`))
      .addTo(map);

    // Restaurant markers
    items.forEach((r) => {
      const color = REGION_COLOR[r.region] || "#034EA2";
      const el = document.createElement("div");
      el.setAttribute("data-pin", String(r.id));
      el.style.cssText = `width:30px;height:30px;border-radius:50% 50% 50% 0;background:${color};` +
        `transform:rotate(-45deg);border:2.5px solid #FFFDF7;box-shadow:0 2px 6px rgba(0,0,0,.3);` +
        `cursor:pointer;display:flex;align-items:center;justify-content:center`;
      const inner = document.createElement("span");
      inner.style.cssText = "transform:rotate(45deg);color:#fff;font-size:10px;font-weight:700;font-family:system-ui";
      inner.textContent = String(r.rating);
      el.appendChild(inner);

      const popup = new mapboxgl.Popup({ offset: 22, closeButton: false })
        .setHTML(
          `<div style="font-family:system-ui;min-width:150px">` +
          `<strong style="font-family:Georgia,serif;font-size:13px">${r.name}</strong>` +
          `<div style="font-size:11px;color:#6B6355;margin-top:2px">${r.neighborhood}</div>` +
          `<div style="font-size:11px;color:#C98A00;margin-top:3px">★ ${r.rating} · ${r.priceLevel}</div>` +
          `</div>`
        );

      const marker = new mapboxgl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([r.lng, r.lat])
        .setPopup(popup)
        .addTo(map);

      el.addEventListener("click", (e) => { e.stopPropagation(); onSelectRef.current?.(r.id); });
      markersRef.current[r.id] = { marker, popup };
    });
  }, [items, ready]);

  // Fly to + open popup for the selected restaurant
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready) return;
    if (selectedId == null) return;
    const r = items.find((x) => x.id === selectedId);
    const entry = markersRef.current[selectedId];
    if (!r || !entry) return;
    map.flyTo({ center: [r.lng, r.lat], zoom: 14, speed: 1.2, essential: true });
    Object.values(markersRef.current).forEach(({ popup }) => popup.isOpen() && popup.remove());
    entry.marker.togglePopup();
  }, [selectedId, ready, items]);

  // Fly to a region preset (only when nothing specific is selected)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !ready || !fitPreset || selectedId != null) return;
    map.flyTo({ center: fitPreset.center, zoom: fitPreset.zoom, speed: 1.1, essential: true });
  }, [fitPreset, ready, selectedId]);

  if (!MAPBOX_TOKEN) {
    return (
      <div style={{
        height: "100%", minHeight: 320, borderRadius: 16, border: "1px dashed #d5cfc3",
        background: "#EDE8DB", display: "flex", alignItems: "center", justifyContent: "center",
        textAlign: "center", padding: 24, color: "#6B6355", fontSize: 13, fontFamily: "system-ui",
      }}>
        Map needs a Mapbox token. Add <code style={{ background:"#fff", padding:"1px 5px", borderRadius:4 }}>VITE_MAPBOX_TOKEN</code> to your <code style={{ background:"#fff", padding:"1px 5px", borderRadius:4 }}>.env</code> and reload.
      </div>
    );
  }

  return (
    <div ref={containerRef} style={{
      width: "100%", height: "100%", minHeight: 320,
      borderRadius: 16, overflow: "hidden", border: "1px solid #d5cfc3",
    }} />
  );
}

/* ─── Map View (Mapbox GL) ─── */

const MAP_PRESETS = {
  all:      { center: [-73.95, 40.78], zoom: 9.8 },
  nyc:      { center: [-73.89, 40.75], zoom: 11.4 },
  nj:       { center: [-74.03, 40.77], zoom: 12.6 },
  stadium:  { center: [METLIFE.lng, METLIFE.lat], zoom: 12.2 },
};

function MapView({ onSelectRestaurant }) {
  const [selected, setSelected] = useState(null);
  const [mapFilter, setMapFilter] = useState("all");

  const regionKey = mapFilter === "stadium" ? "nj" : mapFilter;
  const filtered = restaurants.filter((r) => regionKey === "all" || r.region === regionKey);
  const active = selected ? restaurants.find((r) => r.id === selected) : null;

  return (
    <div style={{ padding: "0 0 20px" }}>
      {/* Region filter */}
      <div style={{ display: "flex", gap: 6, marginBottom: 10, justifyContent: "center", flexWrap: "wrap" }}>
        {[
          { key: "nyc",     label: "NYC (Queens & Manhattan)", emoji: "🗽" },
          { key: "nj",      label: "North Jersey", emoji: "📍" },
          { key: "stadium", label: "Near Stadium", emoji: "🏟️" },
          { key: "all",     label: "All", emoji: "🍽️" },
        ].map((t) => (
          <button key={t.key} onClick={() => { setMapFilter(t.key); setSelected(null); }} style={{
            padding: "6px 14px", border: "1.5px solid",
            borderColor: mapFilter === t.key ? "#034EA2" : "#d5cfc3",
            borderRadius: 20, fontSize: 12, fontWeight: mapFilter === t.key ? 700 : 400,
            cursor: "pointer", fontFamily: "system-ui",
            background: mapFilter === t.key ? "#034EA2" : "transparent",
            color: mapFilter === t.key ? "#fff" : "#6B6355",
          }}>
            {t.emoji} {t.label}
          </button>
        ))}
      </div>

      {/* Mapbox map */}
      <div style={{ height: 460 }}>
        <MapboxMap
          items={filtered}
          selectedId={selected}
          onSelect={(id) => setSelected(id)}
          fitPreset={MAP_PRESETS[mapFilter]}
        />
      </div>

      {/* Detail panel */}
      {active && (
        <div style={{
          marginTop: 12, background: "#FFFDF7", borderRadius: 14,
          border: "1px solid #e8e2d4", padding: "16px 18px",
          boxShadow: "0 4px 20px rgba(3,78,162,0.1)",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#1A1A1A", fontFamily: "Georgia, serif" }}>
                {active.name}
              </h3>
              <p style={{ margin: "3px 0 0", fontSize: 12, color: "#6B6355" }}>
                {active.neighborhood} · {active.style} · {active.priceLevel}
              </p>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                <StarRating rating={active.rating} size={16} />
                <span style={{ fontWeight: 700, fontSize: 14 }}>{active.rating}</span>
              </div>
              <p style={{ margin: "1px 0 0", fontSize: 10, color: "#9B9485" }}>
                {active.reviewCount.toLocaleString()} reviews
              </p>
            </div>
          </div>

          <p style={{ fontSize: 12.5, lineHeight: 1.55, color: "#4A4540", margin: "10px 0 0", fontStyle: "italic" }}>
            {active.vibe}
          </p>

          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "1px", color: "#034EA2", fontWeight: 700, marginBottom: 6 }}>
              Must-Try
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {active.mustTry.map((item) => (
                <span key={item} style={{
                  fontSize: 11, background: "#034EA210", color: "#034EA2",
                  padding: "3px 9px", borderRadius: 16, fontWeight: 500,
                }}>{item}</span>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 14, display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <span style={{ fontSize: 11, color: "#6B6355" }}>📍 {active.address}</span>
            {active.phone && <span style={{ fontSize: 11, color: "#6B6355" }}>📞 {active.phone}</span>}
          </div>

          <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
            {active.website && (
              <a href={active.website} target="_blank" rel="noopener noreferrer" style={{
                fontSize: 11, fontWeight: 600, color: "#034EA2", textDecoration: "none",
                padding: "5px 12px", border: "1.5px solid #034EA2", borderRadius: 20,
              }}>Visit Website →</a>
            )}
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(active.address)}`}
              target="_blank" rel="noopener noreferrer" style={{
                fontSize: 11, fontWeight: 600, color: "#fff", textDecoration: "none",
                padding: "5px 12px", background: "#034EA2", borderRadius: 20,
              }}>Get Directions →</a>
            <button onClick={() => { onSelectRestaurant(active.id); }} style={{
              fontSize: 11, fontWeight: 600, color: "#CE1126", cursor: "pointer",
              padding: "5px 12px", border: "1.5px solid #CE1126", borderRadius: 20,
              background: "transparent", fontFamily: "system-ui",
            }}>View Full Details →</button>
          </div>
        </div>
      )}

      {!active && (
        <p style={{
          textAlign: "center", fontSize: 12, color: "#9B9485",
          marginTop: 14, fontStyle: "italic",
        }}>
          Tap any pin to see details · Scroll to zoom · Drag to pan
        </p>
      )}
    </div>
  );
}

/* ─── List View (Restaurant Card) ─── */

function RestaurantCard({ r, isExpanded, onToggle }) {
  return (
    <div style={{
      background: "#FFFDF7", borderRadius: 14, border: "1px solid #e8e2d4",
      overflow: "hidden", transition: "box-shadow 0.2s",
      boxShadow: isExpanded ? "0 4px 24px rgba(3,78,162,0.12)" : "0 1px 4px rgba(0,0,0,0.06)",
    }}>
      <div onClick={onToggle} style={{ padding: "18px 20px 14px", cursor: "pointer", userSelect: "none" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 12 }}>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
              <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "#1A1A1A", fontFamily: "Georgia, serif", letterSpacing: "-0.2px" }}>
                {r.name}
              </h3>
              <span style={{
                fontSize: 11, padding: "2px 8px", borderRadius: 20,
                background: r.region === "nj" ? "#034EA215" : "#CE112615",
                color: r.region === "nj" ? "#034EA2" : "#CE1126", fontWeight: 600, whiteSpace: "nowrap",
              }}>
                {r.region === "nj" ? "📍 North Jersey" : "🗽 NYC"}
              </span>
            </div>
            <p style={{ margin: "4px 0 0", fontSize: 13, color: "#6B6355", fontFamily: "system-ui" }}>
              {r.neighborhood} · {r.style} {r.since ? `· Est. ${r.since}` : ""}
            </p>
          </div>
          <div style={{ textAlign: "right", flexShrink: 0 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <StarRating rating={r.rating} />
              <span style={{ fontWeight: 700, fontSize: 15, color: "#1A1A1A" }}>{r.rating}</span>
            </div>
            <p style={{ margin: "2px 0 0", fontSize: 11, color: "#9B9485" }}>
              {r.reviewCount.toLocaleString()} reviews
            </p>
          </div>
        </div>
        <div style={{ display: "flex", gap: 6, marginTop: 10, flexWrap: "wrap" }}>
          <span style={{ fontSize: 12, fontWeight: 600, color: "#034EA2", padding: "2px 0" }}>{r.priceLevel}</span>
          {r.tags.slice(0, 3).map(t => (
            <span key={t} style={{ fontSize: 11, background: "#F0EBE0", color: "#6B6355", padding: "2px 8px", borderRadius: 12 }}>{t}</span>
          ))}
          <span style={{
            fontSize: 12, color: "#9B9485", padding: "2px 4px",
            transition: "transform 0.2s", transform: isExpanded ? "rotate(180deg)" : "rotate(0)", display: "inline-block",
          }}>▼</span>
        </div>
      </div>
      {isExpanded && (
        <div style={{ padding: "0 20px 20px", borderTop: "1px solid #f0ebe0" }}>
          <p style={{ fontSize: 13, lineHeight: 1.6, color: "#4A4540", margin: "14px 0 0", fontStyle: "italic" }}>{r.vibe}</p>
          <div style={{ marginTop: 16 }}>
            <h4 style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.2px", color: "#034EA2", fontWeight: 700, margin: "0 0 8px", fontFamily: "system-ui" }}>Must-Try Dishes</h4>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {r.mustTry.map(item => (
                <span key={item} style={{ fontSize: 12, background: "#034EA212", color: "#034EA2", padding: "4px 10px", borderRadius: 20, fontWeight: 500 }}>{item}</span>
              ))}
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <h4 style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.2px", color: "#CE1126", fontWeight: 700, margin: "0 0 8px", fontFamily: "system-ui" }}>What People Say</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {r.reviewSnippets.map((s, i) => (
                <div key={i} style={{ fontSize: 12.5, lineHeight: 1.5, color: "#4A4540", paddingLeft: 12, borderLeft: "2px solid #FFD10080" }}>"{s}"</div>
              ))}
            </div>
          </div>
          <div style={{ marginTop: 16, display: "flex", flexWrap: "wrap", gap: 10, alignItems: "center" }}>
            <span style={{ fontSize: 12, color: "#6B6355" }}>📍 {r.address}</span>
            {r.phone && <span style={{ fontSize: 12, color: "#6B6355" }}>📞 {r.phone}</span>}
          </div>
          <div style={{ marginTop: 10, display: "flex", gap: 8, flexWrap: "wrap" }}>
            {r.website && (
              <a href={r.website} target="_blank" rel="noopener noreferrer" style={{
                display: "inline-block", fontSize: 12, fontWeight: 600, color: "#034EA2", textDecoration: "none",
                padding: "6px 14px", border: "1.5px solid #034EA2", borderRadius: 20,
              }}>Visit Website →</a>
            )}
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(r.address)}`}
              target="_blank" rel="noopener noreferrer" style={{
                display: "inline-block", fontSize: 12, fontWeight: 600, color: "#fff", textDecoration: "none",
                padding: "6px 14px", background: "#034EA2", borderRadius: 20,
              }}>Get Directions →</a>
          </div>
        </div>
      )}
    </div>
  );
}

function ListView({ filter, sort, expandedId, setExpandedId, onOpenMap }) {
  const filtered = restaurants
    .filter(r => filter === "all" || r.region === filter)
    .sort((a, b) => {
      if (sort === "rating") return b.rating - a.rating;
      if (sort === "reviews") return b.reviewCount - a.reviewCount;
      if (sort === "price") return a.priceLevel.length - b.priceLevel.length;
      return 0;
    });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 12, paddingBottom: 20 }}>
      {filtered.map(r => (
        <RestaurantCard key={r.id} r={r} isExpanded={expandedId === r.id}
          onToggle={() => {
            const willExpand = expandedId !== r.id;
            setExpandedId(willExpand ? r.id : null);
            if (willExpand) onOpenMap?.(r.id);   // open the side map on this restaurant
          }} />
      ))}
    </div>
  );
}

/* ─── Main App ─── */

export default function EcuadorianRestaurantGuide() {
  const [page, setPage] = useState("list"); // "list" or "map"
  const [activeTab, setActiveTab] = useState("all");
  const [expandedId, setExpandedId] = useState(null);
  const [sortBy, setSortBy] = useState("rating");
  const [mapId, setMapId] = useState(null); // restaurant shown in the side map

  const switchToDetail = (id) => {
    setExpandedId(id);
    setMapId(id);
    setPage("list");
    setActiveTab("all");
  };

  const mapFiltered = restaurants.filter(r => activeTab === "all" || r.region === activeTab);

  const filteredCount = restaurants.filter(r => activeTab === "all" || r.region === activeTab).length;

  const tabs = [
    { key: "all", label: "All", emoji: "🍽️" },
    { key: "nyc", label: "NYC", emoji: "🗽" },
    { key: "nj", label: "North Jersey", emoji: "📍" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#F5F0E6", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #034EA2 0%, #1565C0 55%, #2E7DD1 100%)",
        padding: "28px 20px 24px", textAlign: "center", position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          background: "radial-gradient(circle at 20% 80%, #FFD10022 0%, transparent 50%), radial-gradient(circle at 80% 20%, #ffffff10 0%, transparent 50%)",
        }} />
        <Link to="/" style={{
          position: "absolute", top: 16, left: 16,
          display: "flex", alignItems: "center", gap: 6,
          color: "#FFFDF7cc", textDecoration: "none",
          fontSize: 13, fontWeight: 600, fontFamily: "system-ui",
          zIndex: 1,
        }}>← Home</Link>
        <div style={{ position: "relative" }}>
          <div style={{ fontSize: 32, marginBottom: 4 }}>🇪🇨</div>
          <h1 style={{
            margin: 0, fontSize: 24, fontWeight: 800, color: "#FFFDF7",
            fontFamily: "Georgia, serif", letterSpacing: "-0.5px", lineHeight: 1.2,
          }}>Ecuadorian Eats Guide</h1>
          <p style={{
            margin: "5px 0 0", fontSize: 11, color: "#FFD100", fontWeight: 600,
            letterSpacing: "1.5px", textTransform: "uppercase",
          }}>FIFA World Cup 2026 · NYC / NJ</p>
        </div>
      </div>

      {/* Ecuadorian flag bar */}
      <div style={{
        height: 4,
        background: "linear-gradient(90deg, #FFD100 0%, #FFD100 50%, #034EA2 50%, #034EA2 75%, #CE1126 75%, #CE1126 100%)",
      }} />

      {/* Page toggle */}
      <div style={{ maxWidth: mapId && page === "list" ? 1100 : 640, margin: "0 auto", padding: "0 16px", transition: "max-width 0.3s ease" }}>
        <div style={{
          display: "flex", gap: 0, marginTop: 16,
          background: "#034EA2", borderRadius: 12, overflow: "hidden",
        }}>
          {[
            { key: "list", label: "List View", icon: "☰" },
            { key: "map", label: "Map View", icon: "🗺️" },
          ].map(p => (
            <button key={p.key} onClick={() => setPage(p.key)} style={{
              flex: 1, padding: "11px 8px", border: "none", fontSize: 13, fontWeight: 600,
              cursor: "pointer", fontFamily: "system-ui", transition: "all 0.15s",
              background: page === p.key ? "#FFD100" : "transparent",
              color: page === p.key ? "#1A1A1A" : "#ffffff90",
            }}>
              {p.icon} {p.label}
            </button>
          ))}
        </div>

        {page === "map" ? (
          <div style={{ marginTop: 16 }}>
            <MapView onSelectRestaurant={switchToDetail} />
          </div>
        ) : (
          <div style={{ display: "flex", gap: 16, marginTop: 16, alignItems: "flex-start", flexWrap: "wrap" }}>
            {/* Left column: tabs, sort, list */}
            <div style={{ flex: "1 1 380px", minWidth: 0 }}>
            {/* Region Tabs */}
            <div style={{
              display: "flex", gap: 6, padding: "4px",
              background: "#EDE8DB", borderRadius: 12,
            }}>
              {tabs.map(tab => (
                <button key={tab.key} onClick={() => setActiveTab(tab.key)} style={{
                  flex: 1, padding: "10px 8px", border: "none", borderRadius: 10, fontSize: 13,
                  fontWeight: activeTab === tab.key ? 700 : 500, cursor: "pointer",
                  transition: "all 0.15s", fontFamily: "system-ui",
                  background: activeTab === tab.key ? "#FFFDF7" : "transparent",
                  color: activeTab === tab.key ? "#034EA2" : "#6B6355",
                  boxShadow: activeTab === tab.key ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
                }}>{tab.emoji} {tab.label}</button>
              ))}
            </div>

            {/* Sort */}
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center",
              marginTop: 16, marginBottom: 12,
            }}>
              <span style={{ fontSize: 12, color: "#9B9485", fontWeight: 600 }}>
                {filteredCount} restaurant{filteredCount !== 1 ? "s" : ""}
              </span>
              <div style={{ display: "flex", gap: 4 }}>
                {[
                  { key: "rating", label: "Top Rated" },
                  { key: "reviews", label: "Most Reviewed" },
                  { key: "price", label: "Price ↑" },
                ].map(s => (
                  <button key={s.key} onClick={() => setSortBy(s.key)} style={{
                    padding: "4px 10px", border: "1px solid",
                    borderColor: sortBy === s.key ? "#034EA2" : "#d5cfc3",
                    borderRadius: 20, fontSize: 11, fontWeight: sortBy === s.key ? 700 : 400,
                    cursor: "pointer", fontFamily: "system-ui",
                    background: sortBy === s.key ? "#034EA210" : "transparent",
                    color: sortBy === s.key ? "#034EA2" : "#6B6355",
                  }}>{s.label}</button>
                ))}
              </div>
            </div>

            <ListView filter={activeTab} sort={sortBy}
              expandedId={expandedId} setExpandedId={setExpandedId}
              onOpenMap={(id) => setMapId(id)} />
            </div>

            {/* Right column: sticky side map, opens when a restaurant is selected */}
            {mapId && (
              <div style={{ flex: "1 1 360px", minWidth: 300, position: "sticky", top: 16, alignSelf: "flex-start" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#034EA2", fontFamily: "system-ui" }}>
                    📍 {restaurants.find(r => r.id === mapId)?.name}
                  </span>
                  <button onClick={() => setMapId(null)} style={{
                    border: "none", background: "transparent", cursor: "pointer",
                    fontSize: 13, color: "#9B9485", fontFamily: "system-ui",
                  }}>✕ Close map</button>
                </div>
                <div style={{ height: 480 }}>
                  <MapboxMap items={mapFiltered} selectedId={mapId} onSelect={(id) => { setMapId(id); setExpandedId(id); }} />
                </div>
              </div>
            )}
          </div>
        )}

        {/* Footer */}
        <div style={{ textAlign: "center", padding: "20px 0 40px", borderTop: "1px solid #e8e2d4" }}>
          <p style={{ fontSize: 11, color: "#9B9485", margin: 0, lineHeight: 1.6 }}>
            Ratings aggregated from Google, Yelp & TripAdvisor · June 2026
            <br />Built for Copa Connect · FIFA World Cup 2026 Fan Community
          </p>
        </div>
      </div>
    </div>
  );
}
