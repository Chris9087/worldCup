import { useState, useRef, useEffect } from "react";
import { Link } from "react-router-dom";
import mapboxgl from "mapbox-gl";
import "mapbox-gl/dist/mapbox-gl.css";

const MAPBOX_TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
if (MAPBOX_TOKEN) mapboxgl.accessToken = MAPBOX_TOKEN;

const restaurants = [
  {
    id: 1, name: "Fernandes Steak House II", region: "nj",
    neighborhood: "Newark — Ironbound", address: "158 Fleming Ave, Newark, NJ 07105",
    phone: "(973) 589-4099", website: "https://fernandessteakhouse.com",
    rating: 4.5, reviewCount: 803, priceLevel: "$$$", style: "Rodízio Steakhouse", since: "1985",
    lat: 40.7267, lng: -74.1537,
    vibe: "Old-world elegance in a converted bank building with faux stone walls, wood beams, and white linen tablecloths. The bar area gets lively during soccer matches.",
    mustTry: ["Rodízio (15+ meats)", "Skirt Steak", "Picanha", "Surf & Turf", "Flan"],
    reviewSnippets: [
      "Everything was seasoned well and cooked perfectly. Service was quick and attentive. Building and decor are beautiful.",
      "The food was excellent, and the service was outstanding. Me and the family will definitely be back again.",
      "Huge variety of appetizers laid out in abundance. The rodízio was excellent and the staff was extremely attentive.",
    ],
    tags: ["Rodízio", "Private Events", "Parking", "Good for Groups"],
  },
  {
    id: 2, name: "Rainha Dos Queijos", region: "nj",
    neighborhood: "Newark — North Ironbound", address: "147L Wilson Ave, Newark, NJ 07105",
    phone: null, website: "https://rainhadosqueijosnj.com",
    rating: 4.9, reviewCount: 20, priceLevel: "$$", style: "Homestyle Brazilian", since: "2024",
    lat: 40.7291, lng: -74.1524,
    vibe: "A cozy new gem in Ironbound with colorful decor, specializing in homemade Brazilian cheeses, fresh bread, and from-scratch desserts. Everything tastes like a Brazilian grandmother's kitchen.",
    mustTry: ["Homemade Brazilian Cheese", "Tapioca Cubes", "Salmão ao Molho de Requeijão", "Feijoada Completa", "Manjar de Coco"],
    reviewSnippets: [
      "The food tastes delicious. You can really feel the love in every bite.",
      "The chef/owner makes the cheese, desserts, and bread from scratch — a must-try!",
      "Every time I order I never regret it. It only gets better — your best meal will always be your next.",
    ],
    tags: ["Homemade Cheese", "DoorDash", "Hidden Gem", "BYOB-Friendly"],
  },
  {
    id: 3, name: "The Taste of Brazil", region: "nj",
    neighborhood: "Newark — Ironbound", address: "37 Merchant St, Newark, NJ 07105",
    phone: "(862) 237-7770", website: "https://www.thetasteofbrazil.com",
    rating: 4.4, reviewCount: 143, priceLevel: "$$$", style: "Rodízio Steakhouse", since: null,
    lat: 40.7282, lng: -74.1499,
    vibe: "Vibrant, modern interior with a gorgeous salad bar winding through the room. Recently renovated with an upscale feel. Great for date nights and anniversaries.",
    mustTry: ["Rodízio Meats", "Cinnamon Fried Pineapple", "Chicken Heart", "Caipirinha", "Salad Bar"],
    reviewSnippets: [
      "Date night here was AMAZING. The food was a 10/10 and the service was top tier!",
      "Salad bar gorgeously presented with diverse selection. Meats were melt-in-your-mouth delicious and plentiful.",
      "My husband and I celebrated our anniversary — the experience, food, and drinks were all amazing.",
    ],
    tags: ["Rodízio", "Salad Bar", "OpenTable", "Modern Decor"],
  },
  {
    id: 4, name: "Casa Nova Grill", region: "nj",
    neighborhood: "Newark — Ferry St (Ironbound)", address: "264 Ferry St, Newark, NJ 07105",
    phone: "(973) 817-7272", website: "https://www.casanova-grill.com",
    rating: 4.2, reviewCount: 165, priceLevel: "$$", style: "Rodízio & BBQ", since: "1992",
    lat: 40.7286, lng: -74.1567,
    vibe: "A Newark pioneer since 1992 with exposed brick, spacious seating for 250, and a private party room. Live music on some nights. Convenient parking lot across the street.",
    mustTry: ["Rodízio (All-You-Can-Eat)", "Picanha", "Shrimp in Garlic Sauce", "Roasted Pineapple w/ Cinnamon", "Sangria"],
    reviewSnippets: [
      "The rodízio was amazing — tons of different cuts, all super tasty. The picanha was especially delicious!",
      "Atmosphere was cheerful with lovely exposed brick. Tables well-spaced for privacy. Joseph warmly greeted us.",
      "Salad bar was fresh and the meats were all delicious. A great Brazilian cuisine experience.",
    ],
    tags: ["Rodízio", "Private Party Room", "Parking Lot", "Catering"],
  },
  {
    id: 5, name: "Sabor de Minas Restaurante", region: "nj",
    neighborhood: "Newark — McWhorter St", address: "168 McWhorter St, Newark, NJ 07105",
    phone: "(973) 589-1920", website: null,
    rating: 4.7, reviewCount: 134, priceLevel: "$$", style: "Minas Gerais Buffet", since: null,
    lat: 40.7270, lng: -74.1600,
    vibe: "Authentic Minas Gerais farm-style cooking in a remodeled, comfortable space. Live music on weekends creates a lively atmosphere. The kitchen is visible right in front of you — everything cooked fresh.",
    mustTry: ["Feijão Tropeiro", "Frango com Quiabo e Angu", "Picanha", "Pão de Queijo", "Caipirinha"],
    reviewSnippets: [
      "A hidden gem! The value, the flavors — if you're looking for quality at a great price, this is your spot!",
      "I was NOT disappointed! Food and drinks were amazing, service top notch. Felt like I was actually in Brazil.",
      "Delicious feijoada and picanha. Beautiful country-style decor. Amazing flavors of Minas cuisine.",
    ],
    tags: ["Buffet", "Live Music", "Minas Gerais", "Family-Friendly"],
  },
  {
    id: 6, name: "Berimbau Brazilian Table", region: "nyc",
    neighborhood: "West Village — Carmine St", address: "43 Carmine St, New York, NY 10014",
    phone: "(212) 401-0021", website: "https://www.berimbaunyc.com",
    rating: 4.5, reviewCount: 348, priceLevel: "$$$", style: "Contemporary Brazilian", since: "2012",
    lat: 40.7301, lng: -74.0019,
    vibe: "Narrow yet spacious dining room with exposed brick walls and banquette seating. NYC's first Caipirinha Bar with seven flavors. Intimate West Village charm with authentic Brazilian soul.",
    mustTry: ["Moqueca Baiana", "Beef Stroganoff", "Picanha Feast for 3", "Caipirinha (7 flavors)", "Brigadeiro"],
    reviewSnippets: [
      "A frequent visitor to Brazil — Berimbau comes very close to authentic. Ambience, service and staff were all very good.",
      "The Beef Stroganoff was the best I've ever had, sauce was to die for. Wife had the Moqueca — in heaven.",
      "Celiac-safe Brazilian restaurant. The moqueca seafood curry was delicious and unique.",
    ],
    tags: ["Caipirinha Bar", "Brunch", "Outdoor Seating", "Gluten-Free Options"],
  },
  {
    id: 7, name: "Berimbau Brazilian Table", region: "nyc",
    neighborhood: "Midtown — 36th St", address: "3 West 36th St, New York, NY 10018",
    phone: "(212) 763-7123", website: "https://www.berimbaunyc.com",
    rating: 4.4, reviewCount: 99, priceLevel: "$$$", style: "Contemporary Brazilian", since: "2024",
    lat: 40.7505, lng: -73.9845,
    vibe: "The newer, larger sibling in Midtown. Interior design inspired by Brazil's natural landscape. Perfect for theatergoers and midtown shoppers. Same beloved menu with a bigger stage.",
    mustTry: ["Picanha Feast (38 oz tableside)", "Fig & Delicata Salad", "Stroganoff", "Pudim de Café com Leite", "Bolo de Chocolate Gelado"],
    reviewSnippets: [
      "A gem of a restaurant in the heart of Midtown. Serves the local business community, theatergoers, and tourists alike.",
      "We were seated immediately — decor and vibe exactly what we needed. Caipirinha selections were spectacular.",
      "Kitchen helmed by Executive Chef Victor Vasconcellos — modern flair that guests are treasuring.",
    ],
    tags: ["Near Theater District", "Lunch Specials", "Full Bar", "Catering"],
  },
  {
    id: 8, name: "Via Brasil NYC", region: "nyc",
    neighborhood: "Midtown — Little Brazil (46th St)", address: "34 W 46th St, New York, NY 10036",
    phone: "(212) 997-1158", website: "https://viabrasilrestaurant.com",
    rating: 4.7, reviewCount: 265, priceLevel: "$$", style: "Traditional Brazilian", since: "1978",
    lat: 40.7567, lng: -73.9810,
    vibe: "A beloved institution since 1978 on 'Little Brazil' street. Cozy, romantic, and trendy all at once. Feels like a second home to the Brazilian community. Pre- and post-Broadway perfect.",
    mustTry: ["Picanha", "Moqueca", "Bobo de Camarão", "Coconut Flan", "Caipirinha"],
    reviewSnippets: [
      "VIA BRASIL is terrific in every way. I want my birthday lunch here!",
      "The most delicious meal we've had in a long time. Service is superb. Highly recommend!",
      "Dining here brings me closer to my culture — feels like a second home.",
    ],
    tags: ["Near Broadway", "Est. 1978", "Reservations", "Delivery"],
  },
  {
    id: 9, name: "Churrascaria Plataforma", region: "nyc",
    neighborhood: "Hell's Kitchen — Restaurant Row", address: "316 W 49th St, New York, NY 10019",
    phone: "(212) 245-0505", website: "https://plataformaonline.com",
    rating: 4.7, reviewCount: 3180, priceLevel: "$$$$", style: "Rodízio Steakhouse", since: "1996",
    lat: 40.7620, lng: -73.9905,
    vibe: "Manhattan's first Brazilian steakhouse. Elegant cloth napkins and polished silverware. The famous red/green chip system controls the endless parade of meats. Massive gourmet salad bar. A true NYC institution.",
    mustTry: ["Rodízio Prime Dinner", "Gourmet Salad Bar", "Filet Mignon", "Lamb Picanha", "Brazilian Caramel Flan"],
    reviewSnippets: [
      "Always wonderful! Our favorite spot to celebrate special occasions.",
      "A meat-lover's paradise with an exceptional gourmet salad bar and outstanding service.",
      "All the meat was excellent quality. Wide variety — beef, chicken, lamb and more. Buffet with cold appetizers included.",
    ],
    tags: ["Rodízio", "Near Broadway", "Salad Bar", "Special Occasions"],
  },
  {
    id: 10, name: "Fogo de Chão", region: "nyc",
    neighborhood: "Midtown — 53rd St", address: "40 W 53rd St, New York, NY 10019",
    phone: "(212) 969-9980", website: "https://fogodechao.com",
    rating: 4.5, reviewCount: 2052, priceLevel: "$$$$", style: "Upscale Rodízio Chain", since: "1979 (est. Brazil)",
    lat: 40.7617, lng: -73.9776,
    vibe: "Global churrascaria brand born in Southern Brazil. Polished, theatrical dining where Gaucho chefs carve meats tableside. Market Table with seasonal salads and exotic fruits. Also at World Trade Center and Brooklyn locations.",
    mustTry: ["Picanha", "Filet Mignon", "Wagyu Strip", "Lobster Tail", "Market Table & Feijoada Bar"],
    reviewSnippets: [
      "Excellent service and beautiful ambiance. Delicious meats and diverse Market Table — perfect for celebrations.",
      "Amazing food and phenomenal service. The staff made our special occasion truly memorable.",
      "Fire-roasted cuts carved tableside — the experience that made Fogo famous.",
    ],
    tags: ["Rodízio", "Multiple Locations", "Bar Fogo Happy Hour", "Catering"],
  },
  {
    id: 11, name: "Beija Flor", region: "nyc",
    neighborhood: "Long Island City, Queens", address: "38-02 29th St, Long Island City, NY 11101",
    phone: "(718) 606-2468", website: "https://www.beijaflorny.com",
    rating: 4.4, reviewCount: 331, priceLevel: "$$", style: "Contemporary Brazilian Neighborhood Spot", since: null,
    lat: 40.7565, lng: -73.9370,
    vibe: "Rustic yet elegant with canvas banners, repurposed burlap banquettes, and hanging flowers everywhere. Live Brazilian music. A vibrant neighborhood gem where every visit feels like home.",
    mustTry: ["Moqueca", "Picanha (sizzling skillet)", "Coxinha de Frango", "Yuca Fries", "Condensed Milk Flan"],
    reviewSnippets: [
      "The moqueca has a slightly sweet broth you'll drink straight from the bowl. Best yuca fries in the city.",
      "Cute and lively restaurant — all meals ordered were to die for and melted in our mouths!",
      "Live band sang Happy Birthday in Portuguese with a candle sparkler on the most delicious flan!",
    ],
    tags: ["Live Music", "Near E Train", "Late Night", "Delivery"],
  },
];

