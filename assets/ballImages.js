export const RARITY_ORDER = ['common', 'uncommon', 'rare', 'super_rare', 'legend'];

export const RARITY_STYLES = {
  common: {
    label: 'コモン',
    cardBg: '#DDE2E7',
    tier: 0,
  },
  uncommon: {
    label: 'アンコモン',
    cardBg: '#34D399',
    tier: 1,
  },
  rare: {
    label: 'レア',
    cardBg: '#38BDF8',
    tier: 2,
  },
  super_rare: {
    label: 'スーパーレア',
    cardBg: '#A3E635',
    tier: 3,
  },
  legend: {
    label: 'レジェンド',
    cardBg: '#F6C116',
    tier: 4,
  },
  mythic: {
    label: 'ミシック',
    cardBg: 'linear-gradient(135deg, #EF4444 0%, #DC2626 55%, #991B1B 100%)',
    tier: 5,
    isMythic: true,
  },
  godly: {
    label: 'ゴッドリー',
    cardBg: 'linear-gradient(135deg, #050b18 0%, #0c2d6b 14%, #1d4ed8 42%, #2563eb 72%, #0284c7 85%, #030712 100%)',
    tier: 6,
    isGodly: true,
  },
  unique: {
    label: 'ユニーク',
    cardBg: 'linear-gradient(135deg, #F472B6 0%, #A855F7 50%, #4ADE80 100%)',
    tier: 7,
    isUnique: true,
  },
  admin: {
    label: 'アドミン',
    cardBg: 'linear-gradient(135deg, #EF4444 0%, #2563EB 52%, #EC4899 100%)',
    tier: 8,
    isAdmin: true,
  },
  boss: {
    label: 'ボス',
    cardBg: 'linear-gradient(135deg, #DC2626 0%, #F97316 55%, #EA580C 100%)',
    tier: 9,
    isBoss: true,
  },
};

function createSpongeBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#FACC15" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#CA8A04" opacity="0.48" />
      <circle cx="27" cy="25" r="18" fill="#FEF08A" opacity="0.42" />
      <circle cx="20" cy="25" r="3.6" fill="#B45309" opacity="0.5" />
      <circle cx="42" cy="21" r="2.8" fill="#B45309" opacity="0.46" />
      <circle cx="34" cy="37" r="4.2" fill="#B45309" opacity="0.5" />
      <circle cx="19" cy="41" r="2.5" fill="#B45309" opacity="0.42" />
      <circle cx="45" cy="40" r="3.2" fill="#B45309" opacity="0.46" />
      <circle cx="29" cy="17" r="2.2" fill="#B45309" opacity="0.38" />
      <ellipse cx="21" cy="15.5" rx="7" ry="3.6" transform="rotate(-26 21 15.5)" fill="#FFFFFF" opacity="0.82" />
      <circle cx="14.5" cy="21.5" r="2" fill="#FFFFFF" opacity="0.72" />
    </svg>
  `.trim();
}

function createRubberBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#EF4444" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#991B1B" opacity="0.52" />
      <circle cx="27" cy="24" r="17" fill="#FB7185" opacity="0.45" />
      <path d="M10 25 Q32 35 54 25" fill="none" stroke="#FFFFFF" stroke-width="4" stroke-linecap="round" opacity="0.92" />
      <path d="M11 40 Q32 30 53 40" fill="none" stroke="#FECACA" stroke-width="2.5" stroke-linecap="round" opacity="0.62" />
      <ellipse cx="21" cy="15.5" rx="7.2" ry="3.8" transform="rotate(-25 21 15.5)" fill="#FFFFFF" opacity="0.85" />
      <circle cx="14.5" cy="22" r="2" fill="#FFFFFF" opacity="0.74" />
    </svg>
  `.trim();
}

function createPlasticBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#38BDF8" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#0284C7" opacity="0.5" />
      <circle cx="32" cy="32" r="20" fill="#BAE6FD" opacity="0.38" />
      <circle cx="32" cy="32" r="12" fill="none" stroke="#FFFFFF" stroke-width="2.5" opacity="0.55" />
      <ellipse cx="20.5" cy="15.5" rx="8" ry="4" transform="rotate(-28 20.5 15.5)" fill="#FFFFFF" opacity="0.92" />
      <circle cx="13.5" cy="23" r="2.3" fill="#FFFFFF" opacity="0.82" />
    </svg>
  `.trim();
}

function createSuperBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#A855F7" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#6B21A8" opacity="0.52" />
      <!-- Neon swirl stripes -->
      <path d="M13 20 Q28 32 51 20" fill="none" stroke="#2DD4BF" stroke-width="4.5" stroke-linecap="round" />
      <path d="M11 35 Q32 22 53 35" fill="none" stroke="#F6C116" stroke-width="4" stroke-linecap="round" />
      <path d="M16 47 Q34 38 49 47" fill="none" stroke="#FB7185" stroke-width="3.5" stroke-linecap="round" />
      <ellipse cx="21" cy="15" rx="7" ry="3.6" transform="rotate(-25 21 15)" fill="#FFFFFF" opacity="0.88" />
      <circle cx="14.5" cy="21.5" r="2" fill="#FFFFFF" opacity="0.78" />
    </svg>
  `.trim();
}

function createStoneBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#94A3B8" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#475569" opacity="0.62" />
      <polygon points="18,16 32,12 42,22 28,28" fill="#CBD5E1" opacity="0.6" />
      <polygon points="36,34 50,30 48,44 34,46" fill="#64748B" opacity="0.55" />
      <!-- Rock cracks -->
      <path d="M22 28 L30 35 L26 45" fill="none" stroke="#1E293B" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.7" />
      <path d="M30 35 L40 33" fill="none" stroke="#1E293B" stroke-width="2" stroke-linecap="round" opacity="0.6" />
      <ellipse cx="22" cy="15.5" rx="6.5" ry="3.2" transform="rotate(-22 22 15.5)" fill="#FFFFFF" opacity="0.58" />
    </svg>
  `.trim();
}

function createGrassBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="34" r="25" fill="#22C55E" stroke="#000000" stroke-width="4" />
      <path d="M12 40 A22 22 0 0 0 52 40 A24 20 0 0 1 12 40 Z" fill="#15803D" opacity="0.56" />
      <circle cx="27" cy="27" r="15" fill="#86EFAC" opacity="0.38" />
      <!-- Leaf sprout on top -->
      <path d="M32 12 C28 4 19 4 19 10 C23 13 28 13 32 12 Z" fill="#4ADE80" stroke="#000000" stroke-width="2.5" stroke-linejoin="round" />
      <path d="M32 12 C36 3 46 4 45 11 C40 14 36 13 32 12 Z" fill="#16A34A" stroke="#000000" stroke-width="2.5" stroke-linejoin="round" />
      <!-- Botanical swirl & shine -->
      <path d="M16 38 Q28 44 44 34" fill="none" stroke="#166534" stroke-width="2.8" stroke-linecap="round" opacity="0.55" />
      <ellipse cx="21" cy="21" rx="6.2" ry="3.2" transform="rotate(-24 21 21)" fill="#FFFFFF" opacity="0.8" />
    </svg>
  `.trim();
}

function createWoodBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#D97706" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#92400E" opacity="0.55" />
      <circle cx="28" cy="26" r="17" fill="#FCD34D" opacity="0.32" />
      <!-- Wood grain lines and knot -->
      <path d="M12 24 Q28 18 52 24" fill="none" stroke="#78350F" stroke-width="2.6" stroke-linecap="round" opacity="0.72" />
      <path d="M9 34 Q30 41 55 33" fill="none" stroke="#78350F" stroke-width="2.6" stroke-linecap="round" opacity="0.72" />
      <path d="M16 45 Q32 50 48 45" fill="none" stroke="#78350F" stroke-width="2.4" stroke-linecap="round" opacity="0.65" />
      <ellipse cx="38" cy="28" rx="4.2" ry="2.8" fill="#B45309" stroke="#78350F" stroke-width="1.8" />
      <ellipse cx="21" cy="15.5" rx="6.8" ry="3.4" transform="rotate(-24 21 15.5)" fill="#FFFFFF" opacity="0.75" />
    </svg>
  `.trim();
}

export const WOOD_WALL_SVG = `
  <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
    <rect x="11" y="10" width="42" height="46" rx="6" fill="#B45309" stroke="#000000" stroke-width="4" />
    <rect x="15" y="14" width="11" height="38" rx="2" fill="#D97706" stroke="#78350F" stroke-width="2" />
    <rect x="27" y="14" width="10" height="38" rx="2" fill="#F59E0B" stroke="#78350F" stroke-width="2" />
    <rect x="38" y="14" width="11" height="38" rx="2" fill="#D97706" stroke="#78350F" stroke-width="2" />
    <rect x="9" y="21" width="46" height="7" rx="2" fill="#92400E" stroke="#000000" stroke-width="2.5" />
    <rect x="9" y="40" width="46" height="7" rx="2" fill="#92400E" stroke="#000000" stroke-width="2.5" />
    <circle cx="15" cy="24.5" r="1.7" fill="#E2E8F0" />
    <circle cx="49" cy="24.5" r="1.7" fill="#E2E8F0" />
    <circle cx="15" cy="43.5" r="1.7" fill="#E2E8F0" />
    <circle cx="49" cy="43.5" r="1.7" fill="#E2E8F0" />
  </svg>
`.trim();

function createLaserBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#0EA5E9" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#0369A1" opacity="0.58" />
      <circle cx="32" cy="32" r="19" fill="#38BDF8" opacity="0.48" />
      <!-- Metallic emitter rings -->
      <circle cx="32" cy="32" r="13" fill="#0F172A" stroke="#000000" stroke-width="2.5" />
      <circle cx="32" cy="32" r="8.5" fill="#22D3EE" stroke="#E0F2FE" stroke-width="2" />
      <circle cx="32" cy="32" r="4" fill="#FFFFFF" />
      <!-- Laser beam flares -->
      <path d="M8 32 L18 32 M46 32 L58 32" stroke="#BAE6FD" stroke-width="4" stroke-linecap="round" />
      <path d="M47 26 L57 22 M47 38 L57 42" stroke="#7DD3FC" stroke-width="2.5" stroke-linecap="round" />
      <ellipse cx="20" cy="15" rx="6.8" ry="3.2" transform="rotate(-25 20 15)" fill="#FFFFFF" opacity="0.86" />
    </svg>
  `.trim();
}

function createSwordBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="30" cy="34" r="24" fill="#64748B" stroke="#000000" stroke-width="4" />
      <path d="M10 40 A21 21 0 0 0 50 40 A23 19 0 0 1 10 40 Z" fill="#334155" opacity="0.62" />
      <circle cx="26" cy="28" r="15" fill="#CBD5E1" opacity="0.42" />
      <!-- Knight visor slit -->
      <path d="M16 33 Q30 37 44 31" fill="none" stroke="#0F172A" stroke-width="3.5" stroke-linecap="round" />
      <!-- Diagonal gleaming sword across ball -->
      <g transform="rotate(-38 35 29)">
        <polygon points="35,4 39,14 38,38 32,38 31,14" fill="#E0F2FE" stroke="#000000" stroke-width="2.8" stroke-linejoin="round" />
        <line x1="35" y1="10" x2="35" y2="36" stroke="#38BDF8" stroke-width="1.8" />
        <rect x="27" y="37" width="16" height="4.5" rx="2" fill="#F6C116" stroke="#000000" stroke-width="2.2" />
        <rect x="33" y="41.5" width="4" height="8" rx="1.5" fill="#92400E" stroke="#000000" stroke-width="2" />
        <circle cx="35" cy="51" r="3" fill="#F6C116" stroke="#000000" stroke-width="2" />
      </g>
      <ellipse cx="19" cy="19" rx="5.5" ry="2.8" transform="rotate(-24 19 19)" fill="#FFFFFF" opacity="0.82" />
    </svg>
  `.trim();
}

function createBandageBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#FDE68A" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#F59E0B" opacity="0.34" />
      <circle cx="27" cy="25" r="17" fill="#FEF3C7" opacity="0.55" />
      <!-- Crossed adhesive bandages -->
      <g transform="rotate(-28 32 32)">
        <rect x="13" y="24" width="38" height="16" rx="7" fill="#FFFBEB" stroke="#000000" stroke-width="3" />
        <rect x="24" y="25.5" width="16" height="13" rx="2" fill="#FDBA74" opacity="0.72" />
        <circle cx="19" cy="29" r="1.2" fill="#92400E" />
        <circle cx="19" cy="35" r="1.2" fill="#92400E" />
        <circle cx="45" cy="29" r="1.2" fill="#92400E" />
        <circle cx="45" cy="35" r="1.2" fill="#92400E" />
      </g>
      <!-- Green medical healing cross -->
      <path d="M29.5 27 H34.5 V30.5 H38 V35.5 H34.5 V39 H29.5 V35.5 H26 V30.5 H29.5 Z" fill="#22C55E" stroke="#000000" stroke-width="1.8" stroke-linejoin="round" />
      <ellipse cx="20.5" cy="15.5" rx="6.8" ry="3.2" transform="rotate(-26 20.5 15.5)" fill="#FFFFFF" opacity="0.86" />
    </svg>
  `.trim();
}

function createTreeBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="33" r="26" fill="#22C55E" stroke="#000000" stroke-width="4" />
      <path d="M11 40 A23 23 0 0 0 53 40 A25 21 0 0 1 11 40 Z" fill="#15803D" opacity="0.58" />
      <!-- Leafy crown puffs -->
      <circle cx="21" cy="22" r="9.5" fill="#4ADE80" stroke="#000000" stroke-width="2.5" />
      <circle cx="43" cy="22" r="9.5" fill="#16A34A" stroke="#000000" stroke-width="2.5" />
      <circle cx="32" cy="17" r="11" fill="#4ADE80" stroke="#000000" stroke-width="2.5" />
      <!-- Tree trunk inside ball -->
      <path d="M26 56 L28 34 L22 28 M38 56 L36 34 L42 28" fill="none" stroke="#78350F" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round" />
      <rect x="27" y="34" width="10" height="22" rx="3" fill="#92400E" stroke="#000000" stroke-width="2.5" />
      <!-- Cute seed & leaf highlights -->
      <circle cx="26" cy="15" r="3" fill="#BBF7D0" opacity="0.85" />
      <ellipse cx="21" cy="14" rx="4.5" ry="2.2" transform="rotate(-22 21 14)" fill="#FFFFFF" opacity="0.78" />
    </svg>
  `.trim();
}

export const SEED_UNIT_SVG = `
  <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
    <!-- Soil mound -->
    <ellipse cx="32" cy="53" rx="22" ry="6.5" fill="#92400E" stroke="#000000" stroke-width="3" />
    <!-- Tiny green tip peeking out -->
    <path d="M32 23 C28 15 35 12 37 18 C37 21 34 23 32 23 Z" fill="#4ADE80" stroke="#000000" stroke-width="2.4" stroke-linejoin="round" />
    <!-- Plump planted seed -->
    <path d="M32 22 C43 24 47 36 43 46 C39 52 25 52 21 46 C17 36 21 24 32 22 Z" fill="#D97706" stroke="#000000" stroke-width="3.4" stroke-linejoin="round" />
    <path d="M32 24 C38 26 41 35 38 44 C36 47 31 48 28 47" fill="none" stroke="#92400E" stroke-width="2.2" stroke-linecap="round" opacity="0.6" />
    <ellipse cx="26.5" cy="31" rx="3.2" ry="5" transform="rotate(-16 26.5 31)" fill="#FDE68A" opacity="0.78" />
  </svg>
`.trim();

export const SPROUT_UNIT_SVG = `
  <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
    <!-- Soil mound -->
    <ellipse cx="32" cy="54" rx="22" ry="6.5" fill="#92400E" stroke="#000000" stroke-width="3" />
    <!-- Stem -->
    <path d="M32 52 Q32 38 32 29" fill="none" stroke="#15803D" stroke-width="5" stroke-linecap="round" />
    <!-- Left & Right cotyledon leaves (子葉) -->
    <path d="M32 32 C22 20 8 22 10 31 C13 38 25 38 32 32 Z" fill="#4ADE80" stroke="#000000" stroke-width="3" stroke-linejoin="round" />
    <path d="M32 32 C42 19 56 22 54 31 C51 38 39 38 32 32 Z" fill="#22C55E" stroke="#000000" stroke-width="3" stroke-linejoin="round" />
    <!-- Leaf veins & dew shine -->
    <path d="M16 30 Q24 30 30 32" fill="none" stroke="#166534" stroke-width="2" stroke-linecap="round" opacity="0.65" />
    <path d="M48 30 Q40 30 34 32" fill="none" stroke="#14532D" stroke-width="2" stroke-linecap="round" opacity="0.65" />
    <ellipse cx="19" cy="26.5" rx="3.4" ry="1.8" transform="rotate(-15 19 26.5)" fill="#FFFFFF" opacity="0.8" />
    <ellipse cx="44" cy="26" rx="3.4" ry="1.8" transform="rotate(15 44 26)" fill="#FFFFFF" opacity="0.7" />
  </svg>
`.trim();

export const FLOWER_UNIT_SVG = `
  <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
    <!-- Stem and leaves -->
    <path d="M32 36 V57" stroke="#15803D" stroke-width="5" stroke-linecap="round" />
    <path d="M32 49 C23 44 17 47 18 52 C23 55 29 53 32 49 Z" fill="#4ADE80" stroke="#000000" stroke-width="2.5" stroke-linejoin="round" />
    <path d="M32 47 C41 42 47 45 46 50 C41 53 35 51 32 47 Z" fill="#22C55E" stroke="#000000" stroke-width="2.5" stroke-linejoin="round" />
    <!-- Flower petals -->
    <circle cx="32" cy="16" r="9.5" fill="#F472B6" stroke="#000000" stroke-width="3" />
    <circle cx="44" cy="24" r="9.5" fill="#FB7185" stroke="#000000" stroke-width="3" />
    <circle cx="40" cy="36" r="9.5" fill="#F472B6" stroke="#000000" stroke-width="3" />
    <circle cx="24" cy="36" r="9.5" fill="#FB7185" stroke="#000000" stroke-width="3" />
    <circle cx="20" cy="24" r="9.5" fill="#F472B6" stroke="#000000" stroke-width="3" />
    <!-- Center bud -->
    <circle cx="32" cy="27" r="9.5" fill="#FACC15" stroke="#000000" stroke-width="3.2" />
    <circle cx="29" cy="24" r="2.2" fill="#FFFFFF" opacity="0.85" />
  </svg>
`.trim();

export const FLOWER_FIELD_UNIT_SVG = `
  <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
    <ellipse cx="32" cy="43" rx="27" ry="15" fill="#22C55E" stroke="#14532D" stroke-width="3.5" />
    <ellipse cx="32" cy="40" rx="23" ry="11" fill="#4ADE80" />
    <path d="M13 42 Q15 33 17 42 M25 47 Q27 36 29 47 M41 46 Q43 35 45 46 M51 41 Q53 33 55 41" stroke="#15803D" stroke-width="2.4" fill="none" stroke-linecap="round" />
    <!-- Left pink blossom -->
    <circle cx="19" cy="29" r="5" fill="#F472B6" stroke="#000" stroke-width="2.2" />
    <circle cx="19" cy="29" r="2.2" fill="#FDE047" />
    <!-- Back sky blossom -->
    <circle cx="33" cy="21" r="6" fill="#38BDF8" stroke="#000" stroke-width="2.2" />
    <circle cx="33" cy="21" r="2.6" fill="#FEF08A" />
    <!-- Right coral blossom -->
    <circle cx="46" cy="28" r="5.5" fill="#FB7185" stroke="#000" stroke-width="2.2" />
    <circle cx="46" cy="28" r="2.4" fill="#FDE047" />
    <!-- Center hero sunflower -->
    <circle cx="32" cy="34" r="7.5" fill="#FACC15" stroke="#000" stroke-width="2.6" />
    <circle cx="32" cy="34" r="3.4" fill="#92400E" />
    <circle cx="23" cy="39" r="3.8" fill="#FFFFFF" stroke="#000" stroke-width="1.8" />
    <circle cx="23" cy="39" r="1.5" fill="#FACC15" />
    <circle cx="41" cy="39" r="3.8" fill="#C084FC" stroke="#000" stroke-width="1.8" />
    <circle cx="41" cy="39" r="1.5" fill="#FEF08A" />
  </svg>
