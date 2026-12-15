/**
 * 聖殿古卷塔羅室 · 銅版手繪風格 SVG 圖錄產生器
 * 為典藏二十二張大阿爾克那提供精細的線條版畫視覺，並作為圖片載入失敗時的優雅備援。
 * Pure JavaScript ES Module
 */

const MOTIF_PATHS = {
  fool: `
    <circle cx="150" cy="112" r="24" stroke="currentColor" stroke-width="1.4" fill="none" />
    <path d="M150 78v10M150 136v10M116 112h10M174 112h10M126 88l7 7M167 129l7 7M174 88l-7 7M133 129l-7 7" stroke="currentColor" stroke-width="1.2" />
    <path d="M62 248l56-48 34 24 44-34 42 58" stroke="currentColor" stroke-width="1.5" fill="none" />
    <circle cx="150" cy="186" r="10" stroke="currentColor" stroke-width="1.3" fill="none" />
  `,
  magician: `
    <path d="M118 110c0-14 22-14 32 0 10 14 32 14 32 0s-22-14-32 0c-10 14-32 14-32 0z" stroke="currentColor" stroke-width="1.5" fill="none" />
    <line x1="150" y1="138" x2="150" y2="236" stroke="currentColor" stroke-width="1.6" />
    <polygon points="150,148 182,196 118,196" stroke="currentColor" stroke-width="1.3" fill="none" />
    <circle cx="150" cy="212" r="14" stroke="currentColor" stroke-width="1.3" fill="none" />
  `,
  priestess: `
    <rect x="86" y="102" width="16" height="134" stroke="currentColor" stroke-width="1.4" fill="none" />
    <rect x="198" y="102" width="16" height="134" stroke="currentColor" stroke-width="1.4" fill="none" />
    <circle cx="150" cy="144" r="22" stroke="currentColor" stroke-width="1.4" fill="none" />
    <path d="M120 218a36 36 0 0 0 60 0 28 28 0 0 1-60 0z" stroke="currentColor" stroke-width="1.4" fill="none" />
  `,
  empress: `
    <circle cx="150" cy="146" r="30" stroke="currentColor" stroke-width="1.5" fill="none" />
    <path d="M150 176v54M132 204h36" stroke="currentColor" stroke-width="1.5" />
    <path d="M112 106l12 10 13-14 13 14 13-14 13 14 12-10" stroke="currentColor" stroke-width="1.3" fill="none" />
  `,
  emperor: `
    <rect x="106" y="114" width="88" height="106" stroke="currentColor" stroke-width="1.4" fill="none" />
    <circle cx="150" cy="160" r="22" stroke="currentColor" stroke-width="1.5" fill="none" />
    <path d="M150 114v24M128 160h44M150 182v38" stroke="currentColor" stroke-width="1.4" />
  `,
  hierophant: `
    <line x1="150" y1="92" x2="150" y2="236" stroke="currentColor" stroke-width="1.6" />
    <line x1="130" y1="112" x2="170" y2="112" stroke="currentColor" stroke-width="1.4" />
    <line x1="122" y1="134" x2="178" y2="134" stroke="currentColor" stroke-width="1.4" />
    <line x1="116" y1="158" x2="184" y2="158" stroke="currentColor" stroke-width="1.4" />
    <circle cx="132" cy="214" r="12" stroke="currentColor" stroke-width="1.3" fill="none" />
    <circle cx="168" cy="214" r="12" stroke="currentColor" stroke-width="1.3" fill="none" />
  `,
  lovers: `
    <circle cx="132" cy="176" r="30" stroke="currentColor" stroke-width="1.4" fill="none" />
    <circle cx="168" cy="176" r="30" stroke="currentColor" stroke-width="1.4" fill="none" />
    <circle cx="150" cy="112" r="16" stroke="currentColor" stroke-width="1.4" fill="none" />
    <path d="M150 128v18" stroke="currentColor" stroke-width="1.4" />
  `,
  chariot: `
    <polygon points="150,94 202,140 186,226 114,226 98,140" stroke="currentColor" stroke-width="1.4" fill="none" />
    <circle cx="106" cy="212" r="18" stroke="currentColor" stroke-width="1.4" fill="none" />
    <circle cx="194" cy="212" r="18" stroke="currentColor" stroke-width="1.4" fill="none" />
    <polygon points="150,122 158,146 182,146 162,160 170,184 150,170 130,184 138,160 118,146 142,146" stroke="currentColor" stroke-width="1.2" fill="none" />
  `,
  strength: `
    <path d="M118 112c0-14 22-14 32 0 10 14 32 14 32 0s-22-14-32 0c-10 14-32 14-32 0z" stroke="currentColor" stroke-width="1.4" fill="none" />
    <circle cx="150" cy="178" r="36" stroke="currentColor" stroke-width="1.4" fill="none" />
    <circle cx="150" cy="178" r="22" stroke="currentColor" stroke-width="1.2" fill="none" />
  `,
  hermit: `
    <polygon points="150,104 186,158 174,218 126,218 114,158" stroke="currentColor" stroke-width="1.4" fill="none" />
    <polygon points="150,136 168,168 132,168" stroke="currentColor" stroke-width="1.2" fill="none" />
    <polygon points="150,178 168,146 132,146" stroke="currentColor" stroke-width="1.2" fill="none" />
    <line x1="150" y1="88" x2="150" y2="104" stroke="currentColor" stroke-width="1.4" />
  `,
  wheel: `
    <circle cx="150" cy="166" r="56" stroke="currentColor" stroke-width="1.5" fill="none" />
    <circle cx="150" cy="166" r="40" stroke="currentColor" stroke-width="1.2" fill="none" />
    <circle cx="150" cy="166" r="12" stroke="currentColor" stroke-width="1.4" fill="none" />
    <path d="M150 110v112M94 166h112M110 126l80 80M190 126l-80 80" stroke="currentColor" stroke-width="1.2" />
  `,
  justice: `
    <line x1="150" y1="94" x2="150" y2="236" stroke="currentColor" stroke-width="1.6" />
    <line x1="94" y1="138" x2="206" y2="138" stroke="currentColor" stroke-width="1.5" />
    <path d="M98 138l-16 42h32zM202 138l-16 42h32z" stroke="currentColor" stroke-width="1.3" fill="none" />
  `,
  hanged: `
    <line x1="92" y1="106" x2="208" y2="106" stroke="currentColor" stroke-width="1.6" />
    <line x1="150" y1="106" x2="150" y2="188" stroke="currentColor" stroke-width="1.5" />
    <circle cx="150" cy="208" r="20" stroke="currentColor" stroke-width="1.4" fill="none" />
    <path d="M126 208h-12M186 208h-12M150 228v12" stroke="currentColor" stroke-width="1.2" />
  `,
  death: `
    <circle cx="150" cy="166" r="44" stroke="currentColor" stroke-width="1.4" fill="none" />
    <path d="M150 122v88M106 166h88M120 136l60 60M180 136l-60 60" stroke="currentColor" stroke-width="1.1" />
    <path d="M90 232c22-18 98-18 120 0" stroke="currentColor" stroke-width="1.4" fill="none" />
  `,
  temperance: `
    <polygon points="150,104 198,192 102,192" stroke="currentColor" stroke-width="1.4" fill="none" />
    <rect x="128" y="138" width="44" height="44" stroke="currentColor" stroke-width="1.3" fill="none" />
    <path d="M108 220c28-14 56 14 84 0" stroke="currentColor" stroke-width="1.4" fill="none" />
  `,
  devil: `
    <polygon points="150,220 198,136 102,136" stroke="currentColor" stroke-width="1.4" fill="none" />
    <circle cx="150" cy="164" r="24" stroke="currentColor" stroke-width="1.3" fill="none" />
    <path d="M114 114c10-16 26-16 36 0 10-16 26-16 36 0" stroke="currentColor" stroke-width="1.4" fill="none" />
  `,
  tower: `
    <rect x="122" y="128" width="56" height="106" stroke="currentColor" stroke-width="1.5" fill="none" />
    <path d="M116 128l12-16 22 14 22-14 12 16" stroke="currentColor" stroke-width="1.4" fill="none" />
    <path d="M188 86l-28 38h20l-22 32" stroke="currentColor" stroke-width="1.6" fill="none" />
  `,
  star: `
    <polygon points="150,104 160,146 202,156 160,166 150,208 140,166 98,156 140,146" stroke="currentColor" stroke-width="1.5" fill="none" />
    <path d="M118 124l64 64M182 124l-64 64" stroke="currentColor" stroke-width="1.2" />
    <path d="M96 226c18-10 36 10 54 0s36 10 54 0" stroke="currentColor" stroke-width="1.3" fill="none" />
  `,
  moon: `
    <circle cx="150" cy="144" r="34" stroke="currentColor" stroke-width="1.4" fill="none" />
    <path d="M158 112a28 28 0 0 0 0 64 24 24 0 0 1 0-64z" stroke="currentColor" stroke-width="1.3" fill="none" />
    <rect x="94" y="192" width="22" height="44" stroke="currentColor" stroke-width="1.3" fill="none" />
    <rect x="184" y="192" width="22" height="44" stroke="currentColor" stroke-width="1.3" fill="none" />
  `,
  sun: `
    <circle cx="150" cy="162" r="30" stroke="currentColor" stroke-width="1.6" fill="none" />
    <circle cx="150" cy="162" r="14" stroke="currentColor" stroke-width="1.2" fill="none" />
    <path d="M150 104v20M150 200v20M92 162h20M188 162h20M109 121l14 14M177 189l14 14M191 121l-14 14M123 189l-14 14" stroke="currentColor" stroke-width="1.4" />
  `,
  judgement: `
    <polygon points="150,96 174,148 126,148" stroke="currentColor" stroke-width="1.4" fill="none" />
    <line x1="150" y1="148" x2="150" y2="216" stroke="currentColor" stroke-width="1.4" />
    <line x1="126" y1="184" x2="174" y2="184" stroke="currentColor" stroke-width="1.4" />
    <path d="M96 226c18-10 36 10 54 0s36 10 54 0" stroke="currentColor" stroke-width="1.3" fill="none" />
  `,
  world: `
    <ellipse cx="150" cy="166" rx="44" ry="62" stroke="currentColor" stroke-width="1.5" fill="none" />
    <ellipse cx="150" cy="166" rx="34" ry="52" stroke="currentColor" stroke-width="1.1" fill="none" />
    <circle cx="150" cy="166" r="10" stroke="currentColor" stroke-width="1.3" fill="none" />
    <circle cx="92" cy="108" r="6" stroke="currentColor" stroke-width="1.2" fill="none" />
    <circle cx="208" cy="108" r="6" stroke="currentColor" stroke-width="1.2" fill="none" />
    <circle cx="92" cy="224" r="6" stroke="currentColor" stroke-width="1.2" fill="none" />
    <circle cx="208" cy="224" r="6" stroke="currentColor" stroke-width="1.2" fill="none" />
  `,
};

