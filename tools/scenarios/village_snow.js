// 설원 마을 「서리울」 부탁 시나리오 (python3 tools/playtest.py --js tools/scenarios/village_snow.js)
// 세계 불변(지형 8칸·적 배치 그대로) → 봉순 할머니 부탁 ① → 상자·전갈 그림자·칼로는 안 파짐 → 늑대 그림자로 김장독 3개(15초 안)·털 덧신
// → 덧신 비교(얼음 위 미끄러짐 절반 이하, 맨땅 속도 같음) → 한결 부탁 ② → 몽글이 곁 적 → 무서워 → 적 치우면 출발·귀가 → 보답
// → 새로고침 복원 → 옛 저장 ⓐⓑⓒⓓ → 몽글이 걷는 중 땅속·쓰러짐이면 집 자리
// 결과의 ok가 false면 playtest.py가 실패로 끝난다(fail에 이유)
(()=>{const T=__T,R={},fail=[],ck=(k,v,info)=>{R[k]=info===undefined?v:{ok:!!v,...info};if(!v)fail.push(k);return v};
 const G=()=>T.G(),P=()=>T.P(),A=()=>T.village().all,S=()=>A().snow,npc=id=>T.village().npcs.find(n=>n.id===id),dg=()=>T.digs();
 const tick=s=>{for(let i=0;i<s/.02;i++){P().inv=9;T.update(.02)}};
 const total=()=>{const g=G();let n=g.xp;for(let l=1;l<g.lv;l++)n+=T.NEED[l];return n}; // 누적 경험치
 const saved=()=>JSON.parse(localStorage.getItem('shadowlantern_v2')||'null');
 const near=(a,x,y,r)=>Math.hypot(a.x-x,a.y-y)<=r;
 const tp=(x,y)=>{const p=P();p.x=x;p.y=y;p.vx=p.vy=0;tick(.1)};
 const note=()=>{T.openMap();const s=document.getElementById('questNote').textContent;T.closeMap();return s};
 const pick=t=>{if(!G().rec.includes(t))G().rec.push(t);G().sel=G().rec.indexOf(t)};
 // 바꾸기 전(PR #14) 적 배치 [type,hx,hy] — 수호자 4 포함 51
 const EN0=[["slime",6.5,36.5],["slime",19.5,44.5],["slime",23.5,49.5],["slime",1.5,48.5],["slime",20.5,46.5],["slime",3.5,34.5],["slime",20.5,44.5],["slime",20.5,45.5],["slime",6.5,36.5],["beetle",24.5,60.5],["beetle",3.5,40.5],["scorpion",54.5,47.5],["scorpion",34.5,54.5],["scorpion",46.5,54.5],["scorpion",44.5,56.5],["scorpion",48.5,41.5],["scorpion",56.5,46.5],["scorpion",45.5,36.5],["scorpion",57.5,58.5],["slime",46.5,44.5],["slime",35.5,37.5],["beetle",42.5,34.5],["beetle",34.5,37.5],["wolf",39.5,18.5],["wolf",34.5,20.5],["wolf",37.5,14.5],["wolf",39.5,27.5],["wolf",41.5,4.5],["wolf",38.5,29.5],["wolf",38.5,19.5],["wolf",37.5,3.5],["slime",39.5,13.5],["slime",61.5,19.5],["beetle",36.5,28.5],["beetle",38.5,26.5],["spirit",27.5,18.5],["spirit",1.5,19.5],["spirit",7.5,21.5],["spirit",28.5,16.5],["spirit",24.5,11.5],["spirit",18.5,16.5],["spirit",2.5,9.5],["scorpion",15.5,22.5],["scorpion",24.5,3.5],["scorpion",27.5,8.5],["beetle",23.5,1.5],["beetle",27.5,27.5],["bear",16.5,38.5],["scorpKing",55.5,38.5],["giant",52.5,10.5],["ashKing",10.5,6.5]];
 // 1) 새 게임 · 세계 불변
 G().visited[2]=1;
 {const en=G().enemies.map(e=>[e.type,e.hx,e.hy]),inV=G().enemies.filter(e=>!e.boss&&Math.hypot(e.hx-49,e.hy-20.5)<4);
  ck('world',JSON.stringify(en)===JSON.stringify(EN0)&&!inV.length&&T.solid(46,18)&&T.solid(51,19)&&!T.solid(52,18)&&!T.solid(53,19)&&!T.solid(48,22)&&T.vilSolidAt(46,18)==='house'&&T.vilSolidAt(51,19)==='house'
   &&T.solid(56,50)&&T.solid(58,53)&&T.solid(2,52)&&T.solid(6,53),{enemies:en.length,inVillage:inV.length})}
 ck('digs0',dg().length===3&&dg().every(d=>!d.dug&&!T.solid(d.x,d.y))&&S().q1===0&&S().q2===0&&S().dug.length===0&&!T.iceGrip(),{digs:dg(),snow:S()});
 // 2) 할머니 곁 → 부탁 ① (늑대 기록 없음 → 기록 안내 힌트)
 tp(46.6,21.6);tick(8);{const hn=document.getElementById('hint').textContent,qn=note();ck('q1',S().q1===1&&qn.includes('김장독')&&hn.includes('눈늑대'),{q1:S().q1,note:qn,hint:hn})}
 // 3) 상자·전갈 그림자를 마당에 꺼내도, 칼로 묻힌 자리를 쳐도 안 파짐
 {pick('crate');tp(47.5,20.5);fc(1,0);T.place();tick(3);const c=G().crates.some(k=>k.shadow);G().crates=G().crates.filter(k=>!k.shadow);
  pick('scorpion');tp(47.5,21.5);fc(1,0);T.place();const s=G().allies.some(a=>a.type==='scorpion');tick(3);G().allies=[];
  tp(46.5,20.3);P().cd=0;fc(0,1);T.swing();tick(.5);
  ck('noDig',c&&s&&dg().every(d=>!d.dug)&&S().q1===1,{crate:c,scorpion:s,digs:dg()})}
 // 4) 늑대 그림자 한 번으로 김장독 3개(15초 안) → 부탁 ① 완료 +25, 털 덧신
 {pick('wolf');tp(47.0,21.4);fc(1,0);const x0=total(),l0=T.sfxLog().length;T.place();const placed=G().allies.some(a=>a.type==='wolf');
  let s=0;while(s<15&&!dg().every(d=>d.dug)){tick(.25);s+=.25}const log=T.sfxLog().slice(Math.max(0,l0-5));
  for(let k=0;k<20;k++)T.render(.05);const pots=T.pots();
  ck('pots',placed&&dg().every(d=>d.dug)&&S().q1===2&&total()-x0===25&&T.iceGrip()===true&&log.includes('sniff')&&log.includes('dig')&&pots&&pots.every(p=>p.visible),{placed,sec:s,digs:dg(),q1:S().q1,xp:total()-x0,pots,sniff:log.includes('sniff'),dig:log.includes('dig')})}
 G().allies=[];
 // 5) 털 덧신 비교: 얼음 (33.5,21.5)에서 오른쪽 1초 → 손 뗌 1.5초. 미끄러진 거리 절반 이하, 최고 속도 4.5 이하 / 맨땅(x43 눈길) 속도 같음
 {const keepE=G().enemies;G().enemies=[];
  const slide=q1=>{G().vil.snow.q1=q1;tp(33.5,21.5);const p=P();let vmax=0;T.joy.x=1;for(let i=0;i<50;i++){p.inv=9;T.update(.02);vmax=Math.max(vmax,Math.hypot(p.vx,p.vy))}
    T.joy.x=0;const x1=p.x;for(let i=0;i<75;i++){p.inv=9;T.update(.02);vmax=Math.max(vmax,Math.hypot(p.vx,p.vy))}return{d:+(p.x-x1).toFixed(3),vmax:+vmax.toFixed(3)}};
  const walk=q1=>{G().vil.snow.q1=q1;tp(43.5,24.5);const p=P(),y0=p.y;T.joy.y=-1;for(let i=0;i<25;i++){p.inv=9;T.update(.02)}T.joy.y=0;return+(y0-p.y).toFixed(3)};
  const a=slide(1),b=slide(2),wa=walk(1),wb=walk(2);G().vil.snow.q1=2;G().enemies=keepE;T.joy.x=T.joy.y=0;
  ck('boots',b.d<=a.d/2&&a.d>1&&a.vmax<=4.5001&&b.vmax<=4.5001&&Math.abs(wa-wb)<1e-6&&wa>1,{before:a,after:b,walk:[wa,wb]})}
 // 6) 한결 곁 → 부탁 ②
 tp(50.6,21.5);tick(10);{const qn=note();ck('q2',S().q2===1&&qn.includes('몽글이 데려오기'),{q2:S().q2,note:qn})}
 // 7) 적을 모두 치우고 몽글이 곁에 늑대 하나 → 2칸 안에서도 출발하지 않고 무서워함
 let w;{G().enemies=[];w=T.spawn('wolf',35.5,25.5);tp(35.0,24.0);tick(3.5);const c=npc('calf');
  ck('calfFear',c.go&&!c.walk&&String(c.say).includes('무서워')&&!!G().seen.wfear&&S().q2===1,{calf:c,wfear:!!G().seen.wfear})}
 // 8) 그 늑대를 치우면 곧 출발
 {G().enemies=G().enemies.filter(e=>e!==w);tick(1);const c=npc('calf');ck('calfGo',c.walk&&S().q2===2&&saved()?.vil?.snow?.q2===2,{calf:c,q2:S().q2})}
 // 9) 혼자 집으로(25초 안) → 한결 보답 +30, 체력 가득
 {let s=0;while(npc('calf').walk&&s<25){tick(.5);s+=.5}const c=npc('calf');ck('calfHome',!c.walk&&near(c,52.4,20.5,.3),{sec:s,calf:[c.x,c.y]})}
 {const x0=total();P().hp=1;tp(50.6,21.5);tick(10);ck('reward2',S().q2===3&&total()-x0===30&&P().hp===P().maxHp,{q2:S().q2,xp:total()-x0,hp:[P().hp,P().maxHp]})}
 ck('noteDone',note().includes('김장독 찾기 · 완료')&&note().includes('몽글이 데려오기 · 완료'),{note:note()});
 // 10) 새로고침 복원 → 옛 저장 ⓐ vil 없음 ⓑ 평평한 PR #13 형식 ⓒ PR #14 형식 {dew,sand} ⓓ vil.snow 깨짐
 {T.reload();for(let k=0;k<5;k++)T.render(.05);const s=S(),c=npc('calf'),pots=T.pots();
  ck('reload',s.q1===2&&s.q2===3&&[...s.dug].sort().join()==='0,1,2'&&near(c,52.4,20.5,.01)&&T.iceGrip()&&pots&&pots.every(p=>p.visible),{snow:s,calf:[c.x,c.y],pots})}
 const keep=saved();
 {const s=saved();delete s.vil;localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();const a=A();
  ck('oldA',a.dew.q1===0&&a.sand.q1===0&&a.snow.q1===0&&a.snow.q2===0&&!a.snow.dug.length&&near(npc('calf'),34.5,24.5,.01)&&!T.iceGrip(),{all:a})}
 {const s=saved();s.vil={q1:3,q2:2,shown:['crate','slime']};localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();const a=A();
  ck('oldB',a.dew.q1===3&&a.dew.q2===2&&a.sand.q1===0&&a.snow.q1===0&&a.snow.q2===0&&!a.snow.dug.length,{all:a})}
 {const s=saved();s.vil={dew:{q1:3,q2:2,shown:['crate']},sand:{q1:2,q2:3,cut:[0,1,2,3]}};localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();const a=A();
  T.gainXp(1);const sv=saved().vil;
  ck('oldC',a.dew.q1===3&&a.sand.q1===2&&a.sand.q2===3&&a.sand.cut.length===4&&a.snow.q1===0&&a.snow.q2===0&&!a.snow.dug.length&&sv.snow?.q1===0&&sv.sand?.q2===3,{all:a,savedVil:sv})}
 {const s=saved();s.vil={dew:{q1:1},sand:{q1:1},snow:'x'};localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();const a=A();
  ck('oldD',a.dew.q1===1&&a.sand.q1===1&&a.snow.q1===0&&a.snow.q2===0&&!a.snow.dug.length,{all:a})}
 {const z=T.loadVil({snow:{q1:9,q2:-1,dug:[0,0,7,'1',2]}});ck('loadVilBad',z.snow.q1===0&&z.snow.q2===0&&z.snow.dug.join()==='0,2',{z})}
 // 11) 몽글이 걷는 중 땅속에 들어가면 집 자리로 · 쓰러져도 집 자리로
 const walking=()=>{const s=JSON.parse(JSON.stringify(keep));s.vil.snow={q1:2,q2:1,dug:[0,1,2]};localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();
  G().enemies=G().enemies.filter(e=>Math.hypot(e.x-34.5,e.y-24.5)>12);tp(35.0,24.0);tick(3.5);return npc('calf').walk};
 {const w1=walking(),inn=T.enterDungeon(2);T.exitDungeon();tick(.2);const c=npc('calf');
  ck('dungeonHome',w1&&inn&&!c.walk&&near(c,52.4,20.5,.01)&&S().q2===2,{walkBefore:w1,calf:c})}
 {const w1=walking();T.die();tick(.2);const c=npc('calf');ck('dieHome',w1&&!c.walk&&near(c,52.4,20.5,.01)&&S().q2===2,{walkBefore:w1,calf:c})}
 R.ok=fail.length===0;R.fail=fail;return JSON.stringify(R)})()