`.trim();

function createTitanTreeBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <!-- Massive dark ancient bark body -->
      <circle cx="32" cy="36" r="23.5" fill="#78350F" stroke="#000000" stroke-width="4" />
      <path d="M12 41 A21 21 0 0 0 52 41 A22 18 0 0 1 12 41 Z" fill="#451A03" opacity="0.78" />
      <ellipse cx="26" cy="34" rx="13" ry="10" fill="#92400E" opacity="0.55" />
      <path d="M22 36 V54 M32 38 V57 M42 36 V54" stroke="#451A03" stroke-width="2.6" stroke-linecap="round" opacity="0.65" />
      <!-- Layered Titan canopy crown (self-contained solid fills, no defs/url) -->
      <circle cx="17" cy="24" r="12" fill="#15803D" stroke="#000000" stroke-width="3.2" />
      <circle cx="16" cy="21" r="8" fill="#22C55E" />
      <circle cx="14.5" cy="18.5" r="4.2" fill="#86EFAC" opacity="0.78" />
      <circle cx="47" cy="24" r="12" fill="#15803D" stroke="#000000" stroke-width="3.2" />
      <circle cx="46" cy="21" r="8" fill="#22C55E" />
      <circle cx="44.5" cy="18.5" r="4.2" fill="#86EFAC" opacity="0.75" />
      <circle cx="32" cy="18" r="15" fill="#14532D" stroke="#000000" stroke-width="3.5" />
      <circle cx="32" cy="16.5" r="12.2" fill="#16A34A" />
      <ellipse cx="29" cy="13.5" rx="9" ry="7" fill="#4ADE80" opacity="0.88" />
      <ellipse cx="26" cy="11" rx="4.8" ry="3" transform="rotate(-18 26 11)" fill="#BBF7D0" opacity="0.85" />
      <!-- Golden blossoms tucked into the canopy -->
      <circle cx="20" cy="19" r="3.4" fill="#F472B6" stroke="#000" stroke-width="1.6" />
      <circle cx="44" cy="18" r="3.4" fill="#38BDF8" stroke="#000" stroke-width="1.6" />
      <circle cx="32" cy="11" r="4" fill="#FDE047" stroke="#000" stroke-width="1.8" />
      <!-- Glowing titan eyes -->
      <rect x="21" y="34" width="7" height="5" rx="2" fill="#FEF08A" stroke="#000" stroke-width="1.8" />
      <rect x="36" y="34" width="7" height="5" rx="2" fill="#FEF08A" stroke="#000" stroke-width="1.8" />
      <!-- Emerald bark crest -->
      <polygon points="32,41 36,46 32,51 28,46" fill="#4ADE80" stroke="#000" stroke-width="1.8" />
    </svg>
  `.trim();
}

function createSpearBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="34" r="24" fill="#38BDF8" stroke="#000000" stroke-width="4" />
      <path d="M11 40 A21 21 0 0 0 53 40 A23 19 0 0 1 11 40 Z" fill="#0369A1" opacity="0.58" />
      <circle cx="27" cy="28" r="15" fill="#BAE6FD" opacity="0.45" />
      <!-- Gleaming lance/spear piercing diagonally -->
      <g transform="rotate(-38 33 30)">
        <rect x="31" y="20" width="4.5" height="34" rx="2" fill="#92400E" stroke="#000000" stroke-width="2.2" />
        <rect x="27" y="18" width="12.5" height="4.5" rx="2" fill="#F6C116" stroke="#000000" stroke-width="2.2" />
        <polygon points="33.25,2 40,18 26.5,18" fill="#F8FAFC" stroke="#000000" stroke-width="2.8" stroke-linejoin="round" />
        <line x1="33.25" y1="6" x2="33.25" y2="16.5" stroke="#38BDF8" stroke-width="2" stroke-linecap="round" />
      </g>
      <ellipse cx="20" cy="19" rx="5.6" ry="2.8" transform="rotate(-24 20 19)" fill="#FFFFFF" opacity="0.84" />
    </svg>
  `.trim();
}

function createRedLaserBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#EF4444" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#991B1B" opacity="0.62" />
      <circle cx="32" cy="32" r="19" fill="#FB7185" opacity="0.46" />
      <!-- High-output crimson emitter core -->
      <circle cx="32" cy="32" r="13.5" fill="#111827" stroke="#000000" stroke-width="2.5" />
      <circle cx="32" cy="32" r="9" fill="#DC2626" stroke="#FCA5A5" stroke-width="2" />
      <circle cx="32" cy="32" r="4.2" fill="#FEF08A" />
      <!-- Heavy crimson laser flares -->
      <path d="M7 32 L17.5 32 M46.5 32 L59 32" stroke="#FEF08A" stroke-width="4.4" stroke-linecap="round" />
      <path d="M47 25 L57 20 M47 39 L57 44" stroke="#FCA5A5" stroke-width="2.8" stroke-linecap="round" />
      <ellipse cx="20" cy="15" rx="6.8" ry="3.2" transform="rotate(-25 20 15)" fill="#FFFFFF" opacity="0.86" />
    </svg>
  `.trim();
}

function createOneShotBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#F59E0B" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#B45309" opacity="0.56" />
      <!-- Target concentric bullseye rings -->
      <circle cx="32" cy="32" r="19" fill="#FFFBEB" stroke="#000000" stroke-width="2.6" />
      <circle cx="32" cy="32" r="12.5" fill="#EF4444" stroke="#000000" stroke-width="2.4" />
      <circle cx="32" cy="32" r="5.5" fill="#FDE047" stroke="#000000" stroke-width="2" />
      <!-- Precision crosshair lines -->
      <path d="M32 6 V18 M32 46 V58 M6 32 H18 M46 32 H58" stroke="#000000" stroke-width="3.2" stroke-linecap="round" />
      <path d="M32 6 V18 M32 46 V58 M6 32 H18 M46 32 H58" stroke="#FEF08A" stroke-width="1.5" stroke-linecap="round" />
      <ellipse cx="20" cy="15" rx="6" ry="2.8" transform="rotate(-24 20 15)" fill="#FFFFFF" opacity="0.85" />
    </svg>
  `.trim();
}

function createMagicianBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <!-- Orbiting elemental orbs (Fire, Ice, Thunder) -->
      <circle cx="11" cy="36" r="5.5" fill="#EF4444" stroke="#000000" stroke-width="2.2" />
      <circle cx="53" cy="36" r="5.5" fill="#38BDF8" stroke="#000000" stroke-width="2.2" />
      <circle cx="50" cy="17" r="4.8" fill="#FACC15" stroke="#000000" stroke-width="2.2" />
      <!-- Mage body -->
      <circle cx="32" cy="38" r="21" fill="#7C3AED" stroke="#000000" stroke-width="4" />
      <path d="M13 43 A20 20 0 0 0 51 43 A22 18 0 0 1 13 43 Z" fill="#4C1D95" opacity="0.58" />
      <!-- Glowing mage eyes -->
      <ellipse cx="25.5" cy="38.5" rx="2.6" ry="3.4" fill="#FDE047" />
      <ellipse cx="38.5" cy="38.5" rx="2.6" ry="3.4" fill="#FDE047" />
      <!-- Wizard Hat -->
      <path d="M10 26 Q32 20 54 26 Q32 30 10 26 Z" fill="#312E81" stroke="#000000" stroke-width="3" stroke-linejoin="round" />
      <path d="M19 24 L31 4 L45 24 Z" fill="#4338CA" stroke="#000000" stroke-width="3" stroke-linejoin="round" />
      <path d="M20 22 Q32 24.5 44 22" fill="none" stroke="#F6C116" stroke-width="3.2" stroke-linecap="round" />
      <!-- Star emblem on hat -->
      <polygon points="32,11 33.8,14.8 38,15.3 34.8,18 35.6,22 32,20 28.4,22 29.2,18 26,15.3 30.2,14.8" fill="#FDE047" stroke="#000000" stroke-width="1.2" stroke-linejoin="round" />
    </svg>
  `.trim();
}

function createTitanDrillBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <!-- Crimson red mechanical ball body -->
      <circle cx="36" cy="33" r="23" fill="#EF4444" stroke="#000000" stroke-width="4" />
      <path d="M16 40 A21 21 0 0 0 56 40 A23 18 0 0 1 16 40 Z" fill="#991B1B" opacity="0.62" />
      <circle cx="38" cy="27" r="15" fill="#FCA5A5" opacity="0.34" />
      <!-- Dark armor collar & brow -->
      <path d="M24 21 Q38 14 52 22" fill="none" stroke="#1E293B" stroke-width="4.2" stroke-linecap="round" />
      <path d="M25 21 Q38 15 51 22" fill="none" stroke="#FECACA" stroke-width="1.6" stroke-linecap="round" />
      <!-- Glowing mechanical eye -->
      <circle cx="39" cy="31" r="7.2" fill="#111827" stroke="#000000" stroke-width="2.5" />
      <circle cx="39" cy="31" r="4" fill="#FACC15" />
      <circle cx="37.8" cy="29.8" r="1.6" fill="#FFFFFF" />
      <!-- Sharp devouring jaw & fangs -->
      <path d="M25 41 L51 41 L47 50 Q38 55 28 50 Z" fill="#450A0A" stroke="#000000" stroke-width="2.4" stroke-linejoin="round" />
      <polygon points="27,41 31,48 35,41 39,48 43,41 47,48 50,41" fill="#FFFFFF" stroke="#000000" stroke-width="1.4" stroke-linejoin="round" />
      <!-- Forward spiral drill cone pointing left toward enemy -->
      <polygon points="30,19 2,33 30,47" fill="#E2E8F0" stroke="#000000" stroke-width="3.2" stroke-linejoin="round" />
      <polygon points="28,22 6,33 28,31" fill="#FFFFFF" opacity="0.62" />
      <path d="M25 22 L21 44 M18 25 L14 41 M11 28 L8 38" stroke="#DC2626" stroke-width="2.6" stroke-linecap="round" />
      <!-- Glossy red specular highlight -->
      <ellipse cx="44" cy="18" rx="5.6" ry="2.6" transform="rotate(24 44 18)" fill="#FFFFFF" opacity="0.82" />
    </svg>
  `.trim();
}

function createRivalBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#7C3AED" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#4C1D95" opacity="0.55" />
      <circle cx="27" cy="24" r="17" fill="#A78BFA" opacity="0.42" />
      <path d="M14 36 L50 26" stroke="#1E1B4B" stroke-width="5" stroke-linecap="round" opacity="0.45" />
      <ellipse cx="21" cy="15.5" rx="7" ry="3.6" transform="rotate(-25 21 15.5)" fill="#FFFFFF" opacity="0.8" />
      <circle cx="14.5" cy="21.5" r="2" fill="#FFFFFF" opacity="0.7" />
    </svg>
  `.trim();
}

export const CLONE_BALL_ID_SUFFIX = '__clone';

export function isClonedBallId(ballId) {
  return typeof ballId === 'string' && ballId.endsWith(CLONE_BALL_ID_SUFFIX);
}

export function getBaseBallId(ballId) {
  if (typeof ballId !== 'string') return '';
  return isClonedBallId(ballId)
    ? ballId.slice(0, ballId.length - CLONE_BALL_ID_SUFFIX.length)
    : ballId;
}

export function toClonedBallId(ballId) {
  const baseId = getBaseBallId(ballId);
  return baseId ? `${baseId}${CLONE_BALL_ID_SUFFIX}` : '';
}

export function resolveBallSpec(ballId, catalog = BALL_CATALOG) {
  if (typeof ballId !== 'string' || !ballId || !catalog || typeof catalog !== 'object') return null;
  if (catalog[ballId]) {
    return {
      ...catalog[ballId],
      baseBallId: catalog[ballId].id,
      isCloned: false,
    };
  }
  if (!isClonedBallId(ballId)) return null;
  const baseId = getBaseBallId(ballId);
  const base = catalog[baseId];
  if (!base) return null;
  return {
    ...base,
    id: ballId,
    baseBallId: base.id,
    isCloned: true,
  };
}

function createShieldBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#3B82F6" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#1D4ED8" opacity="0.58" />
      <circle cx="28" cy="25" r="17" fill="#93C5FD" opacity="0.4" />
      <!-- Knight emblem shield -->
      <path d="M32 14 L46 20 V33 C46 42.5 39.5 49.5 32 52.5 C24.5 49.5 18 42.5 18 33 V20 Z" fill="#E2E8F0" stroke="#000000" stroke-width="3.2" stroke-linejoin="round" />
      <path d="M32 17.5 L42.5 22 V32.5 C42.5 39.8 37.8 45.4 32 48 V17.5 Z" fill="#94A3B8" opacity="0.5" />
      <path d="M32 22 L38.5 25 V33 C38.5 38.2 35.5 42.2 32 44 C28.5 42.2 25.5 38.2 25.5 33 V25 Z" fill="#38BDF8" stroke="#000000" stroke-width="2" stroke-linejoin="round" />
      <path d="M32 27.5 V38.5 M27.5 32.5 H36.5" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" />
      <ellipse cx="20" cy="14.5" rx="6.2" ry="2.8" transform="rotate(-24 20 14.5)" fill="#FFFFFF" opacity="0.82" />
    </svg>
  `.trim();
}

function createAxeBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="30" cy="34" r="24" fill="#DC2626" stroke="#000000" stroke-width="4" />
      <path d="M10 40 A21 21 0 0 0 50 40 A23 19 0 0 1 10 40 Z" fill="#7F1D1D" opacity="0.6" />
      <circle cx="26" cy="27" r="15" fill="#FCA5A5" opacity="0.38" />
      <!-- Battle axe -->
      <g transform="rotate(-32 34 30)">
        <rect x="31.5" y="10" width="5" height="44" rx="2.2" fill="#92400E" stroke="#000000" stroke-width="2.4" />
        <path d="M34 12 C45 10 53 16 53 25 C53 33 45 38 34 33 Z" fill="#E2E8F0" stroke="#000000" stroke-width="2.8" stroke-linejoin="round" />
        <path d="M46 14 C50 18 51 28 45 33" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" />
        <path d="M32 13 C24 12 19 16 19 22 C19 28 24 31 32 29 Z" fill="#CBD5E1" stroke="#000000" stroke-width="2.6" stroke-linejoin="round" />
        <circle cx="34" cy="23" r="3" fill="#F6C116" stroke="#000000" stroke-width="1.8" />
      </g>
      <ellipse cx="19" cy="20" rx="5.5" ry="2.6" transform="rotate(-24 19 20)" fill="#FFFFFF" opacity="0.82" />
    </svg>
  `.trim();
}

function createIronBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <!-- 8 directional iron spikes peeking from rim -->
      <polygon points="32,1 36,11 28,11" fill="#E2E8F0" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
      <polygon points="32,63 36,53 28,53" fill="#94A3B8" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
      <polygon points="1,32 11,28 11,36" fill="#CBD5E1" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
      <polygon points="63,32 53,28 53,36" fill="#CBD5E1" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
      <polygon points="10,10 19,14 14,19" fill="#E2E8F0" stroke="#000000" stroke-width="2" stroke-linejoin="round" />
      <polygon points="54,10 50,19 45,14" fill="#CBD5E1" stroke="#000000" stroke-width="2" stroke-linejoin="round" />
      <polygon points="10,54 14,45 19,50" fill="#94A3B8" stroke="#000000" stroke-width="2" stroke-linejoin="round" />
      <polygon points="54,54 45,50 50,45" fill="#94A3B8" stroke="#000000" stroke-width="2" stroke-linejoin="round" />
      <!-- Heavy forged iron sphere -->
      <circle cx="32" cy="32" r="23" fill="#64748B" stroke="#000000" stroke-width="4" />
      <path d="M13 38 A20 20 0 0 0 51 38 A22 18 0 0 1 13 38 Z" fill="#1E293B" opacity="0.65" />
      <circle cx="27" cy="25" r="14" fill="#CBD5E1" opacity="0.48" />
      <!-- Riveted steel band -->
      <path d="M10 32 H54" stroke="#334155" stroke-width="4.5" />
      <circle cx="18" cy="32" r="2.2" fill="#E2E8F0" stroke="#000000" stroke-width="1.2" />
      <circle cx="32" cy="32" r="3" fill="#F8FAFC" stroke="#000000" stroke-width="1.4" />
      <circle cx="46" cy="32" r="2.2" fill="#E2E8F0" stroke="#000000" stroke-width="1.2" />
      <ellipse cx="22" cy="18.5" rx="6" ry="2.8" transform="rotate(-24 22 18.5)" fill="#FFFFFF" opacity="0.88" />
    </svg>
  `.trim();
}

function createYellowLaserBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#FACC15" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#CA8A04" opacity="0.58" />
      <circle cx="32" cy="32" r="19" fill="#FEF08A" opacity="0.55" />
      <!-- Thunder laser emitter ring -->
      <circle cx="32" cy="32" r="13.5" fill="#111827" stroke="#000000" stroke-width="2.5" />
      <circle cx="32" cy="32" r="9.2" fill="#F59E0B" stroke="#FEF9C3" stroke-width="2" />
      <!-- Lightning bolt core -->
      <polygon points="34,24 27,33 32,33 30,40 37,31 32,31" fill="#FFFFFF" stroke="#000000" stroke-width="1.2" stroke-linejoin="round" />
      <!-- High-voltage beam flares -->
      <path d="M7 32 L17.5 32 M46.5 32 L59 32" stroke="#FEF9C3" stroke-width="4.4" stroke-linecap="round" />
      <path d="M47 24 L57 19 M47 40 L57 45" stroke="#FDE047" stroke-width="2.8" stroke-linecap="round" />
      <ellipse cx="20" cy="15" rx="6.8" ry="3.2" transform="rotate(-25 20 15)" fill="#FFFFFF" opacity="0.88" />
    </svg>
  `.trim();
}

function createFrostBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#67E8F9" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#0891B2" opacity="0.55" />
      <circle cx="28" cy="25" r="17" fill="#ECFEFF" opacity="0.55" />
      <!-- Crisp ice crystal snowflake -->
      <path d="M32 14 V50 M16.4 23 L47.6 41 M47.6 23 L16.4 41" stroke="#FFFFFF" stroke-width="3.6" stroke-linecap="round" />
      <path d="M28 18 L32 22 L36 18 M28 46 L32 42 L36 46" fill="none" stroke="#0E7490" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M19 27 L23 26.5 L21 22.5 M45 37 L41 37.5 L43 41.5" fill="none" stroke="#0E7490" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      <circle cx="32" cy="32" r="5.2" fill="#BAE6FD" stroke="#0E7490" stroke-width="2.2" />
      <ellipse cx="20.5" cy="15" rx="6.5" ry="3" transform="rotate(-25 20.5 15)" fill="#FFFFFF" opacity="0.9" />
    </svg>
  `.trim();
}

function createPresentElfBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <!-- Festive red & green elf ball body -->
      <circle cx="32" cy="35" r="24" fill="#16A34A" stroke="#000000" stroke-width="4" />
      <path d="M10 39 A22 22 0 0 0 54 39 A24 20 0 0 1 10 39 Z" fill="#15803D" opacity="0.72" />
      <!-- Red gift ribbon stripe -->
      <rect x="27" y="13" width="10" height="44" rx="2" fill="#EF4444" stroke="#000000" stroke-width="2.4" />
      <rect x="9" y="31" width="46" height="8" rx="2" fill="#EF4444" stroke="#000000" stroke-width="2.4" />
      <!-- Gold buckle center -->
      <rect x="26" y="29" width="12" height="12" rx="3" fill="#FACC15" stroke="#000000" stroke-width="2.4" />
      <!-- Elf hat -->
      <path d="M13 21 Q28 4 50 15 L44 24 L16 24 Z" fill="#EF4444" stroke="#000000" stroke-width="3.2" stroke-linejoin="round" />
      <circle cx="51" cy="14" r="4.8" fill="#FFFFFF" stroke="#000000" stroke-width="2.4" />
      <rect x="13" y="19" width="34" height="6.5" rx="3.2" fill="#FFFFFF" stroke="#000000" stroke-width="2.4" />
      <!-- Cartoon Assault Rifle held across front -->
      <g transform="translate(8, 39) rotate(-8)">
        <rect x="3" y="4" width="32" height="6.5" rx="2" fill="#334155" stroke="#000000" stroke-width="2.4" />
        <rect x="34" y="5.5" width="13" height="3.2" rx="1" fill="#94A3B8" stroke="#000000" stroke-width="2" />
        <polygon points="0,4 7,4 7,12 1,14" fill="#B91C1C" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
        <path d="M18 10.5 L23 10.5 L25 18 L19.5 18 Z" fill="#FACC15" stroke="#000000" stroke-width="2" stroke-linejoin="round" />
        <rect x="14" y="1" width="11" height="3" rx="1" fill="#22C55E" stroke="#000000" stroke-width="1.8" />
      </g>
      <ellipse cx="20" cy="27" rx="5.2" ry="2.2" transform="rotate(-24 20 27)" fill="#FFFFFF" opacity="0.86" />
    </svg>
  `.trim();
}

function createIcicleBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="30" r="25" fill="#67E8F9" stroke="#000000" stroke-width="4" />
      <path d="M11 35 A23 23 0 0 0 53 35 A24 20 0 0 1 11 35 Z" fill="#0891B2" opacity="0.52" />
      <circle cx="27" cy="23" r="15" fill="#ECFEFF" opacity="0.55" />
      <!-- Sharp hanging icicle spikes -->
      <polygon points="16,42 21,60 26,44" fill="#A5F3FC" stroke="#000000" stroke-width="2.6" stroke-linejoin="round" />
      <polygon points="27,44 32,62 37,44" fill="#E0F2FE" stroke="#000000" stroke-width="2.6" stroke-linejoin="round" />
      <polygon points="38,44 43,59 48,42" fill="#A5F3FC" stroke="#000000" stroke-width="2.6" stroke-linejoin="round" />
      <!-- Top crystalline facets -->
      <polygon points="24,14 32,25 40,14 32,9" fill="#FFFFFF" opacity="0.82" />
      <path d="M19 27 L32 34 L45 27" fill="none" stroke="#155E75" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
      <ellipse cx="19.5" cy="14.5" rx="6.5" ry="3" transform="rotate(-25 19.5 14.5)" fill="#FFFFFF" opacity="0.92" />
    </svg>
  `.trim();
}

function createBlizzardBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#38BDF8" stroke="#000000" stroke-width="4" />
      <circle cx="32" cy="32" r="22" fill="#0284C7" opacity="0.55" />
      <!-- Swirling blizzard gale vortex -->
      <path d="M14 24 Q32 10 50 24 Q42 36 22 30 Q14 40 34 50 Q50 48 52 34" fill="none" stroke="#E0F2FE" stroke-width="4" stroke-linecap="round" />
      <path d="M16 40 Q32 54 48 40" fill="none" stroke="#BAE6FD" stroke-width="3.2" stroke-linecap="round" />
      <!-- Snowflake & frost crystals -->
      <path d="M32 18 V46 M20 25 L44 39 M44 25 L20 39" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" />
      <circle cx="32" cy="32" r="6" fill="#E0F2FE" stroke="#0369A1" stroke-width="2.4" />
      <circle cx="17" cy="20" r="2.2" fill="#FFFFFF" />
      <circle cx="48" cy="21" r="2.2" fill="#FFFFFF" />
      <circle cx="46" cy="46" r="2.2" fill="#FFFFFF" />
    </svg>
  `.trim();
}

function createSantaBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="34" r="25" fill="#EF4444" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A23 23 0 0 0 54 38 A24 20 0 0 1 10 38 Z" fill="#991B1B" opacity="0.6" />
      <path d="M16 38 Q32 58 48 38 Q46 52 32 56 Q18 52 16 38 Z" fill="#FFFFFF" stroke="#000000" stroke-width="2.6" stroke-linejoin="round" />
      <rect x="14" y="30" width="36" height="8" rx="4" fill="#FFFFFF" stroke="#000000" stroke-width="2.6" />
      <path d="M18 30 Q16 14 30 8 L32 12 Q20 18 22 30 Z" fill="#DC2626" stroke="#000000" stroke-width="2.6" stroke-linejoin="round" />
      <circle cx="28" cy="7" r="4.5" fill="#FFFFFF" stroke="#000000" stroke-width="2.2" />
      <circle cx="24" cy="34" r="2.2" fill="#000000" />
      <circle cx="40" cy="34" r="2.2" fill="#000000" />
      <circle cx="20" cy="37" r="3" fill="#FCA5A5" opacity="0.8" />
      <circle cx="44" cy="37" r="3" fill="#FCA5A5" opacity="0.8" />
      <ellipse cx="20.5" cy="24" rx="4.5" ry="2" transform="rotate(-28 20.5 24)" fill="#FFFFFF" opacity="0.75" />
    </svg>
  `.trim();
}

function createChristmasTreeBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <!-- Evergreen Mythic Ball -->
      <circle cx="32" cy="34" r="25" fill="#15803D" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A23 23 0 0 0 54 38 A24 20 0 0 1 10 38 Z" fill="#14532D" opacity="0.7" />
      <!-- Layered pine tree silhouette inside -->
      <polygon points="32,14 45,28 38,28 48,39 39,39 51,50 13,50 25,39 16,39 26,28 19,28" fill="#22C55E" stroke="#000000" stroke-width="2.6" stroke-linejoin="round" />
      <!-- Shining Golden Star on top -->
      <polygon points="32,3 35.2,10.5 43,11 37,16 39,23.5 32,19.2 25,23.5 27,16 21,11 28.8,10.5" fill="#FACC15" stroke="#000000" stroke-width="2.4" stroke-linejoin="round" />
      <!-- Festive Red & Gold Ornaments -->
      <circle cx="25" cy="35" r="3.4" fill="#EF4444" stroke="#000000" stroke-width="1.8" />
      <circle cx="38" cy="32" r="3.2" fill="#FACC15" stroke="#000000" stroke-width="1.8" />
      <circle cx="33" cy="44" r="3.6" fill="#38BDF8" stroke="#000000" stroke-width="1.8" />
      <circle cx="22" cy="46" r="2.6" fill="#FACC15" stroke="#000000" stroke-width="1.6" />
      <circle cx="43" cy="45" r="2.8" fill="#EF4444" stroke="#000000" stroke-width="1.6" />
      <ellipse cx="19.5" cy="24" rx="4.5" ry="2" transform="rotate(-28 19.5 24)" fill="#FFFFFF" opacity="0.72" />
    </svg>
  `.trim();
}

export const PRESENT_BOX_SVGS = Object.freeze({
  red: `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="10" y="22" width="44" height="34" rx="6" fill="#EF4444" stroke="#000000" stroke-width="4" />
      <rect x="7" y="15" width="50" height="11" rx="4" fill="#DC2626" stroke="#000000" stroke-width="3.6" />
      <rect x="27" y="15" width="10" height="41" fill="#FACC15" stroke="#000000" stroke-width="2.6" />
      <rect x="10" y="34" width="44" height="9" fill="#FACC15" stroke="#000000" stroke-width="2.4" />
      <path d="M32 15 Q20 4 21 15 M32 15 Q44 4 43 15" fill="#FACC15" stroke="#000000" stroke-width="3" stroke-linejoin="round" />
    </svg>
  `.trim(),
  blue: `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="10" y="22" width="44" height="34" rx="6" fill="#38BDF8" stroke="#000000" stroke-width="4" />
      <rect x="7" y="15" width="50" height="11" rx="4" fill="#0284C7" stroke="#000000" stroke-width="3.6" />
      <rect x="27" y="15" width="10" height="41" fill="#E0F2FE" stroke="#000000" stroke-width="2.6" />
      <rect x="10" y="34" width="44" height="9" fill="#E0F2FE" stroke="#000000" stroke-width="2.4" />
      <path d="M32 15 Q20 4 21 15 M32 15 Q44 4 43 15" fill="#E0F2FE" stroke="#000000" stroke-width="3" stroke-linejoin="round" />
    </svg>
  `.trim(),
  yellow: `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="10" y="22" width="44" height="34" rx="6" fill="#FACC15" stroke="#000000" stroke-width="4" />
      <rect x="7" y="15" width="50" height="11" rx="4" fill="#EAB308" stroke="#000000" stroke-width="3.6" />
      <rect x="27" y="15" width="10" height="41" fill="#EF4444" stroke="#000000" stroke-width="2.6" />
      <rect x="10" y="34" width="44" height="9" fill="#EF4444" stroke="#000000" stroke-width="2.4" />
      <path d="M32 15 Q20 4 21 15 M32 15 Q44 4 43 15" fill="#EF4444" stroke="#000000" stroke-width="3" stroke-linejoin="round" />
    </svg>
  `.trim(),
});

export function getPresentBoxSvg(color = 'red') {
  return PRESENT_BOX_SVGS[color] || PRESENT_BOX_SVGS.red;
}

function createPresentBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="34" r="24" fill="#34D399" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A22 22 0 0 0 54 38 A22 18 0 0 1 10 38 Z" fill="#059669" opacity="0.5" />
      <rect x="27" y="10" width="10" height="48" rx="2" fill="#EF4444" stroke="#000000" stroke-width="2.6" />
      <rect x="8" y="29" width="48" height="10" rx="2" fill="#EF4444" stroke="#000000" stroke-width="2.6" />
      <rect x="25" y="27" width="14" height="14" rx="4" fill="#FACC15" stroke="#000000" stroke-width="2.6" />
      <path d="M32 13 Q21 2 22 13 Q27 14 32 13 Z" fill="#FACC15" stroke="#000000" stroke-width="2.8" stroke-linejoin="round" />
      <path d="M32 13 Q43 2 42 13 Q37 14 32 13 Z" fill="#FACC15" stroke="#000000" stroke-width="2.8" stroke-linejoin="round" />
      <circle cx="32" cy="13" r="3.6" fill="#EF4444" stroke="#000000" stroke-width="2.2" />
      <ellipse cx="19" cy="21" rx="4.2" ry="2" transform="rotate(-28 19 21)" fill="#FFFFFF" opacity="0.72" />
    </svg>
  `.trim();
}

function createUpgradedTitanPresentBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <!-- Titan golden shoulder spikes -->
      <polygon points="7,31 15,21 17,43" fill="#FACC15" stroke="#000000" stroke-width="3" stroke-linejoin="round" />
      <polygon points="57,31 49,21 47,43" fill="#FACC15" stroke="#000000" stroke-width="3" stroke-linejoin="round" />
      <!-- Core armored crimson sphere -->
      <circle cx="32" cy="34" r="23" fill="#DC2626" stroke="#000000" stroke-width="4" />
      <path d="M11 38 A21 21 0 0 0 53 38 A21 18 0 0 1 11 38 Z" fill="#7F1D1D" opacity="0.72" />
      <!-- Dark titanium visor & gold gift cross -->
      <rect x="27" y="11" width="10" height="46" fill="#FACC15" stroke="#000000" stroke-width="2.6" />
      <rect x="9" y="29" width="46" height="10" fill="#FACC15" stroke="#000000" stroke-width="2.6" />
      <rect x="17" y="25" width="30" height="14" rx="5" fill="#1E293B" stroke="#000000" stroke-width="2.8" />
      <circle cx="26" cy="32" r="3" fill="#38BDF8" />
      <circle cx="38" cy="32" r="3" fill="#38BDF8" />
      <path d="M22 45 L32 49 L42 45" fill="none" stroke="#FEF08A" stroke-width="2.6" stroke-linecap="round" />
      <!-- Crown bow on top -->
      <polygon points="32,3 38,12 48,8 43,17 21,17 16,8 26,12" fill="#FACC15" stroke="#000000" stroke-width="2.8" stroke-linejoin="round" />
      <circle cx="32" cy="14" r="3.4" fill="#38BDF8" stroke="#000000" stroke-width="2" />
    </svg>
  `.trim();
}

function createUpgradedBanhammerTitanAdminBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <!-- Golden Admin Crown & Energy Wings -->
      <polygon points="10,28 2,18 14,21" fill="#A855F7" stroke="#000000" stroke-width="2.4" stroke-linejoin="round" />
      <polygon points="54,28 62,18 50,21" fill="#A855F7" stroke="#000000" stroke-width="2.4" stroke-linejoin="round" />
      <polygon points="22,12 27,3 32,9 37,3 42,12 39,17 25,17" fill="#FACC15" stroke="#000000" stroke-width="2.6" stroke-linejoin="round" />
      <circle cx="32" cy="10" r="2.2" fill="#EC4899" stroke="#000000" stroke-width="1.4" />
      <!-- Titan Armored Core Sphere -->
      <circle cx="30" cy="36" r="22" fill="#1E1B4B" stroke="#000000" stroke-width="4" />
      <path d="M10 42 A20 20 0 0 0 50 42 A21 18 0 0 1 10 42 Z" fill="#4C1D95" opacity="0.72" />
      <circle cx="26" cy="29" r="14" fill="#6D28D9" opacity="0.45" />
      <!-- Glowing Titan Visor -->
      <rect x="15" y="29" width="27" height="11" rx="5.5" fill="#09090B" stroke="#FACC15" stroke-width="2.4" />
      <circle cx="23" cy="34.5" r="3" fill="#EC4899" />
      <circle cx="34" cy="34.5" r="3" fill="#38BDF8" />
      <path d="M21 46 H37" stroke="#FACC15" stroke-width="2.6" stroke-linecap="round" />
      <!-- Upgraded Banhammer Emblem -->
      <g transform="rotate(24 47 36)">
        <rect x="44.5" y="22" width="5" height="32" rx="2" fill="#FACC15" stroke="#000000" stroke-width="2.2" />
        <rect x="35" y="13" width="24" height="13" rx="3.5" fill="#DC2626" stroke="#000000" stroke-width="2.6" />
        <rect x="39" y="16" width="16" height="7" rx="1.5" fill="#F97316" stroke="#FEF08A" stroke-width="1.2" />
        <path d="M47 16 V23 M43.5 19.5 H50.5" stroke="#FEF08A" stroke-width="2" stroke-linecap="round" />
      </g>
      <ellipse cx="19" cy="23" rx="5" ry="2.3" transform="rotate(-24 19 23)" fill="#FFFFFF" opacity="0.82" />
    </svg>
  `.trim();
}

function createElfCampBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#0F172A" stroke="#000000" stroke-width="4" />
      <circle cx="32" cy="26" r="21" fill="#1E3A8A" opacity="0.72" />
      <circle cx="32" cy="20" r="13" fill="#2563EB" opacity="0.34" />
      <circle cx="19" cy="17" r="1.4" fill="#FEF08A" />
      <circle cx="46" cy="15" r="1.3" fill="#FFFFFF" />
      <circle cx="41" cy="22" r="1" fill="#FEF08A" opacity="0.85" />
      <!-- Snowy ground -->
      <path d="M8 42 Q32 37 56 42 A26 26 0 0 1 8 42 Z" fill="#E2E8F0" stroke="#000000" stroke-width="1.6" />
      <!-- Pine trees -->
      <polygon points="16,40 11,40 14,32 12,32 15,24 18,32 16,32 19,40" fill="#15803D" stroke="#000000" stroke-width="1.2" stroke-linejoin="round" />
      <polygon points="48,40 45,40 48,32 46,32 49,24 52,32 50,32 53,40" fill="#15803D" stroke="#000000" stroke-width="1.2" stroke-linejoin="round" />
      <!-- Cozy red/green elf tent -->
      <polygon points="32,16 17,43 47,43" fill="#DC2626" stroke="#000000" stroke-width="2.4" stroke-linejoin="round" />
      <polygon points="32,16 25,43 39,43" fill="#16A34A" stroke="#000000" stroke-width="1.6" stroke-linejoin="round" />
      <!-- Warm glowing entrance -->
      <path d="M28 43 L32 31 L36 43 Z" fill="#FDE047" stroke="#000000" stroke-width="1.4" />
      <!-- Snow cap & star finial -->
      <polygon points="32,10 34,15 39,15 35,18 36,22 32,19 28,22 29,18 25,15 30,15" fill="#FACC15" stroke="#000000" stroke-width="1.2" />
      <circle cx="32" cy="37" r="9.5" fill="#F59E0B" opacity="0.28" />
      <circle cx="32" cy="37" r="5" fill="#FEF08A" opacity="0.38" />
      <!-- Small gift beside tent -->
      <rect x="40" y="38" width="7" height="6" rx="1" fill="#FACC15" stroke="#000000" stroke-width="1.2" />
      <rect x="43" y="38" width="1.4" height="6" fill="#EF4444" />
      <ellipse cx="20" cy="17" rx="5.5" ry="2.4" transform="rotate(-26 20 17)" fill="#FFFFFF" opacity="0.55" />
    </svg>
  `.trim();
}

function createElfMinionSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="35" r="21" fill="#FDE68A" stroke="#000000" stroke-width="3.6" />
      <!-- Pointy green elf hat -->
      <path d="M13 24 Q32 4 51 24 Q32 29 13 24 Z" fill="#16A34A" stroke="#000000" stroke-width="2.6" stroke-linejoin="round" />
      <path d="M13 23 Q32 27 51 23" fill="none" stroke="#FFFFFF" stroke-width="3.8" stroke-linecap="round" />
      <circle cx="48" cy="12" r="4" fill="#FACC15" stroke="#000000" stroke-width="1.6" />
      <!-- Cheerful eyes & cheeks -->
      <circle cx="25" cy="33" r="2.8" fill="#0F172A" />
      <circle cx="39" cy="33" r="2.8" fill="#0F172A" />
      <circle cx="20" cy="37" r="2.4" fill="#FB7185" opacity="0.7" />
      <circle cx="44" cy="37" r="2.4" fill="#FB7185" opacity="0.7" />
      <path d="M27 39 Q32 44 37 39" fill="none" stroke="#0F172A" stroke-width="2.2" stroke-linecap="round" />
      <!-- Red scarf -->
      <path d="M16 44 Q32 51 48 44 L46 51 Q32 56 18 51 Z" fill="#DC2626" stroke="#000000" stroke-width="2" />
      <!-- Little green present held in front -->
      <rect x="25" y="47" width="14" height="11" rx="2" fill="#22C55E" stroke="#000000" stroke-width="1.8" />
      <rect x="30.5" y="47" width="3" height="11" fill="#FACC15" />
      <rect x="25" y="51.5" width="14" height="2.6" fill="#FACC15" />
    </svg>
  `.trim();
}

function createGlitchBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg glitch-ball-svg" aria-hidden="true">
      <!-- Chromatic aberration ghost circles -->
      <circle cx="28" cy="33" r="24" fill="#22d3ee" opacity="0.45" />
      <circle cx="36" cy="35" r="24" fill="#f43f5e" opacity="0.45" />
      <!-- Core glitched sphere -->
      <circle cx="32" cy="34" r="24" fill="#180a29" stroke="#000000" stroke-width="4" />
      <ellipse cx="28" cy="27" rx="16" ry="14" fill="#311042" opacity="0.72" />
      <path d="M12 40 A21 21 0 0 0 52 40 A22 18 0 0 1 12 40 Z" fill="#020617" opacity="0.78" />
      <!-- Horizontal glitch tear bands -->
      <rect x="7" y="19" width="38" height="4.5" fill="#22d3ee" opacity="0.85" />
      <rect x="20" y="29" width="39" height="3.8" fill="#f43f5e" opacity="0.85" />
      <rect x="10" y="42" width="32" height="5" fill="#a855f7" opacity="0.82" />
      <rect x="38" y="45" width="18" height="3.2" fill="#4ade80" opacity="0.9" />
      <!-- Glitched pixel cubes -->
      <rect x="12" y="10" width="6" height="6" fill="#22d3ee" stroke="#000000" stroke-width="1.6" />
      <rect x="49" y="14" width="5" height="5" fill="#f43f5e" stroke="#000000" stroke-width="1.5" />
      <rect x="5" y="44" width="5" height="5" fill="#facc15" stroke="#000000" stroke-width="1.5" />
      <rect x="48" y="49" width="6" height="6" fill="#4ade80" stroke="#000000" stroke-width="1.6" />
      <!-- Corrupted mismatched eyes -->
      <rect x="17" y="26" width="11" height="8" rx="1.5" fill="#000000" stroke="#22d3ee" stroke-width="2" />
      <rect x="20" y="28" width="4" height="4" fill="#22d3ee" />
      <rect x="35" y="24" width="12" height="9" rx="1.5" fill="#000000" stroke="#f43f5e" stroke-width="2" />
      <rect x="39" y="27" width="4" height="3.5" fill="#f43f5e" />
      <!-- Static zig-zag crack -->
      <path d="M18 40 L26 37 L31 41 L39 36 L45 39" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="square" />
    </svg>
  `.trim();
}

function createDjBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg dj-ball-svg" aria-hidden="true">
      <!-- Outer beat shockwave arcs -->
      <path d="M6 20 A28 28 0 0 0 6 44" fill="none" stroke="#facc15" stroke-width="2.6" stroke-linecap="round" opacity="0.9" />
      <path d="M58 20 A28 28 0 0 1 58 44" fill="none" stroke="#22d3ee" stroke-width="2.6" stroke-linecap="round" opacity="0.9" />
      <!-- Vinyl base disc -->
      <ellipse cx="32" cy="54" rx="22" ry="5.5" fill="#0f172a" stroke="#000000" stroke-width="2.6" />
      <ellipse cx="32" cy="53.6" rx="15.5" ry="3.2" fill="none" stroke="#facc15" stroke-width="1.5" stroke-dasharray="5 3" />
      <!-- Main DJ sphere (self-contained solid layers) -->
      <circle cx="32" cy="33" r="20.5" fill="#7c3aed" stroke="#000000" stroke-width="3.6" />
      <path d="M14 40 A19 19 0 0 0 50 40 A20 17 0 0 1 14 40 Z" fill="#1e1b4b" opacity="0.72" />
      <circle cx="29" cy="28" r="14" fill="#f59e0b" opacity="0.78" />
      <ellipse cx="26" cy="22" rx="9" ry="6" fill="#fef08a" opacity="0.72" />
      <!-- Headphones band & ear cups -->
      <path d="M12 31 A20 20 0 0 1 52 31" fill="none" stroke="#111827" stroke-width="5.2" stroke-linecap="round" />
      <path d="M14 29 A18 18 0 0 1 50 29" fill="none" stroke="#facc15" stroke-width="2" stroke-linecap="round" />
      <rect x="6" y="25" width="8.5" height="16" rx="4" fill="#111827" stroke="#000000" stroke-width="2.4" />
      <rect x="8.2" y="28.5" width="4" height="9" rx="2" fill="#f472b6" />
      <rect x="49.5" y="25" width="8.5" height="16" rx="4" fill="#111827" stroke="#000000" stroke-width="2.4" />
      <rect x="51.8" y="28.5" width="4" height="9" rx="2" fill="#22d3ee" />
      <!-- Equalizer LED visor -->
      <rect x="17" y="25" width="30" height="11.5" rx="4.5" fill="#09090b" stroke="#000000" stroke-width="2.2" />
      <rect x="20.5" y="30" width="3.2" height="4.8" rx="1" fill="#22d3ee" />
      <rect x="25.2" y="27.2" width="3.2" height="7.6" rx="1" fill="#f472b6" />
      <rect x="29.9" y="26.4" width="3.2" height="8.4" rx="1" fill="#facc15" />
      <rect x="34.6" y="28.4" width="3.2" height="6.4" rx="1" fill="#4ade80" />
      <rect x="39.3" y="29.6" width="3.2" height="5.2" rx="1" fill="#22d3ee" />
      <!-- Smile groove -->
      <path d="M24 41.5 Q32 46.5 40 41.5" fill="none" stroke="#f472b6" stroke-width="2.8" stroke-linecap="round" />
      <path d="M26 42.6 Q32 45.6 38 42.6" fill="none" stroke="#fde047" stroke-width="1.3" stroke-linecap="round" />
      <!-- Floating note -->
      <g transform="translate(45, 4)">
        <path d="M5 10 V2 L12 0 V8" fill="none" stroke="#facc15" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="3" cy="10.5" r="2.4" fill="#f472b6" stroke="#000000" stroke-width="1" />
        <circle cx="10" cy="8.5" r="2.4" fill="#22d3ee" stroke="#000000" stroke-width="1" />
      </g>
    </svg>
  `.trim();
}

function createFrostDjBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg frost-dj-ball-svg" aria-hidden="true">
      <!-- Outer neon soundwave arcs -->
      <path d="M7 22 A26 26 0 0 0 7 44" fill="none" stroke="#67e8f9" stroke-width="2.6" stroke-linecap="round" opacity="0.85" />
      <path d="M11 26 A21 21 0 0 0 11 40" fill="none" stroke="#e879f9" stroke-width="2" stroke-linecap="round" opacity="0.9" />
      <!-- Floating musical note -->
      <g transform="translate(47, 5)">
        <path d="M5 10 V2 L12 0 V8" fill="none" stroke="#67e8f9" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
        <circle cx="3" cy="10.5" r="2.5" fill="#f472b6" stroke="#000000" stroke-width="1.1" />
        <circle cx="10" cy="8.5" r="2.5" fill="#67e8f9" stroke="#000000" stroke-width="1.1" />
      </g>
      <!-- Turntable base ring (icy vinyl) -->
      <ellipse cx="32" cy="54" rx="22" ry="6" fill="#0f172a" stroke="#000000" stroke-width="2.6" />
      <ellipse cx="32" cy="53.5" rx="16.5" ry="3.6" fill="none" stroke="#38bdf8" stroke-width="1.5" stroke-dasharray="6 4" />
      <!-- Main icy DJ sphere -->
      <circle cx="33" cy="34" r="20.5" fill="#0284c7" stroke="#000000" stroke-width="3.6" />
      <path d="M15 41 A19 19 0 0 0 51 41 A20 17 0 0 1 15 41 Z" fill="#1e1b4b" opacity="0.65" />
      <circle cx="30" cy="28" r="14" fill="#38bdf8" opacity="0.88" />
      <ellipse cx="26" cy="22" rx="8.5" ry="5.5" fill="#e0f2fe" opacity="0.72" />
      <!-- Frost crystal shine -->
      <path d="M23 19 Q31 15 41 19" fill="none" stroke="#ffffff" stroke-width="3" stroke-linecap="round" opacity="0.72" />
      <path d="M44 42 L48 44 L46 48" fill="none" stroke="#e0f2fe" stroke-width="1.8" stroke-linecap="round" opacity="0.7" />
      <!-- Left-facing neon DJ visor / sunglasses -->
      <path d="M13 28 L33 27 Q37 27 36 32 L34 36 Q32 38 28 38 L15 37 Q12 36 13 32 Z" fill="#22d3ee" stroke="#000000" stroke-width="2.8" />
      <path d="M13 28 L23 27.5 L20 37.3 L15 37 Q12 36 13 32 Z" fill="#f472b6" opacity="0.85" />
      <path d="M15.5 31 L24 30.5" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" opacity="0.88" />
      <!-- Equalizer smile bar -->
      <rect x="19" y="42" width="3" height="4.5" rx="1" fill="#e0f2fe" stroke="#000000" stroke-width="1.1" />
      <rect x="23" y="40.5" width="3" height="6" rx="1" fill="#67e8f9" stroke="#000000" stroke-width="1.1" />
      <rect x="27" y="41.5" width="3" height="5" rx="1" fill="#f472b6" stroke="#000000" stroke-width="1.1" />
      <rect x="31" y="42.5" width="3" height="4" rx="1" fill="#e0f2fe" stroke="#000000" stroke-width="1.1" />
      <!-- Headphones band -->
      <path d="M22 15 Q36 5 50 18 Q54 24 53 33" fill="none" stroke="#000000" stroke-width="7.2" stroke-linecap="round" />
      <path d="M22 15 Q36 5 50 18 Q54 24 53 33" fill="none" stroke="#7dd3fc" stroke-width="4" stroke-linecap="round" />
      <!-- Headphone earcup -->
      <ellipse cx="47" cy="34" rx="6.8" ry="9.5" fill="#0f172a" stroke="#000000" stroke-width="3" />
      <ellipse cx="46.2" cy="34" rx="3.8" ry="6.2" fill="#22d3ee" stroke="#000000" stroke-width="1.6" />
      <circle cx="46.2" cy="34" r="1.8" fill="#f472b6" />
      <!-- Snowflake earcup highlight -->
      <path d="M46.2 30 V38 M43.4 34 H49" stroke="#e0f2fe" stroke-width="1.1" stroke-linecap="round" />
    </svg>
  `.trim();
}

function createRadioFanbotBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg fanbot-ball-svg" aria-hidden="true">
      <!-- Antenna -->
      <line x1="38" y1="14" x2="48" y2="4" stroke="#0f172a" stroke-width="4.4" stroke-linecap="round" />
      <line x1="38" y1="14" x2="48" y2="4" stroke="#facc15" stroke-width="2" stroke-linecap="round" />
      <circle cx="49" cy="4" r="3.4" fill="#ef4444" stroke="#0f172a" stroke-width="2" />
      <!-- Signal waves -->
      <path d="M54 9 A8 8 0 0 1 56 18" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round" />
      <!-- Main body -->
      <circle cx="32" cy="34" r="22" fill="#38bdf8" stroke="#000000" stroke-width="3.6" />
      <path d="M12 40 A20 20 0 0 0 52 40 A21 18 0 0 1 12 40 Z" fill="#1e3a8a" opacity="0.68" />
      <ellipse cx="26" cy="21" rx="9" ry="5" fill="#e0f2fe" opacity="0.65" />
      <!-- Robot ear knobs -->
      <rect x="6" y="29" width="6" height="11" rx="2.5" fill="#475569" stroke="#000000" stroke-width="2.2" />
      <rect x="52" y="29" width="6" height="11" rx="2.5" fill="#475569" stroke="#000000" stroke-width="2.2" />
      <!-- Visor eyes -->
      <rect x="16" y="24" width="32" height="12" rx="4" fill="#0f172a" stroke="#000000" stroke-width="2.2" />
      <circle cx="24.5" cy="30" r="3.4" fill="#38bdf8" />
      <circle cx="39.5" cy="30" r="3.4" fill="#38bdf8" />
      <circle cx="25.5" cy="29" r="1.1" fill="#ffffff" />
      <circle cx="40.5" cy="29" r="1.1" fill="#ffffff" />
      <!-- Speaker grille mouth -->
      <rect x="20" y="40" width="24" height="9" rx="3" fill="#1e293b" stroke="#000000" stroke-width="2" />
      <line x1="25" y1="42" x2="25" y2="47" stroke="#facc15" stroke-width="2" stroke-linecap="round" />
      <line x1="30" y1="42" x2="30" y2="47" stroke="#facc15" stroke-width="2" stroke-linecap="round" />
      <line x1="34" y1="42" x2="34" y2="47" stroke="#facc15" stroke-width="2" stroke-linecap="round" />
      <line x1="39" y1="42" x2="39" y2="47" stroke="#facc15" stroke-width="2" stroke-linecap="round" />
    </svg>
  `.trim();
}

function createAnnouncerFanbotBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg fanbot-ball-svg" aria-hidden="true">
      <!-- Dual broadcast waves -->
      <path d="M6 19 A28 28 0 0 0 6 45" fill="none" stroke="#facc15" stroke-width="2.4" stroke-linecap="round" />
      <path d="M58 19 A28 28 0 0 1 58 45" fill="none" stroke="#facc15" stroke-width="2.4" stroke-linecap="round" />
      <!-- Top crown antenna -->
      <polygon points="24,14 27,5 32,11 37,5 40,14" fill="#facc15" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
      <!-- Main body -->
      <circle cx="32" cy="34" r="21.5" fill="#f59e0b" stroke="#000000" stroke-width="3.6" />
      <path d="M12 40 A20 20 0 0 0 52 40 A21 18 0 0 1 12 40 Z" fill="#7c2d12" opacity="0.68" />
      <ellipse cx="26" cy="21" rx="9" ry="5" fill="#fef9c3" opacity="0.72" />
      <!-- Broadcast headset -->
      <path d="M11 32 A21 21 0 0 1 53 32" fill="none" stroke="#1e293b" stroke-width="4.4" stroke-linecap="round" />
      <rect x="6" y="27" width="8" height="14" rx="3.5" fill="#1e293b" stroke="#000000" stroke-width="2.2" />
      <rect x="50" y="27" width="8" height="14" rx="3.5" fill="#1e293b" stroke="#000000" stroke-width="2.2" />
      <!-- Visor -->
      <rect x="16" y="24" width="32" height="12.5" rx="4.5" fill="#09090b" stroke="#000000" stroke-width="2.2" />
      <rect x="20" y="28" width="8" height="4.5" rx="1.5" fill="#fde047" />
      <rect x="36" y="28" width="8" height="4.5" rx="1.5" fill="#fde047" />
      <!-- Boom microphone -->
      <path d="M50 38 Q46 47 36 46" fill="none" stroke="#0f172a" stroke-width="3.4" stroke-linecap="round" />
      <circle cx="34" cy="46" r="4.2" fill="#ef4444" stroke="#000000" stroke-width="2" />
      <circle cx="33" cy="45" r="1.2" fill="#fecaca" />
    </svg>
  `.trim();
}

function createDjFanbotBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg fanbot-ball-svg" aria-hidden="true">
      <!-- Neon beat arcs -->
      <path d="M5 17 A30 30 0 0 0 5 47" fill="none" stroke="#22d3ee" stroke-width="2.6" stroke-linecap="round" />
      <path d="M59 17 A30 30 0 0 1 59 47" fill="none" stroke="#f472b6" stroke-width="2.6" stroke-linecap="round" />
      <!-- Dual antennae -->
      <line x1="22" y1="14" x2="16" y2="5" stroke="#000000" stroke-width="4" stroke-linecap="round" />
      <circle cx="15" cy="5" r="3" fill="#22d3ee" stroke="#000000" stroke-width="1.8" />
      <line x1="42" y1="14" x2="48" y2="5" stroke="#000000" stroke-width="4" stroke-linecap="round" />
      <circle cx="49" cy="5" r="3" fill="#f472b6" stroke="#000000" stroke-width="1.8" />
      <!-- Main body -->
      <circle cx="32" cy="34" r="21.5" fill="#2563eb" stroke="#000000" stroke-width="3.6" />
      <path d="M12 41 A20 20 0 0 0 52 41 A21 18 0 0 1 12 41 Z" fill="#09090b" opacity="0.65" />
      <circle cx="30" cy="28" r="14" fill="#a855f7" opacity="0.86" />
      <ellipse cx="26" cy="21" rx="8.5" ry="5" fill="#f5d0fe" opacity="0.72" />
      <!-- Oversized DJ headphones -->
      <path d="M11 31 A21 21 0 0 1 53 31" fill="none" stroke="#09090b" stroke-width="5.6" stroke-linecap="round" />
      <path d="M13 29 A19 19 0 0 1 51 29" fill="none" stroke="#22d3ee" stroke-width="2.2" stroke-linecap="round" />
      <rect x="4" y="25" width="9.5" height="17" rx="4.2" fill="#09090b" stroke="#000000" stroke-width="2.4" />
      <rect x="6.5" y="28.5" width="4.4" height="10" rx="2" fill="#22d3ee" />
      <rect x="50.5" y="25" width="9.5" height="17" rx="4.2" fill="#09090b" stroke="#000000" stroke-width="2.4" />
      <rect x="53.1" y="28.5" width="4.4" height="10" rx="2" fill="#f472b6" />
      <!-- LED equalizer visor -->
      <rect x="16" y="24" width="32" height="13" rx="4.5" fill="#09090b" stroke="#f472b6" stroke-width="2.2" />
      <rect x="19.5" y="30" width="3.2" height="5" rx="1" fill="#22d3ee" />
      <rect x="24.5" y="26.8" width="3.2" height="8.2" rx="1" fill="#f472b6" />
      <rect x="29.5" y="26" width="3.2" height="9" rx="1" fill="#facc15" />
      <rect x="34.5" y="27.4" width="3.2" height="7.6" rx="1" fill="#4ade80" />
      <rect x="39.5" y="29.5" width="3.2" height="5.5" rx="1" fill="#22d3ee" />
      <!-- Robotic equalizer smile -->
      <path d="M22 43 Q32 49 42 43" fill="none" stroke="#22d3ee" stroke-width="3" stroke-linecap="round" />
      <path d="M25 44.3 Q32 47.7 39 44.3" fill="none" stroke="#facc15" stroke-width="1.3" stroke-linecap="round" />
      <!-- Turntable base -->
      <ellipse cx="32" cy="56" rx="21" ry="4.6" fill="#09090b" stroke="#000000" stroke-width="2.4" />
      <ellipse cx="32" cy="55.6" rx="14" ry="2.4" fill="none" stroke="#22d3ee" stroke-width="1.4" stroke-dasharray="5 3" />
    </svg>
  `.trim();
}

export const BALL_CATALOG = {
  sponge_ball: {
    id: 'sponge_ball',
    name: 'スポンジボール',
    rarity: 'common',
    level: 1,
    hp: 10,
    atk: 1,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '1度だけ死亡したとき、HPを最大HPの半分にして復活する。',
    svg: createSpongeBallSvg(),
  },
  rubber_ball: {
    id: 'rubber_ball',
    name: 'ゴムボール',
    rarity: 'common',
    level: 1,
    hp: 12,
    atk: 0.8,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '2回に1度、攻撃する際にダメージを1.5倍増加させます。',
    svg: createRubberBallSvg(),
  },
  plastic_ball: {
    id: 'plastic_ball',
    name: 'プラスチックボール',
    rarity: 'common',
    level: 1,
    hp: 8,
    atk: 0.7,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '死亡時に膨らんで爆発し、攻撃力の3倍のダメージを与えます。',
    svg: createPlasticBallSvg(),
  },
  super_ball: {
    id: 'super_ball',
    name: 'スーパーボール',
    rarity: 'uncommon',
    level: 1,
    hp: 12,
    atk: 1,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '攻撃時に3回に1度、特大ジャンプで攻撃し、相手の攻撃力を2ターン75%（-25%）にする。',
    svg: createSuperBallSvg(),
  },
  stone_ball: {
    id: 'stone_ball',
    name: '石ボール',
    rarity: 'uncommon',
    level: 1,
    hp: 15,
    atk: 0.5,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '3ターンに1度「固まる」状態になり、受けるダメージを半分カットできる（そのターンは攻撃できない）。',
    svg: createStoneBallSvg(),
  },
  grass_ball: {
    id: 'grass_ball',
    name: '草ボール',
    rarity: 'uncommon',
    level: 1,
    hp: 10,
    atk: 1.4,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '4ターンに1度「しげみ」攻撃を行い、相手は2ターン、攻撃を50%で外すようになる。',
    svg: createGrassBallSvg(),
  },
  wood_ball: {
    id: 'wood_ball',
    name: '木材ボール',
    rarity: 'uncommon',
    level: 1,
    hp: 9,
    atk: 1.1,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '死亡時、最大HPの半分のHPを持つ壁を召喚する。（味方の先頭のボールは動ける）',
    svg: createWoodBallSvg(),
  },
  laser_ball: {
    id: 'laser_ball',
    name: 'ブルーレーザーボール',
    rarity: 'rare',
    level: 1,
    hp: 15,
    atk: 1.5,
    attributes: ['貫通'],
    piercing: true,
    isPhysical: false,
    abilityTitle: '特殊能力（属性：貫通）',
    ability: '3回に1度攻撃せずにレーザーを貯めて、次の攻撃のダメージが2.5倍になる。レーザーは物理攻撃ではないため、パリィを無視して貫通する。',
    svg: createLaserBallSvg(),
  },
  sword_ball: {
    id: 'sword_ball',
    name: 'ソードボール',
    rarity: 'rare',
    level: 1,
    hp: 12,
    atk: 1.7,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '4回に1度、相手の物理攻撃をパリィして受けたダメージの半分を相手に跳ね返す。（「貫通」属性や物理以外の攻撃はパリィできない）',
    svg: createSwordBallSvg(),
  },
  bandage_ball: {
    id: 'bandage_ball',
    name: '絆創膏ボール',
    rarity: 'rare',
    level: 1,
    hp: 16,
    atk: 0.9,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '4ターンに1度、自分のHPを最大HPの18%回復できる（最大8まで）。また、先頭にいない場合、6ターンに1度、味方のHPを15%回復できる。（回復ターンでも先頭は攻撃できる）',
    svg: createBandageBallSvg(),
  },
  tree_ball: {
    id: 'tree_ball',
    name: 'ツリーボール',
    rarity: 'rare',
    level: 1,
    hp: 14,
    atk: 0.9,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '最初のターンで種を植え、次のターンで子葉になり、3ターン目で大きくなって立派な花になる。花になるとキャラが1体増え、HP10・攻撃力1・能力なしの「花」ができる。（花ができる前に倒されると植えたものも消える）',
    svg: createTreeBallSvg(),
  },
  spear_ball: {
    id: 'spear_ball',
    name: '槍ボール',
    rarity: 'rare',
    level: 1,
    hp: 15,
    atk: 1.2,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '死亡時、奥まで刺し、相手の先頭と先頭の1つ後ろのボールに攻撃力×1.5のダメージを与える。',
    svg: createSpearBallSvg(),
  },
  red_laser_ball: {
    id: 'red_laser_ball',
    name: 'レッドレーザーボール',
    rarity: 'super_rare',
    level: 1,
    hp: 18,
    atk: 5,
    attributes: ['貫通'],
    piercing: true,
    isPhysical: false,
    abilityTitle: '特殊能力（デバフ / 属性：貫通）',
    ability: '3ターンに1度しか攻撃できない（2ターン充填し、3ターン目に高威力レーザーを放つ）。レーザーは物理攻撃ではないため、パリィを無視して貫通する。',
    svg: createRedLaserBallSvg(),
  },
  one_shot_ball: {
    id: 'one_shot_ball',
    name: '一発ボール',
    rarity: 'super_rare',
    level: 1,
    hp: 21,
    atk: 2,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: 'タイピング（1単語）を打つのを1文字ミスるごとにHPが1減り、攻撃力1.1倍ブーストも消滅する。ミスなしでパーフェクト達成するとHPを0.5回復し、攻撃力×1.1倍を取得する（重ねがけ不可）。',
    svg: createOneShotBallSvg(),
  },
  magician_ball: {
    id: 'magician_ball',
    name: 'マジシャンボール',
    rarity: 'super_rare',
    level: 1,
    hp: 24,
    atk: 1.9,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '5回に1度、攻撃時に「炎攻撃（1.5倍＋2T火：毎T1ダメ）」「氷攻撃（3T氷：毎T0.8ダメ＋35%行動不能）」「雷攻撃（1.3倍＋1Tスタン：行動不能）」の順番で自動発動する。',
    svg: createMagicianBallSvg(),
  },
  shield_ball: {
    id: 'shield_ball',
    name: '盾ボール',
    rarity: 'super_rare',
    level: 1,
    hp: 24,
    atk: 1.5,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '3ターンに1度、自分に5HPのシールドを貼る。（シールドは永続だがダメージで削れる）',
    svg: createShieldBallSvg(),
  },
  axe_ball: {
    id: 'axe_ball',
    name: '斧ボール',
    rarity: 'super_rare',
    level: 1,
    hp: 21,
    atk: 2.1,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '4ターンに1度、2ターンの間、自分の攻撃力ダメージバフを1.75倍にする。',
    svg: createAxeBallSvg(),
  },
  iron_ball: {
    id: 'iron_ball',
    name: '鉄ボール',
    rarity: 'legend',
    level: 1,
    hp: 25,
    atk: 3,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '3ターンに1度、鉄のスパイクを8方向に出して攻撃させる（スパイク1つの攻撃力は、鉄ボールの攻撃力÷3）。',
    svg: createIronBallSvg(),
  },
  yellow_laser_ball: {
    id: 'yellow_laser_ball',
    name: 'イエローレーザーボール',
    rarity: 'legend',
    level: 1,
    hp: 23.5,
    atk: 2.9,
    attributes: ['貫通'],
    piercing: true,
    isPhysical: false,
    abilityTitle: '特殊能力（属性：貫通）',
    ability: '手持ちにレッドレーザーボールがあると攻撃力とHPが1.5倍になる。さらに6ターンに1度、雷レーザーを発射し、敵を1ターンスタンさせる。',
    svg: createYellowLaserBallSvg(),
  },
  frost_ball: {
    id: 'frost_ball',
    name: 'フロストボール',
    rarity: 'legend',
    level: 1,
    hp: 26,
    atk: 2.2,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '敵に攻撃するごとに「寒気」ゲージを0.25上げ（最大1）、1になると敵が2ターン凍って行動不能になる。（凍っている間は寒気はたまらない）',
    svg: createFrostBallSvg(),
  },
  present_elf_ball: {
    id: 'present_elf_ball',
    name: 'プレゼントエルフボール',
    rarity: 'legend',
    level: 1,
    hp: 26,
    atk: 0.9,
    multiHitCount: 3,
    weaponType: 'assault_rifle',
    attributes: [],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    abilityTitle: '特殊能力（クリスマス限定）',
    ability:
      'アサルトライフルで1回の攻撃につき0.9×3回射撃する。3ターンに1度プレゼントボックスを出し、「タイピングのパーフェクトシールドを3増やす」「味方の攻撃力を1ターン分1.5倍にする（攻撃したら消滅・重複不可）」「最大HPを10%増加させる（重複不可）」の中から1つを発動する。',
    svg: createPresentElfBallSvg(),
  },
  titan_drill_ball: {
    id: 'titan_drill_ball',
    name: 'タイタンドリルボール',
    rarity: 'unique',
    displaySlotRarity: 'legend',
    level: 1,
    hp: 45,
    atk: 4.2,
    attributes: ['物理', '捕食'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    abilityTitle: '特殊能力（ユニーク）',
    ability: '5ターンに1度攻撃時、敵の先頭ボールを2ターンの間「食べる」（相手の攻撃力を50%半減＋消化ダメージを与え、その間は後ろのボールをターゲットにする）。',
    svg: createTitanDrillBallSvg(),
  },
  snow_ball: {
    id: 'snow_ball',
    name: 'スノーボール',
    rarity: 'uncommon',
    level: 1,
    hp: 13,
    atk: 4.5,
    attributes: [],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    abilityTitle: '特殊能力',
    ability: '攻撃するたびに自分の最大HPの25%分、HPが無くなる。',
    svg: `
      <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="#E0F2FE" stroke="#000000" stroke-width="4" />
        <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#7DD3FC" opacity="0.5" />
        <circle cx="27" cy="24" r="17" fill="#FFFFFF" opacity="0.6" />
        <path d="M32 18 V46 M18 32 H46" stroke="#0284C7" stroke-width="2.5" stroke-linecap="round" />
        <ellipse cx="21" cy="15.5" rx="7" ry="3.6" transform="rotate(-25 21 15.5)" fill="#FFFFFF" opacity="0.9" />
      </svg>
    `.trim(),
  },
  snow_sponge_ball: {
    id: 'snow_sponge_ball',
    name: 'スノースポンジボール',
    rarity: 'rare',
    level: 1,
    hp: 16.5,
    atk: 1.2,
    attributes: [],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    abilityTitle: '特殊能力',
    ability: '死亡時HPを最大HPの25%残して復活する ＋ 5ターンに一度敵を1ターン凍らせます。',
    svg: `
      <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="#38BDF8" stroke="#000000" stroke-width="4" />
        <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#0284C7" opacity="0.55" />
        <circle cx="27" cy="25" r="18" fill="#E0F2FE" opacity="0.45" />
        <circle cx="22" cy="22" r="3.5" fill="#0369A1" opacity="0.5" />
        <circle cx="42" cy="21" r="2.8" fill="#0369A1" opacity="0.46" />
        <circle cx="34" cy="37" r="4.2" fill="#0369A1" opacity="0.5" />
        <circle cx="19" cy="41" r="2.5" fill="#0369A1" opacity="0.42" />
        <ellipse cx="21" cy="15.5" rx="7" ry="3.6" transform="rotate(-26 21 15.5)" fill="#FFFFFF" opacity="0.85" />
      </svg>
    `.trim(),
  },
  icicle_ball: {
    id: 'icicle_ball',
    name: 'ツララボール',
    rarity: 'super_rare',
    level: 1,
    hp: 19,
    atk: 3.1,
    attributes: [],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    abilityTitle: '特殊能力',
    ability: '3ターンに1度「つららアタック」を行い、相手を1ターンスタンさせ、さらに2ターンの間、相手の攻撃力を75%にする。',
    svg: createIcicleBallSvg(),
  },
  blizzard_ball: {
    id: 'blizzard_ball',
    name: 'ブリザードボール',
    rarity: 'legend',
    level: 1,
    hp: 26,
    atk: 2.1,
    attributes: [],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    abilityTitle: '特殊能力',
    ability: '先頭にいる時、単語ボックス右のボタンで「攻撃」と「チャージ」を切り替えられる。チャージするとチャージが+1溜まり（攻撃不可）、4になると次の単語完了時に2体攻撃の「ふぶき」（敵先頭＋後ろ1体に攻撃力×1.5、先頭を2ターン凍結）を発動して0に戻る。',
    svg: createBlizzardBallSvg(),
  },
  christmas_tree_ball: {
    id: 'christmas_tree_ball',
    name: 'クリスマスツリーボール',
    rarity: 'mythic',
    displaySlotRarity: 'legend',
    level: 1,
    hp: 32,
    atk: 3.2,
    attributes: [],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    abilityTitle: '特殊能力（ミシック）',
    ability: '2ターンに1度、自分の後ろにHP8・攻撃力1のプレゼント（赤・青・黄のいずれか）を1つの塊としてスタック出現させる。先頭の色の能力が発動し（赤:3T毎に1T火傷 / 青:3T毎に1T凍結 / 黄:4T毎に1Tスタン）、HPが8削れるごとに次の色へ交代する。',
    svg: createChristmasTreeBallSvg(),
  },
  santa_ball: {
    id: 'santa_ball',
    name: 'サンタボール',
    rarity: 'legend',
    level: 1,
    hp: 28,
    atk: 0.6,
    attributes: [],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    abilityTitle: '特殊能力（サンタ）',
    ability: '先頭にいないとき4ターンに1度、先頭ボールに2ターンバフ（HP10%回復 or 攻撃力1.4倍）または敵先頭に1Tスタンを付与。先頭のとき死亡時に残りのボールの最大HPを10%増加。また装備しているだけで試合時のプレゼントとコインが20%増加。',
    svg: createSantaBallSvg(),
  },
  present_ball: {
    id: 'present_ball',
    name: 'プレゼントボール',
    rarity: 'uncommon',
    level: 1,
    hp: 12,
    atk: 1.2,
    attributes: [],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    abilityTitle: '特殊能力',
    ability: '死亡時にプレゼントが開封され、1,000コインまたはミニコインブースト×1のどちらかを獲得する（その対戦に勝利すると受け取れる）。',
    svg: createPresentBallSvg(),
  },
  upgraded_titan_present_ball: {
    id: 'upgraded_titan_present_ball',
    name: 'アップグレードタイタンプレゼントボール',
    rarity: 'mythic',
    displaySlotRarity: 'legend',
    level: 1,
    hp: 38,
    atk: 3.4,
    attributes: [],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    abilityTitle: '特殊能力（ミシック）',
    ability: '先頭で攻撃する2ターンに1度、自分のプレゼントボックスを敵先頭1体に投げつけ、以下のいずれかのデバフを重複付与する（攻撃力-10%・最大-50% / 受けるダメージ+10%・最大+50% / 攻撃ミス率35%・重複ごとに+5%最大75%）。自身が死亡すると付与したデバフは全て消滅する。',
    svg: createUpgradedTitanPresentBallSvg(),
  },
  titan_sponge_ball: {
    id: 'titan_sponge_ball',
    name: 'タイタンスポンジボール',
    rarity: 'legend',
    level: 1,
    hp: 24,
    atk: 3.6,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '死亡時、最大HPの25%を残してもう一度復活できます。',
    svg: `
      <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="#EAB308" stroke="#000000" stroke-width="4" />
        <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#854D0E" opacity="0.55" />
        <circle cx="27" cy="25" r="17" fill="#FEF08A" opacity="0.48" />
        <path d="M22 20 L42 20 M22 32 L42 32 M22 44 L42 44" stroke="#713F12" stroke-width="3" stroke-linecap="round" />
        <ellipse cx="21" cy="15.5" rx="7" ry="3.6" transform="rotate(-26 21 15.5)" fill="#FFFFFF" opacity="0.85" />
      </svg>
    `.trim(),
  },
  clock_ball: {
    id: 'clock_ball',
    name: 'クロックボール',
    rarity: 'legend',
    level: 1,
    hp: 32,
    atk: 1.6,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '文字を1文字打つごとにタイマーが1メモリずつ動き、24メモリ動いたら爆音アラームが鳴り敵を1ターンスタンと敵の攻撃力を2ターン60%にします。',
    svg: `
      <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="#F8FAFC" stroke="#000000" stroke-width="4" />
        <circle cx="32" cy="32" r="22" fill="#E2E8F0" stroke="#000000" stroke-width="2.5" />
        <circle cx="32" cy="32" r="3.5" fill="#0F172A" />
        <path d="M32 32 L32 16 M32 32 L44 32" stroke="#0F172A" stroke-width="3" stroke-linecap="round" />
        <polygon points="32,7 34,12 30,12" fill="#EF4444" stroke="#000000" stroke-width="1.5" />
        <ellipse cx="21" cy="15.5" rx="6.5" ry="3" transform="rotate(-25 21 15.5)" fill="#FFFFFF" opacity="0.9" />
      </svg>
    `.trim(),
  },
  fire_ball: {
    id: 'fire_ball',
    name: 'ファイアーボール',
    rarity: 'legend',
    level: 1,
    hp: 28,
    atk: 4,
    attributes: [],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力',
    ability: '5ターンに一度、相手を2ターン燃やします。そして12ターンに一度敵全体2ターン燃やします。',
    svg: `
      <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
        <circle cx="32" cy="34" r="25" fill="#EF4444" stroke="#000000" stroke-width="4" />
        <path d="M10 38 A23 23 0 0 0 54 38 A24 20 0 0 1 10 38 Z" fill="#991B1B" opacity="0.6" />
        <path d="M32 10 Q40 22 36 34 Q45 28 42 42 Q32 50 22 42 Q19 28 28 34 Q24 22 32 10 Z" fill="#F97316" stroke="#000000" stroke-width="2.6" stroke-linejoin="round" />
        <path d="M32 20 Q37 28 34 38 Q39 34 37 42 Q32 46 27 42 Q25 34 30 38 Q27 28 32 20 Z" fill="#FACC15" stroke="#000000" stroke-width="1.8" stroke-linejoin="round" />
        <ellipse cx="20" cy="22" rx="4.5" ry="2" transform="rotate(-26 20 22)" fill="#FFFFFF" opacity="0.8" />
      </svg>
    `.trim(),
  },
  purple_laser_ball: {
    id: 'purple_laser_ball',
    name: 'パープルレーザーボール',
    rarity: 'legend',
    level: 1,
    hp: 21,
    atk: 2.2,
    attributes: ['貫通'],
    piercing: true,
    isPhysical: false,
    abilityTitle: '特殊能力（属性：貫通）',
    ability: '攻撃を与えたら、敵のボールを毒状態にします。重ねがけが可能で、2回目は1.5倍、3回目は2倍、4回目は2.5倍、5回目は3倍のダメージの毒を盛れます（最大3倍まで）。',
    svg: `
      <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
        <circle cx="32" cy="32" r="27" fill="#A855F7" stroke="#000000" stroke-width="4" />
        <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#6B21A8" opacity="0.6" />
        <circle cx="32" cy="32" r="19" fill="#D8B4FE" opacity="0.48" />
        <circle cx="32" cy="32" r="13" fill="#1E1B4B" stroke="#000000" stroke-width="2.5" />
        <circle cx="32" cy="32" r="8.5" fill="#C084FC" stroke="#F3E8FF" stroke-width="2" />
        <path d="M7 32 L18 32 M46 32 L57 32" stroke="#E9D5FF" stroke-width="4" stroke-linecap="round" />
        <ellipse cx="20" cy="15" rx="6.8" ry="3.2" transform="rotate(-25 20 15)" fill="#FFFFFF" opacity="0.86" />
      </svg>
    `.trim(),
  },
  dragon_glider_ball: {
    id: 'dragon_glider_ball',
    name: 'ドラゴングライダーボール',
    rarity: 'super_rare',
    level: 1,
    hp: 25,
    atk: 2.8,
    attributes: ['SASUKE', '4T毎 ドラゴングライダー(1.75倍+1Tスタン)'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    isShopBall: true,
    abilityTitle: '特殊能力（スーパーレア・SASUKE）',
    ability:
      '4ターンに1度「ドラゴングライダー」のカットシーンが発動し、バーからバーへの飛び移りに失敗して水没！その絶望感を敵に投げつけ、攻撃力×1.75倍ダメージ＋1ターンスタンを与えます。',
    svg: `
      <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
        <rect x="6" y="7" width="52" height="5" rx="2" fill="#334155" stroke="#000000" stroke-width="2" />
        <line x1="12" y1="12" x2="12" y2="23" stroke="#94A3B8" stroke-width="2.6" stroke-linecap="round" />
        <line x1="52" y1="12" x2="52" y2="23" stroke="#94A3B8" stroke-width="2.6" stroke-linecap="round" />
        <line x1="9" y1="23" x2="19" y2="23" stroke="#FACC15" stroke-width="3.2" stroke-linecap="round" />
        <line x1="45" y1="23" x2="55" y2="23" stroke="#FACC15" stroke-width="3.2" stroke-linecap="round" />
        <path d="M5 50 Q16 45 27 50 T49 50 T59 50 L59 60 L5 60 Z" fill="#0284C7" opacity="0.82" />
        <path d="M6 52 Q18 47 30 52 T58 52" fill="none" stroke="#7DD3FC" stroke-width="2.2" stroke-linecap="round" />
        <circle cx="32" cy="34" r="22" fill="#DC2626" stroke="#000000" stroke-width="4" />
        <path d="M13 38 A20 20 0 0 0 51 38 A21 17 0 0 1 13 38 Z" fill="#7F1D1D" opacity="0.72" />
        <path d="M22 25 C27 19 37 19 42 25 L38 31 L26 31 Z" fill="#FACC15" stroke="#000000" stroke-width="2" stroke-linejoin="round" />
        <rect x="19" y="31" width="26" height="8" rx="4" fill="#0F172A" stroke="#FACC15" stroke-width="2" />
        <circle cx="26" cy="35" r="2.3" fill="#38BDF8" />
        <circle cx="38" cy="35" r="2.3" fill="#38BDF8" />
        <path d="M26 44 Q32 41 38 44" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" />
        <ellipse cx="22" cy="21" rx="5.2" ry="2.2" transform="rotate(-24 22 21)" fill="#FFFFFF" opacity="0.82" />
      </svg>
    `.trim(),
  },
  upgraded_banhammer_titan_admin_ball: {
    id: 'upgraded_banhammer_titan_admin_ball',
    name: 'バンハンマーをアップグレードしたタイタンアドミンボール',
    rarity: 'unique',
    displaySlotRarity: 'legend',
    level: 1,
    hp: Infinity,
    atk: Infinity,
    sizeScale: 1.2,
    attributes: ['管理者限定', '初回全体攻撃', '自滅可能', 'Lv50で2回攻撃'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    adminOnly: true,
    abilityTitle: '特殊能力（ユニーク・管理者専用）',
    ability: 'HP・攻撃力が∞（インフィニティ）。一番最初の攻撃は敵全体攻撃になる。単語入力中に横の「自滅」ボタンで自滅可能。レベル50になると2回連続攻撃が可能になる。',
    svg: createUpgradedBanhammerTitanAdminBallSvg(),
  },
  elf_camp_ball: {
    id: 'elf_camp_ball',
    name: 'エルフキャンプボール',
    rarity: 'mythic',
    displaySlotRarity: 'legend',
    level: 1,
    hp: 40,
    atk: 0,
    sizeScale: 1.2,
    attributes: ['最終セール限定', '開始時&4Tエルフ召喚(スタック可)', 'エルフ被ダメ25%共有'],
    piercing: false,
    isPhysical: false,
    excludeFromVs: true,
    abilityTitle: '特殊能力（ミシック・最終セール）',
    ability: 'エルフたちの拠点となる本体（HP40・攻撃力0）。バトル開始時にエルフ（HP23・攻撃力0.8×3回）を前方に召喚し、以後4ターンごとに追加召喚（スタック可能・レベルアップでエルフも強化）。エルフは3ターンごとにプレゼントを出し自分の最大HPの10%を回復する。エルフが受けたダメージの25%を本体も受け、本体が倒れるとエルフも倒れる。',
    svg: createElfCampBallSvg(),
  },
  frost_dj_ball: {
    id: 'frost_dj_ball',
    name: 'フロストDJボール',
    rarity: 'unique',
    displaySlotRarity: 'legend',
    level: 1,
    hp: 45,
    atk: 2.5,
    sizeScale: 1.15,
    attributes: ['最終セール限定', '2T音楽バフ(攻+5%/HP+1.5%)', '死亡時3T凍結＆次枠2回行動'],
    piercing: false,
    isPhysical: false,
    excludeFromVs: true,
    abilityTitle: '特殊能力（ユニーク・最終セール）',
    ability: '先頭にいる時、2ターンごとに音楽を鳴らし味方全員の攻撃力を+5%（最大+50%）、最大HPを+1.5%（最大+30%）ずつ重ねがけで上げる。死亡時に先頭の敵を3ターン凍らせ、次の味方ボールにフロストDJバフ（3ターンに1度2回連続行動）を付与する。',
    svg: createFrostDjBallSvg(),
  },
  dj_ball: {
    id: 'dj_ball',
    name: 'DJボール',
    rarity: 'legend',
    level: 1,
    hp: 35,
    atk: 2.8,
    attributes: ['5T周期DJ支援', '1T味方ダメ×1.05(最大1.25)', '2T衝撃波(敵攻75%〜50%)', '3T次枠HP+3% / 4-5T休み', '控6T先頭攻1.5倍(2T)'],
    piercing: false,
    isPhysical: false,
    abilityTitle: '特殊能力（レジェンド）',
    ability: '先頭にいる時、5ターン周期でDJブーストを発動する。1ターン目：味方全体のダメージを1.05倍にする（重ねがけ可・最大1.25倍まで）。2ターン目：衝撃波で敵の攻撃力を75%にする（重ねがけ可・以降-5%ずつ最低50%まで）。3ターン目：先頭の次の味方の最大HPを3%増やす。4・5ターン目：ブースト休み。また先頭以外の時、6ターンに一度、先頭の味方の攻撃力を2ターンの間1.5倍にする。',
    svg: createDjBallSvg(),
  },
  radio_fanbot_ball: {
    id: 'radio_fanbot_ball',
    name: 'ラジオファンボットボール',
    rarity: 'super_rare',
    level: 1,
    hp: 20,
    atk: 1,
    attributes: ['ファンボット', '常時 味方攻×1.2'],
    piercing: false,
    isPhysical: false,
    excludeFromVs: true,
    abilityTitle: '特殊能力（スーパーレア・ファンボット）',
    ability: '生きている間（先頭でも控えでも）、チームにいるだけで味方全員の攻撃力を1.2倍にする。',
    svg: createRadioFanbotBallSvg(),
  },
  announcer_fanbot_ball: {
    id: 'announcer_fanbot_ball',
    name: 'アナウンサーファンボットボール',
    rarity: 'legend',
    level: 1,
    hp: 25,
    atk: 1.5,
    attributes: ['ファンボット', '常時 味方攻×1.15', '常時 最大HP×1.15'],
    piercing: false,
    isPhysical: false,
    excludeFromVs: true,
    abilityTitle: '特殊能力（レジェンド・ファンボット）',
    ability: '生きている間（先頭でも控えでも）、チームにいるだけで味方全員の攻撃力を1.15倍・最大HPを1.15倍にする。',
    svg: createAnnouncerFanbotBallSvg(),
  },
  dj_fanbot_ball: {
    id: 'dj_fanbot_ball',
    name: 'DJファンボットボール',
    rarity: 'unique',
    displaySlotRarity: 'legend',
    level: 1,
    hp: 40,
    atk: 2,
    sizeScale: 1.12,
    attributes: ['ファンボット', '常時 攻＆HP×1.4', '4T毎 味方攻×1.8'],
    piercing: false,
    isPhysical: false,
    excludeFromVs: true,
    abilityTitle: '特殊能力（ユニーク・ファンボット）',
    ability: '生きている間（先頭でも控えでも）、チームにいるだけで味方全員の最大HPと攻撃力を1.4倍にする。さらに先頭・控えを問わず4ターンに一度、味方全員の攻撃力を1.8倍にする。',
    svg: createDjFanbotBallSvg(),
  },
  glitch_ball: {
    id: 'glitch_ball',
    name: 'グリッチボール',
    rarity: 'legend',
    level: 1,
    hp: 40,
    atk: 3.5,
    attributes: ['コマンド限定', '3Tグリッチ(攻-25%/被+25%)', '死亡時 敵1体コピー'],
    piercing: false,
    isPhysical: false,
    excludeFromVs: true,
    adminOnly: true,
    commandOnly: true,
    abilityTitle: '特殊能力（レジェンド・コマンド限定）',
    ability: '3ターンに一度グリッチ攻撃を仕掛け、敵をバグ状態にする（見た目がバグり、攻撃力25%低下・受けるダメージ25%増加）。死亡時、敵1体をコピーし、最大HP10%・攻撃力半分で味方に追加する。',
    svg: createGlitchBallSvg(),
  },
  honey_ball: {
    id: 'honey_ball',
    name: 'ハチミツボール',
    rarity: 'super_rare',
    displaySlotRarity: 'super_rare',
    creatorTag: '管理者：くろこう',
    level: 1,
    hp: 20,
    atk: 3.2,
    attributes: ['Adminこたろクレート', 'ハチミツ蓄積(MAX9)', '9蓄積で2Tに1回行動'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    adminCrateExclusive: true,
    abilityTitle: '特殊能力（スーパーレア・Adminこたろクレート）',
    ability: '攻撃毎にハチミツが1ずつ蓄積される（最大9）。3で攻撃力75%、6で攻撃力65%＆受けるダメージ+20%、9で攻撃力50%＆受けるダメージ+40%になり、2ターンに一度しか動けなくなる。',
    svg: createHoneyBallSvg(),
  },
  black_ore_ball: {
    id: 'black_ore_ball',
    name: '黒鉱ボール',
    rarity: 'admin',
    displaySlotRarity: 'godly',
    creatorTag: '管理者：くろこう',
    level: 1,
    hp: 40,
    atk: 4.1,
    attributes: ['アドミン', '7Tつるはし欠け(最大半分)', '黒鉱時止め(1試合1回・2T)'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    adminOnly: true,
    adminCrateExclusive: true,
    abilityTitle: '特殊能力（アドミン・Adminこたろクレート）',
    ability: '7ターンに一度つるはしを取り出しボールの一部を欠けさせる（最大半分＝2回まで）。欠けるたびにHPと攻撃力が元の25%減る。さらに生存中（控えでも可）試合に1度だけ「黒鉱時止め」を発動でき、モノクロ暗転で2ターン完全に敵を止める。',
    svg: createBlackOreBallSvg(0),
  },
  lamb_meat_ball: {
    id: 'lamb_meat_ball',
    name: 'ラム肉ボール',
    rarity: 'super_rare',
    displaySlotRarity: 'super_rare',
    creatorTag: '管理者：らも',
    level: 1,
    hp: 36,
    atk: 2.6,
    attributes: ['Adminらもクレート', 'HP半分以下で焼かれて死亡', '味方最大HP+10%'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    adminCrateExclusive: true,
    abilityTitle: '特殊能力（スーパーレア・Adminらもクレート）',
    ability: 'HPが半分以下になると焼かれて死亡し、他の生きている味方ボールの最大HPを10%増加させる（増加分も回復）。',
    svg: createLambMeatBallSvg(),
  },
  admin_ramo_ball: {
    id: 'admin_ramo_ball',
    name: 'アドミンらもボール',
    rarity: 'admin',
    displaySlotRarity: 'godly',
    creatorTag: '管理者：らも',
    level: 1,
    hp: 70,
    atk: 4.6,
    attributes: ['アドミン', '4Tハッカーツール(2回2倍/3回3倍)', '死亡時 敵を混乱乗っ取り'],
    piercing: false,
    isPhysical: false,
    excludeFromVs: true,
    adminOnly: true,
    adminCrateExclusive: true,
    abilityTitle: '特殊能力（アドミン・Adminらもクレート）',
    ability: '4ターンに一度ハッカーツールを取り出し敵をバグ状態にする。同じ敵に2回目のハッカーツールが当たるとバグ効果が2倍になり、3回目以降は攻撃力の3倍ダメージを与える。死亡時に敵ボールを乗っ取り、2ターンに1度自傷する「混乱」状態にする。',
    svg: createAdminRamoBallSvg(),
  },
  moyomoto_cube: {
    id: 'moyomoto_cube',
    name: 'もょもとキューブ',
    rarity: 'super_rare',
    displaySlotRarity: 'super_rare',
    creatorTag: '管理者：Rioto',
    level: 1,
    hp: 35,
    atk: 0.5,
    attributes: ['Adminドラゴンクレート', '四角い黒キューブ', '与/被ダメ0.5刻み'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    adminCrateExclusive: true,
    abilityTitle: '特殊能力（スーパーレア・Adminドラゴンクレート）',
    ability: '丸ではなく真っ黒な四角いキューブ。受けるダメージも与えるダメージも0.5刻み（例: 0.5 / 1.0 / 1.5 …）に丸められる。',
    svg: createMoyomotoCubeSvg(),
  },
  rio_dark_ball: {
    id: 'rio_dark_ball',
    name: 'リオ・ダークボール',
    rarity: 'admin',
    displaySlotRarity: 'godly',
    creatorTag: '管理者：Rioto',
    level: 1,
    hp: 40,
    atk: 4.3,
    attributes: ['アドミン', '状態異常1T解除', '2T毎与ダメ25%吸収'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    adminOnly: true,
    adminCrateExclusive: true,
    abilityTitle: '特殊能力（アドミン・Adminドラゴンクレート）',
    ability: 'あらゆる状態異常を1ターンで解除する。さらに2ターンに一度攻撃時、与えたダメージの25%をHPとして吸収回復する。',
    svg: createRioDarkBallSvg(),
  },
  medic_ball: {
    id: 'medic_ball',
    name: 'メディックボール',
    rarity: 'legend',
    level: 1,
    hp: 32,
    atk: 1.2,
    attributes: ['包帯4個所持', '控え4T毎: 先頭回復', '先頭3T毎: 自己回復'],
    piercing: false,
    isPhysical: false,
    abilityTitle: '特殊能力（レジェンド・メディック）',
    ability:
      '包帯を4個所持。先頭以外の時、4ターンに一度「自分の攻撃力×2.5 × 先頭の最大HPの3%」分を回復。先頭にいる時、3ターンに一度「自分の攻撃力×2.5 × 自分の最大HPの3%」分を自己回復する。包帯が0個になると回復できなくなる。',
    svg: createMedicBallSvg(),
  },
  titan_tree_ball: {
    id: 'titan_tree_ball',
    name: 'タイタンツリーボール',
    rarity: 'legend',
    level: 1,
    hp: 35,
    atk: 2,
    sizeScale: 1.2,
    attributes: ['花畑召喚(8T・最大2回)', '枯れ復活(8T後HP50%)'],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力（レジェンド・タイタンツリー）',
    ability:
      '8ターンかけて「花畑」を作る（最大2回まで・HPはタイタンツリーボールの最大HPの35%、攻撃力は攻撃力の75%）。1回倒されると枯れて最後尾へ移動し、8ターン耐えるとHP50%で後ろで復活する。',
    svg: createTitanTreeBallSvg(),
  },
  upgraded_titan_sponge_ball: {
    id: 'upgraded_titan_sponge_ball',
    name: 'アップグレードタイタンスポンジボール',
    rarity: 'mythic',
    displaySlotRarity: 'legend',
    level: 1,
    hp: 45,
    atk: 3,
    sizeScale: 1.2,
    attributes: ['ミシック', '1回復活(HP75%)'],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力（ミシック・タイタンスポンジ強化）',
    ability: '1度だけ死亡しても、最大HPの75%を残して復活する。',
    svg: createUpgradedTitanSpongeBallSvg(),
  },
  upgraded_titan_rubber_ball: {
    id: 'upgraded_titan_rubber_ball',
    name: 'アップグレードタイタンゴムボール',
    rarity: 'mythic',
    displaySlotRarity: 'legend',
    level: 1,
    hp: 40,
    atk: 4,
    sizeScale: 1.2,
    attributes: ['ミシック', '4T毎 攻撃1.5倍', 'HP50%以下で攻1.25倍'],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力（ミシック・タイタンゴム強化）',
    ability: '4ターンに一度、攻撃力を1.5倍にして攻撃する。さらにHPが半分以下になると常に攻撃力が1.25倍になる。',
    svg: createUpgradedTitanRubberBallSvg(),
  },
  upgraded_titan_plastic_ball: {
    id: 'upgraded_titan_plastic_ball',
    name: 'アップグレードタイタンプラスチックボール',
    rarity: 'mythic',
    displaySlotRarity: 'legend',
    level: 1,
    hp: 46.5,
    atk: 2.8,
    sizeScale: 1.2,
    attributes: ['ミシック', '5T毎 3形態変形'],
    piercing: false,
    isPhysical: true,
    abilityTitle: '特殊能力（ミシック・タイタンプラスチック強化）',
    ability:
      '5ターンに一度、「プラスチックペットボトル」「プラスチックバット」「プラスチックボックス」のいずれかに変形して攻撃する（ボトル: 攻1.3倍＆最大HP3%回復 / バット: 攻1.45倍 / ボックス: 受けるダメージ75%カット）。',
    svg: createUpgradedTitanPlasticBallSvg(),
  },
  upgraded_titan_medic_ball: {
    id: 'upgraded_titan_medic_ball',
    name: 'アップグレードタイタンメディックボール',
    rarity: 'mythic',
    displaySlotRarity: 'legend',
    level: 1,
    hp: 45,
    atk: 2.2,
    sizeScale: 1.2,
    attributes: ['ミシック', '医療キット3個', '控え5T毎: 先頭回復', '死亡時 味方最大HP強化'],
    piercing: false,
    isPhysical: false,
    abilityTitle: '特殊能力（ミシック・タイタンメディック強化）',
    ability:
      '医療キットを3個保持。先頭以外の時、5ターンに一度「自分の攻撃力×2.5 × 先頭の最大HPの10%」分を回復（自己回復は不可）。死亡時に残っている医療キットを味方に分け与え、味方全員の最大HPを1個につき+7.5%上げる（最大+22.5%）。',
    svg: createUpgradedTitanMedicBallSvg(),
  },
  elite_sponge_ball: {
    id: 'elite_sponge_ball',
    name: 'エリートスポンジボール',
    rarity: 'boss',
    level: 1,
    hp: 120,
    atk: 4,
    sizeScale: 1.38,
    attributes: ['復活(HP50%+攻1.5倍)', '6T毎 ダメ吸収＆25%回復'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    isBossBall: true,
    abilityTitle: '特殊能力（ボス・エリートスポンジ）',
    ability:
      '死亡時、1度だけ最大HPの50%で復活し攻撃力を1.5倍にする。さらに6ターンに一度ダメージを吸収し、その吸収した分の25%自分のHPを回復する（最大15まで）。',
    svg: createEliteSpongeBallSvg(),
  },
  lil_elite_sponge_ball: {
    id: 'lil_elite_sponge_ball',
    name: 'リル・エリートスポンジボール',
    rarity: 'boss',
    level: 1,
    hp: 40,
    atk: 3.5,
    sizeScale: 1.0,
    attributes: ['復活(HP50%+攻1.5倍)', '6T毎 ダメ吸収＆25%回復'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    isStoryRewardBall: true,
    abilityTitle: '特殊能力（ボス・チャプター1ハード報酬）',
    ability:
      'エリートスポンジボールと同じ能力を持つ。死亡時、1度だけ最大HPの50%で復活し攻撃力を1.5倍にする。さらに6ターンに一度ダメージを吸収し、吸収分の25%自分のHPを回復する（最大15まで）。',
    svg: createLilEliteSpongeBallSvg(),
  },
  mochi_ball: {
    id: 'mochi_ball',
    name: 'お餅ボール',
    rarity: 'uncommon',
    level: 1,
    hp: 15,
    atk: 1.3,
    attributes: ['正月限定', '4T毎 もち包み(1Tスタン)'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    isCrateBall: true,
    isEventBall: true,
    abilityTitle: '特殊能力（アンコモン・正月）',
    ability: '4ターンに一度お餅ボールをグーンと伸ばして相手のボールを包み、1ターン動けなくします。（お餅ボールは通常通り攻撃します。）',
    svg: createMochiBallSvg(),
  },
  kakizome_ball: {
    id: 'kakizome_ball',
    name: '書き初めボール',
    rarity: 'rare',
    level: 1,
    hp: 18,
    atk: 1.7,
    attributes: ['正月限定', '4T毎 視界妨害(3Tに1回ミス)'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    isCrateBall: true,
    isEventBall: true,
    abilityTitle: '特殊能力（レア・正月）',
    ability: '4ターンに一度相手のボールに書き初めをして視界を悪くし、相手は3ターンに1度攻撃を外すようになります。（書き初めボールがやられると効果が消えます。）',
    svg: createKakizomeBallSvg(),
  },
  shrine_ball: {
    id: 'shrine_ball',
    name: '神社ボール',
    rarity: 'super_rare',
    level: 1,
    hp: 25,
    atk: 2,
    attributes: ['正月限定', '3T毎 味方全員シールド(最大20)'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    isCrateBall: true,
    isEventBall: true,
    abilityTitle: '特殊能力（スーパーレア・正月）',
    ability: '3ターンに一度味方のボールを神社に潜らせ、味方全員にシールドを付与します（計算式: 攻撃力×1.5、重ねがけ可能で最大20まで）。',
    svg: createShrineBallSvg(),
  },
  otoshidama_ball: {
    id: 'otoshidama_ball',
    name: 'お年玉ボール',
    rarity: 'legend',
    level: 1,
    hp: 50,
    atk: 0,
    attributes: ['正月限定', '攻撃毎 コイン報酬+0.1倍(最大3倍)'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    isCrateBall: true,
    isEventBall: true,
    abilityTitle: '特殊能力（レジェンド・正月）',
    ability: '攻撃力は0ですが、攻撃するごとにお金の報酬倍率が+0.1倍ずつ溜まっていきます（1.1→1.2…重ねがけ可能で最大3倍まで）。',
    svg: createOtoshidamaBallSvg(),
  },
  osechi_ball: {
    id: 'osechi_ball',
    name: 'おせちボール',
    rarity: 'mythic',
    level: 1,
    hp: 60,
    atk: 4,
    attributes: ['正月限定', '三段重(20×3)', '攻撃/防御/能力切替'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    isCrateBall: true,
    isEventBall: true,
    abilityTitle: '特殊能力（ミシック・三段重）',
    ability: 'HPは20×3の三段構え！上段（攻4）：4T毎に具材で2倍攻撃（自傷最大HP15%）。中段（攻3）：4T毎に最大HP25%シールド（上限最大HPの2倍）。下段（攻3.5）：HP半分以下で1度だけ「和」の2.5倍撃＋25%回復、さらに7T毎に15%回復。',
    svg: createOsechiBallSvg(),
  },
  hatsuhinode_ball: {
    id: 'hatsuhinode_ball',
    name: '初日の出ボール',
    rarity: 'unique',
    level: 1,
    hp: 65,
    atk: 4,
    attributes: ['正月限定', '5T毎 全体初日の出', '通常炎上', '死亡時バフ'],
    piercing: false,
    isPhysical: true,
    excludeFromVs: true,
    isCrateBall: true,
    isEventBall: true,
    abilityTitle: '特殊能力（ユニーク・正月）',
    ability: '5ターンに一度「初日の出」アニメで敵全体を攻撃（1体目150% / 2体目80% / 3体目50% / 4体目以降25%）。通常攻撃は敵を燃やします。死亡時、味方全員に初日の出バフ（最大HP1.25倍＋10T毎に最大HP10%回復）を付与します。',
    svg: createHatsuhinodeBallSvg(),
  },
};

export const ELF_MINION_SPEC = Object.freeze({
  id: 'elf_minion',
  name: 'エルフ',
  rarity: 'unique',
  level: 1,
  hp: 23,
  atk: 0.8,
  multiHitCount: 3,
  sizeScale: 0.92,
  isMinion: true,
  isElfMinion: true,
  attributes: ['召喚エルフ', '0.8×3回攻撃', '3T毎HP10%回復'],
  piercing: false,
  isPhysical: true,
  excludeFromVs: true,
  abilityTitle: 'エルフキャンプの仲間',
  ability: 'エルフキャンプボールが召喚するエルフ（HP23・攻撃力0.8×3回）。3ターンごとにプレゼントを出し最大HPの10%を回復する。受けたダメージの25%は本体にも伝わる。',
  svg: createElfMinionSvg(),
});

export function getCatalogBallsByRarity(rarity) {
  return Object.values(BALL_CATALOG).filter((ball) => ball.rarity === rarity);
}

const VS_ALLOWED_RARITIES = new Set(['common', 'uncommon', 'rare', 'super_rare', 'legend']);

export function isBallAllowedInVs(ball) {
  return Boolean(
    ball &&
      VS_ALLOWED_RARITIES.has(ball.rarity) &&
      !ball.excludeFromVs &&
      !ball.adminOnly &&
      !ball.isEventBall &&
      !ball.isCrateBall &&
      !ball.isFruitBall &&
      !ball.isShopBall
  );
}

export function getVsCatalogBallsByRarity(rarity) {
  if (!rarity || !VS_ALLOWED_RARITIES.has(rarity)) return [];
  return Object.values(BALL_CATALOG).filter(
    (ball) => ball && ball.rarity === rarity && isBallAllowedInVs(ball)
  );
}

export function getVsMythicCatalogBalls() {
  return Object.values(BALL_CATALOG).filter(
    (ball) =>
      ball &&
      ball.rarity === 'mythic' &&
      !ball.excludeFromVs &&
      !ball.adminOnly &&
      !ball.isEventBall &&
      !ball.isCrateBall &&
      !ball.isFruitBall &&
      !ball.isShopBall
  );
}

export function getNextRarity(rarity) {
  const idx = RARITY_ORDER.indexOf(rarity);
  if (idx === -1 || idx + 1 >= RARITY_ORDER.length) return null;
  return RARITY_ORDER[idx + 1];
}

export const NPC_ENEMY_BALLS = [
  {
    id: 'rival_ball',
    name: 'ライバルボール',
    rarity: 'common',
    level: 1,
    hp: 10,
    atk: 1,
    svg: createRivalBallSvg(),
  },
];

const CRATE_SVGS = Object.freeze({
  christmas_crate: `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="10" y="20" width="44" height="36" rx="5" fill="#DC2626" stroke="#000000" stroke-width="3.2" />
      <rect x="7" y="14" width="50" height="10" rx="4" fill="#EF4444" stroke="#000000" stroke-width="3.2" />
      <rect x="27" y="14" width="10" height="42" fill="#FACC15" stroke="#000000" stroke-width="2.6" />
      <rect x="10" y="34" width="44" height="9" fill="#FACC15" stroke="#000000" stroke-width="2.6" />
      <path d="M32 14 Q20 2 21 14 Q26 16 32 14 Z" fill="#FACC15" stroke="#000000" stroke-width="2.8" stroke-linejoin="round" />
      <path d="M32 14 Q44 2 43 14 Q38 16 32 14 Z" fill="#FACC15" stroke="#000000" stroke-width="2.8" stroke-linejoin="round" />
      <circle cx="32" cy="14" r="3.2" fill="#16A34A" stroke="#000000" stroke-width="2" />
    </svg>
  `.trim(),
  frost_heal_crate: `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="10" y="20" width="44" height="36" rx="5" fill="#0284C7" stroke="#000000" stroke-width="3.2" />
      <rect x="7" y="14" width="50" height="10" rx="4" fill="#38BDF8" stroke="#000000" stroke-width="3.2" />
      <rect x="27" y="14" width="10" height="42" fill="#E0F2FE" stroke="#000000" stroke-width="2.6" />
      <rect x="10" y="34" width="44" height="9" fill="#E0F2FE" stroke="#000000" stroke-width="2.6" />
      <polygon points="32,4 35,11 42,11 36,15 38,21 32,17 26,21 28,15 22,11 29,11" fill="#BAE6FD" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
    </svg>
  `.trim(),
  admin_kotaro_crate: `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="10" y="20" width="44" height="36" rx="5" fill="#1E1B4B" stroke="#EC4899" stroke-width="3" />
      <polygon points="10,20 54,20 10,56" fill="#F59E0B" opacity="0.52" />
      <rect x="7" y="14" width="50" height="10" rx="4" fill="#18181B" stroke="#3B82F6" stroke-width="3" />
      <rect x="27" y="14" width="10" height="42" fill="#EF4444" stroke="#000000" stroke-width="2" />
      <rect x="10" y="34" width="44" height="9" fill="#3B82F6" stroke="#000000" stroke-width="2" />
      <path d="M32 14 Q20 2 22 14 Q27 16 32 14 Z" fill="#EC4899" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
      <path d="M32 14 Q44 2 42 14 Q37 16 32 14 Z" fill="#38BDF8" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
      <polygon points="32,26 37,33 32,40 27,33" fill="#FDE047" stroke="#000000" stroke-width="2" />
    </svg>
  `.trim(),
  admin_ramo_crate: `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="10" y="20" width="44" height="36" rx="5" fill="#2563EB" stroke="#000000" stroke-width="3.2" />
      <polygon points="10,20 38,20 10,48" fill="#EF4444" opacity="0.82" />
      <polygon points="54,28 54,56 26,56" fill="#EC4899" opacity="0.82" />
      <rect x="7" y="14" width="50" height="10" rx="4" fill="#0F172A" stroke="#EC4899" stroke-width="3" />
      <rect x="27" y="14" width="10" height="42" fill="#0F172A" stroke="#38BDF8" stroke-width="2" />
      <rect x="10" y="34" width="44" height="9" fill="#0F172A" stroke="#F43F5E" stroke-width="2" />
      <path d="M32 14 Q20 2 22 14 Q27 16 32 14 Z" fill="#EF4444" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
      <path d="M32 14 Q44 2 42 14 Q37 16 32 14 Z" fill="#3B82F6" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
      <rect x="22" y="29" width="20" height="5" rx="2" fill="#22D3EE" opacity="0.9" />
      <rect x="26" y="39" width="16" height="4" rx="2" fill="#F472B6" opacity="0.9" />
    </svg>
  `.trim(),
  admin_dragon_crate: `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="10" y="20" width="44" height="36" rx="5" fill="#1E1B4B" stroke="#EF4444" stroke-width="3" />
      <polygon points="10,20 34,20 10,44" fill="#09090B" opacity="0.85" />
      <polygon points="54,32 54,56 30,56" fill="#4C0519" opacity="0.88" />
      <rect x="7" y="14" width="50" height="10" rx="4" fill="#09090B" stroke="#2563EB" stroke-width="3" />
      <rect x="27" y="14" width="10" height="42" fill="#EC4899" stroke="#000000" stroke-width="2" />
      <rect x="10" y="34" width="44" height="9" fill="#EF4444" stroke="#000000" stroke-width="2" />
      <polygon points="18,14 23,3 28,14" fill="#EF4444" stroke="#000000" stroke-width="2" stroke-linejoin="round" />
      <polygon points="36,14 41,3 46,14" fill="#2563EB" stroke="#000000" stroke-width="2" stroke-linejoin="round" />
      <circle cx="32" cy="14" r="3.6" fill="#EC4899" stroke="#FFFFFF" stroke-width="1.6" />
    </svg>
  `.trim(),
  fanbot_crate: `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <line x1="32" y1="14" x2="32" y2="5" stroke="#000000" stroke-width="4" stroke-linecap="round" />
      <circle cx="32" cy="5" r="3.2" fill="#FACC15" stroke="#000000" stroke-width="1.8" />
      <rect x="10" y="20" width="44" height="36" rx="5" fill="#6366F1" stroke="#000000" stroke-width="3.2" />
      <polygon points="10,20 38,20 10,48" fill="#0EA5E9" opacity="0.72" />
      <polygon points="54,28 54,56 26,56" fill="#A855F7" opacity="0.72" />
      <rect x="7" y="14" width="50" height="10" rx="4" fill="#1E293B" stroke="#000000" stroke-width="3" />
      <rect x="27" y="14" width="10" height="42" fill="#FACC15" stroke="#000000" stroke-width="2" />
      <rect x="10" y="34" width="44" height="9" fill="#22D3EE" stroke="#000000" stroke-width="2" />
      <rect x="20" y="28" width="24" height="16" rx="4" fill="#09090B" stroke="#F472B6" stroke-width="2" />
      <circle cx="27" cy="36" r="2.8" fill="#22D3EE" />
      <circle cx="37" cy="36" r="2.8" fill="#F472B6" />
    </svg>
  `.trim(),
  newyear_crate: `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="8" y="20" width="48" height="36" rx="5" fill="#B91C1C" stroke="#000000" stroke-width="3.2" />
      <rect x="8" y="20" width="24" height="36" rx="4" fill="#DC2626" opacity="0.55" />
      <rect x="6" y="13" width="52" height="10" rx="4" fill="#991B1B" stroke="#000000" stroke-width="3" />
      <rect x="27" y="13" width="10" height="43" fill="#FACC15" stroke="#000000" stroke-width="2" />
      <rect x="8" y="34" width="48" height="9" fill="#FACC15" stroke="#000000" stroke-width="2" />
      <path d="M22 13 C15 4 27 4 32 13 C37 4 49 4 42 13 Z" fill="#FDE047" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
      <circle cx="32" cy="38.5" r="7" fill="#FEF9C3" stroke="#991B1B" stroke-width="2.2" />
      <circle cx="32" cy="38.5" r="3" fill="#DC2626" />
    </svg>
  `.trim(),
});

export function getCrateSvg(crateId = 'christmas_crate') {
  return CRATE_SVGS[crateId] || CRATE_SVGS.christmas_crate;
}

function createHoneyBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#F59E0B" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#B45309" opacity="0.62" />
      <ellipse cx="26" cy="22" rx="14" ry="9" fill="#FEF08A" opacity="0.48" />
      <path d="M12 20 Q18 32 22 25 Q26 19 30 34 Q33 42 37 29 Q41 20 45 27 Q49 34 53 20 A27 27 0 0 0 12 20 Z" fill="#FDE047" stroke="#78350F" stroke-width="1.8" />
      <circle cx="22" cy="38" r="2.8" fill="#FEF9C3" opacity="0.7" />
      <circle cx="42" cy="41" r="3.5" fill="#78350F" opacity="0.32" />
      <ellipse cx="22" cy="14.5" rx="7" ry="3.2" transform="rotate(-24 22 14.5)" fill="#FFFFFF" opacity="0.82" />
      <circle cx="24" cy="31" r="2.6" fill="#18181B" />
      <circle cx="40" cy="31" r="2.6" fill="#18181B" />
      <path d="M27 38 Q32 42 37 38" fill="none" stroke="#451A03" stroke-width="2.4" stroke-linecap="round" />
    </svg>
  `.trim();
}

