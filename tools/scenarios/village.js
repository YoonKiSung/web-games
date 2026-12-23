// 숲 마을 「이슬골」 부탁 시나리오 (python3 tools/playtest.py --js tools/scenarios/village.js)
// 새 게임 → 할머니에게 부탁 ① → 상자 기록·누리에게 부탁 ② → 무대에 상자 → 강 메우기 → 개울 메우기 → 딱정벌레 겁먹음 → 보리 귀가 → 보답
// → 슬라임 그림자로 무대 완료(같은 종류 반복은 경험 없음) → 새로고침 복원 → 옛 저장(vil 없음) 호환 → 걷는 중 땅속 들어가면 보리는 집
// 결과의 ok가 false면 playtest.py가 실패로 끝난다(fail에 이유)
(()=>{const T=__T,R={},fail=[],ck=(k,v,info)=>{R[k]=info===undefined?v:{ok:!!v,...info};if(!v)fail.push(k);return v};
 const G=()=>T.G(),P=()=>T.P(),V=()=>T.village(),kid=()=>V().npcs.find(n=>n.id==='kid');
 const tick=s=>{for(let i=0;i<s/.02;i++){P().inv=9;T.update(.02)}};
 const total=()=>{const g=G();let n=g.xp;for(let l=1;l<g.lv;l++)n+=T.NEED[l];return n}; // 누적 경험치
 const saved=()=>JSON.parse(localStorage.getItem('shadowlantern_v2')||'null');
 const near=(a,x,y,r)=>Math.hypot(a.x-x,a.y-y)<=r;
 // 0) 세계 불변
 ck('world',T.solid(2,52)&&T.solid(6,53)&&G().base[45][3]==='W'&&!T.solid(4,52)&&!T.solid(5,55),{});
 // 1) 새 게임 기본값
 {const v=V().vil,k=kid();ck('start',v.q1===0&&v.q2===0&&v.shown.length===0&&near(k,2.5,43.4,.01)&&G().map[45][3]==='W',{vil:v,kid:[k.x,k.y]})}
 // 2) 할머니 곁에서 12초 → 부탁 ①, 큰 지도에 보리 찾기
 gp(4.5,55.8);tick(12);T.openMap();const qn=document.getElementById('questNote').textContent;T.closeMap();
 ck('q1',V().vil.q1===1&&qn.includes('보리 찾기'),{q1:V().vil.q1,note:qn});
 // 3) 상자 기록 → 누리 곁 10초 → 부탁 ② → 무대에 상자
 gp(11.3,55.5);fc(1,0);T.record();ck('recCrate',G().rec.includes('crate'));
 gp(7.4,56.2);tick(10);ck('q2',V().vil.q2===1,{q2:V().vil.q2});
 G().sel=G().rec.indexOf('crate');gp(5.5,56.5);fc(0,-1);T.place();tick(.3);
 {const v=V().vil,pup=V().npcs.find(n=>n.id==='puppeteer');ck('stageCrate',v.shown.join()==='crate'&&v.q2===1,{shown:v.shown,say:pup.say})}
 // 4) 강 메우기 (8,51)·(8,50)
 gp(8.5,52.5);fc(0,-1);T.place();go(8.5,51.5);fc(0,-1);T.place();ck('river',G().map[51][8]==='F'&&G().map[50][8]==='F');
 // 5) 개울 (3,45) 메우기
 const r5=gp(3.5,46.6);fc(0,-1);T.place();ck('stream',G().map[45][3]==='F'&&G().filled.includes(2883),{at:r5});
 // 6) 겁먹음: 덤불숲 원래 적을 치우고, 멈춰 둔 딱정벌레를 보리 곁 (3.5,42.0)에
 G().enemies=G().enemies.filter(e=>Math.hypot(e.x-2.5,e.y-43.4)>9);const bt=T.spawn('beetle',3.5,42.0);bt.stun=999;
 gp(2.5,44.6);tick(6);{const k=kid();ck('fear',!k.walk&&String(k.say).includes('딱정벌레가 무서워요')&&V().vil.q1===1,{kid:k,seenHint:!!G().seen.vfear})}
 // 7) 딱정벌레를 치우면 출발
 G().enemies=G().enemies.filter(e=>e!==bt);tick(4);{const k=kid();ck('go',k.walk&&V().vil.q1===2&&saved()?.vil?.q1===2,{kid:k})}
 // 8) 혼자 걸어서 집으로(최대 25초) → 할머니 보답
 {let s=0;while(kid().walk&&s<25){tick(.5);s+=.5}const k=kid();ck('home',!k.walk&&near(k,4.6,54.4,.3),{sec:s,kid:[k.x,k.y]})}
 {const x0=total();P().hp=1;gp(3.5,55.6);tick(10);const v=V().vil;ck('reward1',v.q1===3&&total()-x0===25&&P().hp===P().maxHp,{q1:v.q1,xp:total()-x0,hp:[P().hp,P().maxHp]})}
 // 9) 슬라임 처치·기록 → 무대 완료(+15), 같은 종류는 경험 없음
 {gp(5.5,58.5);fc(0,-1);G().enemies=G().enemies.filter(e=>Math.hypot(e.x-P().x,e.y-P().y)>10);const sl=T.spawn('slime',5.5,57.7);
  for(let k=0;k<12&&G().enemies.includes(sl);k++){fc(sl.x-P().x,sl.y-P().y);T.swing();tick(.4)}
  const w=G().wisps.find(w=>w.type==='slime');if(w){go(w.x,Math.min(w.y+.8,59.4));fc(w.x-P().x,w.y-P().y);T.record()}
  ck('recSlime',G().rec.includes('slime'),{killed:!G().enemies.includes(sl),wisp:!!w})}
 {G().sel=G().rec.indexOf('slime');const x0=total();gp(5.5,56.5);fc(0,-1);T.place();tick(.3);const v=V().vil,x1=total();
  ck('stage2',v.q2===2&&x1-x0===15&&v.shown.join()==='crate,slime',{q2:v.q2,xp:x1-x0,shown:v.shown});
  tick(.5);go(5.5,56.5);fc(0,-1);T.place();tick(.5);ck('stageRepeat',total()===x1&&V().vil.shown.length===2,{xp:total()-x1})}
 // 10) 새로고침: vil 그대로, 보리 집, 개울 메움
 {const before=JSON.stringify(V().vil);T.reload();const k=kid();ck('reload',JSON.stringify(V().vil)===before&&near(k,4.6,54.4,.01)&&G().map[45][3]==='F'&&G().filled.includes(2883),{vil:V().vil,kid:[k.x,k.y]})}
 // 11) 옛 저장(vil 없음) → 기본값, 보리는 덤불숲 / 걷는 중 땅속에 들어가면 집 자리
 {const s=saved();delete s.vil;localStorage.setItem('shadowlantern_v2',JSON.stringify(s));T.reload();const v=V().vil,k=kid();
  ck('oldSave',v.q1===0&&v.q2===0&&v.shown.length===0&&near(k,2.5,43.4,.01),{vil:v,kid:[k.x,k.y]})}
 {G().enemies=G().enemies.filter(e=>Math.hypot(e.x-2.5,e.y-43.4)>9);const p=P();p.x=2.5;p.y=44.6;tick(5);const w=kid().walk;
  const inn=T.enterDungeon(0);T.exitDungeon();tick(.2);const k=kid();ck('dungeonHome',w&&inn&&!k.walk&&near(k,4.6,54.4,.01)&&V().vil.q1===2,{walkBefore:w,kid:k})}
 R.ok=fail.length===0;R.fail=fail;return JSON.stringify(R)})()
