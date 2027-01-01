import React from 'react';
import {AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame, interpolate, Easing} from 'remotion';
import '@fontsource/anton/400.css';
import '@fontsource/inter/600.css'; import '@fontsource/inter/800.css';
import t from './timing.json';
import {C, clamp, useSp} from './kit';
import * as S from './scenes';

const F = (s) => Math.round(s * t.fps);
const TOTAL = Math.ceil(t.total * t.fps);
const N = t.scenes.length;

// scenes settle in from below with a soft overshoot and lift away before the next one
const Scene = ({i, len}) => {
  const f = useCurrentFrame(); const sc = t.scenes[i];
  const q = (n) => F(sc.chunks[n].s - sc.s);
  const Body = S['S' + (i + 1)];
  const enter = useSp(0, 14, 110); const inn = i > 0 ? 1 - enter : 0;
  const out = i < N - 1 ? interpolate(f, [len - 8, len], [0, 1], {...clamp, easing:Easing.in(Easing.cubic)}) : 0;
  const zoom = i === 0 || i === N - 1 ? 1 : 1 + .03 * f / len;
  return <AbsoluteFill style={{transform:`translateY(${inn * 260 - out * 220}px) scale(${zoom * (1 - inn * .06)})`, opacity:(1 - out) * Math.min(1, 1 - inn * .8), transformOrigin:'50% 45%'}}>
    <Body q={q} />
  </AbsoluteFill>;
};

const Sweep = ({at}) => {
  const d = useCurrentFrame() - at;
  if (d < -7 || d > 9) return null;
  const x = interpolate(d, [-7, 9], [1200, -900], {...clamp, easing:Easing.inOut(Easing.cubic)});
  return <><div style={{position:'absolute', top:-100, height:2120, width:420, left:x, background:C.blue, transform:'skewX(-12deg)', opacity:.96}} />
    <div style={{position:'absolute', top:-100, height:2120, width:90, left:x + 470, background:C.line, transform:'skewX(-12deg)'}} /></>;
};

// shows where we are in the story
const STEPS = ['The loan', 'The request', 'The check', 'The payout'];
const Tracker = () => {
  const now = useCurrentFrame() / t.fps;
  const i = t.scenes.findIndex((s) => now >= s.s && now < s.e) - 1;
  const last = t.scenes[N - 1];
  const show = Math.min(interpolate(now, [t.scenes[1].s, t.scenes[1].s + .4], [0, 1], clamp), interpolate(now, [last.chunks[3].s - .9, last.chunks[3].s - .5], [1, 0], clamp));
  if (show <= 0) return null;
  return <div style={{position:'absolute', left:60, width:960, top:96, display:'flex', gap:14, opacity:show}}>
    {STEPS.map((label, k) => { const s = t.scenes[k + 1];
      const fill = interpolate(now, [s.s, s.e], [0, 100], clamp);
      return <div key={label} style={{flex:1, textAlign:'center', fontSize:28, fontWeight:800, color:k === i ? C.blue : C.grey}}>
        {label}<div style={{marginTop:12, height:12, borderRadius:12, background:'#C9D8F4', overflow:'hidden'}}><div style={{height:12, width:`${fill}%`, background:C.blue}} /></div></div>; })}
  </div>;
};

// soft drifting shapes, periodic so the loop is invisible
const Background = () => {
  const a = useCurrentFrame() / TOTAL * Math.PI * 2;
  const Blob = ({x, y, s, k}) => <div style={{position:'absolute', left:x + Math.sin(a * k) * 60, top:y + Math.cos(a * k) * 80, width:s, height:s, borderRadius:s, background:'radial-gradient(circle, rgba(10,108,255,.13), rgba(10,108,255,0) 68%)'}} />;
  return <AbsoluteFill style={{background:C.bg}}><Blob x={-330} y={430} s={900} k={3} /><Blob x={520} y={1150} s={900} k={2} /></AbsoluteFill>;
};

const Caption = () => {
  const frame = useCurrentFrame(); const now = frame / t.fps;
  const all = t.scenes.flatMap((s) => s.chunks);
  let k = 0; all.forEach((x, i) => { if (now >= x.s - .08) k = i; });
  const c = all[k];
  const s = useSp(k ? F(c.s) - 2 : -30, 18, 200);
  return <div style={{position:'absolute', left:60, width:960, top:1470, height:180, display:'flex', alignItems:'center', justifyContent:'center'}}>
    <div style={{background:C.navy, borderRadius:36, padding:'22px 40px', maxWidth:960, boxSizing:'border-box', textAlign:'center', fontSize:54, fontWeight:800, lineHeight:1.35, color:'#fff', textWrap:'balance', transform:`translateY(${(1 - s) * 18}px)`, boxShadow:'0 16px 36px rgba(7,11,31,.20)'}}>
      {c.words.map((x, i) => { const next = c.words[i + 1]; const on = now >= x.s - .04 && now < (next ? next.s - .04 : x.e + .2);
        return <React.Fragment key={i}><span style={{display:'inline-block', padding:'0 8px', margin:'0 -5px', borderRadius:14, background:on ? C.blue : 'transparent'}}>{x.w}</span>{' '}</React.Fragment>; })}
    </div>
  </div>;
};

export const Video = () => (
  <AbsoluteFill style={{fontFamily:'Inter, sans-serif'}}>
    <Background />
    <Audio src={staticFile('audio.wav')} />
    {t.scenes.map((s, i) => { const from = F(s.s); const len = (i === N - 1 ? TOTAL : F(s.e)) - from;
      return <Sequence key={i} from={from} durationInFrames={len}><Scene i={i} len={len} /></Sequence>; })}
    {t.scenes.slice(1).map((s, i) => <Sweep key={i} at={F(s.s)} />)}
    <Tracker />
    <Caption />
  </AbsoluteFill>
);
