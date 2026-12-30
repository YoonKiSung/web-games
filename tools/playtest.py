#!/usr/bin/env python3
"""자동 플레이 테스트.

    python3 tools/playtest.py              # 두 게임 기본 점검 + 스크린샷
    python3 tools/playtest.py --js s.js    # 그림자 등불에서 추가 시나리오(JS) 실행
    python3 tools/playtest.py --file       # http 대신 file://로 열기(그림 캐릭터가 3D로 대체되는지 확인용)

- 기본은 저장소 루트를 로컬 HTTP 서버(127.0.0.1, 빈 포트)로 띄워 연다. file://에서는 크롬이 그림 파일을
  캔버스·WebGL에서 못 쓰게 막아 그림 캐릭터를 시험할 수 없기 때문

- 페이지 오류가 하나라도 있으면 실패(종료 코드 1)
- 그림자 등불: 핵심 지점 도달 가능성(관문·물·구덩이는 통과 가능으로 간주) 검사, 지역별 스크린샷
- 스크린샷은 tools/out/ 에 저장(커밋하지 않음)
- 시나리오 JS 안에서 쓸 수 있는 도우미: gp(x,y) 길찾아 이동, go(x,y) 직선 이동, fc(dx,dy) 바라보기,
  __T.update(dt), __T.record(), __T.place(), __T.swing(), __T.setShield(bool), __T.spawn(type,x,y), __T.G(), __T.P()
"""
import argparse, functools, http.server, os, shutil, subprocess, sys, threading
from playwright.sync_api import sync_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'tools', 'out')
THREE_DIR = '/tmp/three-0.160.0'
THREE_JS = os.path.join(THREE_DIR, 'node_modules/three/build/three.module.min.js')

