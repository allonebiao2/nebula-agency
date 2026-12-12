// Les produits DESSINÉS (SVG) : ils s'affichent dès la première image, avant que la 3D soit chargée, et la remplacent
// si l'appareil ne sait pas faire de 3D. Ce sont des formes d'attente, jamais présentées comme une photo.

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

export function svgProduit(p, { flamme = false } = {}) {
  // un vrai produit : sa photo (détourée), jamais un dessin à sa place
  if (p.photos?.length) return `<img class="photo-produit${p.detourees ? " detouree" : ""}" src="${p.photos[0]}" alt="" draggable="false" loading="lazy">`;
  const m = p.matiere;
  if (p.forme === "savon") {
    return `<svg viewBox="0 0 220 170" aria-hidden="true">
      <defs><linearGradient id="sv-${p.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="${m}"/><stop offset="1" stop-color="${m}"/></linearGradient></defs>
      <path d="M30 70 Q30 52 52 50 L168 50 Q190 52 190 70 L190 112 Q190 132 168 134 L52 134 Q30 132 30 112 Z" fill="url(#sv-${p.id})" stroke="rgba(32,25,19,.12)"/>
      <path d="M40 66 Q40 58 54 58 L166 58 Q180 58 180 66 L180 80 Q180 86 166 86 L54 86 Q40 86 40 80 Z" fill="#fff" opacity=".22"/>
      <text x="95" y="102" text-anchor="middle" font-family="Gloock, serif" font-size="17" letter-spacing="3" fill="rgba(32,25,19,.28)">MARYSE</text>
      <rect x="140" y="48" width="22" height="88" rx="3" fill="#f4f2ed" stroke="rgba(181,138,60,.5)"/>
      <circle cx="151" cy="70" r="7" fill="#c9a14a"/>
    </svg>`;
  }
  if (p.forme === "flacon") {
    return `<svg viewBox="0 0 200 270" aria-hidden="true">
      <defs><linearGradient id="fl-${p.id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset=".2" stop-color="#fff" stop-opacity=".15"/><stop offset=".8" stop-color="#fff" stop-opacity=".1"/><stop offset="1" stop-color="#fff" stop-opacity=".5"/></linearGradient>
      <linearGradient id="or-${p.id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#9a7430"/><stop offset=".45" stop-color="#e6c57c"/><stop offset="1" stop-color="#9a7430"/></linearGradient></defs>
      <rect x="68" y="22" width="64" height="58" rx="8" fill="url(#or-${p.id})"/>
      <rect x="84" y="78" width="32" height="16" fill="url(#or-${p.id})"/>
      <rect x="36" y="92" width="128" height="160" rx="22" fill="rgba(255,255,255,.35)" stroke="rgba(32,25,19,.18)"/>
      <rect x="46" y="118" width="108" height="124" rx="16" fill="${m}" opacity=".85"/>
      <rect x="36" y="92" width="128" height="160" rx="22" fill="url(#fl-${p.id})"/>
      <text x="100" y="186" text-anchor="middle" font-family="Gloock, serif" font-size="19" letter-spacing="3" fill="#7a5a1e">MARYSE</text>
      <text x="100" y="206" text-anchor="middle" font-family="Albert Sans, sans-serif" font-size="9.5" letter-spacing="2" fill="#7a5a1e">${esc(p.nom.toUpperCase())}</text>
    </svg>`;
  }
  if (p.forme === "coffret") {
    // trois petits pots dans une boîte ouverte ; couleurs = celles des bougies du coffret, données par `p.cires`
    const cs = p.cires || ["#f3e6c8", "#f8d79a", "#e4dcef"];
    const pots = cs.map((c, i) => {
      const x = 46 + i * 64;
      return `<g transform="translate(${x} 0)">
        ${flamme && i === 1 ? `<ellipse cx="22" cy="34" rx="7" ry="15" fill="#ffc35a" opacity=".9"/>` : ""}
        <line x1="22" y1="48" x2="22" y2="56" stroke="#2a2018" stroke-width="2" stroke-linecap="round"/>
        <path d="M0 56 L44 56 L44 128 Q44 136 36 136 L8 136 Q0 136 0 128 Z" fill="${c}" stroke="rgba(32,25,19,.18)"/>
        <rect x="0" y="82" width="44" height="26" fill="#faf9f6" stroke="rgba(181,138,60,.5)"/></g>`;
    }).join("");
    return `<svg viewBox="0 0 280 210" aria-hidden="true">
      <rect x="40" y="36" width="200" height="70" rx="4" fill="#ece4d6" stroke="rgba(181,138,60,.45)" transform="rotate(-4 140 70)"/>
      ${pots}
      <rect x="24" y="112" width="232" height="72" rx="4" fill="#f1ebe1" stroke="rgba(32,25,19,.14)"/>
      <line x1="24" y1="113" x2="256" y2="113" stroke="#c9a14a" stroke-width="3"/>
      <text x="140" y="150" text-anchor="middle" font-family="Gloock, serif" font-size="22" letter-spacing="5" fill="#a98138">MARYSE</text>
      <text x="140" y="168" text-anchor="middle" font-family="Albert Sans, sans-serif" font-size="8.5" letter-spacing="2" fill="#7a5a1e">${esc(p.nom.toUpperCase())}</text>
    </svg>`;
  }
  // la bougie en pot
  return `<svg viewBox="0 0 200 250" aria-hidden="true">
    <defs><linearGradient id="vr-${p.id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#fff" stop-opacity=".75"/><stop offset=".18" stop-color="#fff" stop-opacity=".12"/><stop offset=".82" stop-color="#fff" stop-opacity=".08"/><stop offset="1" stop-color="#fff" stop-opacity=".55"/></linearGradient>
    <radialGradient id="fm-${p.id}" cx=".5" cy=".7" r=".6"><stop offset="0" stop-color="#fff6d8"/><stop offset=".45" stop-color="#ffc35a"/><stop offset="1" stop-color="#ff8a2a" stop-opacity="0"/></radialGradient></defs>
    ${flamme ? `<ellipse cx="100" cy="44" rx="14" ry="28" fill="url(#fm-${p.id})"/>` : ""}
    <line x1="100" y1="66" x2="100" y2="78" stroke="#2a2018" stroke-width="2.4" stroke-linecap="round"/>
    <path d="M34 76 L166 76 L166 214 Q166 232 148 232 L52 232 Q34 232 34 214 Z" fill="rgba(255,255,255,.35)" stroke="rgba(32,25,19,.18)"/>
    <path d="M40 82 L160 82 L160 212 Q160 226 146 226 L54 226 Q40 226 40 212 Z" fill="${m}"/>
    <ellipse cx="100" cy="82" rx="60" ry="5" fill="#fff" opacity=".35"/>
    <rect x="34" y="128" width="132" height="64" fill="#faf9f6" stroke="rgba(181,138,60,.55)"/>
    <line x1="34" y1="134" x2="166" y2="134" stroke="#c9a14a" stroke-width=".8"/><line x1="34" y1="186" x2="166" y2="186" stroke="#c9a14a" stroke-width=".8"/>
    <text x="100" y="163" text-anchor="middle" font-family="Gloock, serif" font-size="20" letter-spacing="4" fill="#201913">MARYSE</text>
    <text x="100" y="178" text-anchor="middle" font-family="Albert Sans, sans-serif" font-size="8.5" letter-spacing="2" fill="#7a5a1e">${esc(p.nom.toUpperCase())}</text>
    <path d="M34 76 L166 76 L166 214 Q166 232 148 232 L52 232 Q34 232 34 214 Z" fill="url(#vr-${p.id})"/>
  </svg>`;
}
