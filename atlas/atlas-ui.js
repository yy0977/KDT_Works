// ===== World Atlas — 두 화면이 같이 쓰는 화면 도구 (data.js 뒤에 부름) =====
// 아이콘 · 글 다듬기 · 밝은/어두운 판 · 점 지도(지구본). 데이터와 글은 data.js · atlas-data.js 가 주인.

// ---- 아이콘(선 1.7 한 벌) ----
const ICONS = {
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.5 1.5M17.2 17.2l1.5 1.5M18.7 5.3l-1.5 1.5M6.8 17.2l-1.5 1.5"/>',
  moon:'<path d="M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.2 10.2Z"/>',
  star:'<path d="m12 3.2 2.7 5.6 6.1.8-4.5 4.3 1.1 6.1L12 17l-5.4 3 1.1-6.1L3.2 9.6l6.1-.8Z"/>',
  flame:'<path d="M12 21.2c3.9 0 6.6-2.6 6.6-6.2 0-4.700-4.200-6.700-4.900-12.200-2.900 1.700-4.300 4.500-4.100 7.200-1-.6-1.700-1.600-1.900-2.900C6.200 8.900 5.400 11.500 5.400 14c0 4.400 2.800 7.200 6.600 7.200Z"/>',
  plane:'<path d="M17.8 19.2 16 11l3.500-3.500C21 6 21.500 4 21 3c-1-.5-3 0-4.500 1.500L13 8 4.800 6.200c-.5-.1-.9.1-1.100.5l-.3.5c-.2.5-.1 1 .3 1.300L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.500 5.300c.3.4.8.5 1.300.3l.5-.2c.4-.3.6-.7.5-1.200z"/>',
  heart:'<path d="M12 20.300S3.600 15.500 3.600 9.400A4.600 4.600 0 0 1 12 6.800a4.600 4.600 0 0 1 8.400 2.600c0 6.100-8.400 10.900-8.400 10.900Z"/>',
  eye:'<path d="M2.500 12S6 5.500 12 5.500 21.500 12 21.500 12 18 18.500 12 18.500 2.500 12 2.500 12Z"/><circle cx="12" cy="12" r="2.800"/>',
  search:'<circle cx="10.500" cy="10.500" r="6.500"/><path d="m15.500 15.500 5 5"/>',
  arrowL:'<path d="M20 12H4.500M10.500 5.500 4 12l6.500 6.500"/>',
  arrowR:'<path d="M4 12h15.500M13.500 5.500 20 12l-6.500 6.500"/>',
  out:'<path d="M7 17 17.500 6.500M9 6.500h8.500V15"/>'
};
const icon = (n, cls='') => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;

// data.js 글 앞뒤의 그림문자 · 화살표를 걷는다(뜻은 그대로 · 그림은 위 아이콘이 맡음)
const plain = s => String(s).replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2B50\uFE0F]/gu,'').replace(/^\s*←\s*|\s*→\s*$/g,'').trim();

