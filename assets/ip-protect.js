/* ───────────────────────────────────────────────────────────────
   LINSK · 이미지·작품 보호 스크립트
   - 이미지/그림 우클릭, 드래그, 길게 눌러 저장을 막습니다.
   - 글(텍스트) 복사는 막지 않습니다. 검색 노출과 인용은 그대로입니다.
   - 페이지마다 붙는 파일 하나. 이미지가 나중에 그려져도(리액트 등) 동작합니다.
   ─────────────────────────────────────────────────────────────── */
(function () {
  'use strict';

  var NOTICE = {
    ko: '작품 이미지는 무단 복제·배포·AI 학습에 쓸 수 없습니다. 사용 문의 info@linsk.co.kr',
    en: 'Artwork images may not be copied, redistributed or used for AI training. Licensing: info@linsk.co.kr'
  };
  var box = null, hideTimer = null, holdTimer = null, lastShown = 0;

  function noticeText() {
    var lang = (document.documentElement.getAttribute('lang') || 'ko').toLowerCase();
    return lang.indexOf('en') === 0 ? NOTICE.en : NOTICE.ko;
  }

  function toast() {
    var now = Date.now();
    if (now - lastShown < 1500) return;
    lastShown = now;
    if (!box) {
      box = document.createElement('div');
      box.setAttribute('role', 'status');
      box.setAttribute('aria-live', 'polite');
      box.style.cssText =
        'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);' +
        'max-width:min(92vw,440px);padding:12px 16px;border-radius:14px;' +
        'background:#231f24;color:#fff;text-align:center;z-index:2147483000;' +
        'box-shadow:0 8px 28px rgba(0,0,0,.22);opacity:0;transition:opacity .2s ease;' +
        'pointer-events:none;font:13px/1.55 -apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo",' +
        '"Noto Sans KR","Malgun Gothic",sans-serif';
      (document.body || document.documentElement).appendChild(box);
    }
    box.textContent = noticeText();
    box.style.opacity = '1';
    clearTimeout(hideTimer);
    hideTimer = setTimeout(function () { box.style.opacity = '0'; }, 3400);
  }

  function artwork(target) {
    if (!target || target.nodeType !== 1) return null;
    var tag = target.tagName;
    if (tag === 'IMG' || tag === 'CANVAS' || tag === 'PICTURE') return target;
    return target.closest ? target.closest('picture, [data-protect]') : null;
  }

  /* 우클릭 → 저장 메뉴 대신 안내 */
  document.addEventListener('contextmenu', function (e) {
    var el = artwork(e.target);
    if (!el) return;
    e.preventDefault();
    toast();
  }, true);

  /* 끌어다 놓기(데스크톱으로 이미지 끌기) 차단 */
  document.addEventListener('dragstart', function (e) {
    if (artwork(e.target)) e.preventDefault();
  }, true);

  /* 모바일 길게 누르기 → 저장 시트 대신 안내 (탭·스크롤은 그대로) */
  document.addEventListener('pointerdown', function (e) {
    if (!artwork(e.target)) return;
    clearTimeout(holdTimer);
    holdTimer = setTimeout(toast, 700);
  }, true);
  ['pointerup', 'pointercancel', 'pointermove', 'scroll', 'touchmove'].forEach(function (t) {
    document.addEventListener(t, function () { clearTimeout(holdTimer); }, { passive: true, capture: true });
  });
})();
