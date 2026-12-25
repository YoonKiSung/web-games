// 사막 마을 「모래샘」 부탁 시나리오 (python3 tools/playtest.py --js tools/scenarios/village_desert.js)
// 세계 불변(지형 10칸·적 배치 그대로) → 석이 할아버지 부탁 ① → 칼로 덤불(안 베어짐)·상자 그림자(안 잘림) → 전갈 그림자로 우물 덤불 3개 → 우물 물(쿨다운)
// → 단비 부탁 ② → 덤불 0 전 콩이 틈 막힘 → 울음 → 전갈 그림자로 덤불 0 → 콩이 출발·귀가 → 보답 → 새로고침 복원 → 옛 저장 ⓐⓑⓒ
// → 콩이 걷는 중 땅속 들어가면 집 자리 → 마을 안 안전(안에선 안 쫓고 밖에선 쫓음)
// 결과의 ok가 false면 playtest.py가 실패로 끝난다(fail에 이유)
(()=>{const T=__T,R={},fail=[],ck=(k,v,info)=>{R[k]=info===undefined?v:{ok:!!v,...info};if(!v)fail.push(k);return v};
 const G=()=>T.G(),P=()=>T.P(),A=()=>T.village().all,S=()=>A().sand,npc=id=>T.village().npcs.find(n=>n.id===id),th=()=>T.thorns();
 const tick=s=>{for(let i=0;i<s/.02;i++){P().inv=9;T.update(.02)}};
 const total=()=>{const g=G();let n=g.xp;for(let l=1;l<g.lv;l++)n+=T.NEED[l];return n}; // 누적 경험치
 const saved=()=>JSON.parse(localStorage.getItem('shadowlantern_v2')||'null');
 const near=(a,x,y,r)=>Math.hypot(a.x-x,a.y-y)<=r;
 const tp=(x,y)=>{const p=P();p.x=x;p.y=y;p.vx=p.vy=0;tick(.1)};
 const note=()=>{T.openMap();const s=document.getElementById('questNote').textContent;T.closeMap();return s};
 // 바꾸기 전(PR #13) 적 배치 [type,hx,hy] — 수호자 4 포함 51
 const EN0=[["slime",6.5,36.5],["slime",19.5,44.5],["slime",23.5,49.5],["slime",1.5,48.5],["slime",20.5,46.5],["slime",3.5,34.5],["slime",20.5,44.5],["slime",20.5,45.5],["slime",6.5,36.5],["beetle",24.5,60.5],["beetle",3.5,40.5],["scorpion",54.5,47.5],["scorpion",34.5,54.5],["scorpion",46.5,54.5],["scorpion",44.5,56.5],["scorpion",48.5,41.5],["scorpion",56.5,46.5],["scorpion",45.5,36.5],["scorpion",57.5,58.5],["slime",46.5,44.5],["slime",35.5,37.5],["beetle",42.5,34.5],["beetle",34.5,37.5],["wolf",39.5,18.5],["wolf",34.5,20.5],["wolf",37.5,14.5],["wolf",39.5,27.5],["wolf",41.5,4.5],["wolf",38.5,29.5],["wolf",38.5,19.5],["wolf",37.5,3.5],["slime",39.5,13.5],["slime",61.5,19.5],["beetle",36.5,28.5],["beetle",38.5,26.5],["spirit",27.5,18.5],["spirit",1.5,19.5],["spirit",7.5,21.5],["spirit",28.5,16.5],["spirit",24.5,11.5],["spirit",18.5,16.5],["spirit",2.5,9.5],["scorpion",15.5,22.5],["scorpion",24.5,3.5],["scorpion",27.5,8.5],["beetle",23.5,1.5],["beetle",27.5,27.5],["bear",16.5,38.5],["scorpKing",55.5,38.5],["giant",52.5,10.5],["ashKing",10.5,6.5]];
 // 1) 새 게임 · 세계 불변
 G().visited[1]=1;
 {const en=G().enemies.map(e=>[e.type,e.hx,e.hy]),inV=G().enemies.filter(e=>!e.boss&&Math.hypot(e.hx-58.5,e.hy-52.5)<4);
  ck('world',JSON.stringify(en)===JSON.stringify(EN0)&&!inV.length&&T.solid(56,50)&&T.solid(61,51)&&T.solid(58,53)&&G().base[60][51]==='.'&&T.vilSolidAt(56,50)==='house'&&T.vilSolidAt(58,53)==='well',{enemies:en.length,inVillage:inV.length})}
 ck('thorns0',th().every(t=>!t.cut)&&th().length===4&&T.solid(51,60)&&T.thornAt(51,60)&&S().q1===0&&S().q2===0,{thorns:th(),sand:S()});
 // 2) 할아버지 곁 → 부탁 ①
 tp(58.5,50.6);tick(8);{const hn=document.getElementById('hint').textContent,qn=note();ck('q1',S().q1===1&&qn.includes('우물 덤불')&&hn.includes('보랏빛 불씨')&&!hn.includes('그림자 칸'),{q1:S().q1,note:qn,hint:hn})}
 // 3) 칼로 덤불 3을 친다 → 안 베어짐 / 상자 그림자를 곁에 두어도 안 잘림
 tp(58.5,55.6);P().cd=0;P().face={x:0,y:-1};T.swing();
 ck('sword',(G().seen.sthorn||G().seen.snoscorp)&&T.solid(58,54)&&!th()[3].cut&&T.sfxLog().slice(-3).includes('deny'),{seen:[!!G().seen.sthorn,!!G().seen.snoscorp]});
 G().rec.push('crate');G().sel=G().rec.indexOf('crate');tp(60.5,54.5);fc(-1,0);T.place();tick(2);
 ck('crateNoCut',G().crates.some(c=>c.shadow&&c.tx===59&&c.ty===54)&&!th()[3].cut,{});G().crates=G().crates.filter(c=>!c.shadow);
 // 4) 전갈 그림자 한 번으로 우물 덤불 3개(15초 안) → 부탁 ① 완료 +20
 {G().rec.push('scorpion');G().sel=G().rec.indexOf('scorpion');tp(58.5,50.9);fc(0,1);const x0=total();T.place();const placed=G().allies.some(a=>a.type==='scorpion');
  let s=0;while(s<15&&!(th()[1].cut&&th()[2].cut&&th()[3].cut)){tick(.25);s+=.25}
  ck('well',placed&&th()[1].cut&&th()[2].cut&&th()[3].cut&&!th()[0].cut&&S().q1===2&&total()-x0===20&&!T.solid(57,53)&&!T.solid(58,54),{placed,sec:s,thorns:th(),q1:S().q1,xp:total()-x0})}
 // 5) 우물 물: 가득 → 90초 쿨다운
 {const p=P();p.hp=1;go(58.5,52.3);tick(.5);const a=p.hp===p.maxHp;p.hp=1;tick(1);ck('wellWater',a&&p.hp===1,{full:a,after:p.hp});p.hp=p.maxHp}
 // 6) 단비 곁 → 부탁 ②
 gp(59.4,52.6);tick(12);{const qn=note();ck('q2',S().q2===1&&qn.includes('콩이 찾기'),{q2:S().q2,note:qn})}
 // 7) 덤불 0 전에는 콩이 틈에 못 감 → 남쪽 길에서 울음
 {const np=gp(50.5,60.5);G().enemies=G().enemies.filter(e=>Math.hypot(e.x-52,e.y-60)>9);const at=gp(52.5,58.0);tick(3);const f=npc('fox');
  ck('foxCry',np==='NOPATH'&&String(f.say).includes('끼잉')&&near(f,50.5,60.6,.01),{nopath:np,at,p:[P().x,P().y],say:f.say})}
 // 8) 덤불 0 동쪽에서 서쪽으로 전갈 그림자 → 덤불 0 잘림
 {G().allies=[];gp(53.6,60.5);fc(-1,0);T.place();let s=0;while(s<8&&!th()[0].cut){tick(.25);s+=.25}ck('thorn0',th()[0].cut&&!T.solid(51,60),{sec:s})}
 // 9) 콩이 곁 → 출발
 {gp(51.6,60.5);tick(3);const f=npc('fox');ck('foxGo',f.walk&&S().q2===2&&saved()?.vil?.sand?.q2===2,{fox:f,q2:S().q2})}
 // 10) 혼자 집으로(25초 안) → 단비 보답 +30, 체력 가득
 {let s=0;while(npc('fox').walk&&s<25){tick(.5);s+=.5}const f=npc('fox');ck('foxHome',!f.walk&&near(f,60.9,53.3,.3),{sec:s,fox:[f.x,f.y]})}
 {const x0=total();P().hp=1;gp(59.4,52.6);tick(10);ck('reward2',S().q2===3&&total()-x0===30&&P().hp===P().maxHp,{q2:S().q2,xp:total()-x0,hp:[P().hp,P().maxHp]})}
 // 10b) 말풍선이 오른쪽 둥근 버튼·미니맵 밑으로 들어가지 않는다(콩이 쪽, P=(59.6,54.6))
 {tp(59.6,54.6);let hit=null,said=false;for(let k=0;k<200&&!hit;k++){tick(.05);T.render(.05);const f=npc('fox');if(!f.say)continue;said=true;const b=T.bubble(),r=b.rect;
   if(r&&b.avoid.some(a=>r.x<a.r&&r.x+r.w>a.l&&r.y<a.b&&r.y+r.h>a.t))hit={r,avoid:b.avoid}}
  ck('bubbleClear',said&&!hit,{said,hit,rect:T.bubble().rect})}
 ck('noteDone',note().includes('콩이 찾기 · 완료')&&note().includes('우물 덤불 걷기 · 완료'),{note:note()});
 // 11) 새로고침 복원 → 옛 저장 ⓐ vil 없음 ⓑ 평평한 형식 ⓒ 깨진 값
 {T.reload();const s=S(),f=npc('fox');
  ck('reload',s.q1===2&&s.q2===3&&[...s.cut].sort().join()==='0,1,2,3'&&!T.solid(51,60)&&!T.solid(57,53)&&!T.solid(59,53)&&!T.solid(58,54)&&near(f,60.9,53.3,.01),{sand:s,fox:[f.x,f.y]})}
 const keep=saved();
 {const s=saved();delete s.vil;localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();const a=A();
  ck('oldA',a.dew.q1===0&&a.dew.q2===0&&!a.dew.shown.length&&a.sand.q1===0&&a.sand.q2===0&&!a.sand.cut.length&&T.solid(51,60)&&near(npc('fox'),50.5,60.6,.01),{all:a})}
 {const s=saved();s.vil={q1:3,q2:2,shown:['crate','slime']};localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();const a=A();
  const ok1=a.dew.q1===3&&a.dew.q2===2&&a.dew.shown.join()==='crate,slime'&&a.sand.q1===0&&a.sand.q2===0&&!a.sand.cut.length&&T.village().vil.q1===3;
  T.gainXp(1);const sv=saved().vil;ck('oldB',ok1&&sv.dew?.q1===3&&!('q1'in sv)&&sv.sand?.q1===0,{all:a,savedVil:sv})}
 {const s=saved();s.vil='x';localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();const a=A();
  ck('oldC',a.dew.q1===0&&a.sand.q2===0&&!a.sand.cut.length,{all:a})}
 {const z=T.loadVil({dew:'x',sand:{q1:9,q2:-1,cut:[0,0,7,'1',2]}});ck('loadVilBad',z.dew.q1===0&&z.sand.q1===0&&z.sand.q2===0&&z.sand.cut.join()==='0,2',{z})}
 // 12) 콩이 걷는 중 땅속에 들어가면 집 자리로
 {const s=JSON.parse(JSON.stringify(keep));s.vil.sand={q1:2,q2:1,cut:[0,1,2,3]};localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();
  const f0=npc('fox');tp(51.6,60.5);tick(3);const w=npc('fox').walk;const inn=T.enterDungeon(1);T.exitDungeon();tick(.2);const f=npc('fox');
  ck('dungeonHome',near(f0,50.5,60.6,.01)&&w&&inn&&!f.walk&&near(f,60.9,53.3,.01)&&S().q2===2,{walkBefore:w,fox:f})}
 // 13) 마을 안 안전: 안(58.5,54.6)에서는 전갈이 쫓지 않고, 밖(58.5,56.4)에서는 쫓는다
 {G().enemies=[];const sc=T.spawn('scorpion',58.5,57.5),p=P();G().allies=[];
  p.x=58.5;p.y=54.6;p.hp=p.maxHp;p.inv=0;const h0=p.hp;for(let i=0;i<200;i++)T.update(.02);
  const dIn=Math.hypot(sc.x-p.x,sc.y-p.y),hIn=p.hp,inV=T.inVillage(p.x,p.y);
  p.x=58.5;p.y=56.4;p.inv=0;sc.x=sc.hx;sc.y=sc.hy+1.2;let dMin=9;for(let i=0;i<100;i++){T.update(.02);dMin=Math.min(dMin,Math.hypot(sc.x-p.x,sc.y-p.y))}
  ck('safe',inV&&dIn>2.5&&hIn===h0&&!T.inVillage(58.5,56.4)&&dMin<1.5,{inVillage:inV,distIn:+dIn.toFixed(2),hp:[h0,hIn],distOutMin:+dMin.toFixed(2)});P().hp=P().maxHp}
 R.ok=fail.length===0;R.fail=fail;return JSON.stringify(R)})()
