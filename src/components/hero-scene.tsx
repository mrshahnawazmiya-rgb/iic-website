const STAR = 'M0-20C2-3 3-2 20 0 3 2 2 3 0 20-2 3-3 2-20 0-3-2-2-3 0-20z';
const s = (v: string, o?: number) => ({ stopColor: `var(${v})`, ...(o === undefined ? {} : { stopOpacity: o }) });

/** Original illustration: a porcelain cup lying on mint dunes, glowing from inside, with code symbols floating out. */
export function HeroScene() {
  return (
    <svg className="scene" viewBox="0 120 1200 400" preserveAspectRatio="xMidYMid slice" role="img"
      aria-label="A porcelain cup lying on mint sand dunes, glowing from inside, with code symbols floating out">
      <defs>
        <radialGradient id="halo" cx=".5" cy=".5" r=".5"><stop offset="0" style={s('--glow', .75)} /><stop offset=".5" style={s('--mint', .35)} /><stop offset="1" style={s('--mint', 0)} /></radialGradient>
        <linearGradient id="dB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={s('--sand1')} /><stop offset="1" style={s('--sand2')} /></linearGradient>
        <linearGradient id="dF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={s('--sand2')} /><stop offset="1" style={s('--sand3')} /></linearGradient>
        <linearGradient id="cupG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style={s('--cup1')} /><stop offset=".5" style={s('--cup2')} /><stop offset="1" style={s('--cup3')} /></linearGradient>
        <radialGradient id="mouth" cx=".38" cy=".5" r=".7"><stop offset="0" stopColor="#f6fffb" /><stop offset=".45" style={s('--glow')} /><stop offset="1" style={s('--emerald')} /></radialGradient>
        <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0"><stop offset="0" style={s('--glow', .55)} /><stop offset="1" style={s('--glow', 0)} /></linearGradient>
        <filter id="soft" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="12" /></filter>
        <filter id="soft4"><feGaussianBlur stdDeviation="4" /></filter>
      </defs>
      <ellipse cx="770" cy="300" rx="330" ry="240" fill="url(#halo)" />
      <path d="M0 360C190 318 380 332 560 352S930 300 1200 336V520H0Z" fill="url(#dB)" />
      <path d="M780 236L1200 330V470L780 430Z" fill="url(#beam)" filter="url(#soft)" />
      <ellipse cx="610" cy="440" rx="240" ry="20" style={{ fill: 'var(--forest)' }} opacity=".13" filter="url(#soft)" />
      <ellipse cx="930" cy="446" rx="250" ry="30" style={{ fill: 'var(--glow)' }} opacity=".35" filter="url(#soft)" />
      <path d="M555 262C540 180 650 160 690 226" fill="none" style={{ stroke: 'var(--cup3)' }} strokeWidth="26" strokeLinecap="round" />
      <path d="M555 262C540 180 650 160 690 226" fill="none" style={{ stroke: 'var(--cup1)' }} strokeWidth="16" strokeLinecap="round" />
      <path d="M770 212L470 256A54 74 0 0 0 470 404L770 448Z" fill="url(#cupG)" />
      <path d="M486 278L752 236" style={{ stroke: 'var(--cup1)' }} strokeWidth="7" strokeLinecap="round" opacity=".85" />
      <path d="M492 392L752 424" style={{ stroke: 'var(--cup3)' }} strokeWidth="5" strokeLinecap="round" opacity=".35" filter="url(#soft4)" />
      <ellipse cx="770" cy="330" rx="66" ry="118" fill="url(#mouth)" />
      <ellipse cx="770" cy="330" rx="66" ry="118" fill="none" style={{ stroke: 'var(--cup1)' }} strokeWidth="13" />
      <ellipse cx="770" cy="330" rx="59" ry="111" fill="none" style={{ stroke: 'var(--cup3)' }} strokeWidth="1.4" opacity=".7" />
      <text className="glyph" x="860" y="250" fontSize="40">{'{ }'}</text>
      <text className="glyph" x="935" y="318" fontSize="34">;</text>
      <text className="glyph" x="985" y="214" fontSize="30">{'</>'}</text>
      <text className="glyph" x="900" y="170" fontSize="28">λ</text>
      <text className="glyph" x="1055" y="292" fontSize="26">( )</text>
      <text className="glyph" x="1010" y="372" fontSize="22">++</text>
      <path d="M0 432C230 404 430 442 650 452S1010 420 1200 440V520H0Z" fill="url(#dF)" />
      <path className="star" d={STAR} transform="translate(200 190) scale(1.6)" />
      <path className="star d1" d={STAR} transform="translate(1100 180) scale(1.1)" />
      <path className="star d2" d={STAR} transform="translate(330 250) scale(.7)" />
      <path className="star" d={STAR} transform="translate(840 165) scale(.55)" />
    </svg>
  );
}

export function SparkLine() {
  return (
    <p className="spark-line">
      Find the spark…{' '}
      <svg viewBox="-24 -24 48 48" aria-hidden="true">
        <path className="star" d={STAR} />
        <path className="star d1" d={STAR} transform="translate(14 -14) scale(.35)" />
      </svg>
    </p>
  );
}
