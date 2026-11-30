/* ══════════════════════════════════════════════════════════════════════
   🏢 라이브 오피스 (2D 구경 모드) + 💬 비서실 대화채팅실 — /office/live.js
   · 6개 공간(오픈형 사무실·다용도 회의실·셀프카페·24시 무료 편의점·사랑방·놀이공간)
   · 34인 라라 비서단 + 🎩 김동욱 소장 · 🕶️ 보디가드·서포트 5명(레오·제이·카이·루카·도진)
   · 회의 소집 / 업무 복귀 / 휴식 / 간식 쏘기 / 야식 쏘기
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var D = window.LIVE_OFFICE_DATA;
  var root = document.getElementById('view-live');
  if (!D || !root) return;

  var stageEl = document.getElementById('lvStage');
  var logEl = document.getElementById('lvLog');
  var feedEl = document.getElementById('lvFeedList');
  var formEl = document.getElementById('lvForm');
  var inputEl = document.getElementById('lvInput');
  var quickEl = document.getElementById('lvQuick');
  var hudEl = document.getElementById('lvHud');
  var toastEl = document.getElementById('lvToast');
  var filterEl = document.getElementById('lvFilter');

  /* ─────────── 0. 유틸 ─────────── */
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;')
      .replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function rr(n) { return Math.round(n * 100) / 100; }
  function u(n) { return 'calc(' + rr(n) + ' * var(--u))'; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  function hm(d) {
    d = d || new Date();
    var h = d.getHours(), m = d.getMinutes();
    return (h < 10 ? '0' : '') + h + ':' + (m < 10 ? '0' : '') + m;
  }
  function todayLine() {
    var d = new Date(), w = ['일', '월', '화', '수', '목', '금', '토'][d.getDay()];
    return (d.getMonth() + 1) + '월 ' + d.getDate() + '일 (' + w + ')';
  }

  /* ─────────── 1. 인물 데이터 ─────────── */
  var CORPS = D.corps || {};
  var ORDER = (D.corpOrder || ['con', 'cnc', 'linsk', 'geist', 'group']).slice();
  var GUEST_CORP = { name: '특별 손님', color: '#00AEEF', ink: '#006E9E' };

  function dd(a) { return (a && a.d) ? a.d : a; }          /* 런타임 캐릭터 → 데이터 */
  function corpKey(a) { a = dd(a); return a.kind === 'guest' ? 'guest' : (CORPS[a.corp] ? a.corp : 'group'); }
  function corpName(k) { return k === 'guest' ? GUEST_CORP.name : ((CORPS[k] || CORPS.group || {}).name || ''); }
  function corpColor(k) { return k === 'guest' ? GUEST_CORP.color : ((CORPS[k] || CORPS.group || {}).color || '#C79A22'); }

  var STAFF = (D.team || []).map(function (m) {
    return {
      id: m.id, kind: 'staff', name: m.name, short: m.short, fruit: m.fruit, em: m.em || '🎀',
      corp: m.corp, role: m.role, state: m.state || '업무 중',
      bubble: m.bubble || m.state || '업무 중',
      tasks: m.tasks || [], tab: m.tab, tabLabel: m.tabLabel,
      img: D.pimg(m.id)
    };
  });

  /* 🎩 소장님 + 🕶️ 훈남 보디가드·서포트 5명 — 라라 비서들의 전속 보디가드 겸 비서 */
  var GUESTS = [
    {
      id: 'sojang', kind: 'guest', corp: 'cnc', em: '🎩', name: '김동욱 소장', short: '소장',
      role: '미래도시전략연구소 소장 · 왕자님', state: '연구소 브리핑 준비 중',
      img: 'img/guest_sojang.png', home: 'office',
      tasks: ['미래도시전략연구소 브리핑 자료 정리', '연구 아카이브 업데이트', '정책 리포트 검토'],
      lines: [
        '대표님, 연구소 브리핑 자료 정리해 두었습니다. 무리하지 마세요 🎩',
        '지혜 대표님, 오늘은 제가 옆에서 챙기겠습니다 🎩',
        '연구소 아카이브 업데이트 끝냈습니다. 필요하시면 바로 브리핑드릴게요 🔬',
        '소장으로서 한마디만 — 오늘은 꼭 제시간에 쉬어요. 제가 지켜보고 있습니다 🎩'
      ]
    },
    {
      id: 'leo', kind: 'guest', corp: 'group', em: '🕶️', name: '레오', short: '레오',
      role: '보디가드 ① · 오피스 입구 경호', state: '입구 경호 중',
      img: 'img/support_leo.png', home: 'office',
      tasks: ['오피스 입구 경호', '방문객 확인', '라라 비서단 경호'],
      lines: [
        '대표님과 라라 비서단 이상 무! 커피 대령했습니다 ☕🕶️',
        '오피스 입구 경호 중입니다. 외부인 없음 🕶️',
        '대표님, 다음 일정까지 20분 남았습니다. 제가 챙기겠습니다 🕶️',
        '출입은 제가 확인하겠습니다. 대표님은 일만 하세요 🕶️'
      ]
    },
    {
      id: 'jay', kind: 'guest', corp: 'geist', em: '🕶️', name: '제이', short: '제이',
      role: '보디가드 ② · 무료 편의점·카페 바리스타', state: '아이스라떼 만드는 중',
      img: 'img/support_jay.png', home: 'cafe',
      tasks: ['무료 편의점 진열', '카페 바리스타', '커피·간식 심부름'],
      lines: [
        '무료 편의점에서 아이스라떼랑 마카롱 득템했어요 🏪🩷',
        '대표님 아이스라떼 나왔습니다. 얼음 적게 넣었어요 ☕🕶️',
        '편의점 진열 완료! 삼각김밥·컵라면·에너지드링크 전부 0원입니다 🏪',
        '라라 비서들 커피 주문 12잔… 제가 다 만들었습니다 🕶️☕'
      ]
    },
    {
      id: 'kai', kind: 'guest', corp: 'group', em: '🕶️', name: '카이', short: '카이',
      role: '보디가드 ③ · 회의실 자료 서포트', state: '회의 자료 정리 중',
      img: 'img/support_kai.png', home: 'meet',
      tasks: ['회의 자료·프린트 준비', '회의록 정리', '안건 보드 관리'],
      lines: [
        '회의 자료 프린트·정리 완료했습니다. 화이트보드도 준비됐어요 🕶️📋',
        '회의록은 제가 받아 적겠습니다. 대표님은 말씀만 하세요 📝',
        '안건 보드 업데이트해 두었습니다. 바로 시작하실 수 있어요 🗣️',
        '회의실 자료 서포트 준비 끝. 3초 만에 세팅합니다 🕶️'
      ]
    },
    {
      id: 'luka', kind: 'guest', corp: 'group', em: '🕶️', name: '루카', short: '루카',
      role: '보디가드 ④ · 야간·야식 당직 경호', state: '야간 당직 준비 중',
      img: 'img/support_luka.png', home: 'lounge',
      tasks: ['야간 당직 경호', '야식 배달·세팅', '심야 사무실 점검'],
      lines: [
        '야간 당직 들어갑니다. 대표님, 늦게까지 계셔도 제가 있습니다 🕶️',
        '야식 배달 완료! 사랑방 세팅까지 끝냈습니다 🍗🕶️',
        '심야 사무실 점검 이상 없습니다. 불 끄는 건 제가 할게요 🕶️',
        '대표님, 새벽 2시 넘으면 제가 강제 퇴근시키겠습니다 🕶️😴'
      ]
    },
    {
      id: 'dojin', kind: 'guest', corp: 'linsk', em: '🕶️', name: '도진', short: '도진',
      role: '보디가드 ⑤ · VIP 의전·이동 지원', state: '차량 대기 중',
      img: 'img/support_dojin.png', home: 'cafe',
      tasks: ['VIP 의전·이동 지원', '차량·동선 준비', '외부 일정 수행'],
      lines: [
        '차량 대기 중입니다. 대표님 이동만 말씀하세요 🕶️🚗',
        'VIP 의전 동선 정리해 두었습니다. 10분 전에 알려 드릴게요 🕶️',
        '외부 일정은 제가 모시겠습니다. 우산도 챙겼습니다 ☂️🕶️',
        '대표님, 다음 이동 15분 전입니다. 차 바로 앞에 대겠습니다 🚗'
      ]
    }
  ];

  var CAST = STAFF.concat(GUESTS);
  var byId = {};
  CAST.forEach(function (a) { byId[a.id] = a; });

  /* 과일 이름이 있으면 「🍓 딸기 · 총괄」처럼, 없으면(소장·보디가드) 기존 표기 그대로 */
  function whoLine(d) {
    d = dd(d);
    if (d.fruit) return d.em + ' ' + d.fruit + ' · ' + d.short;
    return d.em + ' ' + d.short;
  }

  /* ─────────── 2. 무대 좌표 · 방 배치 ─────────── */
  var LAYOUTS = {
    wide: {
      W: 1000, H: 700,
      rooms: {
        office: { x: 10, y: 44, w: 400, h: 596 },
        meet: { x: 418, y: 44, w: 340, h: 356 },
        cafe: { x: 766, y: 44, w: 222, h: 356 },
        store: { x: 418, y: 408, w: 172, h: 232 },
        lounge: { x: 598, y: 408, w: 192, h: 232 },
        play: { x: 798, y: 408, w: 190, h: 232 }
      },
      V: { x: 414, y1: 44, y2: 640 },
      CH: { y: 404, x1: 410, x2: 988 },
      exit: {
        office: { doorX: 410, doorY: 520, ax: 414, ay: 520, on: 'V' },
        meet: { doorX: 588, doorY: 400, ax: 588, ay: 404, on: 'H' },
        cafe: { doorX: 877, doorY: 400, ax: 877, ay: 404, on: 'H' },
        store: { doorX: 504, doorY: 408, ax: 504, ay: 404, on: 'H' },
        lounge: { doorX: 694, doorY: 408, ax: 694, ay: 404, on: 'H' },
        play: { doorX: 893, doorY: 408, ax: 893, ay: 404, on: 'H' }
      },
      windows: { x: 10, y: 10, w: 978, h: 26, n: 10 },
      cols: 5, rows: 7
    },
    tall: {
      W: 620, H: 930,
      rooms: {
        office: { x: 10, y: 36, w: 600, h: 360 },
        meet: { x: 10, y: 406, w: 390, h: 274 },
        cafe: { x: 410, y: 406, w: 200, h: 274 },
        store: { x: 10, y: 690, w: 190, h: 226 },
        lounge: { x: 210, y: 690, w: 195, h: 226 },
        play: { x: 415, y: 690, w: 195, h: 226 }
      },
      V: { x: 405, y1: 401, y2: 685 },
      CH: { y: 685, x1: 10, x2: 610 },
      exit: {
        office: { doorX: 310, doorY: 396, ax: 405, ay: 401, on: 'V' },
        meet: { doorX: 205, doorY: 680, ax: 205, ay: 685, on: 'H' },
        cafe: { doorX: 510, doorY: 680, ax: 510, ay: 685, on: 'H' },
        store: { doorX: 105, doorY: 690, ax: 105, ay: 685, on: 'H' },
        lounge: { doorX: 307, doorY: 690, ax: 307, ay: 685, on: 'H' },
        play: { doorX: 512, doorY: 690, ax: 512, ay: 685, on: 'H' }
      },
      windows: { x: 10, y: 8, w: 600, h: 20, n: 6 },
      cols: 8, rows: 5
    }
  };

  var L = LAYOUTS.wide, U = 0.58, W = 1000, H = 700;
  var slots = {};
  var boardText = '12월 법인 체계화 회의';

  /* 인물별 의미 위치 (방 + 슬롯) */
  function officeSeats(lay) {
    var r = lay.rooms.office, out = [];
    var cols = lay.cols, rows = lay.rows;
    var padX = lay === LAYOUTS.tall ? 24 : 28;
    var top = lay === LAYOUTS.tall ? 40 : 50, reserve = lay === LAYOUTS.tall ? 78 : 108;
    var sx = (r.w - padX * 2) / cols, sy = (r.h - top - reserve) / rows;
    for (var i = 0; i < cols * rows; i++) {
      var c = i % cols, rw = Math.floor(i / cols);
      out.push({ x: r.x + padX + sx * (c + 0.5), y: r.y + top + sy * (rw + 0.55) });
    }
    return out;
  }

  function ringPts(cx, cy, hw, hh, step) {
    var pts = [], per = 4 * (hw + hh);
    var n = Math.max(8, Math.round(per / step));
    for (var i = 0; i < n; i++) {
      var t = per * i / n, p;
      if (t < 2 * hw) p = { x: cx - hw + t, y: cy + hh };
      else if (t < 2 * hw + 2 * hh) p = { x: cx + hw, y: cy + hh - (t - 2 * hw) };
      else if (t < 4 * hw + 2 * hh) p = { x: cx + hw - (t - 2 * hw - 2 * hh), y: cy - hh };
      else p = { x: cx - hw, y: cy - hh + (t - 4 * hw - 2 * hh) };
      pts.push(p);
    }
    return pts;
  }

  function clampRoom(p, r, m) {
    m = m == null ? 22 : m;
    p.x = Math.min(Math.max(p.x, r.x + m), r.x + r.w - m);
    p.y = Math.min(Math.max(p.y, r.y + m + 16), r.y + r.h - m - 10);
    return p;
  }

  function meetSlots(lay) {
    var r = lay.rooms.meet;
    var tw = Math.min(r.w * 0.5, 190), th = Math.min(r.h * 0.42, 170);
    var cx = r.x + r.w / 2, cy = r.y + 58 + (r.h - 58) * 0.5;
    var out = [];
    [20, 46, 72].forEach(function (off) {
      ringPts(cx, cy, tw / 2 + off, th / 2 + off * 0.78, 34).forEach(function (p) {
        out.push(clampRoom(p, r, 16));
      });
    });
    return out;
  }

  var SPOTS = {
    cafe: [[0.62, 0.26], [0.42, 0.4], [0.86, 0.38], [0.62, 0.52], [0.4, 0.64], [0.82, 0.66], [0.55, 0.84], [0.8, 0.84], [0.24, 0.52], [0.9, 0.58], [0.3, 0.76], [0.7, 0.34], [0.5, 0.72], [0.9, 0.8]],
    store: [[0.32, 0.28], [0.55, 0.3], [0.8, 0.28], [0.5, 0.48], [0.28, 0.6], [0.7, 0.6], [0.45, 0.78], [0.75, 0.8], [0.2, 0.44], [0.88, 0.48], [0.35, 0.68], [0.6, 0.7]],
    lounge: [[0.3, 0.3], [0.55, 0.3], [0.78, 0.32], [0.4, 0.55], [0.62, 0.56], [0.84, 0.58], [0.3, 0.76], [0.55, 0.78], [0.8, 0.8], [0.2, 0.5]],
    play: [[0.72, 0.3], [0.5, 0.42], [0.88, 0.46], [0.66, 0.58], [0.4, 0.62], [0.8, 0.72], [0.55, 0.78], [0.3, 0.82], [0.9, 0.82], [0.42, 0.26]]
  };

  function spotSlots(lay, key) {
    var r = lay.rooms[key], list = SPOTS[key] || [];
    return list.map(function (p) {
      return clampRoom({ x: r.x + 22 + (r.w - 44) * p[0], y: r.y + 34 + (r.h - 64) * p[1] }, r, 18);
    });
  }

  function buildSlots(lay) {
    slots = {
      office: officeSeats(lay),
      meet: meetSlots(lay),
      cafe: spotSlots(lay, 'cafe'),
      store: spotSlots(lay, 'store'),
      lounge: spotSlots(lay, 'lounge'),
      play: spotSlots(lay, 'play')
    };
  }

  function routePts(fromRoom, toRoom, tx, ty) {
    if (fromRoom === toRoom) return [{ x: tx, y: ty }];
    var a = L.exit[fromRoom], b = L.exit[toRoom];
    var pts = [{ x: a.doorX, y: a.doorY }, { x: a.ax, y: a.ay }];
    if (a.on !== b.on) pts.push({ x: L.V.x, y: L.CH.y });
    pts.push({ x: b.ax, y: b.ay });
    pts.push({ x: b.doorX, y: b.doorY });
    pts.push({ x: tx, y: ty });
    return pts;
  }

  /* ─────────── 3. 무대 그리기 ─────────── */
  function buildStage() {
    var out = '';
    /* 창문 */
    var wd = L.windows;
    var win = '<div class="lv-windows" style="left:' + u(wd.x) + ';top:' + u(wd.y) + ';width:' + u(wd.w) + ';height:' + u(wd.h) + ';">';
    for (var i = 0; i < wd.n; i++) win += '<div class="lv-win"></div>';
    win += '</div>';
    out += win;

    /* 복도 */
    out += '<div class="lv-wall" style="left:' + u(L.CH.x1 - 6) + ';top:' + u(L.CH.y - 7) + ';width:' + u((L.CH.x2 - L.CH.x1) + 12) + ';height:' + u(14) + ';">' +
      '<i class="lv-aisle"></i><span class="lv-wlbl">🚶 복도</span></div>';
    out += '<div class="lv-wall" style="left:' + u(L.V.x - 7) + ';top:' + u(L.V.y1) + ';width:' + u(14) + ';height:' + u(L.V.y2 - L.V.y1) + ';"></div>';

    /* 방 */
    var NAMES = { office: '💻 오픈형 사무실', meet: '🗣️ 다용도 회의실', cafe: '☕ 셀프카페', store: '🏪 24시 무료 편의점', lounge: '🛋️ 사랑방', play: '🎮 놀이공간' };
    var SKY = { meet: 1, play: 1, store: 1 };
    Object.keys(L.rooms).forEach(function (k) {
      var r = L.rooms[k];
      out += '<div class="lv-room" data-room="' + k + '" id="lvRoom-' + k + '" style="left:' + u(r.x) + ';top:' + u(r.y) + ';width:' + u(r.w) + ';height:' + u(r.h) + ';">' +
        '<span class="lv-tag' + (SKY[k] ? ' sky' : '') + '">' + NAMES[k] + '</span>' +
        furniture(k, r) + '</div>';
    });

    /* 캐릭터 레이어 · HUD */
    out += '<div class="lv-actors" id="lvActors"></div>';
    out += '<div class="lv-hud" id="lvHud"><span class="p"></span><b id="lvHudTxt">불러오는 중…</b></div>';
    out += '<div class="lv-toast" id="lvToast"></div>';
    stageEl.innerHTML = out;

    hudEl = $('lvHud'); toastEl = $('lvToast');
    buildActors();
    applyFilter();
  }

  /* 가구: 방 안쪽 좌표(0,0 = 방 좌상단)로 그립니다 */
  function F(cls, x, y, w, h, extra) {
    return '<div class="lv-f ' + cls + '" style="left:' + u(x) + ';top:' + u(y) + ';width:' + u(w) + ';height:' + u(h) + ';' + (extra || '') + '"></div>';
  }
  function S(cls, x, y, extra) { /* 자유 배치(크기는 CSS에서) */
    return '<div class="' + cls + '" style="left:' + u(x) + ';top:' + u(y) + ';' + (extra || '') + '"></div>';
  }
  function plant(x, y, w, h) { return F('lv-plant', x, y, w, h); }

  function furniture(key, rIn) {
    var w = rIn.w, h = rIn.h, html = '';
    if (key === 'office') {
      var n = 0;
      slots.office.forEach(function (s) {
        if (n >= STAFF.length) return;
        var m = STAFF[n], c = corpColor(corpKey(m)), lx = s.x - rIn.x, ly = s.y - rIn.y;
        html += F('lv-desk', lx - 27, ly - 46, 54, 20);
        html += '<div class="lv-deskbar" style="left:' + u(lx - 27) + ';top:' + u(ly - 46) + ';background:' + c + ';"></div>';
        html += F('lv-mon', lx - 12, ly - 43, 24, 12);
        html += F('lv-laptop', lx + 15, ly - 41, 8, 6);
        html += '<div class="lv-chair" style="left:' + u(lx - 8) + ';top:' + u(ly - 25) + ';width:' + u(16) + ';height:' + u(8) + ';"></div>';
        if (n % 7 === 3) html += '<div class="lv-cup" style="left:' + u(lx + 4) + ';top:' + u(ly - 44) + ';"></div>';
        n++;
      });
      /* 대표님 자리 */
      html += F('lv-ceo', w / 2 - 62, h - 76, 124, 36);
      html += F('lv-mon', w / 2 - 30, h - 71, 26, 13);
      html += '<div class="lv-f lv-laptop" style="left:' + u(w / 2 + 8) + ';top:' + u(h - 68) + ';width:' + u(14) + ';height:' + u(10) + ';"></div>';
      html += '<div class="lv-cup" style="left:' + u(w / 2 + 30) + ';top:' + u(h - 66) + ';"></div>';
      html += '<span class="cl" style="position:absolute;left:' + u(w / 2) + ';top:' + u(h - 38) + ';transform:translateX(-50%);background:#FF1E8A;color:#fff;border-radius:99px;white-space:nowrap;font-size:' + u(11) + ';font-weight:900;padding:0 ' + u(7) + ';line-height:1.55;box-shadow:0 2px 6px rgba(255,30,138,.35);">👑 대표님 자리</span>';
      /* 책장 · 화분 */
      html += F('lv-shelf', 10, h - 128, 34, 56);
      html += plant(10, h - 64, 30, 34);
      html += plant(w - 40, h - 64, 30, 34);
      html += plant(w - 40, 48, 26, 30);
      html += F('lv-rug', 26, 60, 0, 0, 'display:none');
    }
    if (key === 'meet') {
      var tw = Math.min(w * 0.5, 190), th = Math.min(h * 0.42, 170);
      var tx = (w - tw) / 2, ty = 58 + (h - 58) * 0.5 - th / 2;
      html += F('lv-rug', 12, 40, w - 24, h - 52, 'border-radius:' + u(10) + ';opacity:.55;');
      html += F('lv-tbl', tx, ty, tw, th);
      [[0.2, -0.05], [0.5, -0.05], [0.8, -0.05], [0.2, 1.02], [0.5, 1.02], [0.8, 1.02]].forEach(function (c) {
        html += F('lv-stool', tx + tw * c[0] - 9, ty + th * c[1] - 4, 18, 11);
      });
      html += '<div class="lv-board" id="lvBoard" style="left:' + u(w * 0.30) + ';top:' + u(34) + ';width:' + u(w * 0.44) + ';height:' + u(50) + ';">' +
        '<div class="bh">📋 오늘의 안건</div><div class="bt" id="lvBoardTxt">' + esc(boardText) + '</div></div>';
      html += F('lv-screen', w - 44, 36, 32, 24);
      html += plant(w - 40, h - 46, 28, 32);
      html += plant(12, h - 46, 28, 32);
    }
    if (key === 'cafe') {
      /* 카운터 · 머신 */
      html += F('lv-counter', 10, 62, 34, h * 0.44);
      html += F('lv-machine', 15, 70, 24, 30);
      html += '<div class="lv-f lv-machine" style="left:' + u(19) + ';top:' + u(112) + ';width:' + u(16) + ';height:' + u(14) + ';opacity:.85;"></div>';
      /* 메뉴판 */
      html += '<div class="lv-f lv-menu" style="left:' + u(w - 118) + ';top:' + u(36) + ';width:' + u(104) + ';height:' + u(26) + ';">☕ MENU<br>전부 0원 · 무제한</div>';
      /* 원형 테이블 2개 + 스툴 */
      var d = 52;
      [[0.62, 0.42], [0.66, 0.7]].forEach(function (p) {
        var cx = w * p[0], cy = h * p[1];
        html += F('lv-table', cx - d / 2, cy - d / 2, d, d);
        html += F('lv-stool', cx - d / 2 - 12, cy - 5, 11, 11);
        html += F('lv-stool', cx + d / 2 + 2, cy - 5, 11, 11);
        html += F('lv-stool', cx - 5, cy - d / 2 - 12, 11, 11);
      });
      /* 간식 테이블 */
      html += F('lv-counter', 92, h - 66, w - 116, 24);
      html += '<div class="lv-snack" data-snack="1" style="left:' + u(100) + ';top:' + u(h - 100) + ';"><span>🧁</span></div>';
      html += '<div class="lv-snack" data-snack="1" style="left:' + u(126) + ';top:' + u(h - 98) + ';"><span>🍰</span></div>';
      html += '<div class="lv-snack" data-snack="1" style="left:' + u(152) + ';top:' + u(h - 102) + ';"><span>🥐</span></div>';
      html += '<div class="lv-snack" data-snack="1" style="left:' + u(178) + ';top:' + u(h - 98) + ';"><span>🍪</span></div>';
      html += '<div class="lv-snack" data-snack="2" style="left:' + u(100) + ';top:' + u(h - 98) + ';"><span>🍕</span></div>';
      html += '<div class="lv-snack" data-snack="2" style="left:' + u(128) + ';top:' + u(h - 102) + ';"><span>🍗</span></div>';
      html += plant(12, h - 44, 26, 30);
    }
    if (key === 'store') {
      html += '<div class="lv-f lv-menu" style="left:' + u(10) + ';top:' + u(34) + ';width:' + u(w - 20) + ';height:' + u(22) + ';">🏪 24시간 · 전부 0원</div>';
      /* 진열대 */
      html += F('lv-shelf', 10, 66, w - 20, 22);
      html += F('lv-shelf', 10, 96, w - 20, 22);
      html += F('lv-shelf', 10, 126, w - 68, 22);
      /* 냉장고 */
      html += F('lv-fridge', w - 52, 66, 42, 96);
      /* 카운터 */
      html += F('lv-counter', 10, h - 66, 92, 24);
      html += F('lv-counter', w - 70, h - 66, 60, 24);
      /* 간식 */
      html += '<div class="lv-snack on" style="left:' + u(18) + ';top:' + u(44) + ';"><span>🍙</span></div>';
      html += '<div class="lv-snack on" style="left:' + u(w * 0.42) + ';top:' + u(44) + ';"><span>🍜</span></div>';
      html += '<div class="lv-snack on" style="left:' + u(22) + ';top:' + u(74) + ';"><span>🍫</span></div>';
      html += '<div class="lv-snack on" style="left:' + u(w * 0.46) + ';top:' + u(74) + ';"><span>🍬</span></div>';
      html += '<div class="lv-snack on" style="left:' + u(22) + ';top:' + u(104) + ';"><span>🥤</span></div>';
      html += '<div class="lv-snack on" style="left:' + u(w - 44) + ';top:' + u(84) + ';"><span>⚡</span></div>';
      html += plant(12, h - 108, 26, 30);
    }
    if (key === 'lounge') {
      html += F('lv-sofa', 10, 46, w - 40, 32);
      html += F('lv-sofa', 10, 78, 32, 86);
      html += F('lv-rug', 34, 128, w - 52, h - 168);
      html += F('lv-table', w * 0.52, 172, 34, 24);
      html += F('lv-shelf', w - 34, 44, 26, 62);
      html += F('lv-lamp', w - 30, h - 62, 20, 30);
      html += '<div class="lv-snack" data-snack="2" style="left:' + u(w * 0.24) + ';top:' + u(176) + ';"><span>🍗</span></div>';
      html += '<div class="lv-snack" data-snack="2" style="left:' + u(w * 0.44) + ';top:' + u(204) + ';"><span>🍕</span></div>';
      html += '<div class="lv-snack" data-snack="2" style="left:' + u(w * 0.64) + ';top:' + u(178) + ';"><span>🍜</span></div>';
      html += '<div class="lv-snack" data-snack="2" style="left:' + u(w * 0.34) + ';top:' + u(238) + ';"><span>🐟</span></div>';
      html += plant(w - 38, h - 108, 24, 28);
    }
    if (key === 'play') {
      html += F('lv-cab', 12, 46, 32, 50);
      html += '<div class="lv-f lv-table" style="left:' + u(w * 0.62 - 27) + ';top:' + u(120) + ';width:' + u(54) + ';height:' + u(54) + ';"></div>';
      html += F('lv-bean', 14, h - 62, 30, 22, 'background:#FFC7DE;');
      html += F('lv-bean', w * 0.42, h - 54, 26, 20, 'background:#BFE9FB;');
      html += F('lv-bean', w - 48, h - 60, 28, 22, 'background:#FFE3A3;');
      html += F('lv-bean', w - 46, 44, 26, 20, 'background:#D8CBFF;');
      html += '<div class="lv-f lv-menu" style="left:' + u(12) + ';top:' + u(h - 118) + ';width:' + u(w - 24) + ';height:' + u(18) + ';">🎯 PLAY ZONE</div>';
      html += plant(12, h - 38, 22, 26);
    }
    return html;
  }

  /* ─────────── 4. 캐릭터 ─────────── */
  var actors = [];
  var actorsEl = null;

  function actorEl(a) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'lv-actor' + (a.kind === 'guest' ? ' guest' : '') + (a.id === 'hq' ? ' ceo' : '');
    b.setAttribute('data-id', a.id);
    b.setAttribute('aria-label', a.name + ' — ' + (a.role || a.state));
    b.innerHTML =
      '<span class="bub"></span>' +
      '<span class="av"><img src="' + a.img + '" alt="" loading="lazy" decoding="async"><i class="dotb"></i></span>' +
      '<span class="nm">' + esc(a.em + ' ' + (a.fruit || a.short)) + '</span>';
    b.addEventListener('mouseenter', function () {
      var act = byId[a.id] || a;
      showBubble(act, whoLine(act.d), 2200);
    });
    b.addEventListener('click', function () { onActorClick(byId[a.id] || a); });
    return b;
  }

  function buildActors() {
    actorsEl = $('lvActors');
    if (!actorsEl) return;
    actorsEl.innerHTML = '';
    actors = [];
    CAST.forEach(function (d, i) {
      var el = actorEl(d);
      actorsEl.appendChild(el);
      var homeRoom = d.kind === 'guest' ? (d.home || 'lounge') : 'office';
      var a = {
        d: d, el: el, bubEl: el.querySelector('.bub'), avEl: el.querySelector('.av'),
        room: homeRoom, slot: i,
        x: 0, y: 0, path: [], walking: false,
        bubUntil: 0, bubble: d.bubble || d.state || '업무 중',
        homeRoom: homeRoom, idle: 0
      };
      actors.push(a);
      byId[d.id] = a;   /* 이후부터는 런타임 캐릭터로 접근 */
    });
    placeAll(true);
  }

  function slotPoint(room, idx) {
    var arr = slots[room] || slots.lounge;
    return arr[idx % arr.length];
  }

  function placeAll(instant) {
    actors.forEach(function (a) {
      var p = slotPoint(a.room, a.slot);
      a.x = p.x; a.y = p.y; a.path = [];
      a.el.classList.remove('walking', 'flip');
      renderActor(a);
    });
  }

  function renderActor(a) {
    a.el.style.transform = 'translate3d(' + rr(a.x * U) + 'px,' + rr(a.y * U) + 'px,0) translate(-50%,-100%)';
    a.el.style.zIndex = String(Math.round(a.y));
  }

  function goTo(a, room, slotIdx, opts) {
    opts = opts || {};
    var p = slotPoint(room, slotIdx);
    var from = a.room;
    a.room = room;
    a.slot = slotIdx;
    if (isStill()) { a.x = p.x; a.y = p.y; a.path = []; a.el.classList.remove('walking'); renderActor(a); if (opts.done) opts.done(); return; }
    a.path = routePts(from, room, p.x, p.y);
    a.walking = true;
    a.el.classList.add('walking');
    if (opts.done) a.arriveCb = opts.done;
  }

  function isStill() {
    return document.body.classList.contains('no-motion') || reduceMotion;
  }

  var reduceMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  /* ─────────── 5. 애니메이션 루프 ─────────── */
  var lastT = 0, looping = false;

  function frame(t) {
    if (!looping) return;
    if (!lastT) lastT = t;
    var dt = Math.min(0.06, (t - lastT) / 1000);
    lastT = t;
    var speed = W * 0.11;
    for (var i = 0; i < actors.length; i++) {
      var a = actors[i];
      if (!a.path.length) {
        if (a.walking) {
          a.walking = false;
          a.el.classList.remove('walking', 'flip');
          if (a.arriveCb) { var cb = a.arriveCb; a.arriveCb = null; cb(); }
        }
        continue;
      }
      var tp = a.path[0];
      var dx = tp.x - a.x, dy = tp.y - a.y;
      var dist = Math.sqrt(dx * dx + dy * dy);
      var step = speed * dt;
      if (dist <= step) {
        a.x = tp.x; a.y = tp.y; a.path.shift();
        if (!a.path.length) { a.el.classList.remove('walking', 'flip'); a.walking = false; if (a.arriveCb) { var cb2 = a.arriveCb; a.arriveCb = null; cb2(); } }
      } else {
        a.x += dx / dist * step;
        a.y += dy / dist * step;
        if (Math.abs(dx) > 1) a.el.classList.toggle('flip', dx < 0);
      }
      renderActor(a);
    }
    requestAnimationFrame(frame);
  }

  function startLoop() {
    if (looping) return;
    looping = true; lastT = 0;
    requestAnimationFrame(frame);
  }
  function stopLoop() { looping = false; }

  /* ─────────── 6. 말풍선 · 활동 상태 ─────────── */
  var ROOM_WORDS = {
    office: ['업무 중', '자료 정리', '메일 확인', '보고서 작성', '일정 체크'],
    cafe: ['아메리카노 한 잔 ☕', '라떼 마시는 중 ☕', '잠깐 커피타임', '쿠키 하나 집어 들고 🍪', '카페인 충전 중 ☕'],
    store: ['무료 편의점에서 아이스라떼 득템 🏪', '삼각김밥 하나 🍙', '에너지드링크 충전 ⚡', '마카롱 득템 🏪🩷'],
    lounge: ['소파에서 숨 고르기', '책 읽는 중 📖', '5분만 눈 붙이기 😴', '사랑방에서 수다 중 💬'],
    play: ['보드게임 한 판 🎲', '오락기 대결 중 🕹️', '빈백에 파묻힘', '다트 승부 중 🎯'],
    meet: ['회의 중 🗣️', '안건 정리 중', '의견 말하는 중', '메모 중 📝']
  };

  function roomWord(a) {
    if (a.room === 'meet' && boardText) return boardText;
    if (a.room === 'office') {
      if (a.d.kind === 'staff' && a.d.tasks && a.d.tasks[0]) return shortTask(a.d.tasks[0]);
      return pick(ROOM_WORDS.office);
    }
    var pool = ROOM_WORDS[a.room] || ROOM_WORDS.office;
    return pick(pool);
  }

  function shortTask(t) {
    t = String(t || '');
    var cut = t.split(/\s—\s|\s-\s|·/)[0];
    if (cut.length > 26) cut = cut.slice(0, 25) + '…';
    return cut.trim() || t;
  }

  function showBubble(a, text, ms) {
    if (typeof text !== 'string' || !text) text = a.bubble || roomWord(a);
    var lim = stageEl.classList.contains('tall') ? 10 : 13;
    if (text.length > lim) text = text.slice(0, lim - 1) + '…';
    a.bubble = text;
    a.bubUntil = Date.now() + (ms || 4200);
    a.bubEl.textContent = text;
    a.el.classList.add('bubshow');
    setTimeout(function () {
      if (Date.now() >= a.bubUntil - 50) a.el.classList.remove('bubshow');
    }, (ms || 4200) + 40);
  }

  var bubTimer = 0;
  function bubbleCycle() {
    var now = Date.now();
    var cand = actors.filter(function (a) { return a.bubUntil < now; });
    if (!cand.length) return;
    var n = (mode === 'meet') ? 2 : (stageEl.classList.contains('tall') ? 2 : 3);
    for (var i = 0; i < n && cand.length; i++) {
      var a = cand.splice(Math.floor(Math.random() * cand.length), 1)[0];
      showBubble(a, roomWord(a), 3200);
    }
  }

  /* ─────────── 7. 활동 피드 ─────────── */
  var feedCount = 0;
  function addFeed(a, text, emoji) {
    if (!feedEl) return;
    var empty = feedEl.querySelector('.lv-feed-empty');
    if (empty) empty.remove();
    var li = document.createElement('li');
    var d = dd(a);
    li.innerHTML = '<span class="tm">' + hm() + '</span><span class="em">' + (emoji || d.em || '•') + '</span>' +
      '<span class="nm2">' + esc(d.name) + '</span><span class="ac">' + esc(text) + '</span>';
    feedEl.insertBefore(li, feedEl.firstChild);
    while (feedEl.children.length > 26) feedEl.removeChild(feedEl.lastChild);
    feedCount++;
    var n = document.querySelector('.lv-feed-h .n');
    if (n) n.textContent = feedCount + '건 · 실시간';
  }

  /* ─────────── 8. 채팅 ─────────── */
  var chatNodes = 0;

  function nearBottom() {
    return logEl.scrollHeight - logEl.scrollTop - logEl.clientHeight < 90;
  }
  function scrollLog(force) {
    if (force || nearBottom()) logEl.scrollTop = logEl.scrollHeight;
  }

  function msgHTML(a, text) {
    var d = dd(a);
    var ck = corpKey(d);
    var badge = '<span class="cb ' + ck + '">' + esc(corpName(ck)) + '</span>';
    return '<div class="lv-msg"><span class="pi"><img src="' + d.img + '" alt=""></span>' +
      '<div class="bd"><div class="who">' + esc(whoLine(d)) + badge +
      '<span class="when">' + hm() + '</span></div>' +
      '<div class="tx">' + esc(text) + '</div></div></div>';
  }

  function say(a, text, opts) {
    opts = opts || {};
    if (!logEl) return;
    var wrap = document.createElement('div');
    wrap.innerHTML = msgHTML(a, text);
    var node = wrap.firstChild;
    logEl.appendChild(node);
    chatNodes++;
    while (chatNodes > 46) { logEl.removeChild(logEl.firstChild); chatNodes--; }
    scrollLog(opts.force);
    if (opts.bubble !== false) {
      showBubble(a, opts.bubble || shortTask(text), 5000);
      a.el.classList.add('hi');
      setTimeout(function () { a.el.classList.remove('hi'); }, 950);
    }
    if (opts.feed) addFeed(a, opts.feedText || text);
  }

  function sysSay(text) {
    if (!logEl) return;
    var d = document.createElement('div');
    d.className = 'lv-msg sys';
    d.innerHTML = '<span class="pi em">🤖</span><div class="bd"><div class="tx">' + esc(text) + '</div></div>';
    logEl.appendChild(d); chatNodes++;
    while (chatNodes > 46) { logEl.removeChild(logEl.firstChild); chatNodes--; }
    scrollLog();
  }

  function ceoSays(text) {
    if (!logEl) return;
    var d = document.createElement('div');
    d.className = 'lv-msg mine';
    d.innerHTML = '<span class="pi">👑</span><div class="bd"><div class="who">대표님 (남지혜)' +
      '<span class="when">' + hm() + '</span></div><div class="tx">' + esc(text) + '</div></div></div>';
    logEl.appendChild(d); chatNodes++;
    while (chatNodes > 46) { logEl.removeChild(logEl.firstChild); chatNodes--; }
    scrollLog(true);
  }

  var typingEl = null;
  function showTyping(a) {
    hideTyping();
    var d = document.createElement('div');
    d.className = 'lv-msg typing';
    d.innerHTML = '<span class="pi"><img src="' + dd(a).img + '" alt=""></span>' +
      '<div class="bd"><div class="who">' + esc(whoLine(dd(a))) + ' 님이 입력 중…</div>' +
      '<div class="tx"><i></i><i></i><i></i></div></div>';
    logEl.appendChild(d);
    typingEl = d;
    chatNodes++;
    scrollLog();
  }
  function hideTyping() {
    if (typingEl && typingEl.parentNode) { typingEl.parentNode.removeChild(typingEl); typingEl = null; chatNodes--; }
  }

  function replyLater(a, text, delay, opts) {
    setTimeout(function () { hideTyping(); say(a, text, opts); }, delay || 800);
  }

  /* ─────────── 9. 말 걸기 문장 ─────────── */
  var LINES = {
    hq: [
      '대표님, ' + todayLine() + '이에요. 40명 전원 대기 중입니다 🎀',
      '오늘 발행 4건·심사 3건, 제가 순서대로 챙길게요.',
      '회의 소집 누르시면 다들 3초 만에 회의실로 모입니다 🏃',
      '대표님 오더만 내려 주세요. 배분은 제가 할게요.',
      '우체국 4박스 수거, 오늘 오후에 한 번 더 확인할게요 📦'
    ],
    tax: ['오늘 대외 문서 나가기 전에 저한테 꼭 검수 맡기셔요! 🧾', '부가세 증빙 정리 끝났어요. 금액만 봐 주세요.', '견적서는 공급가·부가세 나눠서 정리해 뒀습니다.'],
    legal: ['계약서는 발송 전에 제가 한 번 더 볼게요 ⚖️', '여행업 약관·환불 규정 최신본으로 맞춰 뒀습니다.'],
    books: ['교보 POD 승인은 2~3영업일이에요. 오늘은 상태만 확인할게요 📚', '전자책 ISBN 재접수 건, 진행 상황 확인 중입니다.'],
    promo: ['17:00 스레드 1편 준비 중이에요. 첫 문단 먼저 보여 드릴게요 ✍️', '블로그 3편 예약 발행 걸어 뒀습니다.'],
    global: ['KDP 4종 아직 In review예요. 72시간까지 기다려 봅니다 🌍', '런던 위탁 실물 1권, 12/7 소인 맞출게요.'],
    estate: ['12월 갱신 임대차 3건, 오늘 조건 정리해 둘게요 🏢', '수·금 임대관리 납부 확인 끝났습니다.'],
    trip: ['K-뷰티 4박5일 일정표 오늘 안으로 완성할게요 🚢', '크루즈 기항지 반나절 코스 3안 정리했어요.'],
    thesis: ['유학생 설문 3종 교차분석 표 정리 중이에요 🎓', '리포트 목차 확정본 곧 올립니다.'],
    design: ['카드뉴스 6장 수정본 곧 올릴게요 🎨', '상세페이지 v2 고칠 곳 목록 만들었습니다.'],
    curator: ['원화 32점 보증서 정리 끝냈어요. 전시 배치안 볼까요? 🖼️'],
    academy: ['월요일 1~9시 강의 자료 미리 세팅해 뒀어요 🏫'],
    institute: ['연구소 아카이브 이번 주 업데이트 완료했습니다 🔬'],
    senior: ['시니어 평생교육 커리큘럼 2안 준비했어요 🌱'],
    audit: ['4사 구분회계 이번 달 마감 점검했습니다 🧮'],
    medical: ['병원 일정은 10시 이후 알림으로 걸어 둘게요 🩺'],
    press: ['개인전 보도자료 최신화했어요. 배포 시점만 정해 주세요 📰'],
    money: ['11월 결산 마감했어요. 남는 돈부터 볼까요? 📒'],
    docs: ['계약서·기성 서류 체크리스트 오늘 정리할게요 🗂️'],
    pd: ['릴스 3편 편집 중이에요. 자막 위치만 확인해 주세요 🎬'],
    interview: ['유학생 인터뷰 2건 섭외 진행 중입니다 🎙️'],
    sales: ['PCO 수주 제안 3건, 이번 주 안에 발송할게요 💼'],
    instatoon: ['4컷 공감툰 2편 콘티 나왔어요 🎨'],
    strategy: ['2027 5축 수익구조표 업데이트했어요 📊'],
    doll: ['라라 인형 입고 알림 설정해 뒀습니다 🧸'],
    committee: ['위촉 후보 3곳 접촉 일정 정리했어요 🏅'],
    analytics: ['네이버 상위노출 키워드 주간 표 올렸어요 📊'],
    storemd: ['스마트스토어 재고·옵션 점검 완료했어요 🛒'],
    fieldmgr: ['캠프 현장 동선 체크리스트 만들었어요 🙋‍♀️'],
    collabo: ['협찬 후보 5곳 리스트 정리했어요 🎁'],
    const: ['건설면허·시공관리 서류 이상 없습니다 🏗️'],
    gov: ['에너지바우처 12/15 마감, 오늘 신청 서류 볼게요 🏛️'],
    b2b: ['부산 7개 대학 제안 메일 초안 준비됐어요 🤝'],
    dev: ['라이브 오피스 방금 배포했어요. 다들 잘 움직이죠? 💻']
  };

  function lineFor(a) {
    if (a.d.kind === 'guest') return pick(a.d.lines);
    var pool = LINES[a.d.id];
    if (pool && pool.length) return pick(pool);
    var t = a.d.tasks && a.d.tasks[0] ? shortTask(a.d.tasks[0]) : a.d.state;
    return pick([
      '대표님, ' + t + ' 쪽 보고 있어요.',
      t + ' — 오늘 안에 마무리해서 올릴게요.',
      '대표님 말씀만 기다리고 있었어요. ' + t + '부터 볼게요.'
    ]);
  }

  /* ─────────── 10. 이벤트: 회의 · 복귀 · 휴식 · 간식 · 야식 ─────────── */
  var mode = 'work';

  function stageToast(txt) {
    if (!toastEl) return;
    toastEl.textContent = txt;
    toastEl.classList.add('on');
    clearTimeout(stageToast._t);
    stageToast._t = setTimeout(function () { toastEl.classList.remove('on'); }, 2100);
  }

  function setMode(m) {
    mode = m;
    stageEl.classList.toggle('meet-mode', m === 'meet');
    ['office', 'meet', 'cafe', 'store', 'lounge', 'play'].forEach(function (k) {
      var el = $('lvRoom-' + k);
      if (el) el.classList.toggle('hot', (m === 'meet' && k === 'meet') || (m === 'snack' && (k === 'cafe' || k === 'store')) || (m === 'night' && (k === 'lounge' || k === 'cafe')));
    });
    updateHud();
  }

  function updateHud() {
    if (!hudEl) return;
    var txt = {
      work: '🕐 ' + hm() + ' · ' + CAST.length + '명 업무 중',
      meet: '🗣️ 회의 중 · ' + boardText,
      rest: '☕ 휴식 타임 · 카페·사랑방·놀이공간',
      snack: '🍰 간식 타임 · 셀프카페',
      night: '🍕 야식 파티 · 사랑방·셀프카페',
      store: '🏪 무료 편의점 오픈'
    }[mode] || ('🕐 ' + hm() + ' · ' + CAST.length + '명 활동 중');
    var b = document.getElementById('lvHudTxt');
    if (b) b.textContent = txt;
  }

  /* 인원을 방별로 고르게 나눠 주는 헬퍼 (겹침 최소화) */
  function planRooms(counts) {
    var arr = [];
    Object.keys(counts).forEach(function (k) {
      for (var i = 0; i < counts[k]; i++) arr.push(k);
    });
    for (var j = arr.length - 1; j > 0; j--) { var t = Math.floor(Math.random() * (j + 1)); var tmp = arr[j]; arr[j] = arr[t]; arr[t] = tmp; }
    return arr;
  }
  function placeByPlan(plan, onlyIf) {
    var idx = 0;
    actors.forEach(function (a, i) {
      if (onlyIf && !onlyIf(a, i)) return;
      var r = plan[i % plan.length];
      goTo(a, r, i);
      a.bubble = roomWord(a);
    });
  }

  function setBoard(txt) {
    boardText = txt;
    var el = document.getElementById('lvBoardTxt');
    if (el) el.textContent = txt;
    updateHud();
  }

  function summon(agenda, byCeo) {
    if (agenda) setBoard(agenda);
    setMode('meet');
    stageToast('📢 회의 소집! 다들 회의실로 총총…');
    actors.forEach(function (a, i) {
      goTo(a, 'meet', i, { done: null });
      a.bubble = '회의 중';
    });
    var hq = byId.hq;
    setTimeout(function () {
      say(hq, '📢 다들 다용도 회의실로 모여! 안건: ' + boardText, { feed: true, bubble: '회의 소집!' });
    }, 250);
    var talk = ['tax', 'books', 'promo', 'global', 'estate'].map(function (id) { return byId[id]; }).filter(Boolean);
    setTimeout(function () {
      var a = pick(talk);
      var t = a.d.tasks && a.d.tasks[0] ? shortTask(a.d.tasks[0]) : a.d.state;
      say(a, '네, 대표님. ' + t + '부터 안건으로 올릴게요.' + (a.d.id === 'tax' ? ' 검수 건도 같이 볼게요 🧾' : ''), { feed: true });
    }, 1600);
    setTimeout(function () {
      var s = byId.sojang;
      say(s, '회의 자료는 제가 정리해 두었습니다. 지혜 대표님, 시작하시죠 🎩', { feed: true });
    }, 2600);
    setTimeout(function () {
      var l = byId.leo;
      say(l, '회의실 입구 경호 완료. 아무도 못 들어옵니다 🕶️', { bubble: '경호 중 🕶️' });
    }, 3400);
    addFeed({ name: '회의 소집', em: '📢' }, CAST.length + '명이 다용도 회의실로 모였습니다 — ' + boardText, '📢');
    bubbleCycle();
  }

  function backToWork() {
    setMode('work');
    stageToast('💼 다들 자리로 복귀!');
    actors.forEach(function (a, i) {
      var room = a.d.kind === 'guest' ? (a.d.home || 'lounge') : 'office';
      var slot = a.d.kind === 'guest' ? Math.floor(i / 2) : i;
      goTo(a, room, slot);
    });
    setTimeout(function () {
      say(byId.hq, '다들 자리로 복귀 완료! 34명 업무 시작합니다 💼', { feed: true, bubble: '업무 복귀' });
    }, 300);
    setTimeout(function () {
      var a = pick([byId.dev, byId.promo, byId.books, byId.money].filter(Boolean));
      say(a, '바로 이어서 할게요. ' + (a.d.tasks && a.d.tasks[0] ? shortTask(a.d.tasks[0]) : '오늘 업무') + ' 진행합니다.');
    }, 1800);
    addFeed({ name: '업무 복귀', em: '💼' }, '전원 각자 자리로 복귀', '💼');
  }

  function restTime() {
    setMode('rest');
    stageToast('☕ 휴식 타임! 카페·사랑방·놀이공간으로');
    placeByPlan(planRooms({ cafe: 10, lounge: 9, play: 7, store: 5, office: 9 }));
    setTimeout(function () {
      say(byId.hq, '대표님 지시! 잠깐 쉬었다 올게요. 자리는 반은 지키고 있습니다 ☕', { feed: true });
    }, 300);
    setTimeout(function () {
      say(byId.jay, '무료 편의점에서 아이스라떼랑 마카롱 득템했어요 🏪🩷', { feed: true, bubble: '득템 🏪' });
    }, 1500);
    addFeed({ name: '휴식 타임', em: '☕' }, '카페·사랑방·놀이공간으로 흩어졌습니다', '☕');
  }

  function snacks(kind) {
    var isNight = kind === 'night';
    setMode(isNight ? 'night' : 'snack');
    stageToast(isNight ? '🍕 야식 왔어요! 사랑방으로 모여~' : '🍰 대표님이 간식 쏘셨어요!');
    document.querySelectorAll('.lv-snack').forEach(function (n) {
      var v = n.getAttribute('data-snack');
      var on = (v === '1' && !isNight) || (v === '2' && isNight) || n.classList.contains('on');
      if (v === '1' || v === '2') n.classList.toggle('on', on);
    });
    placeByPlan(isNight
      ? planRooms({ lounge: 14, cafe: 10, store: 5, office: 11 })
      : planRooms({ cafe: 10, store: 10, lounge: 8, office: 12 }));
    var hq = byId.hq;
    setTimeout(function () {
      say(hq, isNight
        ? '🍕 야식 파티 시작! 치킨·피자·떡볶이·붕어빵 다 나왔어요. 사랑방으로 모여~'
        : '🍰 대표님이 간식 쏘셨어요! 케이크·마카롱·아이스아메리카노, 셀프카페로 모여~',
        { feed: true, bubble: isNight ? '야식 파티 🍕' : '간식 파티 🍰' });
    }, 250);
    setTimeout(function () {
      say(byId.promo, isNight ? '와 대표님 최고!! 치킨 잘 먹겠습니다 🍗🩷' : '와 대표님 최고!! 마카롱 잘 먹겠습니다 🧁🩷', { feed: true, bubble: isNight ? '치킨 🍗' : '마카롱 🧁' });
    }, 1100);
    setTimeout(function () {
      say(isNight ? byId.jay : byId.leo, isNight
        ? '야식 배달 완료! 사랑방 세팅까지 끝냈습니다 🕶️🍕'
        : '간식 배달 완료했습니다. 대표님 몫도 따로 챙겼습니다 🕶️🍰', { feed: true });
    }, 1900);
    setTimeout(function () {
      say(byId.sojang, isNight ? '대표님, 떡볶이는 제가 지키고 있습니다 🎩' : '저는 아메리카노만 받겠습니다. 대표님 것도 챙겼어요 ☕🎩', { bubble: '커피 ☕' });
    }, 2800);
    setTimeout(function () {
      say(pick([byId.dojin, byId.curator, byId.instatoon]), isNight
        ? '저 붕어빵 하나만… 대표님 드실 것도 남겨 뒀어요 🐟'
        : '마카롱 색깔별로 하나씩 왔어요! 인스타에 올려도 되죠? 🧁');
    }, 3600);
    addFeed({ name: isNight ? '야식 쏘기' : '간식 쏘기', em: isNight ? '🍕' : '🍰' },
      isNight ? '사랑방·셀프카페에 야식 파티가 열렸습니다' : '셀프카페에 간식이 도착했습니다', isNight ? '🍕' : '🍰');
    bubbleCycle();
  }

  function playTime() {
    setMode('rest');
    stageToast('🎮 놀이공간으로!');
    placeByPlan(planRooms({ play: 9, lounge: 8, cafe: 8, office: 15 }));
    setTimeout(function () { say(byId.instatoon, '한 판만 하고 올게요! 대표님도 오세요 🎲', { feed: true }); }, 400);
    setTimeout(function () { say(byId.leo, '놀이공간 경호 들어갑니다. 다트는 제가 이깁니다 🕶️🎯'); }, 1500);
    addFeed({ name: '놀이 타임', em: '🎮' }, '놀이공간에서 한 판 시작', '🎮');
  }

  /* ─────────── 11. 대표님 말 → 의도 파악 ─────────── */
  var KW = [
    { re: /(세무|부가세|증빙|견적|세금|절세)/, ids: ['tax', 'money', 'audit'] },
    { re: /(법무|계약|저작권|약관|특허)/, ids: ['legal', 'docs'] },
    { re: /(출판|책|POD|포드|ISBN|납본|원고)/, ids: ['books', 'global', 'design'] },
    { re: /(블로그|인스타|스레드|서브스택|홍보|마케팅|발행|콘텐츠)/, ids: ['promo', 'analytics', 'instatoon'] },
    { re: /(임대|건물|오피스텔|상가|임차)/, ids: ['estate', 'docs'] },
    { re: /(여행|크루즈|투어|캠프|뷰티|관광)/, ids: ['trip', 'medical', 'fieldmgr'] },
    { re: /(유학생|리포트|논문|설문|학술)/, ids: ['thesis', 'press'] },
    { re: /(디자인|카드뉴스|표지|목업|상세페이지)/, ids: ['design', 'curator'] },
    { re: /(전시|갤러리|그림|원화|작품)/, ids: ['curator', 'press', 'design'] },
    { re: /(강의|아카데미|특강|수업|학생)/, ids: ['academy', 'senior'] },
    { re: /(정부|지원사업|공고|바우처|보조금)/, ids: ['gov', 'docs'] },
    { re: /(개발|웹앱|배포|사이트|코딩)/, ids: ['dev'] },
    { re: /(영상|릴스|유튜브|숏츠|편집)/, ids: ['pd', 'interview'] },
    { re: /(연구소|도시|미래도시|브리핑)/, ids: ['institute', 'sojang'] },
    { re: /(건설|공사|도급|기성|면허)/, ids: ['const', 'docs'] },
    { re: /(굿즈|인형|스토어|판매|상품)/, ids: ['doll', 'storemd', 'collabo'] },
    { re: /(영업|수주|행사|PCO|제안)/, ids: ['sales', 'b2b'] },
    { re: /(매출|전략|사업|수익|결산)/, ids: ['strategy', 'money', 'audit'] },
    { re: /(소장|김동욱|남편|연구)/, ids: ['sojang', 'institute'] },
    { re: /(라라|공주|딸기)/, ids: ['hq'] },
    { re: /(보디가드|경호|레오|제이|카이|루카|도진)/, ids: ['leo', 'jay', 'kai', 'luka', 'dojin'] },
    { re: /(편의점|바리스타|아이스라떼|라떼)/, ids: ['jay'] },
    { re: /(보디가드|경호|레오|제이)/, ids: ['leo', 'jay'] },
    { re: /(피곤|힘들|지쳐|쉬고|졸려|무기력)/, ids: ['hq', 'sojang'] },
    { re: /(고마워|수고|잘했|최고)/, ids: ['hq', 'sojang'] }
  ];

  var REPLY_TPL = [
    '대표님, {t} — 제가 바로 붙을게요.',
    '말씀하신 건 {t} 쪽이에요. 오늘 안에 정리해 올릴게요.',
    '{t}부터 확인하고 중간 보고 드릴게요.',
    '네, 대표님. {t} 진행 상황 바로 알려 드릴게요.',
    '{t} 건은 제가 맡아서 마무리하겠습니다.'
  ];

  function handleInput(raw) {
    var text = String(raw || '').trim();
    if (!text) return;
    ceoSays(text);

    /* 1) 이벤트성 지시 */
    if (/(간식|케이크|마카롱|디저트|먹을|배고)/.test(text)) { setTimeout(function () { snacks('snack'); }, 700); return; }
    if (/(야식|치킨|피자|떡볶이|붕어빵|야근)/.test(text)) { setTimeout(function () { snacks('night'); }, 700); return; }
    if (/(회의|모여|모이|소집|회의실|미팅)/.test(text)) { setTimeout(function () { summon(text, true); }, 700); return; }
    if (/(복귀|일하자|일해|자리|업무|돌아가|집중)/.test(text)) { setTimeout(function () { backToWork(); }, 700); return; }
    if (/(쉬자|휴식|쉬어|커피|카페|브레이크|쉬고)/.test(text)) { setTimeout(function () { restTime(); }, 700); return; }
    if (/(놀자|게임|오락|놀이)/.test(text)) { setTimeout(function () { playTime(); }, 700); return; }
    if (/(편의점|무료|0원)/.test(text)) {
      setTimeout(function () {
        setMode('store');
        stageToast('🏪 24시 무료 편의점 오픈');
        var half = actors.filter(function (a, i) { return i % 3 === 0; });
        half.forEach(function (a, i) { goTo(a, 'store', i); });
        say(byId.storemd || byId.hq, '24시 라라 무료 편의점이에요! 삼각김밥·컵라면·아이스라떼·마카롱·에너지드링크 전부 0원 🏪', { feed: true });
        setTimeout(function () { say(byId.leo, '편의점 경호 완료. 아이스라떼는 제가 챙겼습니다 ☕🕶️'); }, 1200);
      }, 600);
      return;
    }

    /* 2) 담당자 라우팅 */
    var hitIds = [];
    KW.forEach(function (k) {
      if (k.re.test(text)) k.ids.forEach(function (id) { if (byId[id] && hitIds.indexOf(id) < 0) hitIds.push(id); });
    });
    if (!hitIds.length) hitIds = ['hq'];

    var names = hitIds.map(function (id) { var d = byId[id].d; return d.fruit || d.short; }).join('·');
    var hq = byId.hq;
    showTyping(hq);
    replyLater(hq, '대표님, 말씀하신 건 ' + names + '에게 붙였어요. 바로 답 올게요 🎀', 700, { bubble: '오더 접수!', feed: true, feedText: '대표님 지시 접수 → ' + names });

    hitIds.slice(0, 3).forEach(function (id, i) {
      var a = byId[id];
      var t = a.d.tasks && a.d.tasks[0] ? shortTask(a.d.tasks[0]) : a.d.state;
      var guestLine = {
        sojang: '대표님, ' + t + ' — 제가 준비해 두겠습니다 🎩',
        leo: '출입부터 확인하겠습니다. 대표님은 일만 하세요 🕶️',
        jay: '커피·간식 바로 준비하겠습니다 🕶️☕',
        kai: '회의 자료 세팅해 두겠습니다 🕶️📋',
        luka: '야간 당직 준비해 두겠습니다 🕶️',
        dojin: '이동 동선 준비하겠습니다. 10분 전에 알려 드릴게요 🕶️🚗'
      }[id] || '지시 접수했습니다. 제가 바로 움직이겠습니다 🕶️';
      var txt = a.d.kind === 'guest' ? guestLine : pick(REPLY_TPL).replace('{t}', t);
      setTimeout(function () { showTyping(a); }, 900 + i * 500);
      replyLater(a, txt, 1500 + i * 700, { feed: i === 0, feedText: (a.d.fruit || a.d.short) + ' — ' + t });
    });

    /* 3) 관련 담당자가 대표님 자리로 총총 */
    var comers = hitIds.slice(0, 2).map(function (id) { return byId[id]; });
    comers.forEach(function (a, i) {
      if (!a) return;
      var p = { x: L.rooms.office.x + L.rooms.office.w / 2 + (i ? 34 : -34), y: L.rooms.office.y + L.rooms.office.h - 96 };
      var pts = routePts(a.room, 'office', p.x, p.y);
      a.room = 'office';
      a.path = pts;
      a.walking = true;
      a.el.classList.add('walking');
      a.arriveCb = function () { showBubble(a, '부르셨어요, 대표님!', 4200); };
    });
    startLoop();
  }

  /* ─────────── 12. 스스로 말 걸기 ─────────── */
  var idleCount = 0;
  function proactive() {
    if (!isActive()) return;
    var now = Date.now();
    /* 자리 비운 사람은 이따금 돌아오고, 자리 사람은 이따금 나가 쉼 */
    idleCount++;
    if (idleCount % 3 === 0) {
      var wander = actors.filter(function (a) { return a.d.kind === 'staff' && !a.path.length; });
      var a2 = pick(wander);
      if (a2) {
        if (a2.room === 'office' && Math.random() < 0.5) {
          var r = pick(['cafe', 'store', 'lounge', 'play']);
          goTo(a2, r, Math.floor(Math.random() * 6));
          showBubble(a2, roomWord(a2), 3400);
          addFeed(a2, ({ cafe: '셀프카페로 이동 ☕', store: '무료 편의점으로 🏪', lounge: '사랑방으로 🛋️', play: '놀이공간으로 🎮' })[r]);
        } else if (a2.room !== 'office' && Math.random() < 0.6) {
          goTo(a2, 'office', a2.slot % slots.office.length);
          showBubble(a2, '다시 자리로 복귀합니다 📋', 3000);
        }
      }
    }
    /* 게스트 순찰 */
    if (idleCount % 4 === 0) {
      var g = pick([byId.leo, byId.jay]);
      if (g && !g.path.length) {
        var gr = pick(['office', 'store', 'lounge', 'play', 'cafe']);
        goTo(g, gr, Math.floor(Math.random() * 5));
        showBubble(g, pick(['순찰 중 🕶️', '이상 무 🕶️', '경호 중 🕶️']), 3200);
      }
    }
    /* 대표님께 말 걸기 */
    if (Math.random() < 0.75) {
      var who;
      if (Math.random() < 0.26) who = pick([byId.sojang, byId.leo, byId.jay, byId.kai, byId.luka, byId.dojin]);
      else if (Math.random() < 0.5) who = pick([byId.hq, byId.tax, byId.promo, byId.books, byId.estate]);
      else who = pick(STAFF.map(function (s) { return byId[s.id]; }));
      if (who) {
        var t = who.room === 'meet' ? boardText : null;
        say(who, t ? '회의실에서 ' + t + ' 이야기 중이에요 🗣️' : lineFor(who), { bubble: true });
      }
    }
  }

  function isActive() {
    return root.classList.contains('active') && !document.hidden;
  }

  /* ─────────── 13. 필터 ─────────── */
  var filter = 'all';
  function renderFilter() {
    if (!filterEl) return;
    var h = '<button type="button" data-f="all" class="' + (filter === 'all' ? 'on' : '') + '">👑 전체 <span>' + CAST.length + '</span></button>';
    ORDER.forEach(function (k) {
      var n = CAST.filter(function (a) { return a.kind === 'staff' && corpKey(a) === k; }).length;
      if (!n) return;
      h += '<button type="button" data-f="' + k + '" class="' + (filter === k ? 'on' : '') + '">' +
        '<i class="cd" style="background:' + corpColor(k) + '"></i>' + esc(corpName(k)) + ' <span>' + n + '</span></button>';
    });
    h += '<button type="button" data-f="guest" class="gst ' + (filter === 'guest' ? 'on' : '') + '">' +
      '<i class="cd" style="background:' + GUEST_CORP.color + '"></i>✨ 특별 손님 <span>' + GUESTS.length + '</span></button>';
    filterEl.innerHTML = h;
  }
  function applyFilter() {
    actors.forEach(function (a) {
      var ok = filter === 'all' || corpKey(a.d) === filter;
      a.el.classList.toggle('dim', !ok);
    });
  }

  /* ─────────── 14. 클릭 · 시트 ─────────── */
  function onActorClick(a) {
    showBubble(a, a.d.kind === 'staff' && a.d.tasks && a.d.tasks[0] ? shortTask(a.d.tasks[0]) : a.bubble, 6000);
    addFeed(a, '— ' + (a.d.role || a.d.state) + (a.room === 'office' ? ' (자리)' : ''), a.d.em);
    if (a.d.kind === 'staff' && D.openMember) { try { D.openMember(a.d.id, a.el); } catch (e) { } }
    else say(a, lineFor(a), { bubble: true });
  }

  /* ─────────── 15. 초기화 ─────────── */
  function measure() {
    var box = stageEl.parentNode;
    var width = Math.max(280, box.clientWidth || 360);
    var lay = width >= 540 ? LAYOUTS.wide : LAYOUTS.tall;
    var changed = (lay !== L);
    L = lay; W = L.W; H = L.H;
    U = width / W;
    stageEl.style.setProperty('--u', rr(U) + 'px');
    stageEl.style.height = rr(H * U) + 'px';
    stageEl.classList.toggle('tall', lay === LAYOUTS.tall);
    if (changed) {
      buildSlots(L);
      buildStage();
      filterEl = $('lvFilter');
      applyFilter();
    } else {
      actors.forEach(renderActor);
    }
  }

  function bind() {
    formEl.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = inputEl.value;
      inputEl.value = '';
      handleInput(v);
    });
    quickEl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-q]') : null;
      if (!b) return;
      handleInput(b.getAttribute('data-q'));
    });
    filterEl.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-f]') : null;
      if (!b) return;
      filter = b.getAttribute('data-f');
      renderFilter();
      applyFilter();
      stageToast(filter === 'all' ? '전체 ' + CAST.length + '명을 봐요' : corpName(filter) + '만 봐요');
    });
    document.querySelectorAll('[data-lv-act]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-lv-act');
        if (k === 'meet') summon(null);
        if (k === 'work') backToWork();
        if (k === 'rest') restTime();
        if (k === 'snack') snacks('snack');
        if (k === 'night') snacks('night');
      });
    });
    document.querySelectorAll('.tab').forEach(function (t) {
      t.addEventListener('click', function () {
        if (t.getAttribute('data-view') === 'live') { setTimeout(measure, 30); startLoop(); }
      });
    });
    window.addEventListener('resize', function () { if (isActive()) measure(); });
    if (window.ResizeObserver) {
      var ro = new ResizeObserver(function () { if (isActive()) measure(); });
      ro.observe(stageEl.parentNode);
    }
  }

  function greet() {
    var seq = [
      [byId.hq, '대표님, 라이브 오피스 오픈했어요! 34명 라라 비서단 + 🎩 소장님과 🕶️ 보디가드 5명까지, 지금 다들 움직이고 있어요 🎀', 400],
      [byId.tax, '오늘 대외 문서 나가기 전에 저한테 꼭 검수 맡기셔요! 🧾', 1500],
      [byId.sojang, '지혜 대표님, 저는 연구소 브리핑 준비하고 오피스에 있을게요. 필요하시면 불러 주세요 🎩', 2700],
      [byId.leo, '대표님과 라라 비서단 이상 무! 커피 대령했습니다 ☕🕶️', 3900],
      [byId.jay, '셀프카페 옆에 24시 무료 편의점도 열었어요. 아이스라떼랑 마카롱 득템하세요 🏪🩷', 5100]
    ];
    seq.forEach(function (s) {
      if (!s[0]) return;
      setTimeout(function () { say(s[0], s[1], { bubble: true }); }, s[2]);
    });
  }

  function boot() {
    renderFilter();
    buildSlots(L);
    buildStage();
    bind();
    greet();
    measure();
    updateHud();
    if (isActive()) startLoop();
    setInterval(function () { if (isActive()) proactive(); }, 11000);
    setInterval(function () { if (isActive()) bubbleCycle(); }, 3400);
    setInterval(function () { if (isActive()) updateHud(); }, 30000);
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && isActive()) startLoop();
    });
  }

  /* 디버그·검증용 (읽기 전용 + 이벤트 호출) */
  window.__LV = {
    summon: summon, work: backToWork, rest: restTime, snack: function () { snacks('snack'); },
    night: function () { snacks('night'); }, say: handleInput, measure: measure,
    state: function () {
      return {
        mode: mode, count: actors.length,
        rooms: actors.reduce(function (o, a) { o[a.room] = (o[a.room] || 0) + 1; return o; }, {})
      };
    }
  };

  boot();
})();
