// Offline-safe SVG artwork helpers so the UI renders crisply without external image links.

export function makeAvatarSvg(initials, startColor, endColor) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${startColor}"/>
          <stop offset="100%" stop-color="${endColor}"/>
        </linearGradient>
      </defs>
      <rect width="120" height="120" fill="url(#g)"/>
      <text x="50%" y="54%" dominant-baseline="middle" text-anchor="middle"
            font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif"
            font-size="44" font-weight="700" fill="#ffffff">${initials}</text>
    </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export function makeSceneSvg(title, subtitle, c1, c2, c3, accent) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="55%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
        <radialGradient id="sun" cx="68%" cy="32%" r="34%">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.95"/>
          <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="800" height="800" fill="url(#sky)"/>
      <rect width="800" height="800" fill="url(#sun)"/>
      <circle cx="540" cy="255" r="88" fill="${accent}" opacity="0.88"/>
      <path d="M0 540 Q180 410 380 510 T800 470 L800 800 L0 800 Z" fill="rgba(15,20,30,0.34)"/>
      <path d="M0 620 Q240 500 460 595 T800 565 L800 800 L0 800 Z" fill="rgba(15,20,30,0.52)"/>
      <path d="M0 700 Q260 630 520 690 T800 665 L800 800 L0 800 Z" fill="rgba(10,12,20,0.72)"/>
      <text x="54" y="718" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif"
            font-size="40" font-weight="700" fill="rgba(255,255,255,0.95)">${title}</text>
      <text x="54" y="758" font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif"
            font-size="22" font-weight="400" fill="rgba(255,255,255,0.75)">${subtitle}</text>
    </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}

export function makePortraitStorySvg(label, c1, c2, c3) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 450 800">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="50%" stop-color="${c2}"/>
          <stop offset="100%" stop-color="${c3}"/>
        </linearGradient>
      </defs>
      <rect width="450" height="800" fill="url(#bg)"/>
      <circle cx="225" cy="310" r="145" fill="rgba(255,255,255,0.14)"/>
      <circle cx="225" cy="310" r="90" fill="rgba(255,255,255,0.18)"/>
      <text x="50%" y="62%" text-anchor="middle"
            font-family="-apple-system,BlinkMacSystemFont,Segoe UI,sans-serif"
            font-size="30" font-weight="700" fill="#ffffff">${label}</text>
    </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg.trim())}`;
}
