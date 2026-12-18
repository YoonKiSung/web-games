// 설원 지하 던전 「얼음 우리 동굴」 퍼즐 시나리오 (python3 tools/playtest.py --js tools/scenarios/snow_dungeon.js)
// 계단으로 내려가기 → 상자 기록 → 얼음 구멍 메우기 → 미끼 없이 문 열리지 않음 확인 → 몬스터 그림자 미끼 → 문 열림·보물 방 → 머루 → 우리 늑대 못 때림 → 계단으로 나오기
(()=>{const T=__T,G=T.G(),P=T.P(),R={},tick=(s)=>{for(let i=0;i<s/.02;i++){P.inv=9;P.hp=P.maxHp;T.update(.02)}};
 // 층이 바뀌면 바로 멈추는 걷기(go는 목표까지 계속 걸어 층을 바꾼 뒤에도 움직임)
 const walkTo=(dx,dy,n=60)=>{const u=G.under;for(let i=0;i<n&&G.under===u;i++){T.joy.x=dx;T.joy.y=dy;T.update(.02)}T.joy.x=T.joy.y=0;T.update(.02)};
 const pen=()=>G.enemies.find(e=>e.caged),foot=e=>e?[Math.floor(e.x),Math.floor(e.y)]:null;
 // 0) 지상 (50,24)에서 남쪽으로 걸어 계단 (50,25)에 들어서기
 P.x=50.5;P.y=24.4;P.stairLock=false;tick(.1);walkTo(0,1);
 R.enter={under:G.under,x:+P.x.toFixed(2),y:+P.y.toFixed(2)};if(G.under!==2)return R;
 R.cagedFlag=!!pen();
 // ①의 늑대·②의 슬라임은 퍼즐 판정을 흔들지 않게 치움(전투는 이번 시나리오 범위 밖)
 G.enemies=G.enemies.filter(e=>e.caged);
 // 1) 상자 기록
 gp(11.4,13.5);fc(1,0);T.record();R.recCrate=G.rec.includes('crate');
 // 2) 얼음 구멍 메우기
 G.sel=G.rec.indexOf('crate');gp(2.5,12.4);fc(0,-1);T.place();R.holeFilled=G.map[11][2]==='F';
 // 3) 미끼 없이: 문 앞에서 2초
 gp(10.5,9.5);tick(2);R.noBaitAtDoor={doorSolid:T.solid(11,9),wolfFoot:foot(pen())};
 // 4) 미끼 없이 우리 북쪽에서 문 열고 달려가기(속임수) → 도착하면 닫혀 있어야 함
 gp(7.5,2.4);tick(1);R.northNoBait={doorSolid:T.solid(11,9),wolfFoot:foot(pen())};
 gp(10.5,9.4);R.runNoBait={doorSolid:T.solid(11,9),wolfFoot:foot(pen())};
 // 5) 미끼: (7.5,2.4)에서 남쪽 보고 늑대 그림자 꺼내기
 gp(7.5,2.4);if(!G.rec.includes('wolf'))G.rec.push('wolf');G.sel=G.rec.indexOf('wolf');fc(0,1);T.place();
 R.bait={allies:G.allies.length,at:G.allies[0]?[+G.allies[0].x.toFixed(2),+G.allies[0].y.toFixed(2)]:null};
 tick(1);R.afterBait1s={doorSolid:T.solid(11,9),wolfFoot:foot(pen()),wolf:[+pen().x.toFixed(2),+pen().y.toFixed(2)],bait:G.allies[0]?[+G.allies[0].x.toFixed(2),+G.allies[0].y.toFixed(2)]:null,dark:G.allies[0]?T.isDark(G.allies[0].x,G.allies[0].y):null};
 // 6) 문으로 걸어가며 문이 계속 열려 있는지(한 칸마다 기록)
 const t0=G.time;let closed=0;const path=[[10.5,2.5],[10.5,5.5],[10.5,8.5],[10.5,9.5]];for(const[x,y]of path){go(x,y);if(T.solid(11,9))closed++}
 R.walk={closedSamples:closed,sec:+(G.time-t0).toFixed(2),wolfFoot:foot(pen())};
 gp(12.5,9.5);R.treasure={door:T.dungeon().dg.snow.door,locked:G.locked[0],x:+P.x.toFixed(2),y:+P.y.toFixed(2)};
 // 7) 눈꽃 머루
 const hp0=P.maxHp,lv0=G.lv,xp0=G.xp;gp(13.5,6.5);tick(.1);R.prize={eaten:T.dungeon().dg.snow.prize,maxHp:[hp0,P.maxHp],lv:[lv0,G.lv],xp:[xp0,G.xp]};
 // 8) 우리 늑대 때리기 20번씩
 G.allies=[];const w=pen(),hp1=w.hp;
 for(const[x,y,fx,fy]of[[7.5,3.3,0,1],[7.5,8.7,0,-1],[10.4,6.5,-1,0]]){gp(x,y);for(let k=0;k<20;k++){fc(fx,fy);T.swing();tick(.5)}}
 R.cageSwing={hp:[hp1,w.hp],alive:G.enemies.includes(w)};
 // 9) 출구 계단 (10,14)으로 걸어 나오기
 gp(10.5,13.2);walkTo(0,1);R.exit={under:G.under,x:+P.x.toFixed(2),y:+P.y.toFixed(2),face:[+P.face.x.toFixed(2),+P.face.y.toFixed(2)],dg:T.dungeon().dg.snow};
 return JSON.stringify(R)})()