HELP = r'''
window.go=(x,y,n=600)=>{const T=__T,P=T.P();for(let i=0;i<n;i++){const dx=x-P.x,dy=y-P.y,d=Math.hypot(dx,dy);if(d<.12)break;T.joy.x=dx/d;T.joy.y=dy/d;T.update(Math.min(.02,d/3.7))}T.joy.x=T.joy.y=0;for(let i=0;i<3;i++)T.update(.02);return[+P.x.toFixed(2),+P.y.toFixed(2)]};
window.gp=(x,y)=>{const T=__T,P=T.P(),W=64,sx=Math.floor(P.x),sy=Math.floor(P.y),tx=Math.floor(x),ty=Math.floor(y),prev=new Int32Array(W*W).fill(-1),q=[sy*W+sx];prev[q[0]]=q[0];
 for(let i=0;i<q.length;i++){const c=q[i],cx=c%W,cy=(c/W)|0;if(cx===tx&&cy===ty)break;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=cx+dx,ny=cy+dy,n=ny*W+nx;if(nx<0||ny<0||nx>=W||ny>=W||prev[n]!==-1)continue;if(T.solid(nx,ny)&&!(nx===tx&&ny===ty))continue;prev[n]=c;q.push(n)}}
 const g=ty*W+tx;if(prev[g]===-1)return'NOPATH';const path=[];let c=g;while(c!==prev[c]){path.push(c);c=prev[c]}path.reverse();for(const n of path.slice(0,-1))go(n%W+.5,((n/W)|0)+.5,200);return go(x,y)};
window.fc=(x,y)=>{__T.P().face={x,y}};
window.flood=()=>{const G=__T.G(),W=64,seen=new Uint8Array(W*W),P=__T.P(),s=Math.floor(P.y)*W+Math.floor(P.x),q=[s];seen[s]=1;
 for(let i=0;i<q.length;i++){const c=q[i],x=c%W,y=(c/W)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,n=ny*W+nx;if(nx<0||ny<0||nx>=W||ny>=W||seen[n])continue;if('#THLB'.includes(G.map[ny][nx]))continue;seen[n]=1;q.push(n)}}
 const chk=[[21,47],[16,44],[16,38],[30,46],[34,47],[51,47],[59,47],[55,44],[55,38],[40,33],[40,29],[52,18],[52,11],[33,15],[29,15],[10,13],[10,6],[10,3],
  // 금빛 열매: 걸어서 닿는 4곳 + 그림자(물·용암·구덩이 메우기, 발판 문)로 닿는 8곳 — 이 검사는 물·용암·구덩이·문을 통과로 본다
  [4,61],[52,57],[36,28],[28,14],[21,52],[24,42],[35,33],[60,41],[60,19],[57,1],[30,24],[23,2],
  // 열매나무 16그루의 서는 칸
  [13,57],[5,47],[21,44],[27,36],[34,48],[53,50],[55,53],[42,60],[43,28],[41,18],[48,22],[53,19],[8,15],[18,17],[26,6],[19,29],
  // 땅속 입구
  [29,39],[62,41],[50,25],[24,5],
  // 마을: NPC 자리·무대·개울 앞·보리(덤불숲, 물을 통과로 보므로 닿음)
  [3,54],[4,54],[6,55],[5,55],[3,46],[2,43],
  // 사막 마을: 세 사람·콩이 집·우물 북쪽·덤불 0 앞·콩이 틈(덤불은 물건이라 통과로 보임)
  [57,52],[60,52],[54,52],[60,53],[58,52],[52,60],[50,60],
  // 설원 마을: 세 사람·몽글이 집·묻힌 자리 셋·몽글이 길 잃은 자리·물가 다리 자리
  [46,20],[50,20],[48,19],[52,20],[46,21],[49,21],[51,20],[34,24],[48,18],[52,18],
  // 화산 마을: 세 사람·호롱이·알 셋·섬 앞·섬(메울 수 있는 칸 너머)·열매나무 흔드는 자리
  [18,27],[22,27],[19,25],[20,26],[17,28],[21,26],[23,28],[5,22],[5,20],[20,28]];
 return chk.filter(([x,y])=>!seen[y*W+x])};
// 지하 도달 검사: enterDungeon(i) 뒤에 dflood(i)로 부른다. 물·구덩이·문은 통과로 보고 DUNGEONS[i].check(발판·보상·출구 계단) 도달 확인
window.dflood=(i=0)=>{const G=__T.G(),W=64,seen=new Uint8Array(W*W),P=__T.P(),s=Math.floor(P.y)*W+Math.floor(P.x),q=[s];seen[s]=1;
 for(let i=0;i<q.length;i++){const c=q[i],x=c%W,y=(c/W)|0;for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const nx=x+dx,ny=y+dy,n=ny*W+nx;if(nx<0||ny<0||nx>=W||ny>=W||seen[n])continue;if('#THLB'.includes(G.map[ny][nx]))continue;seen[n]=1;q.push(n)}}
 return __T.DUNGEONS[i].check.filter(([x,y])=>!seen[y*W+x])};
'''
SHOTS = [(8.5, 58.5, 'forest_start'), (16.5, 40.5, 'forest_boss'), (40.5, 46.5, 'desert'), (52.5, 19.5, 'snow'), (22.5, 15.5, 'volcano_cave'), (10.5, 8.5, 'volcano_boss'), (29.5, 41.5, 'dungeon_gate'), (62.5, 43.5, 'dungeon_gate_desert'), (50.5, 23.5, 'dungeon_gate_snow'), (24.5, 7.5, 'dungeon_gate_volcano'), (5.5, 57.0, 'village'), (3.5, 46.8, 'village_stream'), (58.5, 55.8, 'village_desert'), (53.5, 61.5, 'village_desert_fox'), (49.0, 22.8, 'village_snow'), (37.0, 25.5, 'village_snow_calf'), (20.5, 29.0, 'village_ash'), (5.5, 23.0, 'village_ash_bud')]
# 던전 번호별 지하 스크린샷
DUNGEON_SHOTS = {0: [(7.5, 12.5, 'dungeon_room1'), (7.5, 6.5, 'dungeon_room2')],
                 1: [(4.5, 11.5, 'dungeon_desert_room1'), (8.5, 7.5, 'dungeon_desert_room2'), (7.5, 3.5, 'dungeon_desert_prize')],
                 2: [(6.5, 13.0, 'dungeon_snow_room1'), (7.5, 2.5, 'dungeon_snow_pen'), (13.5, 7.5, 'dungeon_snow_prize')],
                 3: [(7.5, 12.5, 'dungeon_volcano_room1'), (7.5, 7.5, 'dungeon_volcano_room2'), (13.5, 7.5, 'dungeon_volcano_east'), (7.5, 3.0, 'dungeon_volcano_prize')]}


