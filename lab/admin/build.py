#!/usr/bin/env python3
"""lab 아카이브 빌드 — lab/data/archive.json → lab/index.html 의 아카이브 섹션.

    python3 lab/admin/build.py            # 렌더 후 index.html 갱신
    python3 lab/admin/build.py --check    # 갱신 없이 검사만

공개 원칙(보안):
  * visibility 가 "public" 이 아닌 항목이 하나라도 있으면 빌드를 중단한다.
    비공개·내부용 자료는 이 JSON 에 넣지 않고 lab/admin/ 편집기의 localStorage 에만 둔다.
  * 개인정보(전화번호·주민등록번호·이메일) 형태가 값에 들어 있으면 중단한다.
"""
import json
import os
import re
import sys
import html

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA = os.path.join(ROOT, "data", "archive.json")
PAGE = os.path.join(ROOT, "index.html")

REQUIRED = ["id", "category", "visibility", "ownership", "title", "authors",
            "publisher", "affiliation", "track", "publishedAt", "abstract",
            "doi", "links", "pdf", "status"]

STATUS = {
    "기획": "Planning",
    "연구 중": "In progress",
    "투고": "Submitted",
    "심사 중": "Under review",
    "게재 확정": "Accepted",
    "발간 완료": "Published",
}
OWNERSHIP = {
    "personal": ("개인 연구", "Personal research"),
    "corporate": ("법인 연구", "Corporate research"),
    "director": ("연구소장 개인 저술", "Director's own writing"),
}
TRACK = {
    "track-01": ("TRACK 01 · 글로벌 인재 및 국제교류", "Track 01 · Global talent and exchange"),
    "track-02": ("TRACK 02 · AI·출판·평생교육", "Track 02 · AI, publishing and lifelong learning"),
    "track-03": ("TRACK 03 · 해양관광·MICE·K-뷰티·웰니스", "Track 03 · Marine tourism, MICE, K-beauty and wellness"),
}
CATS = ["PROJECTS", "PAPERS", "REPORTS", "PATENTS", "PUBLICATIONS", "PRESS"]
CAT_KEY = {"PROJECTS": "projects", "PAPERS": "papers", "REPORTS": "reports",
           "PATENTS": "patents", "PUBLICATIONS": "publications", "PRESS": "press"}

PII = re.compile(r"(01\d[-\s]?\d{3,4}[-\s]?\d{4}|\\d{6}[-\s]?[1-4]\\d{6}|[\\w.+-]+@[\\w-]+\\.[\\w.]+)")


def esc(value):
    return html.escape(str(value), quote=True)


def ko(v):
    return v.get("ko", "") if isinstance(v, dict) else (v or "")


def en(v):
    return v.get("en", "") if isinstance(v, dict) else (v or "")


def dual(value, tag="span", cls=None, extra=""):
    """data-ko / data-en 을 가진 요소 하나."""
    a = ' class="%s"' % cls if cls else ""
    return '<%s%s%s data-ko="%s" data-en="%s">%s</%s>' % (
        tag, a, extra, esc(ko(value)), esc(en(value)), esc(ko(value)), tag)


def scan_pii(node, where):
    """값 안에 연락처·주민번호·이메일 형태가 있으면 알린다(이메일은 info@linsk.co.kr 만 허용)."""
    found = []
    def walk(x, path):
        if isinstance(x, dict):
            for k, v in x.items():
                walk(v, path + "." + k)
        elif isinstance(x, list):
            for i, v in enumerate(x):
                walk(v, "%s[%d]" % (path, i))
        elif isinstance(x, str):
            for m in PII.finditer(x):
                token = m.group(0)
                if token.endswith("@linsk.co.kr"):
                    continue
                found.append((where, path, token))
    walk(node, "")
    return found


