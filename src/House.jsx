import { useId } from 'react'

// Drawn house "photos". Real listing photos would replace these in production.
const SKIES = [
  ['#7FB4E6', '#D7E9F7'], // day
  ['#F2A76B', '#FBE3C2'], // golden hour
  ['#8EC0EC', '#E4F0FA'], // bright
  ['#A9B6C4', '#DDE3E9'], // overcast
  ['#22304D', '#6B5A7A'], // dusk
]

function Win({ x, y, w, h, frame = '#F4EFE6', lit, glass = '#2D4560', id }) {
  return (
    <g>
      <rect x={x - 4} y={y - 4} width={w + 8} height={h + 8} fill={frame} rx="2" />
      <rect x={x} y={y} width={w} height={h} fill={lit ? '#F7D488' : `url(#${id}-glass)`} />
      {!lit && <path d={`M${x} ${y + h * 0.55} L${x + w * 0.6} ${y} L${x + w} ${y} L${x + w} ${y + h * 0.15} L${x + w * 0.2} ${y + h} L${x} ${y + h}Z`} fill="#fff" opacity=".10" />}
      <rect x={x + w / 2 - 1.5} y={y} width="3" height={h} fill={frame} />
      <rect x={x} y={y + h / 2 - 1.5} width={w} height="3" fill={frame} />
      <rect x={x - 7} y={y + h + 3} width={w + 14} height="6" fill={frame} rx="1" />
    </g>
  )
}

function Tree({ x, y, s = 1, c = '#4E8A4A', dark }) {
  const k = dark ? '#2B4A33' : c
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x="-7" y="-10" width="14" height="70" fill="#5B4232" />
      <circle cx="0" cy="-60" r="46" fill={k} />
      <circle cx="-34" cy="-30" r="34" fill={k} />
      <circle cx="34" cy="-34" r="36" fill={k} />
      <circle cx="10" cy="-84" r="30" fill={k} opacity=".9" />
      <circle cx="-14" cy="-70" r="22" fill="#fff" opacity=".07" />
    </g>
  )
}

function Shrubs({ x, y, n = 3, dark }) {
  return <g>{Array.from({ length: n }).map((_, i) => <ellipse key={i} cx={x + i * 34} cy={y} rx="24" ry="17" fill={dark ? '#2E4C35' : i % 2 ? '#5E9A52' : '#4C8746'} />)}</g>
}

function Row({ pal, lit, id }) {
  const bricks = [pal.wall, '#7E4234', '#965446', pal.wall2 || '#6F3D31', '#8F503F']
  const out = []
  for (let i = 0; i < 5; i++) {
    const x = -40 + i * 176, main = i === 1 || i === 2, top = main ? 70 : 92
    out.push(<g key={i}>
      <rect x={x} y={top} width="176" height={400 - top} fill={bricks[i]} />
      <rect x={x} y={top} width="176" height={400 - top} fill={`url(#${id}-shade)`} />
      <rect x={x - 3} y={top - 14} width="182" height="18" fill="#EDE5D8" />
      <rect x={x - 3} y={top - 22} width="182" height="8" fill="#D9CFBF" />
      {[0, 1, 2].map(r => [0, 1].map(c => <Win key={r + '' + c} id={id} x={x + 34 + c * 68} y={top + 30 + r * 92} w={40} h={62} lit={lit && (r + c + i) % 3 === 0} />))}
      <rect x={x + 62} y="330" width="48" height="70" fill="#3A2A22" />
      <rect x={x + 66} y="334" width="40" height="22" fill="#9FB4C8" opacity=".5" />
      <rect x={x + 50} y="398" width="72" height="8" fill="#E8E1D6" /><rect x={x + 44} y="406" width="84" height="8" fill="#DCD4C7" />
    </g>)
  }
  return <g>{out}</g>
}