const METLIFE = { lat: 40.8128, lng: -74.0742, name: "MetLife Stadium" };

/* ─── Shared helpers ─── */

function StarRating({ rating, size = 18 }) {
  const full = Math.floor(rating);
  const hasHalf = rating % 1 >= 0.3;
  const stars = [];
  for (let i = 0; i < 5; i++) {
    if (i < full) stars.push(<span key={i} style={{ color: "#D4A017", fontSize: size }}>★</span>);
    else if (i === full && hasHalf) stars.push(
      <span key={i} style={{ position: "relative", display: "inline-block", width: size, fontSize: size }}>
        <span style={{ color: "#3a3a3a20" }}>★</span>
        <span style={{ position: "absolute", left: 0, top: 0, overflow: "hidden", width: "50%", color: "#D4A017" }}>★</span>
      </span>
    );
    else stars.push(<span key={i} style={{ color: "#3a3a3a20", fontSize: size }}>★</span>);
  }
  return <span style={{ display: "inline-flex", alignItems: "center", gap: 1 }}>{stars}</span>;
}

/* ─── Reusable Mapbox GL map ───
   Renders all (filtered) restaurants + MetLife as markers. Flies to `selectedId`
   when it changes and opens that marker's popup. Calls onSelect when a pin is clicked. */