def card(item):
    own_label = item.get("ownershipLabel") or {
        "ko": OWNERSHIP[item["ownership"]][0],
        "en": OWNERSHIP[item["ownership"]][1],
    }
    own_cls = {"personal": "badge-own", "corporate": "badge-corp", "director": "badge-dir"}[item["ownership"]]
    status = item["status"]
    track_ko, track_en = TRACK[item["track"]] if item.get("track") else (None, None)

    pub_date = ko(item["publisher"]) + " · " + (item["publishedAt"] or "")
    if not item["publishedAt"] and item.get("targetDate"):
        pub_date = ko(item["publisher"]) + " · " + item["targetDate"] + " 목표"
    if not item["publishedAt"] and not item.get("targetDate"):
        pub_date = ko(item["publisher"])
    authors_ko = ", ".join(ko(a) for a in item["authors"])
    authors_en = ", ".join(en(a) for a in item["authors"])

    links = []
    if item.get("doi"):
        links.append('<a href="%s" target="_blank" rel="noopener">DOI %s</a>' % (
            esc(item["doi"]), esc(item["doi"].replace("https://doi.org/", ""))))
    for ln in item.get("links", []):
        lab = ln.get("label") or {"ko": ln["url"], "en": ln["url"]}
        links.append('<a href="%s" target="_blank" rel="noopener" data-ko="%s" data-en="%s">%s</a>' % (
            esc(ln["url"]), esc(ko(lab)), esc(en(lab)), esc(ko(lab))))
    if item.get("pdf"):
        links.append('<a href="%s" target="_blank" rel="noopener">PDF</a>' % esc(item["pdf"]))
    link_html = ('<p class="meta oc-links">%s</p>' % " · ".join(links)) if links else ""

    facts = [
        ("저자", "Author", authors_ko, authors_en),
        ("발행기관", "Publisher", ko(item["publisher"]), en(item["publisher"])),
        ("연구소 소속", "Affiliation", ko(item["affiliation"]), en(item["affiliation"])),
    ]
    if track_ko:
        facts.append(("연구영역", "Track", track_ko, track_en))
    facts += [
        ("발행일", "Published", item["publishedAt"] or "—", item["publishedAt"] or "—"),
        ("상태", "Status", status, STATUS[status]),
        ("구분", "Ownership", ko(own_label), en(own_label)),
        ("DOI·링크", "DOI / links", item["doi"] or "—", item["doi"] or "—"),
        ("PDF", "PDF", item["pdf"] or "—", item["pdf"] or "—"),
    ]
    rows = "".join(
        '<li><span class="k" data-ko="%s" data-en="%s">%s</span><span class="v" data-ko="%s" data-en="%s">%s</span></li>'
        % (esc(k), esc(k_en), esc(k), esc(v_ko), esc(v_en), esc(v_ko))
        for k, k_en, v_ko, v_en in facts
    )

    return """      <article class="out-card arc-card rv" data-cat="%(cat)s">
        <div class="oc-tags">
          <span class="out-kind %(own_cls)s" data-ko="%(own_ko)s" data-en="%(own_en)s">%(own_ko)s</span>
          <span class="out-kind plain" data-ko="%(st_ko)s" data-en="%(st_en)s">%(st_ko)s</span>
        </div>
        <h3 data-ko="%(title_ko)s" data-en="%(title_en)s">%(title_ko)s</h3>
        <p class="sub" data-ko="%(date_ko)s" data-en="%(date_en)s">%(date_ko)s</p>
        <p data-ko="%(abs_ko)s" data-en="%(abs_en)s">%(abs_ko)s</p>
        <details class="oc-more">
          <summary data-ko="항목 정보" data-en="Item details">항목 정보</summary>
          <ul class="oc-facts">%(rows)s</ul>
        </details>
%(links)s
      </article>""" % {
        "cat": esc(item["category"]),
        "own_cls": own_cls,
        "own_ko": esc(ko(own_label)), "own_en": esc(en(own_label)),
        "st_ko": esc(status), "st_en": esc(STATUS[status]),
        "title_ko": esc(ko(item["title"])), "title_en": esc(en(item["title"])),
        "date_ko": esc(pub_date),
        "date_en": esc(en(item["publisher"]) + ((" · " + item["publishedAt"]) if item["publishedAt"] else ((" · " + item["targetDate"] + " target") if item.get("targetDate") else ""))).rstrip(" ·"),
        "abs_ko": esc(ko(item["abstract"])), "abs_en": esc(en(item["abstract"])),
        "rows": rows, "links": link_html,
    }


EMPTY = {
    "PRESS": """      <article class="arc-empty rv" data-empty="press">
        <span class="out-kind plain" data-ko="보도자료" data-en="Press">보도자료</span>
        <p class="arc-empty-t" data-ko="등록된 보도자료가 없습니다" data-en="No press releases to show yet">등록된 보도자료가 없습니다</p>
        <p class="arc-empty-d" data-ko="공식 배포된 보도자료가 생기면 이곳에만 게재합니다. 취재·인터뷰 요청은 아래 주소로 보내 주세요." data-en="Press releases appear here only once they are officially distributed. For interviews and media enquiries, write to the address below.">공식 배포된 보도자료가 생기면 이곳에만 게재합니다. 취재·인터뷰 요청은 아래 주소로 보내 주세요.</p>
        <a class="btn btn-ghost btn-sm" href="mailto:info@linsk.co.kr?subject=%5BLINSK%20Lab%5D%20%EB%AF%B8%EB%94%94%EC%96%B4%20%EB%AC%B8%EC%9D%98" data-ko="미디어 문의 · info@linsk.co.kr" data-en="Media enquiries · info@linsk.co.kr">미디어 문의 · info@linsk.co.kr</a>
      </article>""",
    "PATENTS": """      <article class="arc-empty rv" data-empty="patents">
        <span class="out-kind plain" data-ko="특허 및 기술개발" data-en="Patents">특허 및 기술개발</span>
        <p class="arc-empty-t" data-ko="공개 가능한 특허가 아직 없습니다" data-en="No patent details can be published yet">공개 가능한 특허가 아직 없습니다</p>
        <p class="arc-empty-d" data-ko="출원 전 기술자료·명세서·청구항은 공개하지 않습니다. 등록이 확인된 특허만 등록번호와 함께 게재하며, 그 전까지는 이 영역을 비워 둡니다." data-en="Pre-filing technical materials, specifications and claims are not published. Only patents whose registration is verified are listed, with their registration numbers; until then the section stays empty.">출원 전 기술자료·명세서·청구항은 공개하지 않습니다. 등록이 확인된 특허만 등록번호와 함께 게재하며, 그 전까지는 이 영역을 비워 둡니다.</p>
      </article>""",
    "REPORTS": """      <p class="arc-note" data-ko="정책 브리프는 발간이 확정된 뒤에만 게재합니다. 현재 공개된 브리프는 없습니다." data-en="Policy briefs are published only after release is confirmed. No brief has been published yet.">정책 브리프는 발간이 확정된 뒤에만 게재합니다. 현재 공개된 브리프는 없습니다.</p>""",
    "PROJECTS": "",
    "PAPERS": "",
    "PUBLICATIONS": "",
}


