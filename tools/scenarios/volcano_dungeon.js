// 화산 지하 던전 「꺼진 화로 굴」 퍼즐 시나리오 (python3 tools/playtest.py --js tools/scenarios/volcano_dungeon.js)
// 앞부분: 정령 그림자·반사 불덩이로 가운데 화로 켜기, 나갔다 오면 다시 꺼짐
// 본편(빈 기록): 걸어 내려가기 → 적 불덩이로 가운데 화로 → 정령 처치·기록, 상자 기록 → 용암 메우기 → 가운데서는 실패 확인 → 서쪽·동쪽 화로 → 문·살구 → 걸어 나오기 → 다시 들어가면 문 열림·화로 켜짐
// 결과의 ok가 false면 playtest.py가 실패로 끝난다(fail에 이유)
(()=>{const T=__T,G=T.G(),P=T.P(),R={},fail=[],ck=(k,v)=>{R[k]=v;if(!v)fail.push(k);return v};
 const tick=s=>{for(let i=0;i<s/.02;i++){P.inv=9;P.hp=P.maxHp;T.update(.02)}};
 const until=(s,f)=>{const t0=G.time;while(G.time-t0<s){if(f())return+(G.time-t0).toFixed(2);P.inv=9;P.hp=P.maxHp;T.update(.02)}return f()?s:null};
 // 층이 바뀌면 바로 멈추는 걷기
 const walkTo=(dx,dy,n=80)=>{const u=G.under;for(let i=0;i<n&&G.under===u;i++){T.joy.x=dx;T.joy.y=dy;T.update(.02)}T.joy.x=T.joy.y=0;T.update(.02)};
 const bz=(x,y)=>G.braziers.find(b=>b.x===x&&b.y===y),lit=(x,y)=>!!bz(x,y)?.lit,sel=t=>{G.sel=G.rec.indexOf(t);return G.sel>=0};
 const down=()=>{P.x=24.5;P.y=6.6;P.stairLock=false;tick(.1);walkTo(0,-1);return G.under===3},up=()=>{gp(7.5,13.2);walkTo(0,1);return G.under===-1};
 // 조이스틱으로 쫓아가 휘둘러 물리치기 → 마지막 자리의 불씨
 const fight=e=>{for(let i=0;i<1500&&G.enemies.includes(e);i++){const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy)||1;P.inv=9;T.joy.x=dx/d;T.joy.y=dy/d;if(d<1.1)T.swing();T.update(.02)}T.joy.x=T.joy.y=0;T.update(.02);return!G.enemies.includes(e)};

 // A) 정령을 먼저 치운 경우: (9.5,12.5)에서 서쪽 보고 정령 그림자
 const rec0=[...G.rec];
 if(!ck('A_enter',down()))return JSON.stringify({ok:false,fail,R});
 G.enemies=[];G.rec=['crate','spirit'];gp(9.5,12.5);fc(-1,0);sel('spirit');T.place();
 R.A_sec=until(3,()=>lit(5,12));ck('A_allyLightsMid',lit(5,12));ck('A_ignite_sfx',T.sfxLog().includes('ignite'));ck('A_doorShut',T.solid(7,4));
 // 휘두르기로는 켜지지 않음, 나갔다 오면 꺼져 있음
 ck('A_exit',up());ck('A_noBrazierAbove',G.braziers.length===0);R.exitInv=+P.inv.toFixed(2);ck('A_exitInv',P.inv>1.5);
 // B) 방패로 되받아친 불덩이: 정령이 쏜 뒤 자리를 비우면(여기선 치움) 불덩이가 되돌아가 화로를 켠다
 down();G.enemies=[];ck('B_midUnlit',!lit(5,12));gp(10.5,12.5);const s=T.spawn('spirit',8,12.5);s.shootT=0;P.inv=0;fc(-1,0);T.setShield(true);
 for(let i=0;i<30&&!G.proj.length;i++)T.update(.02);G.enemies=[];ck('B_shot',G.proj.length===1);
 let refl=false;for(let i=0;i<150&&!lit(5,12);i++){T.update(.02);refl=refl||G.proj.some(p=>p.refl)}T.setShield(false);T.update(.02);
 ck('B_reflected',refl);ck('B_reflectLightsMid',lit(5,12));
 gp(8,12.5);up();

 // C) 도착 자리에 20초 가만히: 무적 없이 서 있어도 밀려 나가지 않는다
 down();P.inv=1;P.hp=P.maxHp;const hpC=P.hp;for(let i=0;i<1000&&G.under===3;i++)T.update(.02);ck('C_stand20s',G.under===3);R.C_dmg=hpC-P.hp;
 // 계단 위로 밀려 올라간 경우: 가만히·북쪽 입력은 그대로, 남쪽으로 조금 밀면 나감
 G.enemies=[];P.x=7.5;P.y=14.3;tick(.5);ck('C_pushedStay',G.under===3);T.joy.y=-1;T.update(.02);ck('C_northStay',G.under===3);T.joy.y=1;T.update(.02);T.joy.y=0;ck('C_southExit',G.under===-1);

 // 본편. 기록 없음
 G.rec=[];G.sel=0;ck('1_enter',down());R.start=[+P.x.toFixed(2),+P.y.toFixed(2)];ck('1_threeUnlit',G.braziers.length===3&&G.braziers.every(b=>!b.lit));
 // 2) 가만히 있으면 섬의 정령이 가운데 화로를 켬
 R.s2_sec=until(4,()=>lit(5,12));ck('2_enemyLightsMid',lit(5,12));ck('2_doorShut',T.solid(7,4)&&G.map[12][5]==='L'&&!T.isDark(6.5,12.5));
 // 3) 오른쪽 정령 처치·기록, 상자 기록
 const sp=G.enemies.find(e=>e.type==='spirit'&&!e.caged&&e.hy>9);ck('3_kill',fight(sp));
 const w=G.wisps.find(w=>w.type==='spirit');if(ck('3_wisp',!!w)){gpNear(w);T.record()}ck('3_recSpirit',G.rec.includes('spirit'));
 gp(12.4,12.5);fc(1,0);T.record();ck('3_recCrate',G.rec.includes('crate'));
 // 4) 용암 한 칸 메우고 ②로
 gp(10.5,10.4);fc(0,-1);sel('crate');T.place();ck('4_lava',G.map[9][10]==='F');
 // 5) ②의 적은 치우고(우연히 켜지 않게) 방 가운데에서 꺼내면 실패
 G.enemies=G.enemies.filter(e=>e.caged);gp(7.5,7.5);fc(0,1);sel('spirit');T.place();ck('5_placed',G.allies.length===1);tick(6.2);ck('5_centerFails',!lit(1,5)&&!lit(14,5));
 // 휘두르기로도 켜지지 않음
 gp(1.5,6.4);fc(0,-1);T.swing();ck('5_swingTip',G.fx.some(f=>f.text==='불덩이가 필요해요'));tick(.5);ck('5_swingFails',!lit(1,5));
 // 6) 서쪽 구석
 gp(2.5,8);fc(0,-1);sel('spirit');T.place();R.s6_sec=until(2,()=>lit(1,5));ck('6_west',lit(1,5));ck('6_doorShut',T.solid(7,4));
 // 7) 동쪽 다리·화로
 gp(11.4,8.5);fc(1,0);sel('crate');T.place();ck('7_lava',G.map[8][12]==='F');
 gp(13.5,8);fc(0,-1);sel('spirit');T.place();R.s7_sec=until(2,()=>lit(14,5));ck('7_east',lit(14,5));ck('7_doorOpen',!T.solid(7,4));
 // 8) 보물 방·살구·나가기
 const hp0=P.maxHp,tot=()=>{let n=G.xp;for(let i=1;i<G.lv;i++)n+=T.NEED[i];return n},lv0=G.lv,xp0=tot();
 gp(7.5,3.5);tick(.1);const dg=()=>T.dungeon().dg.volcano;ck('8_doorSaved',dg().door);gp(7.5,2.5);tick(.1);
 ck('8_prize',dg().prize);ck('8_maxHp',P.maxHp===hp0+1+(Math.floor(G.lv/5)-Math.floor(lv0/5)));ck('8_xp',tot()-xp0===20);
 ck('8_exit',up());R.out=[+P.x.toFixed(2),+P.y.toFixed(2)];ck('8_clean',G.braziers.length===0);ck('8_fill',[586,524].every(i=>dg().fill.includes(i)));
 const sv=JSON.parse(localStorage.getItem('shadowlantern_v2')).dg.volcano;ck('8_storage',sv.door&&sv.prize&&sv.fill.includes(586)&&sv.fill.includes(524));
 // 9) 다시 들어가면 문 열림·화로 모두 켜짐
 ck('9_again',down());ck('9_allLit',G.braziers.length===3&&G.braziers.every(b=>b.lit)&&!T.solid(7,4));ck('9_up',up());
 for(const t of rec0)if(!G.rec.includes(t))G.rec.push(t);
 return JSON.stringify({ok:!fail.length,fail,R});
 // 불씨 가까운 빈 칸으로 걸어가 불씨 쪽을 바라보기
 function gpNear(w){let best=null,bd=9;for(const[dx,dy]of[[0,.8],[.8,0],[-.8,0],[0,-.8]]){const x=w.x+dx,y=w.y+dy;if(T.solid(Math.floor(x),Math.floor(y))||[[-.3,-.3],[.3,-.3],[-.3,.3],[.3,.3]].some(([a,b])=>T.solid(Math.floor(x+a),Math.floor(y+b))))continue;const d=Math.hypot(x-P.x,y-P.y);if(d<bd){bd=d;best=[x,y]}}
  if(best)gp(...best);const dx=w.x-P.x,dy=w.y-P.y,d=Math.hypot(dx,dy)||1;fc(dx/d,dy/d)}
})()
