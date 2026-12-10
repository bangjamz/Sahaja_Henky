// Aset visual khas SAHAJA v0.2 (Arah C: Hybrid Neo-Playful).
// Ikon duotone terinspirasi Phosphor Duotone (MIT), aset ilustrasi kustom lokal,
// bebas emoji sistem, bebas pelacak eksternal, mendukung Light dan Dark Mode.

window.SAHAJA_ASSETS = {
  logoSemanggi(size = 36) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="sg-bg" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#006766"/>
          <stop offset="100%" stop-color="#0E9594"/>
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="18" fill="url(#sg-bg)"/>
      <circle cx="32" cy="20.5" r="10" stroke="#7AE5E4" stroke-width="5" fill="rgba(227,244,244,0.22)"/>
      <circle cx="20.5" cy="40.5" r="10" stroke="#60A5FA" stroke-width="5" fill="rgba(231,239,252,0.22)"/>
      <circle cx="43.5" cy="40.5" r="10" stroke="#F5B841" stroke-width="5" fill="rgba(254,246,224,0.22)"/>
      <circle cx="32" cy="33" r="3.5" fill="#FFFFFF"/>
    </svg>`;
  },

  // Ikon duotone kustom bergaya Phosphor Duotone (2 lapisan: fill lembut 22% + stroke tegas).
  icon(name, size = 22) {
    const map = {
      home: `<path d="M4 11.5L12 4.5L20 11.5V19.5C20 20.1 19.6 20.5 19 20.5H5C4.4 20.5 4 20.1 4 19.5V11.5Z" fill="currentColor" fill-opacity="0.18"/><path d="M4 11.5L12 4.5L20 11.5V19.5C20 20.1 19.6 20.5 19 20.5H5C4.4 20.5 4 20.1 4 19.5V11.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9.5 20.5V14.5H14.5V20.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
      map: `<path d="M3.5 6.5L9 4.5L15 6.5L20.5 4.5V17.5L15 19.5L9 17.5L3.5 19.5V6.5Z" fill="currentColor" fill-opacity="0.16"/><path d="M3.5 6.5L9 4.5L15 6.5L20.5 4.5V17.5L15 19.5L9 17.5L3.5 19.5V6.5Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9 4.5V17.5M15 6.5V19.5" stroke="currentColor" stroke-width="2"/>`,
      forum: `<path d="M4 6.5C4 5.4 4.9 4.5 6 4.5H18C19.1 4.5 20 5.4 20 6.5V14.5C20 15.6 19.1 16.5 18 16.5H10L5.5 20V16.5H6C4.9 16.5 4 15.6 4 14.5V6.5Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><circle cx="9" cy="10.5" r="1.2" fill="currentColor"/><circle cx="12" cy="10.5" r="1.2" fill="currentColor"/><circle cx="15" cy="10.5" r="1.2" fill="currentColor"/>`,
      user: `<circle cx="12" cy="8.5" r="4" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2"/><path d="M4.5 19.5C5.6 16.4 8.5 14.5 12 14.5C15.5 14.5 18.4 16.4 19.5 19.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
      sun: `<circle cx="12" cy="12" r="4.5" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2"/><path d="M12 2.5V5M12 19V21.5M2.5 12H5M19 12H21.5M5.3 5.3L7.1 7.1M16.9 16.9L18.7 18.7M18.7 5.3L16.9 7.1M7.1 16.9L5.3 18.7" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
      moon: `<path d="M19.5 14.8A7.5 7.5 0 0 1 9.2 4.5A7.5 7.5 0 1 0 19.5 14.8Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`,
      shield: `<path d="M12 3L19 6V11.5C19 16.2 15.9 19.7 12 21C8.1 19.7 5 16.2 5 11.5V6L12 3Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M9.2 12.2L11.2 14.2L15.2 9.8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>`,
      sparkle: `<path d="M12 3L14.2 9.2L20.5 11.5L14.2 13.8L12 20L9.8 13.8L3.5 11.5L9.8 9.2L12 3Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`,
      heart: `<path d="M12 20S4.5 15.2 4.5 9.6C4.5 6.9 6.6 5 9.1 5C10.6 5 11.5 5.8 12 6.7C12.5 5.8 13.4 5 14.9 5C17.4 5 19.5 6.9 19.5 9.6C19.5 15.2 12 20 12 20Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`,
      wind: `<path d="M3 9H15.5C17.2 9 18.5 7.7 18.5 6C18.5 4.3 17.2 3 15.5 3C14 3 12.8 4 12.6 5.4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M3 13H19C20.4 13 21.5 14.1 21.5 15.5C21.5 16.9 20.4 18 19 18C17.7 18 16.7 17.1 16.5 15.9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M3 17H11.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
      check: `<circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2"/><path d="M8.5 12.2L10.8 14.5L15.8 9.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>`,
      lock: `<rect x="5" y="10.5" width="14" height="9.5" rx="3" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2"/><path d="M8 10.5V7.5C8 5.3 9.8 3.5 12 3.5C14.2 3.5 16 5.3 16 7.5V10.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
      book: `<path d="M4.5 6C4.5 4.9 5.4 4 6.5 4H12V19H6.5C5.4 19 4.5 19.6 4.5 20.5V6Z" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M19.5 6C19.5 4.9 18.6 4 17.5 4H12V19H17.5C18.6 19 19.5 19.6 19.5 20.5V6Z" fill="currentColor" fill-opacity="0.1" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>`,
      trophy: `<path d="M7 4.5H17V10.5C17 13.3 14.8 15.5 12 15.5C9.2 15.5 7 13.3 7 10.5V4.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="2"/><path d="M7 6.5H4.5V9C4.5 10.7 5.6 12 7 12M17 6.5H19.5V9C19.5 10.7 18.4 12 17 12M12 15.5V19.5M8.5 19.5H15.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`,
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" aria-hidden="true">${map[name] || map.sparkle}</svg>`;
  },

  // Duo Maskot SAHAJA: Saja (remaja laki-laki) dan Haja (remaja perempuan berhijab).
  maskotImg(size = 86, extraClass = '', char = 'saja') {
    const file = char === 'haja' ? 'maskot-haja.png' : 'maskot-saja.png';
    const alt = char === 'haja' ? 'Maskot Haja (remaja berhijab)' : 'Maskot Saja';
    return `<img src="./assets/${file}" alt="${alt}" width="${size}" height="${size}" class="${extraClass}" style="width:${size}px;height:${size}px;object-fit:cover;border-radius:24px;border:3px solid rgba(255,255,255,0.88);box-shadow:0 8px 20px rgba(0,103,102,0.22);" onerror="this.outerHTML=window.SAHAJA_ASSETS.maskotSaja('melambai', ${size})"/>`;
  },

  duoMaskotImg(size = 86) {
    return `<div style="display:inline-flex;align-items:center;gap:10px;">
      ${this.maskotImg(size, '', 'saja')}
      ${this.maskotImg(size, '', 'haja')}
    </div>`;
  },

  // Fallback SVG maskot Saja (juga dipakai di index.html dan ekspresi ringan).
  maskotSaja(mood = 'melambai', size = 86) {
    const ekspresi = {
      melambai: `<circle cx="40" cy="44" r="3.2" fill="#1F2933"/><circle cx="56" cy="44" r="3.2" fill="#1F2933"/><path d="M41 53 C45 58, 51 58, 55 53" stroke="#1F2933" stroke-width="2.8" stroke-linecap="round" fill="none"/>`,
      berpikir: `<circle cx="40" cy="44" r="3.2" fill="#1F2933"/><circle cx="56" cy="44" r="3.2" fill="#1F2933"/><path d="M43 54 H53" stroke="#1F2933" stroke-width="2.8" stroke-linecap="round"/>`,
      merayakan: `<path d="M36 44 Q40 39 44 44" stroke="#1F2933" stroke-width="2.8" stroke-linecap="round" fill="none"/><path d="M52 44 Q56 39 60 44" stroke="#1F2933" stroke-width="2.8" stroke-linecap="round" fill="none"/><path d="M40 52 C44 60, 52 60, 56 52 Z" fill="#F5B841" stroke="#1F2933" stroke-width="2"/>`,
      tenang: `<path d="M36 45 Q40 49 44 45" stroke="#1F2933" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M52 45 Q56 49 60 45" stroke="#1F2933" stroke-width="2.6" stroke-linecap="round" fill="none"/><path d="M43 54 Q48 57 53 54" stroke="#1F2933" stroke-width="2.5" stroke-linecap="round" fill="none"/>`,
    }[mood] || '';

    return `<svg width="${size}" height="${size}" viewBox="0 0 96 96" fill="none" aria-hidden="true">
      <circle cx="48" cy="48" r="44" fill="#E3F4F4"/>
      <path d="M22 82 C24 66, 33 61, 48 61 C63 61, 72 66, 74 82 Z" fill="#0E9594" stroke="#006766" stroke-width="2.5"/>
      <path d="M26 45 C26 24, 35 18, 48 18 C61 18, 70 24, 70 45 C70 57, 61 64, 48 64 C35 64, 26 57, 26 45 Z" fill="#006766"/>
      <circle cx="48" cy="46" r="19" fill="#FFE4C9"/>
      <path d="M30 41 C31 28, 39 24, 49 24 C59 24, 66 29, 67 41 C61 36, 55 34, 48 34 C41 34, 35 37, 30 41 Z" fill="#1F2933"/>
      ${ekspresi}
    </svg>`;
  },

  // 8 Avatar Stiker Pesisir Jawa bergaya modern sticker-badge (bukan manusia, sesuai D14).
  avatars: [
    { id: 'av-kancil', label: 'Kancil', bg: '#CCFBF1', border: '#0E9594', svg: '<circle cx="24" cy="26" r="12" fill="#F59E0B"/><path d="M16 16 L12 8 L20 14 Z M32 16 L36 8 L28 14 Z" fill="#D97706"/><circle cx="20" cy="25" r="2.2" fill="#1F2933"/><circle cx="28" cy="25" r="2.2" fill="#1F2933"/><ellipse cx="24" cy="29.5" rx="3" ry="2" fill="#1F2933"/>' },
    { id: 'av-penyu', label: 'Penyu', bg: '#DBEAFE', border: '#2D6CDF', svg: '<ellipse cx="24" cy="26" rx="12" ry="10" fill="#0E9594"/><path d="M18 23 L24 19 L30 23 L28 30 L20 30 Z" fill="#5EEAD4"/><circle cx="24" cy="13.5" r="5" fill="#2FBF71"/><circle cx="13" cy="22" r="3.6" fill="#2FBF71"/><circle cx="35" cy="22" r="3.6" fill="#2FBF71"/><circle cx="22.3" cy="12.8" r="1.2" fill="#1F2933"/><circle cx="25.7" cy="12.8" r="1.2" fill="#1F2933"/>' },
    { id: 'av-jalak', label: 'Jalak', bg: '#FEF3C7', border: '#F5B841', svg: '<circle cx="24" cy="24" r="11.5" fill="#2D6CDF"/><path d="M32 22 L41 25 L32 28 Z" fill="#F5B841"/><circle cx="27" cy="21.5" r="2.4" fill="#FFFFFF"/><circle cx="27.6" cy="21.5" r="1.2" fill="#1F2933"/><path d="M14 25 C17 22, 21 22, 22 27" stroke="#93C5FD" stroke-width="2.8" stroke-linecap="round"/>' },
    { id: 'av-perahu', label: 'Perahu', bg: '#E0F2FE', border: '#0284C7', svg: '<path d="M10 30 H38 L33 37 H15 Z" fill="#006766"/><path d="M24 10 L36 28 H24 Z" fill="#F5B841"/><path d="M22 14 L12 28 H22 Z" fill="#2D6CDF"/>' },
    { id: 'av-bintang', label: 'Bintang', bg: '#FEF9C3', border: '#E8871E', svg: '<polygon points="24,8 28.5,18.5 40,19.8 31.2,27.2 33.8,38.5 24,32.5 14.2,38.5 16.8,27.2 8,19.8 19.5,18.5" fill="#F5B841" stroke="#B45309" stroke-width="2" stroke-linejoin="round"/><circle cx="21" cy="23" r="1.4" fill="#1F2933"/><circle cx="27" cy="23" r="1.4" fill="#1F2933"/>' },
    { id: 'av-melati', label: 'Melati', bg: '#DCFCE7', border: '#2FBF71', svg: '<circle cx="24" cy="15.5" r="6" fill="#FFFFFF" stroke="#0E9594" stroke-width="2"/><circle cx="32.5" cy="24" r="6" fill="#FFFFFF" stroke="#0E9594" stroke-width="2"/><circle cx="24" cy="32.5" r="6" fill="#FFFFFF" stroke="#0E9594" stroke-width="2"/><circle cx="15.5" cy="24" r="6" fill="#FFFFFF" stroke="#0E9594" stroke-width="2"/><circle cx="24" cy="24" r="4.8" fill="#F5B841"/>' },
    { id: 'av-ombak', label: 'Ombak', bg: '#DBEAFE', border: '#2D6CDF', svg: '<path d="M8 29 C13 17, 22 17, 24 25 C26 18, 34 18, 40 28 C35 36, 14 36, 8 29 Z" fill="#0E9594"/><path d="M14 23 C17 18, 23 18, 24 22" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round"/>' },
    { id: 'av-layang', label: 'Layangan', bg: '#FFEDD5', border: '#E8871E', svg: '<polygon points="24,8 37,21 24,35 11,21" fill="#2D6CDF" stroke="#1E4EAD" stroke-width="2"/><polygon points="24,8 37,21 24,21" fill="#F5B841"/><path d="M24 35 Q28 39 22 43" stroke="#E8871E" stroke-width="2.2" fill="none" stroke-linecap="round"/>' },
  ],

  avatarHtml(id, size = 44) {
    const a = this.avatars.find((x) => x.id === id) || this.avatars[0];
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="${a.bg}" stroke="${a.border}" stroke-width="2.6"/>
      ${a.svg}
    </svg>`;
  },

  // 5 Gelembung Emosi bergaya How We Feel (ekspresif, color-blocked, bukan kotak polos).
  emotionBubbles: [
    { level: 5, label: 'Lagi Semangat', short: 'Senang', grad: 'linear-gradient(135deg, #2FBF71 0%, #10B981 100%)', text: '#FFFFFF', desc: 'Energi positif dan siap belajar!' },
    { level: 4, label: 'Tenang dan Baik', short: 'Baik', grad: 'linear-gradient(135deg, #0E9594 0%, #06B6D4 100%)', text: '#FFFFFF', desc: 'Santai, fokus, dan nyaman.' },
    { level: 3, label: 'Biasa Aja', short: 'Biasa', grad: 'linear-gradient(135deg, #2D6CDF 0%, #60A5FA 100%)', text: '#FFFFFF', desc: 'Netral, tidak ada yang bikin pusing.' },
    { level: 2, label: 'Agak Lelah', short: 'Kurang enak', grad: 'linear-gradient(135deg, #F5B841 0%, #FBBF24 100%)', text: '#1F2933', desc: 'Butuh jeda sebentar atau tarik napas.' },
    { level: 1, label: 'Lagi Berat', short: 'Berat', grad: 'linear-gradient(135deg, #E8871E 0%, #F97316 100%)', text: '#FFFFFF', desc: 'Tidak apa-apa. Kamu bisa cerita ke Guru BK.' },
  ],
};