def ensure_three():
    if not os.path.exists(THREE_JS):
        subprocess.run(['npm', 'i', '--silent', '--prefix', THREE_DIR, 'three@0.160.0'], check=True)
    return open(THREE_JS).read()


def browser(p):
    args = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required']
    exe = shutil.which('google-chrome') or shutil.which('chromium')
    return p.chromium.launch(executable_path=exe, args=args) if exe else p.chromium.launch(args=args)


class QuietHandler(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a):
        pass


def serve():
    """저장소 루트를 127.0.0.1의 빈 포트로 서비스(스레드). 기본 URL을 돌려준다."""
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(QuietHandler, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, f'http://127.0.0.1:{srv.server_address[1]}/'


BASE = None  # None이면 file://


def page_url(game):
    return (BASE + game + '/index.html') if BASE else 'file://' + os.path.join(ROOT, game, 'index.html')


def open_page(b, three, game):
    pg = b.new_page(viewport={'width': 390, 'height': 844}, has_touch=True, is_mobile=True)
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e.stack)[:400]))
    pg.route('**/three.module.min.js', lambda r: r.fulfill(body=three, content_type='application/javascript', headers={'Access-Control-Allow-Origin': '*'}))
    pg.route('**fonts.g**', lambda r: r.abort())
    pg.goto(page_url(game))
    pg.wait_for_timeout(3500)
    return pg, errs