const REGION_COLOR = { nj: "#1B4332", nyc: "#7B2D26" };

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
      const color = REGION_COLOR[r.region] || "#1B4332";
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
          `<div style="font-size:11px;color:#D4A017;margin-top:3px">★ ${r.rating} · ${r.priceLevel}</div>` +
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
  all:      { center: [-74.02, 40.76], zoom: 10.2 },
  nj:       { center: [METLIFE.lng, METLIFE.lat], zoom: 12.2 },
  nj_resto: { center: [-74.155, 40.728], zoom: 14.5 },  // Ironbound / Newark restaurants
  nyc:      { center: [-73.97, 40.75], zoom: 11.8 },
};

function MapView({ onSelectRestaurant }) {
  const [selected, setSelected] = useState(null);
  const [mapFilter, setMapFilter] = useState("all");

  const regionKey = mapFilter === "nj_resto" ? "nj" : mapFilter;
  const filtered = restaurants.filter((r) => regionKey === "all" || r.region === regionKey);
  const active = selected ? restaurants.find((r) => r.id === selected) : null;

  return (
    <div style={{ padding: "0 0 20px" }}>
      {/* Region filter */}
      <div style={{ display: "flex", gap: 6, marginBottom: 10, justifyContent: "center", flexWrap: "wrap" }}>
        {[
          
          { key: "nyc",      label: "NYC",          emoji: "🗽" },
          { key: "nj_resto", label: "NJ",  emoji: "📍" },
          { key: "nj",       label: "NJNY / Stadium", emoji: "🏟️" },
          { key: "all",      label: "All",         emoji: "🍽️" },
          
        ].map((t) => (
          <button key={t.key} onClick={() => { setMapFilter(t.key); setSelected(null); }} style={{
            padding: "6px 14px", border: "1.5px solid",
            borderColor: mapFilter === t.key ? "#1B4332" : "#d5cfc3",
            borderRadius: 20, fontSize: 12, fontWeight: mapFilter === t.key ? 700 : 400,
            cursor: "pointer", fontFamily: "system-ui",
            background: mapFilter === t.key ? "#1B4332" : "transparent",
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
          boxShadow: "0 4px 20px rgba(27,67,50,0.1)",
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
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: "1px", color: "#1B4332", fontWeight: 700, marginBottom: 6 }}>
              Must-Try
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
              {active.mustTry.map((item) => (
                <span key={item} style={{
                  fontSize: 11, background: "#1B433210", color: "#1B4332",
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
                fontSize: 11, fontWeight: 600, color: "#1B4332", textDecoration: "none",
                padding: "5px 12px", border: "1.5px solid #1B4332", borderRadius: 20,
              }}>Visit Website →</a>
            )}
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(active.address)}`}
              target="_blank" rel="noopener noreferrer" style={{
                fontSize: 11, fontWeight: 600, color: "#fff", textDecoration: "none",
                padding: "5px 12px", background: "#1B4332", borderRadius: 20,
              }}>Get Directions →</a>
            <button onClick={() => { onSelectRestaurant(active.id); }} style={{
              fontSize: 11, fontWeight: 600, color: "#7B2D26", cursor: "pointer",
              padding: "5px 12px", border: "1.5px solid #7B2D26", borderRadius: 20,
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
      boxShadow: isExpanded ? "0 4px 24px rgba(27,67,50,0.12)" : "0 1px 4px rgba(0,0,0,0.06)",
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
                background: r.region === "nj" ? "#1B433215" : "#7B2D2615",
                color: r.region === "nj" ? "#1B4332" : "#7B2D26", fontWeight: 600, whiteSpace: "nowrap",
              }}>
                {r.region === "nj" ? "🏟️ Near Stadium" : "🗽 NYC"}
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
          <span style={{ fontSize: 12, fontWeight: 600, color: "#1B4332", padding: "2px 0" }}>{r.priceLevel}</span>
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
            <h4 style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.2px", color: "#1B4332", fontWeight: 700, margin: "0 0 8px", fontFamily: "system-ui" }}>Must-Try Dishes</h4>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
              {r.mustTry.map(item => (
                <span key={item} style={{ fontSize: 12, background: "#1B433212", color: "#1B4332", padding: "4px 10px", borderRadius: 20, fontWeight: 500 }}>{item}</span>
              ))}
            </div>
          </div>
          <div style={{ marginTop: 16 }}>
            <h4 style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.2px", color: "#7B2D26", fontWeight: 700, margin: "0 0 8px", fontFamily: "system-ui" }}>What People Say</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {r.reviewSnippets.map((s, i) => (
                <div key={i} style={{ fontSize: 12.5, lineHeight: 1.5, color: "#4A4540", paddingLeft: 12, borderLeft: "2px solid #D4A01740" }}>"{s}"</div>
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
                display: "inline-block", fontSize: 12, fontWeight: 600, color: "#1B4332", textDecoration: "none",
                padding: "6px 14px", border: "1.5px solid #1B4332", borderRadius: 20,
              }}>Visit Website →</a>
            )}
            <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(r.address)}`}
              target="_blank" rel="noopener noreferrer" style={{
                display: "inline-block", fontSize: 12, fontWeight: 600, color: "#fff", textDecoration: "none",
                padding: "6px 14px", background: "#1B4332", borderRadius: 20,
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

export default function BrazilianRestaurantGuide() {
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
    { key: "nj", label: "Near MetLife", emoji: "🏟️" },
    { key: "nyc", label: "NYC", emoji: "🗽" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#F5F0E6", fontFamily: "system-ui, -apple-system, sans-serif" }}>
      {/* Header */}
      <div style={{
        background: "linear-gradient(135deg, #1B4332 0%, #2D6A4F 60%, #40916C 100%)",
        padding: "28px 20px 24px", textAlign: "center", position: "relative", overflow: "hidden",
      }}>
        <div style={{
          position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
          background: "radial-gradient(circle at 20% 80%, #D4A01715 0%, transparent 50%), radial-gradient(circle at 80% 20%, #ffffff08 0%, transparent 50%)",
        }} />
        <Link to="/" style={{
          position: "absolute", top: 16, left: 16,
          display: "flex", alignItems: "center", gap: 6,
          color: "#FFFDF7cc", textDecoration: "none",
          fontSize: 13, fontWeight: 600, fontFamily: "system-ui",
          zIndex: 1,
        }}>← Home</Link>
        <div style={{ position: "relative" }}>
          <div style={{ fontSize: 32, marginBottom: 4 }}>🇧🇷</div>
          <h1 style={{
            margin: 0, fontSize: 24, fontWeight: 800, color: "#FFFDF7",
            fontFamily: "Georgia, serif", letterSpacing: "-0.5px", lineHeight: 1.2,
          }}>Brazilian Eats Guide</h1>
          <p style={{
            margin: "5px 0 0", fontSize: 11, color: "#D4A017", fontWeight: 600,
            letterSpacing: "1.5px", textTransform: "uppercase",
          }}>FIFA World Cup 2026 · NJ / NYC</p>
        </div>
      </div>

      {/* Brazilian flag bar */}
      <div style={{
        height: 4,
        background: "linear-gradient(90deg, #009739 0%, #009739 33%, #FEDD00 33%, #FEDD00 66%, #012169 66%, #012169 100%)",
      }} />

      {/* Page toggle */}
      <div style={{ maxWidth: mapId && page === "list" ? 1100 : 640, margin: "0 auto", padding: "0 16px", transition: "max-width 0.3s ease" }}>
        <div style={{
          display: "flex", gap: 0, marginTop: 16,
          background: "#1B4332", borderRadius: 12, overflow: "hidden",
        }}>
          {[
            { key: "list", label: "List View", icon: "☰" },
            { key: "map", label: "Map View", icon: "🗺️" },
          ].map(p => (
            <button key={p.key} onClick={() => setPage(p.key)} style={{
              flex: 1, padding: "11px 8px", border: "none", fontSize: 13, fontWeight: 600,
              cursor: "pointer", fontFamily: "system-ui", transition: "all 0.15s",
              background: page === p.key ? "#D4A017" : "transparent",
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
                  color: activeTab === tab.key ? "#1B4332" : "#6B6355",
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
                    borderColor: sortBy === s.key ? "#1B4332" : "#d5cfc3",
                    borderRadius: 20, fontSize: 11, fontWeight: sortBy === s.key ? 700 : 400,
                    cursor: "pointer", fontFamily: "system-ui",
                    background: sortBy === s.key ? "#1B433210" : "transparent",
                    color: sortBy === s.key ? "#1B4332" : "#6B6355",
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
                  <span style={{ fontSize: 12, fontWeight: 700, color: "#1B4332", fontFamily: "system-ui" }}>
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
            Ratings aggregated from Google, Yelp, OpenTable & TripAdvisor · June 2026
            <br />Built for Copa Connect · FIFA World Cup 2026 Fan Community
          </p>
        </div>
      </div>
    </div>
  );
}
