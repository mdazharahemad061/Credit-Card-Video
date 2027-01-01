// Theme, motion helpers and illustrations
import React from 'react';
import {useCurrentFrame, useVideoConfig, spring, interpolate, Easing} from 'remotion';

export const C = {bg:'#EEF3FB', line:'#14204A', navy:'#070B1F', blue:'#0A6CFF', soft:'#EDF4FF', grey:'#6B7390', gold:'#E9BE62', coral:'#FF5A5F'};
export const HEAD = 'Anton, Impact, sans-serif';
export const clamp = {extrapolateLeft:'clamp', extrapolateRight:'clamp'};
export const useSp = (at, damping = 16, stiffness = 120) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  return spring({frame: f - at, fps, config:{damping, stiffness, mass:.8}});
};
export const useTw = (at, dur = 24) => interpolate(useCurrentFrame(), [at, at + dur], [0, 1], {...clamp, easing:Easing.bezier(.22, 1, .36, 1)});

export const At = ({x, y, w, h, children, style}) => (
  <div style={{position:'absolute', left:x, top:y, width:w, height:h, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', ...style}}>{children}</div>
);
export const Pop = ({at, children, style}) => {
  const s = useSp(at, 14, 140);
  return <div style={{transform:`translateY(${(1 - s) * 70}px) scale(${.85 + .15 * s})`, opacity:Math.min(1, s * 1.5), filter:s < .9 ? `blur(${(1 - s) * 10}px)` : 'none', ...style}}>{children}</div>;
};
// Headline: letters rise one after another. Lines starting with * are blue.
const Line = ({text, at, size, color, still}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig();
  return <div style={{overflow:'hidden', paddingTop:size * .08, height:size * 1.13}}>
    <div style={{fontFamily:HEAD, fontSize:size, lineHeight:1.05, color, whiteSpace:'pre'}}>
      {[...text].map((ch, i) => {
        const s = still ? 1 : spring({frame:f - at - i * .9, fps, config:{damping:15, stiffness:150, mass:.7}});
        return <span key={i} style={{display:'inline-block', transform:`translateY(${(1 - s) * 110}%)`}}>{ch}</span>;
      })}
    </div>
  </div>;
};
export const Title = ({lines, y = 210, size = 180, still}) => (
  <At x={40} y={y} w={1000}>
    {lines.map((l, i) => <Line key={l} still={still} text={l.replace('*', '')} at={5 + i * 5} size={size} color={l[0] === '*' ? C.blue : C.navy} />)}
  </At>
);

export const Card = ({w = 440}) => (
  <svg width={w} height={w * .64} viewBox="0 0 440 282" style={{filter:'drop-shadow(0 28px 30px rgba(7,11,31,.22))', overflow:'visible'}}>
    <rect width="440" height="282" rx="28" fill="#101C46" stroke={C.blue} strokeWidth="6" />
    <path d="M250 3 L410 3 Q437 3 437 30 L437 120 Z" fill="#fff" opacity=".08" />
    <rect x="44" y="96" width="82" height="64" rx="12" fill={C.gold} />
    <path d="M44 118h28v-22M44 140h28v20M126 118H98V96M126 140H98v20M72 118q13 10 0 22M98 118q-13 10 0 22" stroke="#8A6A24" strokeWidth="3" fill="none" />
    <rect x="44" y="192" width="280" height="17" rx="8" fill="#fff" />
    <rect x="44" y="232" width="120" height="14" rx="7" fill="#fff" opacity=".7" />
    <rect x="334" y="232" width="62" height="17" rx="8" fill="#fff" />
    <path d="M356 38q14 17 0 34M373 30q22 25 0 50M390 22q30 33 0 66" stroke="#fff" strokeWidth="6" fill="none" strokeLinecap="round" />
  </svg>
);
export const Terminal = ({w = 300}) => (
  <svg width={w} height={w * 1.35} viewBox="0 0 320 432" style={{filter:'drop-shadow(0 30px 28px rgba(10,60,160,.20))'}}>
    <rect x="52" y="22" width="250" height="400" rx="48" fill={C.navy} />
    <rect x="22" y="6" width="248" height="392" rx="44" fill="#FFFFFF" stroke={C.line} strokeWidth="7" />
    <rect x="52" y="38" width="188" height="144" rx="18" fill={C.navy} />
    <path d="M126 92q12 18 0 36M145 82q22 28 0 56M164 72q32 38 0 76" stroke="#fff" strokeWidth="7" fill="none" strokeLinecap="round" />
    {[0,1,2,3,4,5,6,7,8].map((i) => <circle key={i} cx={88 + (i % 3) * 58} cy={232 + Math.floor(i / 3) * 56} r="19" fill={C.navy} />)}
  </svg>
);
export const Badge = ({size = 170, at}) => {
  const d = useTw(at + 5, 14);
  return <svg width={size} height={size} viewBox="0 0 100 100" style={{filter:'drop-shadow(0 16px 20px rgba(10,108,255,.32))'}}>
    <circle cx="50" cy="50" r="50" fill={C.blue} />
    <path d="M27 52L43 67L74 35" pathLength="1" strokeDasharray="1" strokeDashoffset={1 - d} stroke="#fff" strokeWidth="10" fill="none" strokeLinecap="round" strokeLinejoin="round" />
  </svg>;
};

// The opening picture. It is periodic over the whole video, so the last frame flows into the first.
export const Hero = ({frame, total}) => {
  const a = (frame / total) * Math.PI * 2;
  const float = Math.sin(a * 16) * 10; const phase = (frame / total) * 45;
  const ph = (frame / total) * Math.round(total / 66) % 1;          // one "tap" about every 2 s
  const tap = ph > .3 && ph < .75 ? Math.sin((ph - .3) / .45 * Math.PI) : 0;
  const ring = interpolate(ph, [.5, .95], [0, 1], clamp);
  return <>
    <Title still lines={['WHAT HAPPENS', 'WHEN YOU', '*TAP?']} y={200} size={170} />
    <At x={45} y={960} w={440} h={290}><div style={{transform:`translate(${tap * 75}px, ${float}px) rotate(${-10 + tap * 7}deg)`}}><Card /></div></At>
    <At x={515} y={980} w={150} h={240}>
      <svg width="140" height="220" viewBox="0 0 62 100" fill="none" stroke={C.blue} strokeWidth="7" strokeLinecap="round" style={{opacity:1 - tap * .7}}>
        {['M6 36Q18 50 6 64', 'M22 22Q44 50 22 78', 'M38 8Q70 50 38 92'].map((d, i) => <path key={d} d={d} opacity={.3 + .7 * Math.max(0, Math.sin(phase * Math.PI * 2 - i * 1.2))} />)}
      </svg>
    </At>
    {ring > 0 && ring < 1 && <div style={{position:'absolute', left:850 - 90 - ring * 150, top:1010 - 90 - ring * 150, width:180 + ring * 300, height:180 + ring * 300, borderRadius:999, border:`8px solid ${C.blue}`, opacity:(1 - ring) * .7, boxSizing:'border-box'}} />}
    <At x={690} y={890} w={320} h={440}><div style={{transform:`translateY(${-float * .6}px) rotate(7deg) scale(${1 - tap * .04})`}}><Terminal /></div></At>
  </>;
};