def check_settings(pg):
    """설정 창: 열면 세계 정지, 저사양 켜고 끄기, 값 저장, 휴대폰 세로·가로 스크린샷. 끝나면 기본값으로 되돌린다."""
    pg.evaluate('__T.openSettings()')
    t0 = pg.evaluate('__T.G().time')
    pg.wait_for_timeout(600)
    paused = pg.evaluate('__T.settings().open') and pg.evaluate('__T.G().time') == t0
    base = pg.evaluate('__T.settings()')
    pg.evaluate("__T.setVol('mus',30)")
    pg.evaluate('__T.setLow(true)')
    pg.wait_for_timeout(600)
    low = pg.evaluate('__T.settings()')
    saved = pg.evaluate("JSON.parse(localStorage.getItem('shadowlantern_opts'))")
    for _ in range(2):
        pg.evaluate('__T.setLow(false)'); pg.wait_for_timeout(300)
        pg.evaluate('__T.setLow(true)'); pg.wait_for_timeout(300)
    pg.evaluate("__T.setLow(false);__T.setVol('mus',100)")
    pg.wait_for_timeout(600)
    back = pg.evaluate('__T.settings()')
    keys = ['shadow', 'ratio', 'lights', 'points']
    res = {'정지': paused, '저장': saved == {'mus': 30, 'sfx': 100, 'low': True},
           '저사양': [low[k] for k in keys] == [False, 1, 4, 40], '복귀': [back[k] for k in keys] == [base[k] for k in keys]}
    for w, h, n in [(390, 844, 'portrait'), (844, 390, 'landscape')]:
        pg.set_viewport_size({'width': w, 'height': h})
        pg.wait_for_timeout(1200)
        pg.screenshot(path=os.path.join(OUT, f'shadow_settings_{n}.png'))
        pg.evaluate('__T.closeSettings()')
        pg.wait_for_timeout(800)
        pg.screenshot(path=os.path.join(OUT, f'shadow_hud_{n}.png'))
        pg.evaluate('__T.openSettings()')
    pg.evaluate('__T.closeSettings()')
    pg.set_viewport_size({'width': 390, 'height': 844})
    pg.wait_for_timeout(600)
    print('[shadow-lantern] 설정 창', res)
    return all(res.values())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--js', help='그림자 등불에서 실행할 추가 시나리오 JS 파일')
    ap.add_argument('--file', action='store_true', help='HTTP 서버 대신 file://로 열기')
    a = ap.parse_args()
    global BASE
    srv = None
    if not a.file:
        srv, BASE = serve()
    print('[열기]', BASE or 'file://')
    os.makedirs(OUT, exist_ok=True)
    three = ensure_three()
    ok = True
    with sync_playwright() as p:
        b = browser(p)
        # 오토 RPG
        pg, errs = open_page(b, three, 'auto-rpg')
        pg.evaluate('__step(3000)')
        pg.screenshot(path=os.path.join(OUT, 'auto_rpg.png'))
        print('[auto-rpg] 상태', pg.evaluate('(()=>{const G=__G();return{lv:G.lv,gold:Math.floor(G.gold),kills:G.kills,party:G.party.length}})()'), '오류', errs or '없음')
        ok &= not errs
        # 그림자 등불
        pg, errs = open_page(b, three, 'shadow-lantern')
        pg.evaluate('localStorage.clear()')
        pg.reload(); pg.wait_for_timeout(3500)
        pg.add_script_tag(content=HELP)
        miss = pg.evaluate('flood()')
        print('[shadow-lantern] 도달 불가 지점', miss or '없음')
        ok &= not miss
        if a.js:
            res = pg.evaluate(open(a.js).read())
            print('[scenario] 결과', res)
            # 시나리오가 {ok:false} JSON을 돌려주면 실패로 친다
            if isinstance(res, str) and '"ok":false' in res:
                ok = False
        ok &= check_settings(pg)
        pg.evaluate('__T.G().lit=[true,true,true,false]')
        for x, y, n in SHOTS:
            pg.evaluate(f'(()=>{{const P=__T.P();P.x={x};P.y={y};P.inv=0;P.hp=P.maxHp;for(let i=0;i<40;i++)__T.update(.02)}})()')
            pg.wait_for_timeout(1500)
            pg.screenshot(path=os.path.join(OUT, f'shadow_{n}.png'))
        # 땅속 던전: 들어가서 도달 검사 + 방 스크린샷, 나와서 지상 복귀 확인
        nd = pg.evaluate('__T.DUNGEONS.length')
        for di in range(nd):
            did = pg.evaluate(f'__T.DUNGEONS[{di}].id')
            entered = pg.evaluate(f'__T.enterDungeon({di})')
            dmiss = pg.evaluate(f'dflood({di})') if entered else ['들어가지 못함']
            print(f'[shadow-lantern] 땅속 {di}({did}) 도달 불가 지점', dmiss or '없음')
            ok &= not dmiss
            for x, y, n in DUNGEON_SHOTS.get(di, []):
                pg.evaluate(f'(()=>{{const P=__T.P();P.x={x};P.y={y};P.inv=0;P.hp=P.maxHp;for(let i=0;i<40;i++)__T.update(.02)}})()')
                pg.wait_for_timeout(1500)
                pg.screenshot(path=os.path.join(OUT, f'shadow_{n}.png'))
            pg.evaluate('__T.exitDungeon()')
            under = pg.evaluate('__T.dungeon().under')
            print(f'[shadow-lantern] 땅속 {di}({did})에서 나옴', under == -1)
            ok &= under == -1
        # 지상 등대 순간이동 회귀 검사(밝힌 숲 등대로 이동)
        wp = pg.evaluate('(()=>{try{const r=__T.warp(0),P=__T.P();return {r,x:P.x,y:P.y}}catch(e){return {err:String(e)}}})()')
        print('[shadow-lantern] 등대 순간이동', wp)
        ok &= bool(wp.get('r')) and 'err' not in wp
        print('[shadow-lantern] 오류', errs or '없음', '| 스크린샷:', OUT)
        ok &= not errs
        b.close()
    if srv:
        srv.shutdown()
    print('결과:', '통과' if ok else '실패')
    sys.exit(0 if ok else 1)


if __name__ == '__main__':
    main()