PRESS_CONTACT = """      <article class="out-card arc-card rv" data-cat="press">
        <div class="oc-tags">
          <span class="out-kind plain" data-ko="미디어 문의" data-en="Media">미디어 문의</span>
        </div>
        <h3 data-ko="취재·인터뷰 요청" data-en="Interviews and media enquiries">취재·인터뷰 요청</h3>
        <p data-ko="취재·인터뷰 요청은 아래 주소로 보내 주세요. 공식 배포한 보도자료와 연구소 공지만 이 영역에 게재하며, 배포하지 않은 내용은 기사화하지 않습니다." data-en="Send interviews and media enquiries to the address below. Only officially distributed releases and the institute's own notices appear here; material that has not been released is not turned into an article.">취재·인터뷰 요청은 아래 주소로 보내 주세요. 공식 배포한 보도자료와 연구소 공지만 이 영역에 게재하며, 배포하지 않은 내용은 기사화하지 않습니다.</p>
        <a class="btn btn-ghost btn-sm" href="mailto:info@linsk.co.kr?subject=%5BLINSK%20Lab%5D%20%EB%AF%B8%EB%94%94%EC%96%B4%20%EB%AC%B8%EC%9D%98" data-ko="미디어 문의 · info@linsk.co.kr" data-en="Media enquiries · info@linsk.co.kr">미디어 문의 · info@linsk.co.kr</a>
      </article>"""


def render(data):
    errors = []
    if data.get("institute", {}).get("launchDate") != "2026-11-30":
        errors.append("launchDate 가 2026-11-30 이 아닙니다.")
    for item in data.get("items", []):
        for f in REQUIRED:
            if f == "track" and item.get("category") == "press":
                continue  # 보도자료·공지는 연구영역(track)에 속하지 않습니다.
            if f not in item:
                errors.append("%s: 필드 %s 누락" % (item.get("id", "?"), f))
        if item.get("visibility") != "public":
            errors.append("%s: 비공개 항목이 공개 JSON 에 들어 있습니다 — 빌드 중단" % item.get("id", "?"))
        if item.get("status") not in STATUS:
            errors.append("%s: 알 수 없는 상태 %r" % (item.get("id"), item.get("status")))
        if item.get("ownership") not in OWNERSHIP:
            errors.append("%s: 알 수 없는 구분 %r" % (item.get("id"), item.get("ownership")))
        if item.get("track") not in TRACK and not (item.get("category") == "press" and item.get("track") in (None, "")):
            errors.append("%s: 알 수 없는 연구영역 %r" % (item.get("id"), item.get("track")))
        errors.extend(scan_pii(item, item.get("id", "?")))
    if errors:
        print("빌드 중단:")
        for e in errors:
            print("  -", e)
        sys.exit(1)

    blocks = {}
    for key in CATS:
        cat = CAT_KEY[key]
        items = [i for i in data["items"] if i["category"] == cat]
        items.sort(key=lambda i: (i.get("publishedAt") or "", i["id"]), reverse=True)
        body = "\n".join(card(i) for i in items)
        if not items:
            body = EMPTY[key]
        elif key == "PRESS":
            body = body + "\n" + PRESS_CONTACT
        elif EMPTY[key].strip():
            body = body + "\n" + EMPTY[key]
        blocks[key] = body
    return blocks


def main():
    check_only = "--check" in sys.argv
    data = json.load(open(DATA, encoding="utf-8"))
    blocks = render(data)
    page = open(PAGE, encoding="utf-8").read()
    missing = []
    for key, body in blocks.items():
        start = "<!-- ARCHIVE:%s:START -->" % key
        end = "<!-- ARCHIVE:%s:END -->" % key
        if start not in page or end not in page:
            missing.append(key)
            continue
        pre, rest = page.split(start, 1)
        _, post = rest.split(end, 1)
        page = pre + start + "\n" + body + "\n      " + end + post
    if missing:
        print("index.html 에 마커가 없습니다:", ", ".join(missing))
        sys.exit(1)
    if check_only:
        print("검사 통과 — 공개 항목 %d건" % len(data["items"]))
        return
    open(PAGE, "w", encoding="utf-8").write(page)
    print("빌드 완료 — 공개 항목 %d건" % len(data["items"]))


if __name__ == "__main__":
    main()