export function createBlackOreBallSvg(chips = 0) {
  const c = Math.max(0, Math.min(2, Math.floor(Number(chips) || 0)));
  const bodyPath =
    c === 0
      ? '<circle cx="32" cy="32" r="27" fill="#111022" stroke="#000000" stroke-width="4" /><path d="M12 18 A24 24 0 0 1 48 14 A26 24 0 0 0 12 18 Z" fill="#1E1B4B" opacity="0.85" /><path d="M11 40 A25 25 0 0 0 53 40 A26 20 0 0 1 11 40 Z" fill="#3F0A2B" opacity="0.72" />'
      : c === 1
        ? '<path d="M32 5 A27 27 0 1 0 54 47 L42 40 L46 28 L35 20 L38 6 Z" fill="#111022" stroke="#000000" stroke-width="4" stroke-linejoin="round" /><path d="M12 42 A24 24 0 0 0 47 50 L36 42 L12 42 Z" fill="#3F0A2B" opacity="0.65" />'
        : '<path d="M32 5 A27 27 0 0 0 32 59 L32 46 L26 39 L34 31 L27 22 L32 14 Z" fill="#111022" stroke="#000000" stroke-width="4" stroke-linejoin="round" /><path d="M12 40 A24 24 0 0 0 31 56 L31 45 L12 40 Z" fill="#3F0A2B" opacity="0.65" />';
  const extraCrack =
    c > 0
      ? `<path d="${c === 1 ? 'M35 20 L28 29 L33 38' : 'M26 39 L18 44'}" fill="none" stroke="#EC4899" stroke-width="2.4" stroke-linecap="round" />`
      : '';
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg black-ore-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="#09090B" opacity="0.22" />
      ${bodyPath}
      <path d="M13 24 L24 18 L28 30 L17 36 Z" fill="#EF4444" opacity="0.9" stroke="#000000" stroke-width="1.6" />
      <path d="M17 41 L26 39 L29 50 L20 52 Z" fill="#2563EB" opacity="0.94" stroke="#000000" stroke-width="1.6" />
      ${c < 2 ? '<path d="M37 16 L47 21 L44 33 L35 28 Z" fill="#EC4899" opacity="0.92" stroke="#000000" stroke-width="1.6" />' : ''}
      ${c === 0 ? '<path d="M38 38 L50 35 L46 49 L35 47 Z" fill="#38BDF8" opacity="0.9" stroke="#000000" stroke-width="1.6" />' : ''}
      ${extraCrack}
      <ellipse cx="21" cy="14" rx="5.8" ry="2.6" transform="rotate(-24 21 14)" fill="#F9A8D4" opacity="0.65" />
    </svg>
  `.trim();
}

function createLambMeatBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="43" y="10" width="12" height="10" rx="4" transform="rotate(35 49 15)" fill="#FEF3C7" stroke="#000000" stroke-width="3" />
      <circle cx="30" cy="34" r="25" fill="#BE123C" stroke="#000000" stroke-width="4" />
      <circle cx="30" cy="34" r="19" fill="#FB7185" stroke="#FFF1F2" stroke-width="2.4" />
      <path d="M18 28 Q26 22 36 28 Q41 34 34 42 Q24 46 18 39 Z" fill="#E11D48" opacity="0.85" />
      <path d="M22 25 Q30 33 25 43" fill="none" stroke="#FFF1F2" stroke-width="2.6" stroke-linecap="round" opacity="0.85" />
      <path d="M34 24 Q39 32 36 42" fill="none" stroke="#FFF1F2" stroke-width="2.2" stroke-linecap="round" opacity="0.8" />
      <circle cx="24" cy="31" r="2.2" fill="#18181B" />
      <circle cx="35" cy="31" r="2.2" fill="#18181B" />
    </svg>
  `.trim();
}

function createAdminRamoBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#2563EB" stroke="#000000" stroke-width="4" />
      <path d="M12 14 A25 25 0 0 1 45 9 L11 43 A25 25 0 0 1 12 14 Z" fill="#EF4444" opacity="0.92" />
      <path d="M52 21 A25 25 0 0 1 19 54 L53 20 Z" fill="#EC4899" opacity="0.92" />
      <circle cx="32" cy="32" r="25.2" fill="none" stroke="#000000" stroke-width="2.2" opacity="0.45" />
      <rect x="7" y="19" width="22" height="5" fill="#F43F5E" opacity="0.88" />
      <rect x="35" y="42" width="21" height="5" fill="#38BDF8" opacity="0.88" />
      <rect x="13" y="25" width="38" height="14" rx="5" fill="#09090B" stroke="#F472B6" stroke-width="2.4" />
      <rect x="19" y="29" width="8" height="5" rx="1" fill="#22D3EE" />
      <rect x="37" y="29" width="8" height="5" rx="1" fill="#F43F5E" />
      <path d="M22 46 L27 50 L32 45 L37 50 L42 46" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
      <polygon points="22,12 27,4 32,10 37,4 42,12" fill="#FDE047" stroke="#000000" stroke-width="2.2" stroke-linejoin="round" />
    </svg>
  `.trim();
}

function createMoyomotoCubeSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg moyomoto-cube-svg" aria-hidden="true">
      <rect x="9" y="9" width="46" height="46" rx="3" fill="#050505" stroke="#27272A" stroke-width="3.6" />
      <rect x="14" y="14" width="36" height="36" rx="2" fill="#000000" stroke="#18181B" stroke-width="1.5" />
      <rect x="15" y="15" width="12" height="4" rx="1" fill="#3F3F46" opacity="0.38" />
    </svg>
  `.trim();
}

function createRioDarkBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <!-- Back wing (swept up-right, behind body) -->
      <path d="M36 26 Q47 9 61 6 Q55 15 58 21 Q50 20 51 27 Q44 25 40 31 Z" fill="#09090B" stroke="#3F3F46" stroke-width="1.5" stroke-linejoin="round" />
      <path d="M40 25 L56 9 M42 27 L55 19" stroke="#EC4899" stroke-width="1.05" opacity="0.72" stroke-linecap="round" />

      <!-- Dorsal spikes anchored directly onto the curved neck and back -->
      <polygon points="27,18 32,9 34,20" fill="#09090B" stroke="#52525B" stroke-width="1.1" stroke-linejoin="round" />
      <polygon points="35,20 41,12 41,23" fill="#09090B" stroke="#52525B" stroke-width="1.1" stroke-linejoin="round" />
      <polygon points="41,24 48,19 46,29" fill="#09090B" stroke="#52525B" stroke-width="1.1" stroke-linejoin="round" />
      <polygon points="45,32 53,30 48,37" fill="#09090B" stroke="#52525B" stroke-width="1.1" stroke-linejoin="round" />

      <!-- Curled tail wrapping down-right under the torso -->
      <path d="M44 46 Q57 52 58 42 Q59 36 53 35" fill="none" stroke="#09090B" stroke-width="5.2" stroke-linecap="round" />
      <path d="M44 46 Q57 52 58 42 Q59 36 53 35" fill="none" stroke="#3F3F46" stroke-width="1.2" stroke-linecap="round" opacity="0.75" />
      <polygon points="53,35 49,31 54,32 58,34 55,39" fill="#EC4899" stroke="#09090B" stroke-width="1.1" stroke-linejoin="round" />

      <!-- Dragon outer body & arched back (left-facing torso wrapping around the ball) -->
      <path d="M22 23 C31 15 47 21 49 36 C50 51 39 58 26 57 C14 56 9 45 11 33 C12 28 16 25 22 23 Z" fill="#09090B" stroke="#3F3F46" stroke-width="2" stroke-linejoin="round" />
      <path d="M20 24 C29 17 42 21 45 31 C38 25 27 23 18 28 Z" fill="#27272A" opacity="0.7" />

      <!-- Hollow belly cavity inside the dragon so the ball sits clearly inside -->
      <ellipse cx="29.5" cy="39" rx="15.8" ry="14.8" fill="#020617" stroke="#52525B" stroke-width="1.4" />
      <ellipse cx="29.5" cy="39" rx="13.8" ry="12.8" fill="#1E1B4B" opacity="0.82" />

      <!-- Glowing spherical ball nested INSIDE the black dragon (self-contained fills) -->
      <circle cx="29.5" cy="39" r="12.4" fill="#1D4ED8" stroke="#38BDF8" stroke-width="1.8" />
      <circle cx="29" cy="38.2" r="9.6" fill="#EC4899" opacity="0.82" />
      <circle cx="27.2" cy="36.2" r="6.4" fill="#7DD3FC" opacity="0.78" />
      <circle cx="26.1" cy="35" r="3.4" fill="#FFFFFF" opacity="0.86" />
      <!-- Inner glass highlight to make it unmistakably a ball -->
      <ellipse cx="25.2" cy="33.8" rx="4.2" ry="2.2" transform="rotate(-28 25.2 33.8)" fill="#FFFFFF" opacity="0.88" />
      <circle cx="21.8" cy="37.8" r="1.2" fill="#FFFFFF" opacity="0.7" />

      <!-- Dragon ribcage bars & gripping claws overlapping the ball edges (shows ball is INSIDE the dragon) -->
      <path d="M14.2 33.5 Q18.4 35.5 20.6 39.2" fill="none" stroke="#09090B" stroke-width="3.6" stroke-linecap="round" />
      <path d="M14.2 33.5 Q18.4 35.5 20.6 39.2" fill="none" stroke="#71717A" stroke-width="1.15" stroke-linecap="round" />
      <path d="M15.8 43.2 Q20.4 44.2 22.8 47.2" fill="none" stroke="#09090B" stroke-width="3.6" stroke-linecap="round" />
      <path d="M15.8 43.2 Q20.4 44.2 22.8 47.2" fill="none" stroke="#71717A" stroke-width="1.15" stroke-linecap="round" />
      <path d="M44.2 33.5 Q40 35.5 37.8 39.2" fill="none" stroke="#09090B" stroke-width="3.6" stroke-linecap="round" />
      <path d="M44.2 33.5 Q40 35.5 37.8 39.2" fill="none" stroke="#71717A" stroke-width="1.15" stroke-linecap="round" />
      <path d="M43 43.2 Q38.4 44.2 36.2 47.2" fill="none" stroke="#09090B" stroke-width="3.6" stroke-linecap="round" />
      <path d="M43 43.2 Q38.4 44.2 36.2 47.2" fill="none" stroke="#71717A" stroke-width="1.15" stroke-linecap="round" />
      <!-- Bottom belly rim gripping the bottom of the ball -->
      <path d="M17.2 48.2 Q29.5 55.6 41.8 48.2" fill="none" stroke="#09090B" stroke-width="4.6" stroke-linecap="round" />
      <path d="M17.2 48.2 Q29.5 55.6 41.8 48.2" fill="none" stroke="#52525B" stroke-width="1.25" stroke-linecap="round" />

      <!-- Foreclaw talons clutching the left edge of the ball -->
      <path d="M14.2 37.2 L17.6 40.8 M16.4 35.8 L19.4 39.5 M18.6 35.1 L21 38.2" fill="none" stroke="#94A3B8" stroke-width="1.35" stroke-linecap="round" />

      <!-- Smooth dark neck connecting head seamlessly into upper torso -->
      <path d="M19 20 C24 19 30 20 34 25 L26 27 C22 26 18 25 16 23 Z" fill="#09090B" stroke="#3F3F46" stroke-width="1.2" stroke-linejoin="round" />

      <!-- Swept-back horns (left-facing dragon profile) -->
      <polygon points="23.5,14 33,4 27.5,16.5" fill="#09090B" stroke="#52525B" stroke-width="1.3" stroke-linejoin="round" />
      <polygon points="20.5,15.5 27,7.5 24,17.5" fill="#09090B" stroke="#3F3F46" stroke-width="1.1" stroke-linejoin="round" />

      <!-- Distinct LEFT-FACING dragon head & open roaring jaw -->
      <path d="M27.5 13.5 C22 10 15 11 10 15 L4 18.5 Q7 21 12 20.5 L18 19.5 L12 22.8 L6 23.2 Q10 26.5 18 25.5 C23.5 24.8 27.5 22 29.5 18 Z" fill="#09090B" stroke="#52525B" stroke-width="1.6" stroke-linejoin="round" />
      <!-- Upper & lower tiny fangs pointing inside mouth -->
      <polygon points="8.5,20.2 9.8,22.2 11,20.1" fill="#F8FAFC" />
      <polygon points="9.5,24.8 10.6,23.1 11.7,24.9" fill="#F8FAFC" />
      <!-- Inner mouth glow -->
      <path d="M10 21.8 L16 20.6 L13.5 23.3 Z" fill="#EC4899" opacity="0.78" />
      <!-- Nostril smoke puff mark -->
      <circle cx="8.2" cy="17.6" r="0.9" fill="#71717A" />
      <!-- Fierce glowing eye looking LEFT -->
      <polygon points="15.5,15.2 21,14 20.2,17.3 16.5,17" fill="#EF4444" stroke="#000000" stroke-width="0.6" />
      <circle cx="17.6" cy="15.9" r="0.95" fill="#FEF08A" />
    </svg>
  `.trim();
}

function createMedicBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#F8FAFC" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#CBD5E1" opacity="0.6" />
      <path d="M16 14 Q32 7 48 14 L46 21 Q32 16 18 21 Z" fill="#EF4444" stroke="#000000" stroke-width="2.4" stroke-linejoin="round" />
      <rect x="27" y="21" width="10" height="26" rx="2" fill="#EF4444" stroke="#991B1B" stroke-width="1.5" />
      <rect x="19" y="29" width="26" height="10" rx="2" fill="#EF4444" stroke="#991B1B" stroke-width="1.5" />
      <ellipse cx="21" cy="15.5" rx="6.5" ry="3" transform="rotate(-24 21 15.5)" fill="#FFFFFF" opacity="0.88" />
    </svg>
  `.trim();
}

function createUpgradedTitanSpongeBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="none" stroke="#EF4444" stroke-width="2.5" opacity="0.7" />
      <circle cx="32" cy="32" r="26" fill="#FACC15" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#B45309" opacity="0.52" />
      <circle cx="22" cy="24" r="4.4" fill="#92400E" opacity="0.6" />
      <circle cx="42" cy="23" r="3.8" fill="#92400E" opacity="0.6" />
      <circle cx="33" cy="39" r="5" fill="#92400E" opacity="0.6" />
      <circle cx="19" cy="40" r="3.2" fill="#92400E" opacity="0.55" />
      <path d="M21 11 L26 4 L32 10 L38 4 L43 11 Z" fill="#EF4444" stroke="#000000" stroke-width="2.4" stroke-linejoin="round" />
      <ellipse cx="21" cy="16.5" rx="7" ry="3.2" transform="rotate(-24 21 16.5)" fill="#FEF9C3" opacity="0.9" />
    </svg>
  `.trim();
}

function createUpgradedTitanRubberBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="none" stroke="#F97316" stroke-width="2.6" opacity="0.8" />
      <circle cx="32" cy="32" r="26" fill="#DC2626" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#7F1D1D" opacity="0.65" />
      <path d="M10 25 Q32 36 54 25" fill="none" stroke="#FEF08A" stroke-width="4.5" stroke-linecap="round" />
      <path d="M12 40 Q32 29 52 40" fill="none" stroke="#FCA5A5" stroke-width="2.8" stroke-linecap="round" opacity="0.85" />
      <polygon points="32,12 36,24 47,20 39,30 48,38 35,36 32,48 29,36 16,38 25,30 17,20 28,24" fill="#FDE047" stroke="#000000" stroke-width="1.4" opacity="0.32" />
      <ellipse cx="21" cy="15.5" rx="7" ry="3.5" transform="rotate(-25 21 15.5)" fill="#FFFFFF" opacity="0.86" />
    </svg>
  `.trim();
}

function createUpgradedTitanPlasticBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="none" stroke="#38BDF8" stroke-width="2.5" opacity="0.8" />
      <circle cx="32" cy="32" r="26" fill="#0EA5E9" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#0369A1" opacity="0.6" />
      <polygon points="32,14 48,24 48,40 32,50 16,40 16,24" fill="#E0F2FE" fill-opacity="0.35" stroke="#FFFFFF" stroke-width="2.4" stroke-linejoin="round" />
      <circle cx="32" cy="32" r="8" fill="#EF4444" stroke="#000000" stroke-width="2" />
      <ellipse cx="21" cy="15.5" rx="7.5" ry="3.6" transform="rotate(-26 21 15.5)" fill="#FFFFFF" opacity="0.92" />
    </svg>
  `.trim();
}

function createUpgradedTitanMedicBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="none" stroke="#EF4444" stroke-width="2.8" opacity="0.85" />
      <circle cx="32" cy="32" r="26" fill="#FFFFFF" stroke="#000000" stroke-width="4" />
      <path d="M10 38 A24 24 0 0 0 54 38 A26 22 0 0 1 10 38 Z" fill="#CBD5E1" opacity="0.58" />
      <rect x="17" y="19" width="30" height="28" rx="6" fill="#FEE2E2" stroke="#991B1B" stroke-width="2.6" />
      <rect x="27" y="23" width="10" height="20" rx="2" fill="#EF4444" />
      <rect x="22" y="28" width="20" height="10" rx="2" fill="#EF4444" />
      <path d="M23 19 L23 14 Q32 10 41 14 L41 19" fill="none" stroke="#000000" stroke-width="3" stroke-linecap="round" />
      <ellipse cx="21" cy="14.5" rx="5.5" ry="2.4" transform="rotate(-24 21 14.5)" fill="#FFFFFF" opacity="0.9" />
    </svg>
  `.trim();
}

function createEliteSpongeBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg elite-sponge-svg" aria-hidden="true">
      <!-- Boss fiery outer aura -->
      <circle cx="32" cy="34" r="29" fill="#EF4444" opacity="0.28" />
      <circle cx="32" cy="34" r="25" fill="#F97316" opacity="0.32" />
      <!-- Boss flame crown -->
      <polygon points="15,17 21,4 28,13 32,2 36,13 43,4 49,17 44,21 20,21" fill="#F97316" stroke="#000000" stroke-width="2.8" stroke-linejoin="round" />
      <polygon points="22,15 26,8 32,14 38,8 42,15" fill="#FEF08A" opacity="0.82" />
      <!-- Crimson-gold elite sponge body -->
      <circle cx="32" cy="36" r="24" fill="#F59E0B" stroke="#000000" stroke-width="4" />
      <path d="M10 41 A23 23 0 0 0 54 41 A24 20 0 0 1 10 41 Z" fill="#B91C1C" opacity="0.68" />
      <ellipse cx="27" cy="27" rx="14" ry="10" fill="#FDE047" opacity="0.58" />
      <!-- Sponge pores (darker amber/red) -->
      <circle cx="19" cy="34" r="3.4" fill="#991B1B" opacity="0.55" />
      <circle cx="45" cy="31" r="2.8" fill="#991B1B" opacity="0.55" />
      <circle cx="23" cy="48" r="2.8" fill="#7F1D1D" opacity="0.55" />
      <circle cx="41" cy="46" r="3.5" fill="#7F1D1D" opacity="0.55" />
      <!-- Fierce boss eyes -->
      <polygon points="18,30 29,34 20,38" fill="#09090B" stroke="#FEF08A" stroke-width="1.4" stroke-linejoin="round" />
      <polygon points="46,30 35,34 44,38" fill="#09090B" stroke="#FEF08A" stroke-width="1.4" stroke-linejoin="round" />
      <circle cx="23.5" cy="34.5" r="2" fill="#EF4444" />
      <circle cx="40.5" cy="34.5" r="2" fill="#EF4444" />
      <!-- Scarred grin -->
      <path d="M23 45 Q32 51 41 45" fill="none" stroke="#450A0A" stroke-width="3" stroke-linecap="round" />
      <path d="M26 46 L27 48.5 M32 48 L32 50 M38 46 L37 48.5" stroke="#FEF08A" stroke-width="1.6" stroke-linecap="round" />
      <!-- Specular highlight -->
      <ellipse cx="21" cy="21" rx="6" ry="2.8" transform="rotate(-24 21 21)" fill="#FFFFFF" opacity="0.82" />
    </svg>
  `.trim();
}

function createLilEliteSpongeBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg lil-elite-sponge-svg" aria-hidden="true">
      <!-- Mini fiery rim -->
      <circle cx="32" cy="35" r="26" fill="#F97316" opacity="0.24" />
      <!-- Mini boss crown -->
      <polygon points="20,18 25,7 32,14 39,7 44,18 40,21 24,21" fill="#FB923C" stroke="#000000" stroke-width="2.6" stroke-linejoin="round" />
      <polygon points="25,17 28,11 32,15 36,11 39,17" fill="#FEF08A" opacity="0.85" />
      <!-- Body -->
      <circle cx="32" cy="36" r="21" fill="#FACC15" stroke="#000000" stroke-width="3.8" />
      <path d="M13 40 A20 20 0 0 0 51 40 A21 17 0 0 1 13 40 Z" fill="#EA580C" opacity="0.62" />
      <ellipse cx="27" cy="27" rx="12" ry="8.5" fill="#FEF9C3" opacity="0.56" />
      <!-- Pores -->
      <circle cx="20" cy="40" r="2.8" fill="#B91C1C" opacity="0.48" />
      <circle cx="44" cy="39" r="2.6" fill="#B91C1C" opacity="0.48" />
      <circle cx="34" cy="48" r="2.4" fill="#9A3412" opacity="0.48" />
      <!-- Cute fierce eyes -->
      <circle cx="24" cy="34" r="3.6" fill="#09090B" />
      <circle cx="24.8" cy="33.2" r="1.4" fill="#F97316" />
      <circle cx="40" cy="34" r="3.6" fill="#09090B" />
      <circle cx="39.2" cy="33.2" r="1.4" fill="#F97316" />
      <path d="M27 42 Q32 46 37 42" fill="none" stroke="#7C2D12" stroke-width="2.6" stroke-linecap="round" />
      <ellipse cx="22" cy="23" rx="5.2" ry="2.4" transform="rotate(-24 22 23)" fill="#FFFFFF" opacity="0.86" />
    </svg>
  `.trim();
}

function createMochiBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <ellipse cx="32" cy="46" rx="22" ry="7" fill="#DC2626" stroke="#000000" stroke-width="3" />
      <rect x="13" y="42" width="38" height="14" rx="4" fill="#B91C1C" stroke="#000000" stroke-width="3" />
      <path d="M12 40 C12 20 52 20 52 40 C52 46 12 46 12 40 Z" fill="#FFFDF7" stroke="#000000" stroke-width="3.6" />
      <ellipse cx="32" cy="25" rx="12" ry="8" fill="#FFFFFF" stroke="#000000" stroke-width="3" />
      <circle cx="32" cy="14" r="6" fill="#F97316" stroke="#000000" stroke-width="2.6" />
      <path d="M32 8 Q35 4 38 7" fill="none" stroke="#16A34A" stroke-width="2.8" stroke-linecap="round" />
      <circle cx="25" cy="36" r="2.6" fill="#18181B" />
      <circle cx="39" cy="36" r="2.6" fill="#18181B" />
      <path d="M29 40 Q32 43 35 40" fill="none" stroke="#991B1B" stroke-width="2" stroke-linecap="round" />
    </svg>
  `.trim();
}

function createKakizomeBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="10" y="9" width="38" height="46" rx="4" fill="#FEFCE8" stroke="#000000" stroke-width="3.5" />
      <rect x="8" y="6" width="42" height="5" rx="2" fill="#92400E" stroke="#000000" stroke-width="2" />
      <rect x="8" y="53" width="42" height="5" rx="2" fill="#92400E" stroke="#000000" stroke-width="2" />
      <circle cx="29" cy="32" r="16" fill="#FFFFFF" stroke="#000000" stroke-width="3.2" />
      <path d="M21 24 Q29 21 37 25 M29 19 L29 42 M20 34 Q29 31 38 35" fill="none" stroke="#09090B" stroke-width="2.8" stroke-linecap="round" />
      <rect x="44" y="16" width="6" height="32" rx="3" fill="#B45309" stroke="#000000" stroke-width="2.2" transform="rotate(14 47 32)" />
      <path d="M40 46 L46 47 L41 55 Z" fill="#0F172A" stroke="#000000" stroke-width="1.6" />
      <circle cx="23" cy="29" r="2.2" fill="#09090B" />
      <circle cx="35" cy="29" r="2.2" fill="#09090B" />
    </svg>
  `.trim();
}

function createShrineBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="14" y="20" width="7" height="36" rx="2" fill="#B91C1C" stroke="#000000" stroke-width="2.6" />
      <rect x="43" y="20" width="7" height="36" rx="2" fill="#B91C1C" stroke="#000000" stroke-width="2.6" />
      <path d="M6 12 Q32 18 58 12 L56 19 Q32 24 8 19 Z" fill="#DC2626" stroke="#000000" stroke-width="2.8" stroke-linejoin="round" />
      <rect x="10" y="25" width="44" height="6" rx="2" fill="#EF4444" stroke="#000000" stroke-width="2.4" />
      <rect x="29" y="17" width="6" height="11" fill="#18181B" stroke="#FACC15" stroke-width="1.6" />
      <circle cx="32" cy="40" r="16" fill="#FEE2E2" stroke="#000000" stroke-width="3.4" />
      <circle cx="32" cy="40" r="11" fill="none" stroke="#DC2626" stroke-width="2.2" opacity="0.6" />
      <circle cx="26" cy="39" r="2.4" fill="#18181B" />
      <circle cx="38" cy="39" r="2.4" fill="#18181B" />
      <path d="M28 45 Q32 48 36 45" fill="none" stroke="#991B1B" stroke-width="2.2" stroke-linecap="round" />
    </svg>
  `.trim();
}

function createOtoshidamaBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="11" y="7" width="42" height="50" rx="6" fill="#DC2626" stroke="#000000" stroke-width="3.5" />
      <rect x="11" y="7" width="42" height="14" rx="5" fill="#991B1B" stroke="#000000" stroke-width="2.8" />
      <line x1="11" y1="30" x2="53" y2="30" stroke="#FACC15" stroke-width="4" />
      <line x1="32" y1="21" x2="32" y2="57" stroke="#FACC15" stroke-width="4" />
      <circle cx="32" cy="30" r="13" fill="#FACC15" stroke="#000000" stroke-width="3.2" />
      <circle cx="32" cy="30" r="8.5" fill="#FEF08A" stroke="#B45309" stroke-width="1.6" />
      <text x="32" y="35" text-anchor="middle" fill="#991B1B" font-size="13" font-weight="900">福</text>
      <circle cx="24" cy="48" r="2.5" fill="#FEF08A" />
      <circle cx="40" cy="48" r="2.5" fill="#FEF08A" />
    </svg>
  `.trim();
}

function createOsechiBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <rect x="8" y="40" width="48" height="15" rx="4" fill="#18181B" stroke="#000000" stroke-width="3.2" />
      <rect x="12" y="43" width="40" height="9" rx="2" fill="#991B1B" />
      <rect x="8" y="25" width="48" height="15" rx="4" fill="#18181B" stroke="#000000" stroke-width="3.2" />
      <rect x="12" y="28" width="40" height="9" rx="2" fill="#B45309" />
      <rect x="8" y="10" width="48" height="15" rx="4" fill="#18181B" stroke="#000000" stroke-width="3.2" />
      <rect x="12" y="13" width="12" height="9" rx="2" fill="#EF4444" />
      <rect x="26" y="13" width="12" height="9" rx="2" fill="#FACC15" />
      <rect x="40" y="13" width="12" height="9" rx="2" fill="#22C55E" />
      <circle cx="22" cy="32.5" r="3" fill="#FEF08A" />
      <circle cx="32" cy="32.5" r="3" fill="#F43F5E" />
      <circle cx="42" cy="32.5" r="3" fill="#FEF08A" />
      <text x="32" y="51" text-anchor="middle" fill="#FEF08A" font-size="9.5" font-weight="900">和</text>
      <rect x="10" y="10" width="44" height="45" rx="4" fill="none" stroke="#FACC15" stroke-width="1.6" opacity="0.65" />
    </svg>
  `.trim();
}

function createHatsuhinodeBallSvg() {
  return `
    <svg viewBox="0 0 64 64" class="ball-vector-svg" aria-hidden="true">
      <circle cx="32" cy="32" r="27" fill="#DC2626" stroke="#000000" stroke-width="3.8" />
      <circle cx="32" cy="30" r="22" fill="#F97316" opacity="0.92" />
      <circle cx="32" cy="29" r="16.5" fill="#FACC15" opacity="0.85" />
      <g stroke="#FEF08A" stroke-width="2.4" stroke-linecap="round" opacity="0.9">
        <line x1="32" y1="6" x2="32" y2="12" />
        <line x1="15" y1="12" x2="19" y2="17" />
        <line x1="49" y1="12" x2="45" y2="17" />
        <line x1="8" y1="27" x2="14" y2="29" />
        <line x1="56" y1="27" x2="50" y2="29" />
      </g>
      <circle cx="32" cy="30" r="12" fill="#FEF08A" stroke="#DC2626" stroke-width="2.2" />
      <polygon points="8,49 25,28 39,28 56,49" fill="#1E293B" stroke="#000000" stroke-width="2.6" stroke-linejoin="round" />
      <polygon points="22,31 25,28 39,28 42,31 36,34 32,31 28,34" fill="#F8FAFC" />
      <path d="M12 49 Q32 45 52 49 L47 55 Q32 59 17 55 Z" fill="#0F172A" opacity="0.82" />
      <circle cx="27" cy="29" r="2" fill="#991B1B" />
      <circle cx="37" cy="29" r="2" fill="#991B1B" />
    </svg>
  `.trim();
}