function Ranch({ pal, lit, id }) {
  return <g>
    <path d="M90 250 L400 160 L710 250 Z" fill={pal.roof} />
    <path d="M90 250 L400 160 L710 250 L700 256 L400 172 L100 256Z" fill="#000" opacity=".15" />
    <rect x="120" y="250" width="560" height="150" fill={pal.wall} />
    <rect x="120" y="250" width="560" height="150" fill={`url(#${id}-shade)`} />
    <rect x="120" y="250" width="560" height="10" fill="#000" opacity=".12" />
    <Win id={id} x={160} y={290} w={80} h={56} frame={pal.trim} lit={lit} />
    <Win id={id} x={270} y={290} w={56} h={56} frame={pal.trim} />
    <rect x="370" y="300" width="56" height="100" fill={pal.door} /><circle cx="416" cy="352" r="3" fill="#E8C36B" />
    <rect x="470" y="282" width="190" height="118" fill={pal.trim} /><rect x="478" y="290" width="174" height="110" fill="#CFC8BC" />
    {[0, 1, 2, 3].map(i => <rect key={i} x="478" y={298 + i * 26} width="174" height="2" fill="#B4AC9F" />)}
    <path d="M478 400 L652 400 L700 500 L430 500Z" fill="#BDB8AE" opacity=".8" />
  </g>
}

function Two({ pal, lit, id }) {
  return <g>
    <path d="M150 170 L330 70 L510 170Z" fill={pal.roof} />
    <rect x="160" y="170" width="340" height="230" fill={pal.wall} />
    <rect x="160" y="170" width="340" height="230" fill={`url(#${id}-shade)`} />
    {Array.from({ length: 11 }).map((_, i) => <rect key={i} x="160" y={180 + i * 20} width="340" height="1.5" fill="#000" opacity=".07" />)}
    <Win id={id} x={196} y={200} w={60} h={70} frame={pal.trim} lit={lit} /><Win id={id} x={300} y={200} w={60} h={70} frame={pal.trim} /><Win id={id} x={404} y={200} w={60} h={70} frame={pal.trim} lit={lit} />
    <Win id={id} x={196} y={308} w={60} h={70} frame={pal.trim} />
    <rect x="300" y="300" width="60" height="100" fill={pal.door} /><path d="M286 300 L330 276 L374 300Z" fill={pal.roof} />
    <Win id={id} x={404} y={308} w={60} h={70} frame={pal.trim} />
    <path d="M500 230 L600 190 L700 230Z" fill={pal.roof} />
    <rect x="500" y="230" width="200" height="170" fill={pal.wall} /><rect x="500" y="230" width="200" height="170" fill="#000" opacity=".06" />
    <rect x="524" y="262" width="152" height="138" fill={pal.trim} /><rect x="530" y="268" width="140" height="132" fill="#D8D2C6" />
    {[0, 1, 2, 3].map(i => <rect key={i} x="530" y={278 + i * 32} width="140" height="2" fill="#BDB5A8" />)}
    <path d="M530 400 L670 400 L720 500 L480 500Z" fill="#BDB8AE" opacity=".8" />
  </g>
}

function Bungalow({ pal, lit, id }) {
  return <g>
    <path d="M140 230 L400 110 L660 230Z" fill={pal.roof} />
    <path d="M330 170 L400 140 L470 170 L470 200 L330 200Z" fill={pal.wall} /><Win id={id} x={380} y={158} w={40} h={30} frame={pal.trim} lit={lit} />
    <rect x="170" y="230" width="460" height="170" fill={pal.wall} />
    <rect x="170" y="230" width="460" height="170" fill={`url(#${id}-shade)`} />
    <rect x="150" y="262" width="500" height="16" fill={pal.trim} />
    <rect x="160" y="278" width="480" height="122" fill="#000" opacity=".1" />
    {[175, 300, 485, 610].map(x => <rect key={x} x={x} y="278" width="16" height="122" fill={pal.trim} />)}
    <Win id={id} x={215} y={306} w={64} h={56} frame={pal.trim} lit={lit} /><Win id={id} x={515} y={306} w={64} h={56} frame={pal.trim} />
    <rect x="372" y="300" width="56" height="100" fill={pal.door} /><circle cx="418" cy="352" r="3" fill="#E8C36B" />
    <rect x="150" y="390" width="500" height="12" fill="#CFC6B8" />
    <rect x="360" y="400" width="80" height="8" fill="#DCD4C7" /><rect x="352" y="408" width="96" height="8" fill="#D2CABC" />
  </g>
}

