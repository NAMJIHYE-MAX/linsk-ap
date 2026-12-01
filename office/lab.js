/* ── 두 연구소 관리 패널 ─────────────────────────────────────────────
   비공개 Google Drive와 짝을 이루는 "관리 항목" 화면입니다.
   연구비 실수치·개인정보·문서 원문은 여기에 넣지 않고 Drive에만 둡니다.
   입력값은 이 브라우저의 localStorage에만 저장됩니다.
   ──────────────────────────────────────────────────────────────── */
(function () {
  "use strict";

  var KEY = "linsk.lab.v2";

  var DRIVE = {
    hyedo: {
      name: "㈜혜도씨앤씨 미래도시연구소 (FUI)",
      root: "1KRyLYkY3_s-t14yvO0QHWaA7h6mPnRDr",
      sub: {
        "00_원본_보존": "1WBbGHd2jHLhuATGZrIdYfqRmeAHNGR9Y",
        "01_연구소_설립_및_결재": "1aIGcG9ZdYm2BS1ZhWzLqR5rUwcxRE1uU",
        "02_조직_및_인력관리": "1oz-CsLsBZX8qRWInW2eKlIkdrph7QNEj",
        "03_연구사업계획": "1tkgspPKxl-wTbjIQuHbrqh7l4Enmw7Jz",
        "04_연구예산_및_회계": "16jNQVWP15rWk-QdTC5bTKJIqyzaPN-Xt",
        "05_연구활동_기록": "1kZDHG1X4ymSPk5hPf-_cI0ea5xx0Fke8",
        "06_논문_및_연구성과": "1rQ7d3RuwlmtH7QQhv1b0Db1_Dfww_oa3",
        "07_특허_및_지식재산": "1XEqzq5BCj-iChFCThHeJBO61Fp8FVyX6",
        "08_연구용역_및_공동연구": "1am1Q_66FqIb4-Wb0otwBMqxFzotbY6oq",
        "09_공식_연구소_인정_신청": "1r2RXVEg0sK0tRmj_0NwDeIod2f4sKqpX",
        "10_홈페이지_및_홍보자료": "1_97BcHB5KzqrbiNRCZJDOKHpFEbB82VG"
      },
      indexDoc: "1Nq_ERt6Q9dyeKs2AsXW0EFbmktRyjy6SC-5vVAPbK1o",
      verifyDoc: "1sBYiBdfK8TkWuohQ3pO-eddx71ETzREw0mlLQ3oQ0iY"
    },
    linsk: {
      name: "㈜린스크 해양MICE·AI연구소",
      root: "1Us54flq4T_lr3sh7QSRmYA_38lPHhsQh",
      sub: {
        "00_원본_보존": "1zKElKzWLnHiOyhgpnWMhx0ZsiHMAqCxm",
        "01_연구소_설립_및_결재": "1bKyASHM_m4vcyfGLvMaf8zm4R1nYWDp7",
        "02_조직_및_인력관리": "1CAdyg74e3fS5zvZKuGcO2ZMz4RDaf9pi",
        "03_연구사업계획": "1hrk-1drckCVMKJWFMMsHVQCfEXEzo8Jy",
        "04_연구예산_및_회계": "1VWMPI9KjmOD33rGjqSEXjI4Z0Jc02a2-",
        "05_연구활동_기록": "1zqtgr0Dqu9uA7FP_XJRCWvmSaKTnUxZv",
        "06_논문_및_연구성과": "1yzoH60-UxB9ebR3PmW8ea3WJocHzXdwa",
        "07_특허_및_지식재산": "1TkmcZ24k4UbzGyKSSxjsXFFOG_8xubVS",
        "08_연구용역_및_공동연구": "1QNeBFxDF7NzPVn-u5lDR8ThXhqBRtq_1",
        "09_공식_연구소_인정_신청": "17eaHfZfOUymGOI3J2Mf2Iubjjq3FDX5s",
        "10_홈페이지_및_홍보자료": "1K_eQ9p4yquD4GcoSgXu4PR8qx1v72M2X"
      },
      indexDoc: "1TuSiFQgH3AeqgDS7qR9R9Di3gSfflX7cb_VHmAbSp0g",
      verifyDoc: "1sBYiBdfK8TkWuohQ3pO-eddx71ETzREw0mlLQ3oQ0iY"
    }
  };

  var BUDGET_ITEMS = ["인건비", "조사·실증비", "외주·자문비", "AI·소프트웨어", "출장·교통비", "자료·출판비", "장비·시설비", "기타 승인 연구비"];

  var MODULES = [
    { k: "tasks", n: "연구과제" },
    { k: "schedule", n: "일정·진행률" },
    { k: "activities", n: "연구활동" },
    { k: "budget", n: "연구비" },
    { k: "papers", n: "논문" },
    { k: "reports", n: "보고서" },
    { k: "ip", n: "특허·IP" },
    { k: "publish", n: "게시 승인" },
    { k: "approvals", n: "대표 승인" },
    { k: "monthly", n: "월간 보고" }
  ];

  var TASKS_SEED = {
    hyedo: [
      { no: "HYF-2027-01", title: "부산 외국인 유학생 정주·취업 실태", method: "설문·인터뷰 및 정책수요 분석", out: "기초 조사보고서", period: "2027 1~4분기" },
      { no: "HYF-2027-02", title: "도시브랜딩 평가지표 개발", method: "문헌·사례 및 지표 설계", out: "지표 프레임워크", period: "2027 1~3분기" },
      { no: "HYF-2027-03", title: "소규모 임대자산 관리 모델", method: "수익·위험·관리 프로세스 분석", out: "관리 모델·검증보고서", period: "2027 1~4분기" },
      { no: "HYF-2027-04", title: "AI 기반 주거서비스 수요", method: "비식별 설문·기능 검증", out: "실증 결과보고서", period: "2027 2~4분기" }
    ],
    linsk: [
      { no: "LIN-2027-01", title: "해양관광·MICE 경험 수요 연구", method: "참가자 조사·지역 사례 비교", out: "수요 분석 보고서", period: "2027 1~3분기" },
      { no: "LIN-2027-02", title: "글로벌 인재 커뮤니티·정주 연구", method: "유학생 설문·프로그램 실증", out: "실증 및 정책 제안", period: "2027 1~4분기" },
      { no: "LIN-2027-03", title: "My Travel Story AI 콘텐츠 실증", method: "기록·번역·콘텐츠 전환 프로토타입 검증", out: "기술·고객 검증보고서", period: "2027 2~4분기" },
      { no: "LIN-2027-04", title: "글로벌 인재 기업문제 해결 모델", method: "기업 문제 정의·팀 프로젝트 검증", out: "교육·사업화 모델", period: "2027 2~4분기" }
    ]
  };

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function won(n) {
    if (!n) return "0원";
    return Number(n).toLocaleString("ko-KR") + "원";
  }
  function num(v) { var n = Number(String(v || "").replace(/[^0-9.-]/g, "")); return isFinite(n) ? n : 0; }
  function today() { return new Date().toISOString().slice(0, 10); }

  function blank() {
    return { tasks: [], milestones: [], activities: [], budget: [], papers: [], reports: [], ip: [], publish: [], approvals: [] };
  }
  function seedLab(k) {
    var l = blank();
    l.tasks = (TASKS_SEED[k] || []).map(function (t) {
      return { id: uid(), no: t.no, title: t.title, method: t.method, out: t.out, period: t.period, owner: "", status: "기획", progress: 0 };
    });
    l.budget = BUDGET_ITEMS.map(function (n) { return { id: uid(), item: n, approved: 0, spent: 0 }; });
    return l;
  }

  var DB;
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      if (raw) {
        DB = JSON.parse(raw);
        if (!DB.labs) throw new Error("bad");
      } else { throw new Error("none"); }
    } catch (e) {
      DB = { active: "hyedo", module: "tasks", labs: { hyedo: seedLab("hyedo"), linsk: seedLab("linsk") } };
    }
    if (!DB.labs.hyedo) DB.labs.hyedo = seedLab("hyedo");
    if (!DB.labs.linsk) DB.labs.linsk = seedLab("linsk");
    if (!DB.active) DB.active = "hyedo";
    if (!DB.module) DB.module = "tasks";
    // 예산 항목이 비어 있는 구버전 보정
    ["hyedo", "linsk"].forEach(function (k) {
      if (!DB.labs[k].budget || !DB.labs[k].budget.length) {
        DB.labs[k].budget = BUDGET_ITEMS.map(function (n) { return { id: uid(), item: n, approved: 0, spent: 0 }; });
      }
    });
    save();
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} }
  function lab() { return DB.labs[DB.active]; }

  var root;
  function $(id) { return document.getElementById(id); }

  function kpis() {
    var L = lab();
    var running = L.tasks.filter(function (t) { return t.status === "수행"; }).length;
    var done = L.tasks.filter(function (t) { return t.status === "완료"; }).length;
    var avg = L.tasks.length ? Math.round(L.tasks.reduce(function (a, t) { return a + num(t.progress); }, 0) / L.tasks.length) : 0;
    var app = L.budget.reduce(function (a, b) { return a + num(b.approved); }, 0);
    var sp = L.budget.reduce(function (a, b) { return a + num(b.spent); }, 0);
    var wait = L.approvals.filter(function (a) { return a.status === "요청"; }).length;
    var cards = [
      { b: running + " / " + L.tasks.length, s: "수행 과제 (완료 " + done + ")" },
      { b: avg + "%", s: "평균 진행률" },
      { b: app ? won(app - sp) : "미편성", s: app ? "예산 잔액" : "예산 미승인" },
      { b: won(sp), s: "집행액" },
      { b: wait ? wait + "건" : "없음", s: "대표 승인 대기" },
      { b: L.activities.length + "건", s: "연구활동 기록" }
    ];
    return '<div class="lab-kpi">' + cards.map(function (c) {
      return '<div class="k"><b>' + esc(c.b) + '</b><span>' + esc(c.s) + '</span></div>';
    }).join("") + "</div>";
  }

  function row(title, sub, status, bar, delAttrs) {
    return '<div class="lab-row"><div class="body"><div class="t1">' + esc(title) + '</div>' +
      (sub ? '<div class="t2">' + esc(sub) + '</div>' : "") +
      (bar != null ? '<div class="bar' + (DB.active === "hyedo" ? " hy" : "") + '"><i style="width:' + Math.max(0, Math.min(100, num(bar))) + '%"></i></div>' : "") +
      "</div>" +
      (status ? '<span class="st">' + esc(status) + "</span>" : "") +
      (delAttrs ? '<button type="button" class="del" ' + delAttrs + ' aria-label="삭제">✕</button>' : "") +
      "</div>";
  }

  function emptyText(msg) { return '<div class="lab-empty">' + esc(msg) + "</div>"; }

  /* ── 모듈별 렌더 ── */
  function renderTasks() {
    var L = lab();
    var list = L.tasks.length ? L.tasks.map(function (t) {
      return row(t.no + " · " + t.title, [t.status, t.owner ? t.owner : "책임자 미지정", t.period, t.out].filter(Boolean).join(" · "), null, t.progress,
        'data-act="del-task" data-id="' + t.id + '"');
    }).join("") : emptyText("등록된 과제가 없습니다. 아래에서 추가하세요.");
    return card("연구과제 등록", "과제번호·상태·진행률을 관리합니다. 2027 계획 4건은 기획 상태로 미리 넣어 두었습니다.", list,
      '<div class="lab-form">' +
      '<input id="tNo" class="full" placeholder="과제번호 (예: ' + (DB.active === 'hyedo' ? 'HYF' : 'LIN') + '-2027-05)" />' +
      '<input id="tTitle" class="full" placeholder="과제명" />' +
      '<input id="tPeriod" placeholder="기간 (예: 2027 1~2분기)" />' +
      '<input id="tOut" placeholder="산출물" />' +
      '<select id="tStatus"><option>기획</option><option>수행</option><option>완료</option><option>중단</option></select>' +
      '<input id="tProgress" type="number" min="0" max="100" placeholder="진행률 %" />' +
      '<button type="button" data-act="add-task">과제 추가</button></div>');
  }

  function renderSchedule() {
    var L = lab();
    var t = L.tasks.filter(function (x) { return x.status !== "중단"; });
    var list = t.length ? t.map(function (x) {
      var bar = '<div class="bar' + (DB.active === "hyedo" ? " hy" : "") + '"><i style="width:' + num(x.progress) + '%"></i></div>';
      return '<div class="lab-row"><div class="body"><div class="t1">' + esc(x.no + " " + x.title) + '</div>' +
        '<div class="t2">' + esc(x.period || "기간 미정") + " · " + num(x.progress) + "%</div>" + bar + "</div>" +
        '<span class="st">' + esc(x.status) + "</span></div>";
    }).join("") : emptyText("과제를 먼저 등록하면 진행률이 여기에 표시됩니다.");
    var ms = L.milestones.length ? L.milestones.map(function (m) {
      return row(m.date + " · " + m.title, m.note, "일정", null, 'data-act="del-ms" data-id="' + m.id + '"');
    }).join("") : emptyText("등록된 일정이 없습니다.");
    return card("연구 일정 및 진행률", "과제 진행률과 마일스톤(중간보고·조사 착수 등)을 함께 봅니다.", list +
      '<div style="margin-top:10px"><div class="hd"><h3>마일스톤</h3><em>' + L.milestones.length + "건</em></div>" + ms + "</div>",
      '<div class="lab-form">' +
      '<input id="mDate" type="date" />' +
      '<input id="mTitle" placeholder="일정 내용" />' +
      '<input id="mNote" class="full" placeholder="비고 (선택)" />' +
      '<button type="button" data-act="add-ms">일정 추가</button></div>');
  }

  function renderActivities() {
    var L = lab();
    var list = L.activities.length ? L.activities.slice().reverse().map(function (a) {
      return row(a.date + " · " + a.type, [a.task, a.who, a.text, a.hours ? a.hours + "h" : ""].filter(Boolean).join(" · "),
        null, null, 'data-act="del-act" data-id="' + a.id + '"');
    }).join("") : emptyText("기록된 활동이 없습니다. 실제 수행한 활동만 적습니다.");
    return card("연구활동 기록", "실제 수행한 활동만 기재합니다. 개인연구와 법인연구를 구분해 적으세요.", list,
      '<div class="lab-form">' +
      '<input id="aDate" type="date" value="' + today() + '" />' +
      '<select id="aType"><option>조사</option><option>인터뷰</option><option>집필</option><option>회의</option><option>발표</option><option>검토</option><option>기타</option></select>' +
      '<input id="aTask" placeholder="과제번호" />' +
      '<input id="aWho" placeholder="수행자" />' +
      '<input id="aText" class="full" placeholder="활동 내용" />' +
      '<input id="aHours" type="number" step="0.5" min="0" placeholder="시간(h)" />' +
      '<input id="aScope" placeholder="귀속(법인/개인)" />' +
      '<button type="button" data-act="add-act">활동 추가</button></div>');
  }

  function renderBudget() {
    var L = lab();
    var rows = L.budget.map(function (b) {
      var left = num(b.approved) - num(b.spent);
      return "<tr><td>" + esc(b.item) + "</td>" +
        '<td><input type="number" min="0" step="1000" value="' + (num(b.approved) || "") + '" data-bud="approved" data-id="' + b.id + '" placeholder="0" /></td>' +
        '<td><input type="number" min="0" step="1000" value="' + (num(b.spent) || "") + '" data-bud="spent" data-id="' + b.id + '" placeholder="0" /></td>' +
        "<td>" + (num(b.approved) ? won(left) : "-") + "</td></tr>";
    }).join("");
    var app = L.budget.reduce(function (s, b) { return s + num(b.approved); }, 0);
    var sp = L.budget.reduce(function (s, b) { return s + num(b.spent); }, 0);
    var table = '<table class="lab-money"><thead><tr><th>항목</th><th>승인액</th><th>집행액</th><th>잔액</th></tr></thead><tbody>' +
      rows + '</tbody><tfoot><tr><td>합계</td><td>' + won(app) + "</td><td>" + won(sp) + "</td><td>" + (app ? won(app - sp) : "-") + "</td></tr></tfoot></table>";
    var warn = app === 0 ? '<div class="lab-note" style="margin-top:9px">예산이 아직 승인되지 않았습니다. 승인 전에는 0원으로 두고, 승인 뒤 금액을 입력하세요. 금액은 이 브라우저에만 저장되며, 실제 증빙·대장은 비공개 Drive의 연구관리대장에 기록합니다.</div>' : "";
    return card("연구비 집행 및 잔여 예산", "승인액과 집행액만 관리합니다. 증빙·전표 원본은 Drive 04 폴더에 둡니다.", table + warn, "");
  }

  function renderPapers() {
    var L = lab();
    var list = L.papers.length ? L.papers.slice().reverse().map(function (p) {
      return row(p.title, [p.journal, p.date ? "투고 " + p.date : "", p.note].filter(Boolean).join(" · "), p.status, null, 'data-act="del-paper" data-id="' + p.id + '"');
    }).join("") : emptyText("등록된 논문이 없습니다.");
    return card("논문 투고 및 심사", "투고·심사·게재 상태를 추적합니다. DOI·저자 정보는 Drive 06 폴더에 둡니다.", list,
      '<div class="lab-form">' +
      '<input id="pTitle" class="full" placeholder="논문 제목" />' +
      '<input id="pJournal" placeholder="학술지" />' +
      '<input id="pDate" type="date" />' +
      '<select id="pStatus"><option>준비</option><option>투고</option><option>심사중</option><option>게재</option><option>반려</option></select>' +
      '<input id="pNote" placeholder="비고" />' +
      '<button type="button" data-act="add-paper">논문 추가</button></div>');
  }

  function renderReports() {
    var L = lab();
    var list = L.reports.length ? L.reports.slice().reverse().map(function (r) {
      return row(r.title, [r.ver, r.date, r.note].filter(Boolean).join(" · "), r.status, null, 'data-act="del-report" data-id="' + r.id + '"');
    }).join("") : emptyText("등록된 보고서가 없습니다.");
    return card("연구보고서 관리", "보고서 버전과 상태(작성·검토·승인·공개)를 관리합니다.", list,
      '<div class="lab-form">' +
      '<input id="rTitle" class="full" placeholder="보고서 제목" />' +
      '<input id="rVer" placeholder="버전 (예: v0.9)" />' +
      '<input id="rDate" type="date" />' +
      '<select id="rStatus"><option>작성</option><option>검토</option><option>승인</option><option>공개</option></select>' +
      '<input id="rNote" placeholder="비고" />' +
      '<button type="button" data-act="add-report">보고서 추가</button></div>');
  }

  function renderIp() {
    var L = lab();
    var list = L.ip.length ? L.ip.slice().reverse().map(function (p) {
      return row(p.title, [p.kind, p.no ? "출원 " + p.no : "", p.date].filter(Boolean).join(" · "), p.status, null, 'data-act="del-ip" data-id="' + p.id + '"');
    }).join("") : emptyText("등록된 지식재산이 없습니다.");
    var note = '<div class="lab-note" style="margin-top:9px">특허 출원 전에는 공개(논문·보도자료·홈페이지)하지 않습니다. 출원번호·명세서는 Drive 07 폴더에 둡니다.</div>';
    return card("특허 및 지식재산", "출원·등록 상태만 관리합니다.", list + note,
      '<div class="lab-form">' +
      '<input id="iTitle" class="full" placeholder="명칭" />' +
      '<select id="iKind"><option>특허</option><option>상표</option><option>저작권</option><option>실용신안</option></select>' +
      '<input id="iNo" placeholder="출원·등록번호" />' +
      '<select id="iStatus"><option>검토</option><option>출원</option><option>심사중</option><option>등록</option><option>포기</option></select>' +
      '<input id="iDate" type="date" />' +
      '<button type="button" data-act="add-ip">지식재산 추가</button></div>');
  }

  function renderPublish() {
    var L = lab();
    var list = L.publish.length ? L.publish.slice().reverse().map(function (p) {
      return row(p.title, [p.channel, p.date].filter(Boolean).join(" · "), p.status, null, 'data-act="del-pub" data-id="' + p.id + '"');
    }).join("") : emptyText("게시 승인 대상이 없습니다.");
    var note = '<div class="lab-note" style="margin-top:9px">홈페이지·블로그·보도자료 게시는 대표이사 승인 뒤에만 합니다. 승인 전에는 상태를 요청으로 두세요.</div>';
    return card("연구성과 홈페이지 게시 승인", "공개 전 확인: 사실·권리·개인정보·미공개 기술.", list + note,
      '<div class="lab-form">' +
      '<input id="bTitle" class="full" placeholder="게시할 성과·자료" />' +
      '<select id="bChannel"><option>lab.hyedo.com</option><option>books.linsk.co.kr/lab</option><option>네이버 블로그</option><option>인스타그램</option><option>보도자료</option></select>' +
      '<select id="bStatus"><option>요청</option><option>승인</option><option>보류</option></select>' +
      '<input id="bDate" type="date" />' +
      '<input id="bMemo" placeholder="메모" />' +
      '<button type="button" data-act="add-pub">게시 요청 추가</button></div>');
  }

  function renderApprovals() {
    var L = lab();
    var list = L.approvals.length ? L.approvals.slice().reverse().map(function (a) {
      return row(a.title, [a.kind, a.date].filter(Boolean).join(" · "), a.status, null, 'data-act="del-appr" data-id="' + a.id + '"');
    }).join("") : emptyText("대표 승인 요청이 없습니다.");
    var note = '<div class="lab-note" style="margin-top:9px">서명·직인·공식 신고·비용 집행은 대표이사 승인 없이 진행하지 않습니다. 승인 대기 항목은 이 목록에만 남기고 실제 서류는 Drive에 둡니다.</div>';
    return card("대표이사 승인 요청", "결재·예산·지출·공개 요청을 한곳에 모읍니다.", list + note,
      '<div class="lab-form">' +
      '<input id="vTitle" class="full" placeholder="승인 요청 항목" />' +
      '<select id="vKind"><option>결재</option><option>예산</option><option>지출</option><option>공개</option><option>계약</option></select>' +
      '<select id="vStatus"><option>요청</option><option>승인</option><option>반려</option></select>' +
      '<input id="vDate" type="date" value="' + today() + '" />' +
      '<input id="vMemo" placeholder="메모" />' +
      '<button type="button" data-act="add-appr">승인 요청 추가</button></div>');
  }

  function renderMonthly() {
    var L = lab();
    var m = DB.month || today().slice(0, 7);
    var inMonth = function (d) { return String(d || "").slice(0, 7) === m; };
    var acts = L.activities.filter(function (a) { return inMonth(a.date); });
    var hours = acts.reduce(function (s, a) { return s + num(a.hours); }, 0);
    var app = L.budget.reduce(function (s, b) { return s + num(b.approved); }, 0);
    var sp = L.budget.reduce(function (s, b) { return s + num(b.spent); }, 0);
    var wait = L.approvals.filter(function (a) { return a.status === "요청"; });
    var running = L.tasks.filter(function (t) { return t.status === "수행"; });
    var papers = L.papers.filter(function (p) { return inMonth(p.date); });
    var lines = [];
    lines.push(DRIVE[DB.active].name + " 월간 보고 (" + m + ")");
    lines.push("");
    lines.push("[과제] 수행 " + running.length + "건 / 전체 " + L.tasks.length + "건");
    running.forEach(function (t) { lines.push("  - " + t.no + " " + t.title + " (" + num(t.progress) + "%)"); });
    if (!running.length) lines.push("  - 수행 중인 과제 없음");
    lines.push("");
    lines.push("[연구활동] " + acts.length + "건" + (hours ? " · " + hours + "시간" : ""));
    acts.slice(0, 8).forEach(function (a) { lines.push("  - " + a.date + " " + a.type + " " + (a.text || a.task || "")); });
    lines.push("");
    lines.push("[연구비] " + (app ? "승인 " + won(app) + " / 집행 " + won(sp) + " / 잔액 " + won(app - sp) : "예산 미승인"));
    lines.push("[논문] " + (papers.length ? papers.map(function (p) { return p.title + "(" + p.status + ")"; }).join(", ") : "이번 달 변동 없음"));
    lines.push("[승인 대기] " + (wait.length ? wait.map(function (a) { return a.title; }).join(", ") : "없음"));
    lines.push("");
    lines.push("[다음 달] 대표 승인 항목 처리 후 연구활동 대장 정리");
    var text = lines.join("\n");
    var html = '<div class="lab-report" id="labReportText">' + esc(text) + "</div>" +
      '<div class="lab-actions"><button type="button" data-act="copy-report">보고 문구 복사</button><button type="button" data-act="reset-lab">이 연구소 입력 초기화</button></div>';
    var head = '<div class="lab-form" style="border-top:0;padding-top:0;margin-top:0;grid-template-columns:1fr"><input id="mMonth" type="month" value="' + esc(m) + '" data-act="set-month" /></div>';
    return card("월간 연구성과 및 재무 보고", "월을 고르면 과제·활동·연구비·논문·승인 대기를 한 장으로 정리합니다.", head + html, "");
  }

  function card(title, sub, body, form) {
    return '<div class="lab-card"><div class="hd"><h3>' + esc(title) + "</h3><em>" + esc(sub) + "</em></div>" + body + (form || "") + "</div>";
  }

  function drivePanel() {
    var D = DRIVE[DB.active];
    var f = function (id) { return "https://drive.google.com/drive/folders/" + id; };
    var d = function (id) { return "https://docs.google.com/document/d/" + id + "/edit"; };
    return '<div class="lab-drive"><h3>비공개 Google Drive</h3><div class="grid">' +
      '<a href="' + f(D.root) + '" target="_blank" rel="noopener"><b>전체</b>연구소 문서 폴더</a>' +
      '<a href="' + f(D.sub["01_연구소_설립_및_결재"]) + '" target="_blank" rel="noopener"><b>01</b>설립 및 결재</a>' +
      '<a href="' + f(D.sub["03_연구사업계획"]) + '" target="_blank" rel="noopener"><b>03</b>연구사업계획</a>' +
      '<a href="' + f(D.sub["04_연구예산_및_회계"]) + '" target="_blank" rel="noopener"><b>04</b>예산 및 회계</a>' +
      '<a href="' + f(D.sub["06_논문_및_연구성과"]) + '" target="_blank" rel="noopener"><b>06</b>논문 및 성과</a>' +
      '<a href="' + f(D.sub["09_공식_연구소_인정_신청"]) + '" target="_blank" rel="noopener"><b>09</b>인정 신청 검토</a>' +
      '<a class="wide" href="' + d(D.verifyDoc) + '" target="_blank" rel="noopener"><b>검증보고서</b>내부서류 검증 및 결재 목록 (두 연구소)</a>' +
      '<a class="wide" href="' + d(D.indexDoc) + '" target="_blank" rel="noopener"><b>색인·운영원칙</b>이 연구소 문서 지도와 원칙</a>' +
      '</div><div class="warn">이 화면에는 관리 항목만 둡니다. 연구비 실수치·개인정보·문서 원문은 Drive에만 있고, 여기 입력은 이 브라우저에만 저장됩니다. 다른 기기와 공유되지 않으니 공식 대장은 Drive에 기록하세요.</div></div>';
  }

  function bodyHtml() {
    switch (DB.module) {
      case "schedule": return renderSchedule();
      case "activities": return renderActivities();
      case "budget": return renderBudget();
      case "papers": return renderPapers();
      case "reports": return renderReports();
      case "ip": return renderIp();
      case "publish": return renderPublish();
      case "approvals": return renderApprovals();
      case "monthly": return renderMonthly();
      default: return renderTasks();
    }
  }

  function render() {
    if (!root) return;
    var D = DRIVE[DB.active];
    root.innerHTML =
      '<div class="lab" data-cur="' + DB.active + '">' +
      '<div class="lab-hero">' +
      '<h2>두 연구소 관리</h2>' +
      '<p class="lab-sub">㈜혜도씨앤씨 미래도시연구소(FUI) · ㈜린스크 해양MICE·AI연구소를 법인별로 분리해 관리합니다.</p>' +
      '<div class="lab-switch" role="group" aria-label="연구소 선택">' +
      '<button type="button" data-lab="hyedo" aria-pressed="' + (DB.active === "hyedo") + '"><b>혜도 미래도시연구소</b><span>도시·부동산·자본 · 소장 김동욱</span></button>' +
      '<button type="button" data-lab="linsk" aria-pressed="' + (DB.active === "linsk") + '"><b>린스크 해양MICE·AI</b><span>해양관광·MICE·AI · 소장 남지혜</span></button>' +
      '</div>' +
      '<span class="lab-flag">' + esc(D.name) + "</span>" +
      '<p class="lab-note">이 화면은 <b>관리 항목</b>만 담습니다. 연구비 실수치·개인정보·문서 원문은 비공개 Google Drive에만 있고, 실제 결재와 증빙도 Drive에서 합니다. 여기 입력은 이 브라우저(localStorage)에만 저장됩니다.</p>' +
      "</div>" +
      kpis() +
      '<div class="lab-tabs">' + MODULES.map(function (m) {
        return '<button type="button" data-mod="' + m.k + '" aria-pressed="' + (DB.module === m.k) + '">' + m.n + "</button>";
      }).join("") + "</div>" +
      bodyHtml() +
      drivePanel() +
      "</div>";
  }

  /* ── 이벤트 ── */
  function on(handler) {
    root.addEventListener("click", function (ev) {
      var t = ev.target.closest("[data-lab],[data-mod],[data-act]");
      if (!t) return;
      handler(t, ev);
    });
    root.addEventListener("change", function (ev) {
      var t = ev.target;
      if (t.dataset && t.dataset.bud) {
        var L = lab();
        var b = L.budget.filter(function (x) { return x.id === t.dataset.id; })[0];
        if (b) { b[t.dataset.bud] = num(t.value); save(); render(); }
      }
      if (t.dataset && t.dataset.act === "set-month") { DB.month = t.value; save(); render(); }
    });
  }

  function val(id) { var e = $(id); return e ? e.value.trim() : ""; }

  function handle(t) {
    var ids = DRIVE[DB.active] ? null : null;
    if (t.dataset.lab) { if (t.tagName === "BUTTON") { DB.active = t.dataset.lab; save(); render(); } return; }
    if (t.dataset.mod) { DB.module = t.dataset.mod; save(); render(); return; }

    var act = t.dataset.act, id = t.dataset.id, L = lab();
    if (!act) return;

    if (act.indexOf("del-") === 0) {
      var map = { "del-task": "tasks", "del-ms": "milestones", "del-act": "activities", "del-paper": "papers", "del-report": "reports", "del-ip": "ip", "del-pub": "publish", "del-appr": "approvals" };
      var key = map[act];
      if (key && id) {
        L[key] = L[key].filter(function (x) { return x.id !== id; });
        save(); render();
      }
      return;
    }

    if (act === "add-task") {
      if (!val("tTitle")) return;
      L.tasks.push({ id: uid(), no: val("tNo") || "미지정", title: val("tTitle"), method: "", out: val("tOut"), period: val("tPeriod"), owner: "", status: val("tStatus") || "기획", progress: num(val("tProgress")) });
      save(); render(); return;
    }
    if (act === "add-ms") {
      if (!val("mTitle")) return;
      L.milestones.push({ id: uid(), date: val("mDate") || today(), title: val("mTitle"), note: val("mNote") });
      save(); render(); return;
    }
    if (act === "add-act") {
      if (!val("aText")) return;
      L.activities.push({ id: uid(), date: val("aDate") || today(), type: val("aType"), task: val("aTask"), who: val("aWho"), text: val("aText"), hours: num(val("aHours")), scope: val("aScope") });
      save(); render(); return;
    }
    if (act === "add-paper") {
      if (!val("pTitle")) return;
      L.papers.push({ id: uid(), title: val("pTitle"), journal: val("pJournal"), date: val("pDate"), status: val("pStatus"), note: val("pNote") });
      save(); render(); return;
    }
    if (act === "add-report") {
      if (!val("rTitle")) return;
      L.reports.push({ id: uid(), title: val("rTitle"), ver: val("rVer"), date: val("rDate"), status: val("rStatus"), note: val("rNote") });
      save(); render(); return;
    }
    if (act === "add-ip") {
      if (!val("iTitle")) return;
      L.ip.push({ id: uid(), title: val("iTitle"), kind: val("iKind"), no: val("iNo"), date: val("iDate"), status: val("iStatus") });
      save(); render(); return;
    }
    if (act === "add-pub") {
      if (!val("bTitle")) return;
      L.publish.push({ id: uid(), title: val("bTitle"), channel: val("bChannel"), date: val("bDate") || today(), status: val("bStatus"), memo: val("bMemo") });
      save(); render(); return;
    }
    if (act === "add-appr") {
      if (!val("vTitle")) return;
      L.approvals.push({ id: uid(), title: val("vTitle"), kind: val("vKind"), date: val("vDate") || today(), status: val("vStatus"), memo: val("vMemo") });
      save(); render(); return;
    }
    if (act === "copy-report") {
      var txt = $("labReportText") ? $("labReportText").textContent : "";
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { flash("월간 보고 문구를 복사했어요"); }, function () { flash("복사가 막혔어요. 길게 눌러 복사해 주세요"); });
      } else { flash("길게 눌러 복사해 주세요"); }
      return;
    }
    if (act === "reset-lab") {
      if (!window.confirm(DRIVE[DB.active].name + " 입력값을 이 브라우저에서 지울까요? (Drive 문서는 그대로입니다)")) return;
      DB.labs[DB.active] = seedLab(DB.active);
      save(); render(); return;
    }
  }

  function flash(msg) {
    var el = document.createElement("div");
    el.textContent = msg;
    el.style.cssText = "position:absolute;left:50%;bottom:84px;transform:translateX(-50%);background:#3B2130;color:#fff;font-size:11px;font-weight:800;padding:9px 14px;border-radius:999px;z-index:99;box-shadow:0 8px 20px rgba(0,0,0,.24)";
    document.body.appendChild(el);
    setTimeout(function () { el.remove(); }, 2000);
  }

  function boot() {
    root = $("labRoot");
    if (!root) return;
    load();
    render();
    on(handle);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();
})();
