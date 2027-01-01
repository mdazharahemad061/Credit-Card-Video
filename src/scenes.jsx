import React from 'react';
import {useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {evolvePath, getLength, getPointAtLength} from '@remotion/paths';
import {Pie} from '@remotion/shapes';
import {Smartphone, Wifi, Landmark, Wallet, UserCheck, CalendarDays} from 'lucide-react';
import {C, HEAD, clamp, useSp, useTw, At, Pop, Title, Card, Badge, Hero} from './kit';
import t from './timing.json';

const Big = ({children, size = 200, color = C.navy}) => <div style={{fontFamily:HEAD, fontSize:size, lineHeight:1.1, color, whiteSpace:'nowrap', fontVariantNumeric:'tabular-nums'}}>{children}</div>;
const Txt = ({children, size = 44, color = C.navy, w = 800}) => <div style={{fontSize:size, fontWeight:w, color, whiteSpace:'nowrap', textAlign:'center'}}>{children}</div>;
const Chip = ({children, bg = C.soft, color = C.navy, size = 48}) => <div style={{background:bg, color, border:`3px solid ${C.line}`, borderRadius:99, padding:`${size * .45}px ${size}px`, fontSize:size, fontWeight:800, whiteSpace:'nowrap'}}>{children}</div>;
const Tile = ({w, h, children, style}) => <div style={{width:w, height:h, borderRadius:44, background:'#fff', boxShadow:'0 12px 0 rgba(20,32,74,.14), 0 28px 50px rgba(20,32,74,.14)', border:`4px solid ${C.line}`, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:14, boxSizing:'border-box', ...style}}>{children}</div>;

export const S1 = () => {
  const f = useCurrentFrame(); const total = Math.ceil(t.total * t.fps);
  return <Hero frame={f} total={total} />;
};

export const S2 = ({q}) => {
  const f = useCurrentFrame(); const flip = useSp(8, 18, 60); const line = useTw(q(3), 24);
  return <>
    <Title lines={['NOT YOURS', '*(YET!)']} size={200} />
    <At x={290} y={720} w={500} h={320} style={{perspective:1600}}><div style={{transform:`rotateY(${(1 - flip) * -180}deg) rotateZ(${-4 + Math.sin(f / 22) * 2}deg)`}}><Card w={470} /></div></At>
    <At x={90} y={1110} w={270} h={270}><Pop at={q(3)}><Tile w={260} h={250}><Landmark size={100} color={C.blue} /><Txt size={38}>Your bank</Txt></Tile></Pop></At>
    <At x={720} y={1110} w={270} h={270}><Pop at={q(3) + 8}><Tile w={260} h={250}><Smartphone size={100} color={C.navy} /><Txt size={38}>The store</Txt></Tile></Pop></At>
    <div style={{position:'absolute', left:390, top:1231, width:300 * line, height:10, borderRadius:10, background:C.blue}} />
    {line > .98 && [0, 1, 2].map((i) => { const p = ((f - q(3) - 24 + i * 12) % 36) / 36;
      return <div key={i} style={{position:'absolute', left:390 + p * 252, top:1212, width:48, height:48, borderRadius:48, background:C.gold, border:`3px solid ${C.line}`, boxSizing:'border-box', fontFamily:HEAD, fontSize:28, textAlign:'center', lineHeight:'42px', opacity:Math.sin(p * Math.PI)}}>$</div>; })}
    <At x={390} y={1140} w={300} h={60}><Pop at={q(3) + 10}><Txt size={40} color={C.blue}>pays now</Txt></Pop></At>
    <At x={390} y={1280} w={300} h={60}><Pop at={q(4)}><Txt size={36} color={C.grey}>and notes it down</Txt></Pop></At>
  </>;
};

const PATH = 'M 250 800 C 700 800, 830 870, 830 960 C 830 1060, 250 1030, 250 1140 C 250 1250, 500 1300, 790 1300';
const Node = ({x, y, at, I, label}) => <At x={x - 130} y={y - 105} w={260} h={210}><Pop at={at}><Tile w={250} h={200}><I size={84} color={C.blue} /><Txt size={34}>{label}</Txt></Tile></Pop></At>;
export const S3 = ({q}) => {
  const f = useCurrentFrame();
  const p = interpolate(f, [q(0) + 8, q(1) + 10, q(2) + 10, q(3) + 18], [0, .33, .67, 1], clamp);
  const {strokeDasharray, strokeDashoffset} = evolvePath(p, PATH);
  return <>
    <Title lines={['PASS THE', '*NOTE']} size={165} />
    <svg width="1080" height="1920" style={{position:'absolute'}} fill="none" strokeLinecap="round">
      <path d={PATH} stroke="#B7CBEF" strokeWidth="12" />
      <path d={PATH} stroke={C.blue} strokeWidth="12" strokeDasharray={strokeDasharray} strokeDashoffset={strokeDashoffset} />
    </svg>
    <At x={90} y={615} w={900} h={66}><Pop at={q(5)}><Chip size={30} bg={C.navy} color="#fff">all in about 2 seconds</Chip></Pop></At>
    {(() => { const pt = getPointAtLength(PATH, getLength(PATH) * p);
      return <div style={{position:'absolute', left:pt.x - 75, top:pt.y - 36, width:150, height:72, borderRadius:72, background:C.gold, border:`4px solid ${C.line}`, boxSizing:'border-box', fontSize:34, fontWeight:800, color:C.line, textAlign:'center', lineHeight:'62px', opacity:p > 0 && p < 1 ? 1 : 0}}>$100?</div>; })()}
    <Node x={250} y={800} at={6} I={Smartphone} label="Card reader" />
    <Node x={830} y={960} at={q(1)} I={Wifi} label="Processor" />
    <Node x={250} y={1140} at={q(2)} I={Wallet} label="Card network" />
    <Node x={820} y={1300} at={q(3)} I={Landmark} label="Your bank" />
  </>;
};

export const S4 = ({q}) => {
  const f = useCurrentFrame(); const ok = f >= q(6) - 4;
  const unusual = useTw(q(4), 18);
  const check = useTw(q(5), 18);
  const Row = ({at, y, I, text}) => <At x={90} y={y} w={900} h={190}><Pop at={at}><Tile w={880} h={176} style={{flexDirection:'row', justifyContent:'flex-start', gap:34, padding:'0 40px'}}>
    <I size={84} color={C.navy} /><div style={{flex:1, fontSize:50, fontWeight:800, color:C.navy}}>{text}</div><Badge size={90} at={at + 16} /></Tile></Pop></At>;
  return <>
    <Title lines={['A QUICK', '*CHECK']} size={220} />
    <Row at={q(1)} y={760} I={Wallet} text="Enough credit?" />
    <Row at={q(2)} y={975} I={UserCheck} text="Seems like you?" />
    <At x={90} y={1200} w={900} h={220}>
      {ok ? <Pop at={q(6) - 4}><div style={{border:`9px solid ${C.blue}`, borderRadius:40, padding:'6px 60px'}}><Big size={130} color={C.blue}>APPROVED</Big></div></Pop>
        : <Pop at={q(4)}>
            <div style={{
              minHeight:180,
              borderRadius:40,
              border:`4px solid ${C.line}`,
              background:'#fff',
              boxSizing:'border-box',
              boxShadow:'0 14px 34px rgba(20,32,74,.14)',
              display:'flex',
              alignItems:'center',
              gap:28,
              padding:'24px 34px',
              transform:`translateY(${(1 - unusual) * 28}px) scale(${.94 + unusual * .06})`,
            }}>
              <div style={{
                width:110,
                height:110,
                borderRadius:'50%',
                border:`8px solid ${f >= q(5) ? C.gold : C.navy}`,
                background:f >= q(5) ? '#FFF3D6' : '#FFE8E9',
                boxSizing:'border-box',
                display:'flex',
                alignItems:'center',
                justifyContent:'center',
                fontFamily:HEAD,
                fontSize:58,
                color:C.navy,
                transform:`scale(${.9 + check * .1})`,
              }}>{f >= q(5) ? '?' : '!'}</div>
              <div style={{flex:1}}>
                <div style={{fontSize:31, fontWeight:800, color:C.grey, marginBottom:8}}>
                  {f >= q(5) ? 'Security review' : 'Unusual purchase'}
                </div>
                <div style={{fontSize:46, fontWeight:800, color:C.navy, whiteSpace:'nowrap'}}>
                  {f >= q(5) ? 'Confirming this purchase…' : '40 blenders at 3 a.m.!'}
                </div>
              </div>
            </div>
          </Pop>}
    </At>
  </>;
};

export const S5 = ({q}) => {
  const f = useCurrentFrame(); const grow = useTw(q(4) + 6, 45);
  const slices = [['Bank', 1.8, C.blue, q(5)], ['Processor', .55, C.navy, q(6)], ['Network', .15, C.gold, q(6) + 14]];
  let off = 0;
  return <>
    <Title lines={['BEHIND THE', '*SCENES']} size={200} />
    <At x={290} y={670} w={500} h={500}>
      <svg width="500" height="500" style={{position:'absolute'}}><circle cx="250" cy="250" r="215" fill="none" stroke="#C9D8F4" strokeWidth="56" /></svg>
      {slices.map(([n, val, col]) => { const rot = off / 2.5 * 360; off += val;
        return <div key={n} style={{position:'absolute', left:7, top:7, transform:`rotate(${rot}deg)`}}><Pie radius={243} progress={val / 2.5 * grow} fill={col} closePath /></div>; })}
      <div style={{position:'absolute', width:374, height:374, borderRadius:400, background:'#fff', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center'}}>
        {f < q(2) ? <><CalendarDays size={110} color={C.blue} /><Txt size={34}>store payout</Txt></>
          : f < q(4) ? <><Big size={92} color={C.blue}>1–2 DAYS</Big><Txt size={32} color={C.grey}>later</Txt></>
          : f < q(7) ? <><Txt size={32} color={C.grey}>fee on $100</Txt><Big size={130} color={C.blue}>$2.50</Big></>
          : <><Txt size={32} color={C.grey}>store keeps</Txt><Big size={104}>$97.50</Big></>}
      </div>
    </At>
    {slices.map(([n, val, col, at], i) => <At key={n} x={75 + i * 315} y={1210} w={300} h={170}><Pop at={at}><Tile w={290} h={165} style={{gap:2}}>
      <Big size={68} color={col === C.gold ? '#B98612' : col}>${val.toFixed(2)}</Big><Txt size={34}>{n}</Txt></Tile></Pop></At>)}
    <At x={90} y={1390} w={900} h={45}><Pop at={q(4)}><Txt size={27} w={600} color={C.grey}>Typical example. Timing and fees vary.</Txt></Pop></At>
  </>;
};

const RUNNERS = [[Smartphone, 'Card reader'], [Wifi, 'Processor'], [Wallet, 'Card network'], [Landmark, 'Your bank']];
const Runner = ({i, I, label, on}) => {
  const enter = useSp(4 + i * 4, 14, 120); const lit = useSp(on, 11, 190);
  const f = useCurrentFrame(); const active = f >= on;
  return <At x={150} y={700 + i * 172} w={780} h={140}>
    <div style={{width:760, height:136, borderRadius:38, border:`4px solid ${C.line}`, background:active ? C.blue : '#fff', color:active ? '#fff' : C.line, boxSizing:'border-box', display:'flex', alignItems:'center', gap:34, padding:'0 36px', boxShadow:'0 10px 0 rgba(20,32,74,.18)',
      transform:`translateX(${(1 - enter) * (i % 2 ? 900 : -900)}px) scale(${1 + Math.sin(Math.min(1, lit) * Math.PI) * .07})`}}>
      <I size={74} /><div style={{flex:1, fontSize:52, fontWeight:800}}>{label}</div>
      <div style={{width:76, height:76, borderRadius:76, background:'#fff', color:C.blue, border:`3px solid ${C.line}`, display:'flex', alignItems:'center', justifyContent:'center', fontFamily:HEAD, fontSize:44, boxSizing:'border-box'}}>{active ? '✓' : i + 1}</div>
    </div>
  </At>;
};
export const S6 = ({q}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const total = Math.ceil(t.total * t.fps);
  const globalF = f + Math.round(t.scenes[5].s * fps);
  const back = q(3) - 6; const out = useTw(back - 9, 10); const inn = useTw(back, 18);
  const first = 16; const step = Math.max(8, (q(2) - first - 6) / 4);
  return <>
    {f < back + 2 && <div style={{opacity:1 - out, transform:`scale(${1 - out * .15})`, transformOrigin:'50% 55%'}}>
      <Title lines={['THE BEEP', '*RELAY RACE']} size={190} />
      {RUNNERS.map(([I, label], i) => <Runner key={label} i={i} I={I} label={label} on={first + i * step} />)}
      <At x={90} y={1388} w={900} h={70}><Pop at={q(2)}><div style={{fontSize:46, fontWeight:800, color:C.blue}}>all from one little beep</div></Pop></At>
    </div>}
    {/* back to the exact opening picture, so the video loops */}
    {f >= back && <div style={{position:'absolute', inset:0, opacity:inn, transform:`scale(${1.12 - .12 * inn})`, transformOrigin:'50% 45%'}}><Hero frame={globalF + 1 >= total ? 0 : globalF} total={total} /></div>}
  </>;
};