function Colonial({ pal, lit, id }) {
  return <g>
    <path d="M150 160 L230 100 L570 100 L650 160Z" fill={pal.roof} />
    <rect x="240" y="74" width="26" height="40" fill="#7A4A3A" /><rect x="534" y="74" width="26" height="40" fill="#7A4A3A" />
    <rect x="160" y="160" width="480" height="240" fill={pal.wall} />
    <rect x="160" y="160" width="480" height="240" fill={`url(#${id}-shade)`} />
    {Array.from({ length: 24 }).map((_, i) => <rect key={i} x="160" y={166 + i * 10} width="480" height="1" fill="#000" opacity=".08" />)}
    {[200, 300, 440, 540].map((x, i) => <Win key={x} id={id} x={x} y={190} w={56} h={74} frame={pal.trim} lit={lit && i % 2 === 0} />)}
    {[200, 300, 440, 540].map(x => <g key={x}><rect x={x - 14} y={186} width="10" height="82" fill={pal.door} /><rect x={x + 60} y={186} width="10" height="82" fill={pal.door} /></g>)}
    <Win id={id} x={200} y={300} w={56} h={74} frame={pal.trim} /><Win id={id} x={540} y={300} w={56} h={74} frame={pal.trim} />
    <rect x="356" y="290" width="88" height="14" fill={pal.trim} /><rect x="362" y="304" width="8" height="96" fill={pal.trim} /><rect x="430" y="304" width="8" height="96" fill={pal.trim} />
    <rect x="374" y="304" width="52" height="96" fill={pal.door} /><circle cx="416" cy="352" r="3" fill="#E8C36B" />
    <rect x="350" y="400" width="100" height="8" fill="#DCD4C7" /><rect x="342" y="408" width="116" height="8" fill="#D2CABC" />
  </g>
}

const BODIES = { row: Row, ranch: Ranch, two: Two, bungalow: Bungalow, colonial: Colonial }

export default function House({ style = 'two', pal, v = 0, className = '', label }) {
  const raw = useId().replace(/[^a-zA-Z0-9]/g, '')
  const id = 'h' + raw
  const [s1, s2] = SKIES[v % 5]
  const dusk = v % 5 === 4
  const Body = BODIES[style] || Two
  const zoom = v % 5 === 2 ? 'translate(-160 -150) scale(1.4)' : ''
  return (
    <svg viewBox="0 0 800 500" preserveAspectRatio="xMidYMid slice" className={className} role="img" aria-label={label || 'House illustration'}>
      <defs>
        <linearGradient id={`${id}-sky`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={s1} /><stop offset="1" stopColor={s2} /></linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor={dusk ? '#1C2A3E' : '#56789A'} /><stop offset="1" stopColor={dusk ? '#0E1726' : '#22364D'} /></linearGradient>
        <linearGradient id={`${id}-shade`} x1="0" y1="0" x2="1" y2="0"><stop offset="0" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".14" /></linearGradient>
        <linearGradient id={`${id}-lawn`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={dusk ? '#33503A' : '#7FB069'} /><stop offset="1" stopColor={dusk ? '#22382A' : '#5B8F4C'} /></linearGradient>
      </defs>
      <rect width="800" height="500" fill={`url(#${id}-sky)`} />
      {v % 5 === 0 && <g fill="#fff" opacity=".8"><ellipse cx="620" cy="80" rx="60" ry="16" /><ellipse cx="660" cy="70" rx="40" ry="16" /><ellipse cx="160" cy="60" rx="50" ry="12" /></g>}
      {v % 5 === 1 && <circle cx="660" cy="120" r="40" fill="#FFE3A8" opacity=".9" />}
      {dusk && <circle cx="680" cy="70" r="16" fill="#F4F1E6" opacity=".9" />}
      <g transform={zoom}>
        {style !== 'row' && <><Tree x={70} y={380} s={1.1} dark={dusk} /><Tree x={760} y={390} s={0.9} dark={dusk} /></>}
        <rect y="392" width="800" height="108" fill={`url(#${id}-lawn)`} />
        {style === 'row' && <rect y="404" width="800" height="96" fill={dusk ? '#4A4F57' : '#A8ADB3'} />}
        <Body pal={pal} lit={dusk} id={id} />
        {style !== 'row' && <><Shrubs x={180} y={400} n={3} dark={dusk} /><Shrubs x={560} y={402} n={2} dark={dusk} /><path d="M372 416 L428 416 L470 500 L330 500Z" fill={dusk ? '#5A5F66' : '#D9D3C8'} /></>}
        {v % 5 === 3 && <Tree x={690} y={470} s={1.5} dark={dusk} />}
      </g>
      {dusk && <rect width="800" height="500" fill="#1A1A40" opacity=".18" />}
    </svg>
  )
}