// 숫자 · 라틴 · 닫는 괄호 바로 뒤의 조사가 다음 줄로 떨어지지 않게(60%를 · K-컬처) — 보이지 않는 이음표만 넣는다
const glue = s => String(s).replace(/([0-9A-Za-z%)\]"'”’\-])(?=[가-힣])/g, '$1\u2060').replace(/([A-Za-z])-(?=[A-Za-z])/g, '$1-\u2060');   // been-there 도 한 낱말로
// 영어 목록(Protestant·Catholic)은 가운뎃점 앞뒤를 얇게 띄워 읽히게 하고, 줄도 그 자리에서만 바뀌게 한다
const list = s => LANG==='en' ? String(s).replace(/·/g, '\u2009·\u2009') : String(s);

// 화면에만 쓰는 짧은 글(상태 · 읽어 주는 이름)
const UI = {
  ko:{ offline:"기록 서버는 쉬는 중이에요. 둘러보기는 그대로 됩니다.", theme:"밝은 화면 · 어두운 화면 바꾸기", lang:"언어",
       globe:"점으로 그린 지구본. 끌거나 방향키로 돌릴 수 있어요.", skip:"나라 목록으로 건너뛰기", regions:"지역으로 거르기", sections:"이 나라의 항목", map:"위치 지도" },
  en:{ offline:"The visit log is resting. Browsing works as usual.", theme:"Switch between light and dark", lang:"Language",
       globe:"Dotted globe. Drag it, or use the arrow keys, to spin.", skip:"Skip to the country list", regions:"Filter by region", sections:"Sections for this country", map:"Location map" }
};
const ui = k => UI[LANG][k];

// ---- 국기 너비(3:2 상자 안에서 제 비율을 지키는 값) ----
const FLAG_W = { ch:.667, va:.667, no:.917, br:.953 };
const flagImg = (code, alt='', extra='') => `<img class="flag" src="flags/${code}.svg" alt="${alt}" style="--fw:${FLAG_W[code]||1}" ${extra}>`;

// ---- 밝은/어두운 판 ----
// 저장된 값이 없으면 어두운 판. 누르면 «지금 보이는 판»의 반대로 간다(전에는 첫 누름이 헛돌았음).
const Theme = {
  hooks:[],
  isDark:() => document.documentElement.dataset.theme === 'dark',
  paint(){
    const dark = localStorage.getItem('theme') !== 'light';
    document.documentElement.dataset.theme = dark ? 'dark' : '';
    const b = document.getElementById('themebtn');
    if(b){ b.innerHTML = icon(dark ? 'sun' : 'moon'); b.title = ui('theme'); b.setAttribute('aria-label', ui('theme')); }
    this.hooks.forEach(f => f());
  },
  toggle(){ localStorage.setItem('theme', this.isDark() ? 'light' : 'dark'); this.paint(); }
};

// ===== 점 지도 =====
// 육지 마스크(144×72, NASA 등장방형 세계지도에서 정밀 샘플 → hex 비트). 1=육지.
const LAND = (() => {
  const MW=144, MH=72;
  const HEX=`
800000000000000000000000000000000001000000000000000000000000000000000000
0000000000000000000000000000000000000000000027ffffff80000000000400000000
000000017fffffff0007c000000700000000000000f8df8fffff800200008007f8018000
000003e4ff807fff000000070effff71f800807003feeff03fff000070061fffffffff81
83fffffefb783ffe0003ff3ffffffffffffff7fffffffe7e3fc1c007ffffffffffffffff
27fffffffe7c1f01c01fffffffffffffffff07ffffffe0700e00003efffffffffffffffd
03f0ffffe07e0000023ffffffffffffffdc001c03ffffc7f0000071effffffffffff0380
00001fffffffc0000fbfffffffffffff830000000fffffffc0000bffffffffffffffc200
000007fffffee00003ffffffffffffff8000000003fffbfe000001fffffffffffffe0000
000003fffffe000007fff1fffffffffcc000000003fffff000000f87fff7fffffff08000
000003ffffc000000f00fff7fffffff18000000001ffffc0000007f85fffffffffb38000
000000ffff80000007f803ffffffffae00000000007fff0000000ffeffffffffff800000
0000003ff30000001fffffffffffff8000000000003f810000003ffffff7ffffff000000
00000007810000007ffffffe1ffffe8000000000000388c000007fffffff0ffff8000000
00000003f81000007ffffefe07c7f080000000000000fc0000007fffff7c0787e0800000
000000001e0000007ffffff00701f080000000000000063800007ffffff8030170400000
0000000003ff00003ffffff003810060000000000000007fe0001ffffff0008082000000
00000000007ff000003fffe00003c60000000000000000fff800000fffc00001df100000
0000000001fffc00001fff800000df8d00000000000001ffff80000fff0000006d87c000
0000000000ffffc00007ff0000003801e0000000000000ffffc00007ff0000000c41f000
00000000007fff800007ff000000000c800000000000007fff800007ff900000003ec000
00000000003fff80000fff300000007fc00100000000000fff000007fe70000000ffe001
00000000000fff000007fc70000003fff00000000000000ffe000007fc60000007fff800
00000000001ff8000003fc00000007fff80000000000001ff8000003f800000003fffc00
00000000001ff0000001f000000003fff80000000000001fe0000001e000000003c3f800
00000000001fc0000000000000000001f00400000000003f80000000000000000000e007
00000000003e00000000000000000000200c00000000003c000000000000000000002018
00000000003c00000000000000000000001000000000003c000000000000000000000000
00000000003800000000000000000000000000000000003c000000000000000000000000
000000000000000000000000000000000000000000000000000000000000000000000000
000000000000000000000000000000000000000000000001000000000000000000000000
00000000000700000000000f007ffffff00000000000001f000000060fffffffffffff00
00000001c03f00003ffffffffffffffffff00000ffffffff0003ffffffffffffffffffe0
007ffffffffff01fffffffffffffffffffd0ffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
ffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffff
`.replace(/\s/g,"");
  const bit=new Uint8Array(MW*MH);
  for(let i=0;i<HEX.length;i++){ const n=parseInt(HEX[i],16); bit[i*4]=(n>>3)&1; bit[i*4+1]=(n>>2)&1; bit[i*4+2]=(n>>1)&1; bit[i*4+3]=n&1; }
  const at=(mx,my)=>bit[Math.max(0,Math.min(MH-1,my))*MW+((mx%MW)+MW)%MW];
  // 네 칸을 섞어 읽어 해안선의 계단을 누른다
  return (lat,lon)=>{ const fx=(lon+180)/360*MW-.5, fy=(90-lat)/180*MH-.5, x=Math.floor(fx), y=Math.floor(fy), u=fx-x, v=fy-y;
    return (at(x,y)*(1-u)+at(x+1,y)*u)*(1-v)+(at(x,y+1)*(1-u)+at(x+1,y+1)*u)*v >= .48; };
})();
const RAD=Math.PI/180;
const toVec=(lat,lon)=>{ const c=Math.cos(lat*RAD); return [c*Math.sin(lon*RAD), Math.sin(lat*RAD), c*Math.cos(lon*RAD)]; };
const landDots=(() => { const memo={}; return M => {
  if(memo[M]) return memo[M];
  const a=[]; for(let i=0;i<M;i++){ const y=1-(i/(M-1))*2, r=Math.sqrt(Math.max(0,1-y*y)), th=i*2.399963, x=Math.cos(th)*r, z=Math.sin(th)*r;
    if(LAND(Math.asin(y)/RAD, Math.atan2(x,z)/RAD)) a.push(x,y,z); }
  return memo[M]=new Float32Array(a); }; })();

/* Globe(canvas, 옵션)
   zoom = 반지름(짧은 변 대비) · dots = 점 수 · center = [위도,경도] · spin = 스스로 돎 · drag = 끌기/방향키
   points = [{code,lat,lon}] · active = 짚은 나라 · onpin(점|null) = 이름표 자리 */
class Globe{
  constructor(cv,o={}){
    this.cv=cv; this.ctx=cv.getContext('2d'); this.o=Object.assign({zoom:.46,dots:9000,center:[20,105],spin:false,drag:false,grid:30,cx:.5,cy:.5,mark:4.5},o);
    this.lat=this.o.center[0]; this.lon=this.o.center[1]; this.points=this.o.points||[]; this.active=null; this.goal=null; this.hold=0;
    this.still=matchMedia('(prefers-reduced-motion: reduce)'); this.seen=true; this.dirty=true;
    this.pal(); this.size();
    new ResizeObserver(()=>{ this.size(); this.draw(); }).observe(cv);
    new IntersectionObserver(e=>{ this.seen=e[0].isIntersecting; }).observe(cv);
    Theme.hooks=Theme.hooks.filter(f=>f.cv.isConnected); const re=()=>{ this.pal(); this.draw(); }; re.cv=cv; Theme.hooks.push(re);   // 사라진 지도는 걷는다
    if(this.o.drag) this.bind();
    this.draw();
    if(this.o.spin||this.o.drag){ let last=performance.now(); const loop=t=>{ const dt=Math.min(.05,(t-last)/1000); last=t; if(this.seen) this.step(dt,t); if(cv.isConnected) requestAnimationFrame(loop); }; requestAnimationFrame(loop); }
  }
  pal(){ const s=getComputedStyle(document.documentElement), g=n=>s.getPropertyValue(n).trim(); this.c={ball:g('--sea-2'),grid:g('--sea-line'),land:g('--land'),mark:g('--mark'),ring:g('--sea-2')}; }
  size(){ const d=Math.min(devicePixelRatio||1,2), w=this.cv.clientWidth, h=this.cv.clientHeight; this.d=d; this.w=w; this.h=h; this.cv.width=Math.round(w*d); this.cv.height=Math.round(h*d); this.R=(this.o.fit==='tall'?Math.min(h,w*1.42):this.o.fit==='cover'?Math.max(w,h):Math.min(w,h))*this.o.zoom; this.X=w*this.o.cx; this.Y=h*this.o.cy; }
  set(points){ this.points=points; this.dirty=true; }
  go(lat,lon,ms=0){ this.goal=[Math.max(-62,Math.min(62,lat)),lon]; this.hold=ms?performance.now()+ms:Infinity; if(this.still.matches){ this.lat=this.goal[0]; this.lon=lon; } this.dirty=true; }
  free(){ this.goal=null; this.dirty=true; }
  bind(){
    const cv=this.cv; let on=false,px=0,py=0;
    cv.addEventListener('pointerdown',e=>{ on=true; px=e.clientX; py=e.clientY; this.free(); this.drag=true; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove',e=>{ if(!on) return; const k=57/this.R; this.lon-=(e.clientX-px)*k; this.lat=Math.max(-78,Math.min(78,this.lat+(e.clientY-py)*k)); px=e.clientX; py=e.clientY; this.dirty=true; });
    const up=()=>{ on=false; this.drag=false; }; cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
    cv.addEventListener('keydown',e=>{ const k={ArrowLeft:[0,-18],ArrowRight:[0,18],ArrowUp:[14,0],ArrowDown:[-14,0]}[e.key]; if(!k) return; e.preventDefault(); const b=this.goal||[this.lat,this.lon]; this.go(b[0]+k[0],b[1]+k[1],3200); });
  }
  step(dt,t){
    if(this.goal&&t>this.hold) this.goal=null;
    if(this.goal&&!this.still.matches){ const e=1-Math.exp(-dt*5.5), dl=((this.goal[1]-this.lon+540)%360+360)%360-180; this.lon+=dl*e; this.lat+=(this.goal[0]-this.lat)*e; if(Math.abs(dl)>.02||Math.abs(this.goal[0]-this.lat)>.02) this.dirty=true; }
    else if(!this.drag&&!this.goal&&this.o.spin&&!this.still.matches){ this.lon-=dt*3.2; this.lat+=(this.o.center[0]-this.lat)*Math.min(1,dt*2.2); this.dirty=true; }
    if(this.dirty){ this.draw(); }
  }
  proj(v){ const a=this._a, x=v[0]*a[0]-v[2]*a[1], z=v[0]*a[1]+v[2]*a[0]; return [this.X+x*this.R, this.Y-(v[1]*a[2]-z*a[3])*this.R, v[1]*a[3]+z*a[2]]; }
  draw(){
    if(!this.w) return; this.dirty=false;
    const g=this.ctx,{R,X,Y,c,d}=this, a=this._a=[Math.cos(this.lon*RAD),Math.sin(this.lon*RAD),Math.cos(this.lat*RAD),Math.sin(this.lat*RAD)];
    g.setTransform(d,0,0,d,0,0); g.clearRect(0,0,this.w,this.h);
    g.fillStyle=c.ball; g.beginPath(); g.arc(X,Y,R,0,6.2832); g.fill();
    // 경위선
    g.strokeStyle=c.grid; g.lineWidth=1; g.beginPath();
    const st=this.o.grid, line=(f,n)=>{ let pen=false; for(let i=0;i<=n;i++){ const p=this.proj(f(i/n)); if(p[2]>0){ pen?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]); pen=true; } else pen=false; } };
    for(let lo=-180;lo<180;lo+=st) line(u=>toVec(-80+160*u,lo),40);
    for(let la=-90+st;la<90;la+=st) line(u=>toVec(la,-180+360*u),90);
    g.stroke();
    // 육지 점
    const D=landDots(this.o.dots), r0=Math.sqrt(12.566/this.o.dots)*R*.36; g.fillStyle=c.land; g.beginPath();
    for(let i=0;i<D.length;i+=3){ const x=D[i]*a[0]-D[i+2]*a[1], z=D[i]*a[1]+D[i+2]*a[0], zz=D[i+1]*a[3]+z*a[2]; if(zz<.02) continue;
      const sx=X+x*R, sy=Y-(D[i+1]*a[2]-z*a[3])*R; if(sx<-9||sy<-9||sx>this.w+9||sy>this.h+9) continue;
      const r=r0*(.42+.58*zz); g.moveTo(sx+r,sy); g.arc(sx,sy,r,0,6.2832); }
    g.fill();
    // 나라 자리
    const m=this.o.mark; let hit=null;
    for(const p of this.points){ const q=this.proj(p.v||(p.v=toVec(p.lat,p.lon))); p.q=q; if(q[2]<.04) continue; const on=p.code===this.active; if(on){ hit=p; continue; }
      g.beginPath(); g.arc(q[0],q[1],m+2,0,6.2832); g.fillStyle=c.ring; g.fill(); g.beginPath(); g.arc(q[0],q[1],m,0,6.2832); g.fillStyle=c.mark; g.fill(); }
    if(hit){ const q=hit.q; g.beginPath(); g.arc(q[0],q[1],m*2.9,0,6.2832); g.fillStyle=c.ring; g.fill(); g.lineWidth=2.5; g.strokeStyle=c.mark; g.stroke(); g.beginPath(); g.arc(q[0],q[1],m*1.5,0,6.2832); g.fillStyle=c.mark; g.fill(); }
    if(this.o.onpin) this.o.onpin(hit);
  }
}
