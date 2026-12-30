// 화산 마을 「잉걸터」 부탁 시나리오 (python3 tools/playtest.py --js tools/scenarios/village_volcano.js)
// 세계 불변(지형 10칸·적 47마리 그대로) → 곱단 할머니 부탁 ① → 상자·늑대 그림자로는 안 깨짐 → 정령 그림자로 알 셋(12초 안)
// → 솔빛 부탁 ② → 섬 앞 늑대는 거절 · 정령은 용암 위로 나와 꽃 피움(4초 안) → 보답 → 새로고침 복원 → 옛 저장 ⓐ~ⓔ
// → 적을 둔 채 바로 꺼내기 10번 → 땅속(꺼진 화로 굴)에선 정령이 용암을 못 건넘 → 재의 왕 해자 용암엔 정령 못 꺼냄 → 할머니·호롱이 말풍선 안 겹침
// 결과의 ok가 false면 playtest.py가 실패로 끝난다(fail에 이유)
(()=>{const T=__T,R={},fail=[],ck=(k,v,info)=>{R[k]=info===undefined?v:{ok:!!v,...info};if(!v)fail.push(k);return v};
 const G=()=>T.G(),P=()=>T.P(),A=()=>T.village().all,S=()=>A().ash,eg=()=>T.eggs();
 const tick=s=>{for(let i=0,n=Math.round(s/.02);i<n;i++){P().inv=9;T.update(.02)}};
 const total=()=>{const g=G();let n=g.xp;for(let l=1;l<g.lv;l++)n+=T.NEED[l];return n}; // 누적 경험치
 const saved=()=>JSON.parse(localStorage.getItem('shadowlantern_v2')||'null');
 const tp=(x,y)=>{const p=P();p.x=x;p.y=y;p.vx=p.vy=0;tick(.1)};
 const note=()=>{T.openMap();const s=document.getElementById('questNote').textContent;T.closeMap();return s};
 const pick=t=>{if(!G().rec.includes(t))G().rec.push(t);G().sel=G().rec.indexOf(t)};
 const fresh=()=>{localStorage.removeItem('shadowlantern_v2');T.reload();G().visited[3]=1;G().lit=[true,true,true,false]};
 const spirits=()=>G().allies.filter(a=>a.type==='spirit');
 // 바꾸기 전(PR #15) 적 배치 [type,hx,hy] — 수호자 4 포함 51
 const EN0=[["slime",6.5,36.5],["slime",19.5,44.5],["slime",23.5,49.5],["slime",1.5,48.5],["slime",20.5,46.5],["slime",3.5,34.5],["slime",20.5,44.5],["slime",20.5,45.5],["slime",6.5,36.5],["beetle",24.5,60.5],["beetle",3.5,40.5],["scorpion",54.5,47.5],["scorpion",34.5,54.5],["scorpion",46.5,54.5],["scorpion",44.5,56.5],["scorpion",48.5,41.5],["scorpion",56.5,46.5],["scorpion",45.5,36.5],["scorpion",57.5,58.5],["slime",46.5,44.5],["slime",35.5,37.5],["beetle",42.5,34.5],["beetle",34.5,37.5],["wolf",39.5,18.5],["wolf",34.5,20.5],["wolf",37.5,14.5],["wolf",39.5,27.5],["wolf",41.5,4.5],["wolf",38.5,29.5],["wolf",38.5,19.5],["wolf",37.5,3.5],["slime",39.5,13.5],["slime",61.5,19.5],["beetle",36.5,28.5],["beetle",38.5,26.5],["spirit",27.5,18.5],["spirit",1.5,19.5],["spirit",7.5,21.5],["spirit",28.5,16.5],["spirit",24.5,11.5],["spirit",18.5,16.5],["spirit",2.5,9.5],["scorpion",15.5,22.5],["scorpion",24.5,3.5],["scorpion",27.5,8.5],["beetle",23.5,1.5],["beetle",27.5,27.5],["bear",16.5,38.5],["scorpKing",55.5,38.5],["giant",52.5,10.5],["ashKing",10.5,6.5]];
 // 1) 새 게임 · 세계 불변
 G().visited[3]=1;G().lit=[true,true,true,false];
 {const en=G().enemies.map(e=>[e.type,e.hx,e.hy]),inV=G().enemies.filter(e=>!e.boss&&Math.hypot(e.hx-20.5,e.hy-26.8)<4.5);
  ck('world',JSON.stringify(en)===JSON.stringify(EN0)&&!inV.length&&T.solid(16,25)&&T.solid(23,26)&&T.solid(5,21)&&!T.solid(5,20)&&!T.solid(20,28)&&!T.solid(18,27)
   &&T.vilSolidAt(16,25)==='house'&&T.vilSolidAt(23,26)==='house'&&!T.solidFly(5,21)&&T.solidFly(16,25)&&T.solid(46,18)&&T.solid(58,53)&&T.solid(2,52),{enemies:en.length,inVillage:inV.length})}
 ck('eggs0',eg().length===3&&eg().every(e=>!e.warm&&!T.solid(e.x,e.y))&&T.bud().bloom===false&&S().q1===0&&S().q2===0&&S().warm.length===0,{eggs:eg(),bud:T.bud(),ash:S()});
 // 2) 할머니 곁 → 부탁 ① (정령 기록 없음 → 기록 안내 힌트)
 tp(18.2,28.4);tick(8);{const hn=document.getElementById('hint').textContent,qn=note();ck('q1',S().q1===1&&qn.includes('식은 알')&&hn.includes('보랏빛 불씨'),{q1:S().q1,note:qn,hint:hn})}
 // 3) 상자·늑대 그림자를 마당에 꺼내도, 칼로 알을 쳐도 안 깨짐
 {pick('crate');tp(20.5,27.4);fc(0,1);T.place();const c=G().crates.some(k=>k.shadow);tick(4);G().crates=G().crates.filter(k=>!k.shadow);
  pick('wolf');tp(20.5,27.4);fc(0,1);T.place();const w=G().allies.some(a=>a.type==='wolf');tick(4);G().allies=[];
  tp(17.5,27.6);P().cd=0;fc(0,1);T.swing();tick(.3);const fxs=G().fx.map(f=>f.text);
  ck('noWarm',c&&w&&eg().every(e=>!e.warm)&&S().q1===1&&fxs.includes('살살 품어 줘야 해요')&&!!G().seen.ashnospirit,{crate:c,wolf:w,eggs:eg(),fx:fxs})}
 // 4) 정령 그림자 한 번으로 알 셋(12초 안) → 부탁 ① 완료 +25, 병아리 셋
 {pick('spirit');tp(20.5,27.4);fc(0,1);const x0=total(),l0=T.sfxLog().length;T.place();const placed=spirits().length===1;
  const t0=G().time;let s=0;while(s<12&&S().q1!==2){tick(.1);s=G().time-t0}const xp=total()-x0,log=T.sfxLog().slice(Math.max(0,l0-5));
  for(let k=0;k<20;k++)T.render(.05);const ns=T.nests();
  ck('eggs',placed&&s<12&&eg().every(e=>e.warm)&&S().q1===2&&xp===25&&['warm','hatch','cluck'].every(k=>log.includes(k))&&ns&&ns.every(n=>n.chick&&!n.egg)&&P().hp===P().maxHp,{placed,sec:+s.toFixed(1),eggs:eg(),q1:S().q1,xp,nests:ns,log:log.filter(k=>['warm','hatch','cluck'].includes(k))})}
 G().allies=[];
 // 5) 솔빛 곁 → 부탁 ②
 tp(22.8,28.4);tick(10);{const qn=note();ck('q2',S().q2===1&&qn.includes('잉걸꽃')&&!!G().seen.aq2,{q2:S().q2,note:qn})}
 // 6) 적을 치우고 섬 앞 (5.5,22.5)에서 북쪽 → 늑대 그림자는 용암 위에 못 나옴
 G().enemies=G().enemies.filter(e=>e.boss);
 {tp(5.5,22.5);fc(0,-1);pick('wolf');const n0=G().allies.length;T.place();const fxs=G().fx.map(f=>f.text);
  ck('wolfLava',G().allies.length===n0&&fxs.includes('공간이 부족해요'),{allies:G().allies.length,fx:fxs})}
 // 7) 정령 그림자는 용암 위에 나와 섬으로 → 4초 안에 꽃 핌, 그 뒤 플레이어 곁으로 돌아옴
 {tp(5.5,22.5);fc(0,-1);pick('spirit');const l0=T.sfxLog().length;G().fx=[];T.place();const a=spirits()[0],onLava=!!a&&T.G().map[Math.floor(a.y)][Math.floor(a.x)]==='V';
  const t0=G().time;let s=0,onIsland=false;while(s<4&&S().q2<2&&a){tick(.04);s=G().time-t0;if(a.x>5&&a.x<6&&a.y>20&&a.y<21)onIsland=true}
  const log=T.sfxLog().slice(l0),sv=saved()?.vil?.ash;for(let k=0;k<20;k++)T.render(.05);
  ck('bloom',!!a&&s<4&&onLava&&!G().fx.some(f=>f.text==='공간이 부족해요')&&T.bud().bloom&&S().q2===2&&onIsland&&sv?.q2===2&&log.includes('bloom')&&T.bloomShown()===true,{placed:!!a,onLava,sec:+s.toFixed(2),q2:S().q2,onIsland,saved:sv,bloomShown:T.bloomShown()});
  const b0=G().time;while(G().time-b0<4&&a&&G().allies.includes(a)&&a.back)tick(.1);const b=G().time-b0; // 섬에 갇히지 않고 플레이어 곁(1.6칸)으로 돌아옴
  const back=!!a&&Math.hypot(a.x-P().x,a.y-P().y)<=1.65&&!a.back,at0=a?[+a.x.toFixed(2),+a.y.toFixed(2)]:null;
  tp(5.5,24.5);tick(3); // 플레이어가 물러나면 섬·용암에 갇히지 않고 따라 나옴
  ck('flyBack',back&&G().allies.includes(a)&&Math.hypot(a.x-P().x,a.y-P().y)<=1.7&&a.y>21.5,{sec:+b.toFixed(1),at0,at:a?[+a.x.toFixed(2),+a.y.toFixed(2)]:null})}
 G().allies=[];
 // 8) 솔빛 곁 → 보답 +35, 체력 가득
 {const x0=total();P().hp=1;tp(22.8,28.4);tick(10);ck('reward2',S().q2===3&&total()-x0===35&&P().hp===P().maxHp,{q2:S().q2,xp:total()-x0,hp:[P().hp,P().maxHp]})}
 ck('noteDone',note().includes('식은 알 데우기 · 완료')&&note().includes('잉걸꽃 피우기 · 완료'),{note:note()});
 // 9) 새로고침 복원 → 옛 저장 ⓐ vil 없음 ⓑ 평평한 PR #13 ⓒ PR #14 {dew,sand} ⓓ PR #15 {dew,sand,snow} ⓔ 깨진 ash
 {T.reload();for(let k=0;k<5;k++)T.render(.05);const s=S(),ns=T.nests();
  ck('reload',s.q1===2&&s.q2===3&&[...s.warm].sort().join()==='0,1,2'&&ns&&ns.every(n=>n.chick)&&T.bloomShown()===true,{ash:s,nests:ns,bloom:T.bloomShown()})}
 const def=a=>a.ash.q1===0&&a.ash.q2===0&&a.ash.warm.length===0;
 {const s=saved();delete s.vil;localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();const a=A();ck('oldA',def(a)&&a.dew.q1===0&&a.snow.q1===0,{all:a})}
 {const s=saved();s.vil={q1:3,q2:2,shown:['crate','slime']};localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();const a=A();ck('oldB',def(a)&&a.dew.q1===3&&a.dew.q2===2,{all:a})}
 {const s=saved();s.vil={dew:{q1:3,q2:2,shown:['crate']},sand:{q1:2,q2:3,cut:[0,1,2,3]}};localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();const a=A();
  ck('oldC',def(a)&&a.sand.q2===3&&a.sand.cut.length===4,{all:a})}
 {const s=saved();s.vil={dew:{q1:3,q2:2,shown:['crate']},sand:{q1:2,q2:3,cut:[0,1,2,3]},snow:{q1:2,q2:3,dug:[0,1,2]}};localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();const a=A();
  T.gainXp(1);const sv=saved().vil;
  ck('oldD',def(a)&&a.dew.q1===3&&a.sand.q2===3&&a.snow.q1===2&&a.snow.q2===3&&a.snow.dug.length===3&&sv.ash?.q1===0&&sv.snow?.q2===3,{all:a,savedVil:sv})}
 {const s=saved();s.vil={dew:{q1:1},sand:{q1:1},snow:{q1:1},ash:'x'};localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();const a=A();
  const z=T.loadVil({ash:{q1:9,q2:-1,warm:[0,0,7]}}),z2=T.loadVil({ash:[1,2]});
  ck('oldE',def(a)&&a.snow.q1===1&&z.ash.q1===0&&z.ash.q2===0&&z.ash.warm.join()==='0'&&z2.ash.warm.length===0,{all:a,z,z2})}
 // 10) (새 게임) 적을 그대로 둔 채 섬 앞에서 바로 정령 그림자를 꺼내기 10번 → 핀 횟수(8번 이상이면 통과)
 {let ok=0;const secs=[];for(let k=0;k<10;k++){fresh();pick('spirit');tp(5.5,22.5);fc(0,-1);P().hp=P().maxHp;T.place();const t0=G().time;let s=0;while(s<6&&S().q2<2){tick(.04);s=G().time-t0}if(S().q2>=2){ok++;secs.push(+s.toFixed(2))}}
  ck('blooms10',ok>=8,{bloomed:ok,of:10,secs})}
 // 11) (새 게임) 땅속 「꺼진 화로 굴」: 동쪽 용암 (12,8)을 보고는 정령 그림자를 못 꺼냄 · 북쪽에 꺼내 6초 두어도 용암을 건너지 않고 동쪽 화로는 그대로
 {fresh();pick('spirit');const inn=T.enterDungeon(3);tp(11.4,8.5);fc(1,0);T.place();const east=spirits().length;
  fc(0,-1);T.place();const a=spirits()[0];let maxX=a?a.x:0;for(let i=0;i<300;i++){P().inv=9;P().x=11.4;P().y=8.5;T.update(.02);if(a&&G().allies.includes(a))maxX=Math.max(maxX,a.x)}
  ck('dungeon',inn&&east===0&&!!a&&maxX<12&&G().map[5][14]==='B',{entered:inn,eastPlaced:east,maxX:+maxX.toFixed(2),brazier:G().map[5][14]});T.exitDungeon()}
 // 12) (새 게임) 재의 왕 해자 용암을 보고는 정령 그림자를 못 꺼냄((10.5,13.5) 북쪽 · 해자 동쪽 둑 (5.5,6.5) 서쪽) · 꽃이 핀 뒤엔 섬 앞 용암도 거절
 {fresh();pick('spirit');const tries=[[10.5,13.5,0,-1],[5.5,6.5,-1,0]].map(([x,y,dx,dy])=>{G().allies=[];G().fx=[];tp(x,y);fc(dx,dy);T.place();
   return{at:[x,y],placed:spirits().length,deny:G().fx.some(f=>f.text==='공간이 부족해요'),flyOk:T.budFlyOk(P().x+dx*.9,P().y+dy*.9)}});
  G().allies=[];G().vil.ash.q2=2;G().fx=[];tp(5.5,22.5);fc(0,-1);T.place();const after=spirits().length;G().vil.ash.q2=0;G().allies=[];
  ck('moat',tries.every(t=>t.placed===0&&t.deny&&!t.flyOk)&&after===0&&T.budFlyOk(5.5,21.5),{tries,afterBloom:after})}
 // 13) (새 게임) 부탁 ①을 받고 (20.5,27.4)로 가면 할머니 말풍선이 보이고, 호롱이 말풍선과 겹치지 않음
 {fresh();tp(19,27.4);for(let k=0;k<200&&S().q1===0;k++)tick(.05);tp(20.5,27.4);
  const npc=id=>G().npcs.find(n=>n.id===id),ov=(a,b)=>a.x<b.x+b.w&&a.x+a.w>b.x&&a.y<b.y+b.h&&a.y+a.h>b.y;let bad=null,gs=0,hs=0;
  for(let k=0;k<60;k++){tick(.05);T.render(.05);const b=T.bubble(),g=b.all.find(q=>q.id==='gopdan'),h=b.all.find(q=>q.id==='hen');if(npc('gopdan').say&&g)gs++;if(npc('hen').say&&(h||b.hid.includes('hen')))hs++;
   for(let i=0;i<b.all.length;i++)for(let j=i+1;j<b.all.length;j++)if(ov(b.all[i],b.all[j]))bad={a:b.all[i],b:b.all[j]}}
  ck('henBubble',S().q1===1&&gs>0&&hs>0&&!bad,{q1:S().q1,gopdanShown:gs,henTalking:hs,overlap:bad,last:T.bubble().all})}
 R.ok=fail.length===0;R.fail=fail;return JSON.stringify(R)})()