/**
 * 產生該張大阿爾克那牌的古卷銅版 SVG HTML
 * @param {object} card
 * @returns {string}
 */
export function buildArcanaSvgPlate(card) {
  const motifMarkup = MOTIF_PATHS[card.motif] || MOTIF_PATHS.star;
  return `
    <svg viewBox="0 0 300 400" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${card.roman} ${card.nameZh}">
      <rect width="300" height="400" fill="var(--bg-card-plate)" />
      <rect x="14" y="14" width="272" height="372" rx="4" fill="none" stroke="var(--accent-bronze)" stroke-width="1.3" />
      <rect x="22" y="22" width="256" height="356" rx="2" fill="none" stroke="var(--border-strong)" stroke-width="0.9" />
      <line x1="22" y1="58" x2="278" y2="58" stroke="var(--border-hairline)" stroke-width="1" />
      <line x1="22" y1="322" x2="278" y2="322" stroke="var(--border-hairline)" stroke-width="1" />
      <text x="150" y="45" text-anchor="middle" fill="var(--accent-bronze)" font-family="Cormorant Garamond, Georgia, serif" font-size="18" font-weight="700" letter-spacing="3">${card.roman}</text>
      <g color="var(--ink-primary)">
        ${motifMarkup}
      </g>
      <text x="150" y="294" text-anchor="middle" fill="var(--ink-muted)" font-family="Noto Sans TC, sans-serif" font-size="11" letter-spacing="2">${card.element}元素 · ${card.astrology}</text>
      <text x="150" y="348" text-anchor="middle" fill="var(--ink-primary)" font-family="Noto Serif TC, Georgia, serif" font-size="20" font-weight="700" letter-spacing="3">${card.nameZh}</text>
      <text x="150" y="368" text-anchor="middle" fill="var(--ink-muted)" font-family="Cormorant Garamond, Georgia, serif" font-size="11" letter-spacing="1.2">${card.nameEn.toUpperCase()}</text>
    </svg>
  `;
}

/**
 * 產生牌面 HTML：若該牌備有對應圖片則渲染 <img> 並附帶 SVG 備援容器；否則直接渲染銅版 SVG 圖錄。
 * @param {object} card
 * @returns {string}
 */
export function renderCardVisualMarkup(card) {
  const svgFallback = buildArcanaSvgPlate(card);
  if (!card.image) {
    return svgFallback;
  }
  return `
    <img
      src="${card.image}"
      alt="${card.roman} ${card.nameZh} 塔羅古卷插畫"
      referrerpolicy="no-referrer"
      loading="lazy"
      onerror="this.style.display='none'; this.nextElementSibling.style.display='block';"
    />
    <div style="display:none; width:100%; height:100%;">
      ${svgFallback}
    </div>
  `;
}
