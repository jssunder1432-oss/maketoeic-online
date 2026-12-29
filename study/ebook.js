/* 교재 전자책 (2026-11-04)
   - LC 학습실 / RC 학습실 메뉴 → "📖 교재 전자책" → 교재·해설 목차(그 학습실 파트만) → 페이지 보기
   - 페이지 = 교재 PDF 그림(eb/<책>/i/<쪽>.webp) + 단어 자리(eb/<책>/p/<쪽>.json)
   - 단어 누르면 품사·뜻(RC 문제와 같은 문맥 뜻), LC 지문·문제는 그 문장 원본 음원 재생
   - Season 2 = 교재2 (교재 · 해설) — 다른 Season은 준비 중
   - get_app 코드에 문자열 패치로 덧붙임 — 앵커가 하나라도 안 맞으면 원본 그대로 사용(index.html 로더 규칙). */
(function () {
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
var FN = T(function () {/*// 교재 전자책 — study/ebook.js
var EB_BASE = "/study/eb/";
var EB_PDF = { 1: [["s1_book", "시즌1 수업교재 PDF", "메이크토익_시즌1_수업교재.pdf", "20MB"], ["s1_ans", "시즌1 해설지 PDF", "메이크토익_시즌1_해설지.pdf", "31MB"]], 2: [["s2_book", "시즌2 수업교재 PDF", "메이크토익_시즌2_수업교재.pdf", "38MB"], ["s2_ans", "시즌2 해설지 PDF", "메이크토익_시즌2_해설지.pdf", "31MB"]], 3: [["s3_book", "시즌3 수업교재 PDF", "메이크토익_시즌3_수업교재.pdf", "52MB"], ["s3_ans", "시즌3 해설지 PDF", "메이크토익_시즌3_해설지.pdf", "28MB"]] };
// 풀패키지(rcmock) 학생: RC 모의고사 교재 · 해설지 PDF (2026-12-22)
var EB_RMSZ = {"1": ["3MB", "9MB"], "2": ["3MB", "3MB"], "3": ["3MB", "8MB"]};
function ebRmPdf(ser) {
  var c = (S.profile || {}).cats || [], Z = EB_RMSZ[ser];
  if (!Z || !(isOwner() || (hasRcm() && c.indexOf("rcmock") >= 0))) return "";
  return `<div class="eb-fd" id="eb-rmpdf"><b>📁 RC 모의고사 PDF 받기 <small>Season ${ser} · 풀패키지</small></b>${[["book", "교재", "#172844"], ["ans", "해설지", "#1E8E5A"]].map(function (f, i) { return `<a class="row" href="${EB_BASE}files/rm${ser}_${f[0]}.pdf?v=1227a" download="메이크토익_RC기출모의고사_시즌${ser}_${f[1]}.pdf"><span class="pill" style="background:${f[2]};color:#fff">${f[1]}</span><span class="t"><b>RC 기출모의고사 시즌${ser} ${f[1]} PDF</b><small>1~10회 · ${Z[i]} · 누르면 내려받아요</small></span>⬇</a>`; }).join("")}</div>`;
}
function ebPdfFolder(ser) {
  if (ls("ebtab") === "2") return ebRmPdf(ser);
  if (ls("ebtab") === "1") return ""; // 기초 RC 입문·풀패키지 전자책에는 시즌 교재 PDF 안 보임 (2026-12-11)
  var F = EB_PDF[ser] || []; if (!F.length) return "";
  return `<div class="eb-fd"><b>📁 원본 PDF 받기 <small>Season ${ser}</small></b>${F.map(function (f) { return `<a class="row" href="${EB_BASE}files/${f[0]}.pdf?v=1229b" download="${esc(f[2])}"><span class="pill" style="background:${/ans/.test(f[0]) ? "#1E8E5A" : "#172844"};color:#fff">${/ans/.test(f[0]) ? "해설" : "교재"}</span><span class="t"><b>${esc(f[1])}</b><small>${f[3]} · 누르면 내려받아요</small></span>⬇</a>`; }).join("")}</div>`;
}
var EB_BOOKS = { 1: [{ id: "b1", nm: "교재1", sub: "문제 교재" }, { id: "bb", nm: "기초 RC 입문", sub: "기초 교재 · 평생 무료" }, { id: "r1", nm: "풀패키지 RC 모의고사", sub: "기출 Season 1 · 10회" }], 2: [{ id: "b2", nm: "교재2", sub: "문제 교재" }, { id: "bb", nm: "기초 RC 입문", sub: "기초 교재 · 평생 무료" }, { id: "r2", nm: "풀패키지 RC 모의고사", sub: "기출 Season 2 · 10회" }], 3: [{ id: "b3", nm: "통합 교재", sub: "문제 교재" }, { id: "bb", nm: "기초 RC 입문", sub: "기초 교재 · 평생 무료" }, { id: "r3", nm: "풀패키지 RC 모의고사", sub: "기출 Season 3 · 10회" }] };
var EB = { meta: {}, page: {} };
function ebBooks(ser) { return EB_BOOKS[ser] || []; }
function ebMeta(id) {
  if (EB.meta[id]) return Promise.resolve(EB.meta[id]);
  return fetch(EB_BASE + id + "/meta.json?v=" + (window.MKST_EB_VER || 1) + "psD").then(function (r) { if (!r.ok) throw new Error("meta"); return r.json(); }).then(function (m) { EB.meta[id] = m; return m; });
}
function ebPage(id, n) {
  var k = id + ":" + n;
  if (EB.page[k]) return Promise.resolve(EB.page[k]);
  return fetch(EB_BASE + id + "/p/" + n + ".json?v=" + (window.MKST_EB_VER || 1) + "psD").then(function (r) { return r.ok ? r.json() : { w: [], g: [], a: [], t: [] }; }).catch(function () { return { w: [], g: [], a: [], t: [] }; }).then(function (d) { EB.page[k] = d; return d; });
}
var EB_CSS = `
.mkst .eb-tabs{display:flex;gap:6px;margin:0 0 12px}
.mkst .eb-tabs button{flex:1;border:1.5px solid var(--line);background:#fff;border-radius:12px;padding:11px 8px;font-weight:800;font-size:15px}
.mkst .eb-tabs button.on{background:#172844;color:#fff;border-color:#172844}
.mkst .eb-ch{margin:0 0 10px;border:1px solid var(--line);border-radius:16px;background:#fff;overflow:hidden}
.mkst .eb-ch>b{display:block;padding:13px 16px;font-size:16px;background:#F7F9FC;border-bottom:1px solid var(--line)}
.mkst .eb-ch>b.eb-fold-hd{cursor:pointer;position:relative;padding-right:44px;user-select:none}.mkst .eb-ch.eb-folded>b{border-bottom:0}.mkst .eb-grp{margin:0 0 14px;border-radius:20px;background:#fff;border:2px solid var(--gc);box-shadow:0 4px 14px rgba(20,38,74,.08);overflow:hidden}.mkst .eb-grp-hd{display:flex;align-items:center;gap:12px;width:100%;padding:16px 16px;border:0;background:linear-gradient(90deg,color-mix(in srgb,var(--gc) 14%,#fff),#fff);text-align:left;cursor:pointer}.mkst .eb-grp-bar{width:8px;align-self:stretch;border-radius:6px;background:var(--gc);flex:0 0 8px}.mkst .eb-grp-t{flex:1;min-width:0}.mkst .eb-grp-t b{display:block;font-size:20px;color:var(--gc);font-weight:900;letter-spacing:-.02em}.mkst .eb-grp-t small{font-size:13px;color:#33404F;font-weight:700}.mkst .eb-grp-n{font-size:13px;font-weight:800;color:#33404F;white-space:nowrap}.mkst .eb-grp-ar{width:30px;height:30px;border-radius:50%;background:var(--gc);color:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;flex:0 0 30px}.mkst .eb-grp-ar:before{content:"▼"}.mkst .eb-grp.on .eb-grp-ar:before{content:"▲"}.mkst .eb-grp-body{padding:4px 10px 2px;background:color-mix(in srgb,var(--gc) 5%,#fff)}.mkst .eb-grp-body .eb-ch{margin:8px 0}
.mkst .eb-fold-ar{position:absolute;right:16px;top:50%;transform:translateY(-50%);font-size:14px;color:#E95721;font-weight:900}
.mkst .eb-ch .eb-sub{display:grid;grid-template-columns:repeat(auto-fill,minmax(104px,1fr));gap:6px;padding:10px}
.mkst .eb-ch .eb-sub button{border:1px solid var(--line);background:#fff;border-radius:10px;padding:10px 6px;font-size:14px;font-weight:700;color:#172844;line-height:1.3}
.mkst .eb-ch .eb-sub button small{display:block;font-size:11.5px;font-weight:600;color:#5B6573;margin-top:2px}
.mkst .eb-bar{position:sticky;top:calc(52px + env(safe-area-inset-top));z-index:20;display:flex;align-items:center;gap:6px;background:rgba(245,247,250,.96);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);padding:8px 0;margin:-4px 0 8px}
.mkst .eb-bar button,.mkst .eb-bar select{border:1px solid var(--line);background:#fff;border-radius:10px;padding:9px 11px;font-weight:800;font-size:14px;color:#172844;min-height:40px}
.mkst .eb-bar select{flex:1;min-width:0;padding:9px 6px}@media(max-width:430px){.mkst .eb-bar{gap:4px}.mkst .eb-bar button{padding:9px 8px}.mkst .eb-bar select{padding:9px 2px;font-size:13px}}
.mkst .eb-trk{padding:0 0 6px;margin:0 0 4px}
.mkst .eb-tt{display:flex;gap:6px;flex-wrap:wrap}
.mkst .eb-tt button{border:1.5px solid #172844;background:#fff;color:#172844;border-radius:12px;padding:10px 13px;font-weight:900;font-size:14.5px}
.mkst .eb-tt #eb-tall{background:#E95721;border-color:#E95721;color:#fff}
.mkst .eb-tt #eb-trep.on{background:#1E8E5A;border-color:#1E8E5A;color:#fff}
.mkst .eb-pg{container-type:inline-size}.mkst .eb-tp{position:absolute;z-index:4;transform:translate(-100%,-50%);width:3.4cqw;height:auto!important;aspect-ratio:1;min-width:0;min-height:0;border:0;border-radius:50%;background:#E95721;color:#fff;font-weight:900;font-size:1.6cqw;line-height:1;padding:0 0 0 .2cqw;margin:0;box-shadow:0 2px 6px rgba(233,87,33,.45);display:flex;align-items:center;justify-content:center}.mkst .eb-tp.r{transform:translate(-100%,-50%);background:#E95721;outline:2px solid #fff}.mkst .eb-tp.m{transform:translate(-50%,-50%)}.mkst .eb-tp.on{background:#172844;animation:ebtp 1s infinite}@keyframes ebtp{50%{box-shadow:0 0 0 6px rgba(233,87,33,.35)}}
.mkst .eb-ft{position:absolute;z-index:3;border:0;border-radius:14px;padding:12px 18px;background:#E95721;color:#fff;font-weight:900;font-size:clamp(13px,2.2vw,17px);box-shadow:0 6px 16px rgba(233,87,33,.3);white-space:nowrap}
.mkst .eb-ft.on{background:#172844}.mkst .eb-ft.in{position:static;margin:0 6px 6px 0}
.mkst .eb-pg{container-type:inline-size}
.mkst .eb-qo{position:absolute;z-index:4;display:flex;gap:4%;transform:translateY(-6%)}
.mkst .eb-qo.eb-hz{transform:translateY(-50%);gap:.3cqw!important}
.mkst .eb-qo button{flex:1;aspect-ratio:1;min-width:0;padding:0;border:1.5px solid #5B2A86;border-radius:50%;background:rgba(255,255,255,.92);color:#5B2A86;font-weight:900;font-size:max(9px,1.15cqw);line-height:1;box-shadow:0 1px 4px rgba(91,42,134,.25)}
.mkst .eb-qc{position:absolute;z-index:4;transform:translate(-50%,-50%);aspect-ratio:1;padding:0;border:1.5px solid rgba(91,42,134,.55);border-radius:50%;background:rgba(255,255,255,.01);color:transparent;font-weight:900;font-size:max(7px,.9cqw);line-height:1}
.mkst .eb-qc.on{background:#5B2A86;border-color:#5B2A86;color:#fff}
.mkst .eb-qc.ok{background:#1E8E5A;border-color:#1E8E5A;color:#fff}
.mkst .eb-qc.bad{background:#D2453B;border-color:#D2453B;color:#fff}
.mkst .eb-qo .lb{flex:0 0 auto;align-self:center;font-weight:900;color:#5B2A86;font-size:max(9px,1.1cqw);margin-right:2%;white-space:nowrap}
.mkst .eb-qo.lbd{background:rgba(247,243,252,.95);border:1px solid #D9C8EE;border-radius:999px;padding:.3% .6%}
.mkst .eb-qo button.on{background:#5B2A86;color:#fff}
.mkst .eb-qo button.ok{background:#1E8E5A;border-color:#1E8E5A;color:#fff}
.mkst .eb-qo button.bad{background:#D2453B;border-color:#D2453B;color:#fff}
.mkst .eb-pop .sv{margin-left:auto}.mkst .eb-pop .nv{background:#172844 !important;color:#fff !important}.mkst .eb-pop .sv.on{background:#FFE9A8 !important;color:#7A5200 !important;border-color:#E8B500 !important}
.mkst .eb-camf{position:fixed;left:14px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:2147482980;width:62px;height:62px;border-radius:50%;border:2px solid #fff;background:#E95721;color:#fff;font-size:24px;line-height:1;box-shadow:0 8px 22px rgba(233,87,33,.45);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0}
.mkst .eb-camf small{font-size:11px;font-weight:900;margin-top:2px}.mkst .eb-camf,.mkst .eb-audf,.mkst .eb-inkf{--fs:clamp(42px,11vw,62px);width:var(--fs)!important;height:var(--fs)!important;min-height:0;max-height:var(--fs);aspect-ratio:1;flex:none;box-sizing:border-box;overflow:hidden;font-size:calc(var(--fs)*.38)!important;transition:translate .2s}.mkst .eb-camf small,.mkst .eb-audf small,.mkst .eb-inkf small{font-size:max(9px,calc(var(--fs)*.18))!important}.mkst .eb-audf{left:calc(24px + var(--fs))}.mkst .eb-inkf{left:calc(34px + var(--fs)*2)}.mkst .eb-camf,.mkst .eb-audf,.mkst .eb-inkf,.mkst .eb-posf{--fs:clamp(42px,11vw,62px)}.mkst .eb-posf{position:fixed;left:230px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:2147482980;width:var(--fs);height:var(--fs);border-radius:50%;border:2px solid #fff;background:#0E9F6E;color:#fff;font-size:calc(var(--fs)*.36);line-height:1;box-shadow:0 8px 22px rgba(14,159,110,.4);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0;box-sizing:border-box}.mkst .eb-posf small{font-size:max(9px,calc(var(--fs)*.18));font-weight:900;margin-top:2px}.mkst .eb-posf.on{background:#E95721;box-shadow:0 8px 22px rgba(233,87,33,.4)}.mkst.eb-inking .eb-posf{display:none}.mkst .eb-posl{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:2}.mkst .eb-pt{position:absolute;transform:translateX(-50%);white-space:nowrap;font-size:.44cqw;font-weight:800;line-height:1;padding:.1cqw .28cqw;border-radius:99px;color:#41505F;background:#fff;border:1px solid #D5DAE1;box-shadow:0 1px 2px rgba(23,40,68,.12);letter-spacing:-.01em}.mkst .eb-pt.n{color:#1F4FB8;background:#EEF4FF;border-color:#BBD0F6}.mkst .eb-pt.v{color:#C62E25;background:#FFF0EE;border-color:#F6C3BE}.mkst .eb-pt.a{color:#0E7C55;background:#EAF8F1;border-color:#B5E3CC}.mkst .eb-pt.d{color:#7B3FA0;background:#F6EEFC;border-color:#DCC6EE}.mkst .eb-pt.p{color:#C2501A;background:#FFF3EA;border-color:#F5CDB0}.mkst .eb-pt.c{color:#fff;background:#8A5A2B;border-color:#8A5A2B}.mkst .eb-pt.i{color:#fff;background:#172844;border-color:#172844}.mkst .eb-rb{position:absolute;border-radius:.45cqw;box-sizing:border-box;border:max(1.5px,.16cqw) solid}.mkst .eb-rb>b{position:absolute;left:-1px;bottom:100%;margin-bottom:.1cqw;font-size:.46cqw;font-weight:900;line-height:1;color:#fff;padding:.14cqw .34cqw;border-radius:.3cqw .3cqw .3cqw 0;white-space:nowrap;letter-spacing:-.01em}.mkst .eb-rb.s{background:rgba(31,95,214,.10);border-color:#1F5FD6}.mkst .eb-rb.s>b{background:#1F5FD6}.mkst .eb-rb.o{background:rgba(14,159,110,.10);border-color:#0E9F6E}.mkst .eb-rb.o>b{background:#0E9F6E}.mkst .eb-rb.q{background:rgba(142,68,173,.08);border-color:#8E44AD;border-style:dashed}.mkst .eb-rb.q>b{background:#8E44AD}.mkst .eb-poslg{position:sticky;top:0;left:0;height:0;z-index:8;overflow:visible}.mkst .eb-poslg>div{position:absolute;top:8px;left:8px;right:8px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 6px;background:rgba(255,255,255,.88);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px);border:1px solid rgba(23,40,68,.12);border-radius:14px;padding:8px 10px;box-shadow:0 6px 18px rgba(23,40,68,.12);font-size:12px;font-weight:800;color:#172844}.mkst .eb-poslg .k{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:99px;border:1.5px solid;line-height:1}.mkst .eb-poslg .k.s{border-color:#1F5FD6;background:rgba(31,95,214,.10);color:#1F5FD6}.mkst .eb-poslg .k.o{border-color:#0E9F6E;background:rgba(14,159,110,.10);color:#0E7C55}.mkst .eb-poslg .k.q{border-color:#8E44AD;border-style:dashed;background:rgba(142,68,173,.08);color:#7B3FA0}.mkst .eb-poslg .sep{width:1px;height:16px;background:#D5DAE1;margin:0 2px}.mkst .eb-poslg .eb-pt{position:static;transform:none;font-size:11px;padding:3px 7px}.mkst .eb-poslg button{margin-left:auto;border:0;background:#EEF1F5;border-radius:50%;width:24px;height:24px;font-size:12px;padding:0;color:#172844}.mkst .eb-pop .rl{margin-top:6px;font-size:14px;font-weight:800;color:#8A5A2B;background:#FFF4EC;border-radius:8px;padding:6px 8px}.mkst .eb-svl{position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;z-index:1}.mkst .eb-svl svg{position:absolute;left:0;top:0;width:100%;height:100%;overflow:visible}.mkst .eb-sb{position:absolute;border-radius:3px;box-sizing:border-box}.mkst .eb-sb.s{background:rgba(31,95,214,.2);border:1.5px solid #1F5FD6}.mkst .eb-sb.v{background:rgba(224,50,43,.2);border:1.5px solid #E0322B}.mkst .eb-sb.o{background:rgba(14,159,110,.2);border:1.5px solid #0E9F6E}.mkst .eb-sb>span{position:absolute;left:-1px;bottom:100%;white-space:nowrap;font-size:max(9px,1.05cqw);font-weight:900;color:#fff;padding:1px 4px;border-radius:4px 4px 4px 0;line-height:1.2}.mkst .eb-sb.s>span{background:#1F5FD6}.mkst .eb-sb.v>span{background:#E0322B;bottom:auto;top:100%;border-radius:0 4px 4px 4px}.mkst .eb-sb.o>span{background:#0E9F6E}.mkst .eb-svlg{position:sticky;top:0;left:0;height:0;z-index:8;overflow:visible}.mkst .eb-svlg>div{position:absolute;top:6px;left:6px;display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;background:rgba(255,255,255,.96);border:1.5px solid #172844;border-radius:10px;padding:6px 8px 6px 10px;font-size:13px;font-weight:900;color:#172844;box-shadow:0 3px 10px rgba(0,0,0,.15);max-width:calc(100% - 24px)}.mkst .eb-svlg i{display:inline-block;width:16px;height:12px;border-radius:3px;margin-right:4px;vertical-align:-1px}.mkst .eb-svlg i.s{background:rgba(31,95,214,.3);border:1.5px solid #1F5FD6}.mkst .eb-svlg i.v{background:rgba(224,50,43,.3);border:1.5px solid #E0322B}.mkst .eb-svlg i.o{background:rgba(14,159,110,.3);border:1.5px solid #0E9F6E}.mkst .eb-svlg button{border:0;background:#EEF1F5;border-radius:50%;width:22px;height:22px;font-size:11px;padding:0;margin-left:2px}.mkst .eb-sb.p{background:rgba(233,87,33,.18);border:1.5px solid #E95721}.mkst .eb-sb.q{background:rgba(142,68,173,.16);border:1.5px dashed #8E44AD}.mkst .eb-svlg i.p{background:rgba(233,87,33,.3);border:1.5px solid #E95721}.mkst .eb-svlg i.q{background:rgba(142,68,173,.25);border:1.5px dashed #8E44AD}.mkst .eb-strk{position:absolute}.mkst .eb-strk::after{content:"";position:absolute;left:0;right:0;top:50%;height:max(2px,.22cqw);margin-top:-1px;background:#E0322B;border-radius:2px;box-shadow:0 0 0 .5px rgba(255,255,255,.6)}.mkst .eb-sb.you{background:#1F5FD6;color:#fff;border:0;font-size:max(9px,1.05cqw);font-weight:900;padding:1px 5px;white-space:nowrap}.mkst .eb-ink{position:absolute;left:0;top:0;width:100%;height:100%;z-index:6;pointer-events:none}.mkst .eb-ink.on.nz{touch-action:pinch-zoom!important}.mkst .eb-ink.on.hand{touch-action:pan-x pan-y!important;cursor:grab}.mkst .eb-ink.on.nz.hand,.mkst .st-ink.on.hand{touch-action:manipulation!important}.mkst .eb-inkbar .r1{display:grid!important;grid-template-columns:repeat(8,minmax(0,1fr))!important}.mkst .eb-inkbar .r1 [data-ih]{grid-column:span 2}@media(max-width:540px){.mkst .eb-inkbar .r1{grid-template-columns:repeat(4,minmax(0,1fr))!important}.mkst .eb-inkbar .r1 button{padding-left:3px!important;padding-right:3px!important}}.mkst .eb-ink.on{pointer-events:auto;touch-action:none;cursor:crosshair;outline:3px solid rgba(31,95,214,.35);outline-offset:-3px}.mkst .eb-inkt{position:absolute;z-index:7;min-width:120px;background:rgba(255,255,255,.85);border:1.5px dashed #1F5FD6;border-radius:6px;padding:2px 4px;font-weight:700;font-family:inherit;line-height:1.25;resize:none;outline:0;transform:translateY(-2px)}.mkst .eb-inkf{position:fixed;left:158px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:2147482980;width:62px;height:62px;border-radius:50%;border:2px solid #fff;background:#1F5FD6;color:#fff;font-size:24px;line-height:1;box-shadow:0 8px 22px rgba(31,95,214,.4);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0}.mkst .eb-inkf small{font-size:11px;font-weight:900;margin-top:2px}.mkst.eb-inking .eb-camf,.mkst.eb-inking .eb-audf,.mkst.eb-inking .eb-inkf,.mkst.eb-inking .eb-auds{display:none}.mkst .eb-bar .eb-inkb.on{background:#1F5FD6!important;color:#fff}.mkst .eb-inkbar{position:fixed;left:0;right:0;bottom:0;width:100vw;box-sizing:border-box;z-index:2147482995;background:#fff;border-radius:16px 16px 0 0;box-shadow:0 -6px 24px rgba(0,0,0,.2);padding:8px 8px calc(10px + env(safe-area-inset-bottom))}.mkst .eb-inkbar .r1,.mkst .eb-inkbar .r2{display:flex;gap:5px;align-items:center}.mkst .eb-inkbar .r2{margin-top:7px;flex-wrap:wrap}.mkst .eb-inkbar .r1 button{flex:1;min-width:0;border:1.5px solid #D5DAE1;background:#F7F8FA;border-radius:12px;padding:6px 0 5px;font-size:20px;line-height:1.1;display:flex;flex-direction:column;align-items:center}.mkst .eb-inkbar .r1 button small{font-size:11px;font-weight:900;color:#172844;margin-top:2px;white-space:nowrap}.mkst .eb-inkbar .r1 button.on{background:#172844;border-color:#172844}.mkst .eb-inkbar .r1 button.on small{color:#fff}.mkst .eb-inkbar .dot{flex:0 0 30px;width:30px;height:30px!important;min-height:30px;border-radius:50%;border:2px solid #fff;box-shadow:0 0 0 1.5px #D5DAE1;padding:0}.mkst .eb-inkbar .dot.on{box-shadow:0 0 0 3px #172844}.mkst .eb-inkbar .wd{flex:0 0 34px;width:34px;height:30px!important;min-height:30px;border:1.5px solid #D5DAE1;border-radius:8px;background:#fff;display:flex;align-items:center;justify-content:center;padding:0 6px}.mkst .eb-inkbar .wd i{display:block;width:100%;background:#172844;border-radius:3px}.mkst .eb-inkbar .wd.on{border-color:#172844;background:#EEF1F5}.mkst .eb-inkbar .r2>button:not(.dot):not(.wd){height:32px;border:1.5px solid #D5DAE1;border-radius:8px;background:#fff;font-size:16px;padding:0 10px;font-weight:900;color:#172844}.mkst .eb-inkbar .r2 .done{margin-left:auto;background:#E95721!important;border-color:#E95721!important;color:#fff!important}.mkst .eb-inkbar .tip{font-size:12px;color:#172844;font-weight:700;margin:6px 2px 0}.mkst .eb-inkbar .r2 .tip{margin:0 4px;flex:1}.mkst .eb-audf{position:fixed;left:86px;bottom:calc(96px + env(safe-area-inset-bottom));z-index:2147482980;width:62px;height:62px;border-radius:50%;border:2px solid #fff;background:#172844;color:#fff;font-size:24px;line-height:1;box-shadow:0 8px 22px rgba(23,40,68,.4);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0}.mkst .eb-audf small{font-size:11px;font-weight:900;margin-top:2px}.mkst .eb-audf.on{background:#E95721}.mkst .eb-auds{position:fixed;left:0;right:0;bottom:0;z-index:2147482990;max-height:62vh;overflow:auto;background:#fff;border-radius:18px 18px 0 0;box-shadow:0 -8px 28px rgba(0,0,0,.22);padding:12px 14px calc(16px + env(safe-area-inset-bottom));width:100vw;box-sizing:border-box}.mkst .eb-audh{display:flex;justify-content:space-between;align-items:center;font-size:17px;margin-bottom:10px;color:#172844}.mkst .eb-audh .x{border:0;background:#EEF1F5;border-radius:50%;width:34px;height:34px;font-size:16px}.mkst .eb-audt{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}.mkst .eb-audt button{flex:1 1 40%;border:1.5px solid #172844;background:#fff;border-radius:12px;padding:12px 8px;font-weight:900;font-size:15px;color:#172844}.mkst .eb-audt button:first-child{background:#E95721;border-color:#E95721;color:#fff}.mkst .eb-audl{display:grid;grid-template-columns:repeat(2,1fr);gap:6px}.mkst .eb-audl button{border:1px solid #D5DAE1;background:#F7F8FA;border-radius:10px;padding:11px 6px;font-weight:800;font-size:14px;color:#172844;text-align:left}.mkst .eb-audt button.on,.mkst .eb-audl button.on{background:#172844;border-color:#172844;color:#fff}
.mkst .eb-no1{display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;border-radius:50%;background:#E95721;color:#fff;font-size:13px;font-weight:900;margin-right:6px;vertical-align:2px}
.mkst .eb-alt{margin-top:8px;padding-top:8px;border-top:1px dashed #C9D2DE}
.mkst .eb-alt .eb-alt-title{display:block;margin:8px 0 4px;padding-top:8px;border-top:1px solid #cbdaf0;color:#234674;font-size:13px;font-weight:800;line-height:1.4}
.mkst .eb-alt .h{font-size:12.5px;color:#33404F;margin-bottom:4px}
.mkst .eb-alt .r{display:flex;align-items:baseline;gap:6px;padding:3px 0;font-size:14.5px;color:#172844}
.mkst .eb-alt .n{flex:0 0 auto;width:20px;height:20px;border-radius:50%;background:#E3E8EF;color:#172844;font-size:12px;font-weight:900;display:inline-flex;align-items:center;justify-content:center}
.mkst .eb-alt .p{flex:0 0 auto;font-weight:800;color:#5B2A86;font-size:13px}
.mkst .eb-toast{position:fixed;left:50%;top:calc(70px + env(safe-area-inset-top));transform:translateX(-50%);z-index:2147483001;background:#172844;color:#fff;border-radius:14px;padding:12px 16px;font-weight:800;font-size:14.5px;box-shadow:0 10px 26px rgba(23,40,68,.3);transition:opacity .4s}
.mkst .eb-toast.out{opacity:0}
.mkst .eb-flash{position:absolute;inset:0;background:#fff;opacity:.7;pointer-events:none;animation:ebfl .45s ease-out forwards;z-index:9}
@keyframes ebfl{to{opacity:0}}
.mkst .eb-nd{padding:14px}.mkst .eb-ndh{display:flex;align-items:baseline;gap:10px}.mkst .eb-ndh b{font-size:18px;color:#172844}.mkst .eb-ndh small{color:#33404F;font-weight:700}
.mkst .eb-ni{display:grid;grid-template-columns:42% 1fr;gap:10px;border-top:1px solid var(--line);padding:10px 0}
.mkst .eb-ni img{width:100%;border:1px solid var(--line);border-radius:10px;background:#fff}
.mkst .eb-nm small{display:block;font-weight:800;color:#5B2A86;margin-bottom:4px}
.mkst .eb-nm textarea{width:100%;min-height:72px;border:1px solid var(--line);border-radius:10px;padding:8px;font-size:14.5px;font-family:inherit;margin-bottom:6px;box-sizing:border-box}
.mkst .eb-nv{border-top:1px solid var(--line);padding-top:10px;font-weight:800;color:#7A5200;font-size:14.5px;line-height:1.6}
.mkst .eb-vt{width:100%;border-collapse:collapse;font-size:14.5px}
.mkst .eb-vt td{border-top:1px solid var(--line);padding:9px 6px;vertical-align:top;color:#172844}
.mkst .eb-vt td.w{font-family:Georgia,serif;font-size:17px;font-weight:700;white-space:nowrap}
.mkst .eb-vt td.s{font-size:12.5px;color:#33404F;white-space:nowrap}
.mkst .eb-vt button{border:1px solid var(--line);background:#fff;border-radius:8px;padding:4px 8px;font-size:13px;color:#D2453B}
.mkst .eb-tog{display:flex;align-items:center;gap:8px;width:100%;margin:2px 0 6px;border:1.5px solid #172844;background:#fff;border-radius:12px;padding:11px 14px;font-weight:900;font-size:15px;color:#172844;text-align:left}
.mkst .eb-tog span{font-size:13px;font-weight:700;color:#33404F}.mkst .eb-tog b{margin-left:auto;font-size:14px}
.mkst .eb-tch{grid-template-columns:repeat(auto-fill,minmax(112px,1fr));gap:6px;padding:2px 0 8px;max-height:46vh;overflow-y:auto}
.mkst .eb-tch button{border:0;border-radius:10px;padding:10px 8px;background:#172844;color:#fff;font-weight:800;font-size:14px;text-align:left}
.mkst .eb-trk button.on{background:#E95721}
.mkst .eb-zfit{margin-left:auto;white-space:nowrap;min-height:38px;padding:0 10px;border:1.5px solid #E95721;border-radius:10px;background:#FFF4EC;color:#B3400F;font:inherit;font-size:14px;font-weight:800}.mkst .eb-zfit+.eb-answers-trigger{margin-left:0!important}html:not(.mr-zoom) .mkst .eb-scroll:not(.eb-fitted){touch-action:pan-x pan-y}.mkst .eb-scroll{overflow:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--line);border-radius:12px;background:#fff;max-height:calc(100vh - 150px);overscroll-behavior:contain}
.mkst .eb-pg{position:relative;margin:0;transform-origin:0 0}
.mkst .eb-pg img{display:block;width:100%;height:auto;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;pointer-events:none}
.mkst .eb-w{position:absolute;border-radius:2px;cursor:pointer;-webkit-tap-highlight-color:transparent}
.mkst .eb-w.au{border-bottom:1.5px solid rgba(233,87,33,.35)}
.mkst .eb-w.on{background:rgba(255,145,60,.38);outline:1.5px solid #E95721}
html body :is(#mk-host,.mkst) #eb-pg #eb-ov .eb-w.on.eb-head-word{background:rgba(88,165,255,.28)!important;outline:1.5px solid #1062da!important;box-shadow:inset 0 -2px #1062da!important}
.mkst .eb-pop .eb-noun-info{padding:9px 12px;margin:2px 24px 10px 0;background:#e2eeff;border-radius:12px;color:#1654aa;font-size:13px;font-weight:750}
.mkst .eb-noun-info>div{display:flex;flex-wrap:wrap;gap:4px 14px;align-items:center}
.mkst .eb-noun-info span{color:#465e80;font-weight:550}
.mkst .eb-noun-info b{color:#0b54bb;font-weight:800}
.mkst .eb-noun-info strong{display:block;margin-top:4px;color:#11284d;font-size:18px;line-height:1.3}
.mkst .eb-w.play{background:rgba(23,40,68,.13)}
.mkst .eb-w.rel{background:rgba(255,230,0,.55);outline:1.5px solid #E0B800;border-radius:2px}
.mkst .eb-pop{position:fixed;left:50%;transform:translateX(-50%);bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;width:min(560px,calc(100vw - 20px));background:#fff;border:1.5px solid #172844;border-radius:16px;box-shadow:0 12px 34px rgba(23,40,68,.25);padding:14px 16px 12px}
.mkst .eb-pop{touch-action:none;user-select:none;-webkit-user-select:none}.mkst .eb-pop.drag{transition:none!important;animation:none!important;box-shadow:0 18px 44px rgba(23,40,68,.35)}.mkst .eb-pop .eb-grip{display:flex;justify-content:center;margin:-8px 0 4px;padding:4px 0;cursor:grab;touch-action:none}.mkst .eb-pop.drag .eb-grip{cursor:grabbing}.mkst .eb-pop .eb-grip i{display:block;width:44px;height:5px;border-radius:9px;background:#C9D0DA}
.mkst .eb-pop .x{position:absolute;right:8px;top:6px;border:0;background:none;font-size:22px;color:#5B6573;padding:4px 8px}
.mkst .eb-pop .wd{font-family:Georgia,'Times New Roman',serif;font-size:22px;font-weight:700;color:#172844;margin-right:8px}
.mkst .eb-pop .eb-expansion{margin:10px 0;padding:11px 13px;border:1px solid #cfe1fb;border-radius:13px;background:#f9fbff;box-shadow:0 2px 5px #34579015;line-height:1.5}
.mkst .eb-expansion strong{display:block;color:#124fa6;font-size:13px;font-weight:800}
.mkst .eb-expansion div[lang]{margin:5px 0;font-size:16px;font-weight:550;color:#122a4b;overflow-wrap:anywhere}
.mkst .eb-expansion b{font-weight:800;color:#0b54be;background:#e1efff;border-radius:4px}
.mkst .eb-expansion small{display:block;font-size:13px;color:#395373;word-break:keep-all}
.mkst .eb-pop .eb-role{display:inline-block;vertical-align:middle;margin:3px 0 3px 5px;border-radius:9px;padding:4px 9px;font-size:13px;font-weight:800;line-height:1.4;white-space:normal;word-break:keep-all;max-width:100%;box-sizing:border-box}
.mkst .eb-pop .eb-role-subject{background:#1358bf;color:#fff}
.mkst .eb-pop .eb-role-verb{background:#e8e3ff;color:#50329b}
.mkst .eb-pop .eb-role-prep{background:#ffebd6;color:#8d4109}
.mkst .eb-pop .eb-role-note{margin:7px 0 3px;color:#364e70;font-size:14px;font-weight:600}
.mkst .eb-pop .eb-role-note b{color:#133c7e}
.mkst .eb-pop .ps{display:inline-block;background:#FFF1E6;color:#C2410C;border-radius:99px;padding:3px 10px;font-size:13px;font-weight:800;vertical-align:4px}
.mkst .eb-pop .bs{display:inline-block;margin-left:6px;color:#33404F;font-size:13px;font-weight:700;vertical-align:4px}
.mkst .eb-pop .mn{margin-top:6px;font-size:17px;font-weight:700;color:#172844}
.mkst .eb-pop .eb-ck{background:#FFF6EE;border:1.5px solid #F5CDB0;border-radius:12px;padding:8px 12px 10px;margin:2px 28px 10px 0}.mkst .eb-pop .eb-ck .wd{font-size:20px}.mkst .eb-pop .eb-ck .ps{background:#E95721;color:#fff}.mkst .eb-pop .eb-ck+div .wd{font-size:17px}
.mkst .eb-pop .pl{margin-top:10px;display:flex;gap:6px}
.mkst .eb-pop .pl button{border:0;border-radius:10px;padding:9px 13px;font-weight:800;font-size:14px;background:#172844;color:#fff}
.mkst .eb-pop .pl button.g{background:#fff;color:#172844;border:1px solid var(--line)}
.mkst .eb-nav{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:10px}
.mkst .eb-qz{margin-top:10px;padding:16px}
.mkst .eb-qz h3{margin:0 0 2px;font-size:17px}
.mkst .eb-qr{border-top:1px solid var(--line);padding:10px 0}
.mkst .eb-qr .hd{display:flex;align-items:center;gap:8px;flex-wrap:wrap}
.mkst .eb-qr .no{min-width:58px;font-weight:900;color:#172844;font-size:15px}
.mkst .eb-qr .ch button{width:40px;height:40px;margin-right:4px;border:1.5px solid var(--line);border-radius:10px;background:#fff;font-weight:900;font-size:15px;color:#172844}
.mkst .eb-qr .ch button.on{background:#172844;color:#fff;border-color:#172844}
.mkst .eb-qr .ch button.ok{background:#1E8E5A;color:#fff;border-color:#1E8E5A}
.mkst .eb-qr .ch button.bad{background:#D2453B;color:#fff;border-color:#D2453B}
.mkst .eb-qr .rs{font-weight:900;font-size:14px}
.mkst .eb-qr .rs.o{color:#1E8E5A}.mkst .eb-qr .rs.x{color:#D2453B}
.mkst .eb-qr .exb{border:1px solid var(--line);background:#fff;border-radius:99px;padding:5px 11px;font-size:13px;font-weight:800;color:#172844}
.mkst .eb-qr .ex{margin-top:8px;background:#F7F9FC;border:1px solid var(--line);border-radius:12px;padding:12px;font-size:14.5px;line-height:1.65;white-space:pre-wrap;color:#172844}
.mkst .eb-score{margin:8px 0 0;padding:12px;border-radius:12px;background:#FFF4EC;font-weight:900;font-size:16px;color:#C2410C;text-align:center}
.mkst .eb-tip{font-size:13px;color:#33404F;margin:0 2px 8px}
.mkst .eb-fd{border:2px solid #172844;border-radius:16px;padding:12px 12px 4px;margin:12px 0 10px;background:#fff}
.mkst .eb-fd>b{display:block;font-size:16px;color:#172844;margin:2px 4px 10px}.mkst .eb-fd>b small{color:#5B6573;font-size:12.5px;margin-left:4px}
.mkst .eb-fd a.row{text-decoration:none}
.mkst .eb-ps{margin-top:10px;padding:14px 16px}
.mkst .eb-ps h3{margin:0 0 4px;font-size:17px}
.mkst .eb-pr{display:flex;align-items:center;gap:6px;flex-wrap:wrap;border-top:1px solid var(--line);padding:10px 0}
.mkst .eb-pr .no{flex:1;min-width:130px;font-weight:900;color:#172844;font-size:14.5px}
.mkst .eb-pr button{border:1.5px solid #172844;background:#fff;color:#172844;border-radius:10px;padding:8px 12px;font-weight:900;font-size:14px}
.mkst .eb-pr button.an{background:#5B2A86;border-color:#5B2A86;color:#fff}
.mkst .eb-side{position:fixed;top:0;right:0;bottom:0;z-index:2147482990;width:min(460px,92vw);background:#fff;border-left:2px solid #172844;box-shadow:-10px 0 30px rgba(23,40,68,.22);display:flex;flex-direction:column;padding-top:env(safe-area-inset-top)}
.mkst .eb-side .hd{display:flex;align-items:center;gap:6px;padding:12px 12px 10px 16px;border-bottom:1px solid var(--line)}
.mkst .eb-side .hd b{flex:1;font-size:16px;color:#172844}
.mkst .eb-side .hd button{border:1px solid var(--line);background:#fff;border-radius:10px;padding:7px 11px;font-weight:800;font-size:13.5px;color:#172844}
.mkst .eb-side .hd button.on{background:#172844;color:#fff;border-color:#172844}
.mkst .eb-side .bd{flex:1;overflow:auto;-webkit-overflow-scrolling:touch;padding:14px 16px calc(20px + env(safe-area-inset-bottom));font-size:15px;line-height:1.75;white-space:pre-wrap;color:#172844}
.mkst .eb-side .bd .sh{display:block;margin:12px 0 4px;font-weight:900;color:#5B2A86}
.mkst .eb-side .bd .qh{display:block;margin:14px 0 2px;font-weight:900;color:#C2410C}
@media (min-width:900px){.mkst.eb-sideon .wrap,.mkst.eb-sideon main{margin-right:470px}}
`;
function ebOnPg() { return /^#\/eb\/(b|[rl]\d)/.test(location.hash) || !!document.querySelector(".mkst .st-ink"); }
function ebPg(p) { return typeof p === "string" && isNaN(+p) ? p : p + "쪽"; }
function ebStyle() { if (!document.getElementById("eb-css")) { var s = document.createElement("style"); s.id = "eb-css"; s.textContent = EB_CSS; document.head.appendChild(s); } }
// 목차 보기: #/eb  (지금 학습실 LC/RC 파트만)
function ebFreePdf() {
  // 비회원 30일 수강권: 그 Season 교재·해설지 PDF 무료 제공 (바로 내려받기)
  return "";   // 2026-11-06: 비회원 교재 PDF는 10,000원 추가 비용 — 무료 내려받기 없앰
  if (typeof payPart !== "function" || !payPart()) return "";
  var n = curSer(), F = EB_PDF[n] || []; if (!F.length) return "";
  return `<div class="card" style="border:2px solid #1E8E5A;background:#F1FBF5"><b style="font-size:17px">📘 교재 PDF 무료 제공 <small style="font-weight:700;color:#33404F">Season ${n}</small></b><p style="margin:4px 0 10px;font-size:14px;color:#33404F">수강권에 포함된 교재예요. 눌러서 내려받으세요.</p>${F.map(function (f) { return `<a class="row" href="${EB_BASE}files/${f[0]}.pdf?v=1229b" download="${esc(f[2])}"><span class="pill" style="background:${/ans/.test(f[0]) ? "#1E8E5A" : "#172844"};color:#fff">PDF</span><span class="t"><b>⬇ ${esc(f[1])}</b><small>${esc(f[2])} · ${esc(f[3])}</small></span>›</a>`; }).join("")}</div>`;
}
function ebRoomBox() {
  var al = allowedSeries().slice().sort(), cur = curSer(), rows = [];
  [cur].forEach(function (n) {
    ebBooks(n).filter(function (b) { return b.id !== "bb"; }).forEach(function (b) {
      rows.push(`<button class="row" data-ebt0="1" data-go="#/eb/all/${n}" style="${n === cur ? "background:linear-gradient(125deg,#5B2A86,#8E4FD1);color:#fff;border:0" : ""}"><span class="pill" style="background:${n === cur ? "#fff" : "#5B2A86"};color:${n === cur ? "#5B2A86" : "#fff"}">S${n}</span><span class="t"><b style="${n === cur ? "color:#fff" : ""}">📖 ${esc(b.nm)}</b><small style="${n === cur ? "color:#fff" : ""}">Season ${n} 교재 · LC · RC 전체${n === cur ? " · 지금 Season" : ""}</small></span>›</button>`);
    });
    // 교재·해설지 PDF는 통합 교재(전자책) 안 '원본 PDF 받기'에서만 (2026-12-20)
  });
  if (!rows.length) return "";
  return `<div style="border:2px solid #5B2A86;border-radius:18px;padding:12px 12px 2px;margin:0 0 14px;background:#fff"><div style="display:flex;align-items:baseline;flex-wrap:wrap;gap:8px;margin:2px 4px 10px"><b style="font-size:17px;color:#172844">📚 교재 전자책</b><small style="color:#33404F;font-size:13px">단어 누르면 품사·뜻 · LC 지문 누르면 원본 음원 · 정답 매기기</small></div>${rows.join("")}</div>`;
}
// PART 7: 쪽마다 버튼 (2026-12-20) — 소단원 시작 쪽엔 소단원 이름
function ebP7Pages(c) {
  var S0 = {}; (c.s || []).forEach(function (x) { S0[x.p] = x.t; });
  var out = [], cur = "PART 7"; for (var p = c.p; p <= c.e; p++) { if (S0[p]) cur = S0[p]; out.push({ t: (S0[p] ? "▶ " : "") + cur, p: p }); }
  return out;
}
function viewEb(all) {
  ebStyle(); ls("eball", all ? "1" : "0");
  var ser = curSer(), B = ebBooks(ser), lc = S.area === "LC";
  if (!B.length) { render(topbar("교재 전자책") + '<div class="empty">Season ' + ser + ' 교재 전자책은 곧 열려요.</div>'); bindCommon(); return; }
  if (ls("ebtab") === "2" && !(typeof hasRcm === "function" && hasRcm())) ls("ebtab", "0");
  var cur = ls("ebtab") === "2" && B[2] ? 2 : ls("ebtab") === "1" && B[1] ? 1 : 0, bk = B[cur], rmk = /^r\d/.test(bk.id);
  render(topbar("교재 전자책") + '<div class="empty">불러오는 중…</div>'); bindCommon();
  ebMeta(bk.id).then(function (m) {
    var chs = (m.toc || []).filter(function (c) { return all || c.area === S.area; });
    var last = +(ls("ebp:" + bk.id) || 0);
    render(topbar("교재 전자책") +
      `<div class="card hero"><span class="kicker">SEASON ${ser} · ${all ? "LC · RC" : lc ? "🎧 LC" : "📖 RC"} 교재</span><h1>📖 ${esc(bk.nm)} 전자책</h1><p>${rmk ? "기출 RC 모의고사 10회분을 풀어 보세요. 단어를 누르면 품사와 뜻이 나와요. 문항별 강의는 <b>해설강의</b>에서 선택하세요." : all ? "LC는 지문·문제를 누르면 원본 음원, RC는 단어를 누르면 품사와 뜻이 나와요." : lc ? "지문·문제를 누르면 그 문장 원본 음원이 나오고, 단어 뜻도 함께 보여요." : "단어를 누르면 그 문장에 맞는 품사와 뜻이 나와요."} 문제를 풀고 쪽 아래 <b>정답 매기기</b>를 누르면 정답과 해설이 나와요.</p></div>` +
      (B.length > 1 ? `<div class="eb-tabs">${B.map(function (b, i) { if (bk.id === "bb" && b.id !== "bb") return ""; if (b.id === "bb" && bk.id !== "bb") return ""; if (/^r\d/.test(b.id)) { var rk = typeof hasRcm === "function" && hasRcm(); return `<button data-ebt="${i}" class="${i === cur ? "on" : ""}" style="${i === cur ? "background:#E95721;border-color:#E95721" : "background:linear-gradient(125deg,#14233E,#233C5C);border-color:#14233E"};color:#fff">${rk ? "" : "🔒 "}풀패키지<br><small style="font-weight:600">RC 모의고사 전자책</small></button>`; } return `<button data-ebt="${i}" class="${i === cur ? "on" : ""}">${esc(b.nm)}<br><small style="font-weight:600">${esc(b.sub)}</small></button>`; }).join("")}</div>` : "") +
      (bk.id === "bb" && typeof rcbPdfBox === "function" ? rcbPdfBox() : "") +
      (rmk ? `<button class="row" data-go="#/rcm" style="border:2px solid #14233E;background:#F2F5FA"><span class="pill" style="background:#14233E;color:#fff">강의</span><span class="t"><b>🎬 해설강의 목록 · 이론 강의</b><small>회차별 문제 강의를 골라 보기 · 파트5·7 이론</small></span>›</button>` : "") +
      (last ? `<button class="row" data-go="#/eb/${bk.id}/${last}" style="background:linear-gradient(125deg,#E95721,#FF8A3D);color:#fff;border:0"><span class="pill" style="background:#fff;color:#E95721">이어</span><span class="t"><b style="color:#fff">이어 보기 · ${last}쪽</b><small style="color:#fff">마지막으로 본 쪽</small></span>›</button>` : "") +
      (chs.length ? chs.map(function (c) {
        if (c.g && c.g.length) return c.g.map(function (g) { var ps = g.s.map(function (x) { return x.p; }), a = Math.min.apply(null, ps), z = Math.max.apply(null, ps); return `<div class="eb-ch"><b>${all ? `<span class="pill ${c.area === "LC" ? "n" : "o"}" style="margin-right:6px">${c.area}</span>` : ""}${esc(g.t)} <small style="color:#5B6573;font-weight:700">${a === z ? a : a + "~" + z}쪽</small></b><div class="eb-sub">${g.s.map(function (x) { return `<button data-go="#/eb/${bk.id}/${x.p}">${esc(x.t)}<small>${x.p}쪽</small></button>`; }).join("")}</div></div>`; }).join("");
        return `<div class="eb-ch"><b>${all ? `<span class="pill ${c.area === "LC" ? "n" : "o"}" style="margin-right:6px">${c.area}</span>` : ""}${esc(c.t)} <small style="color:#5B6573;font-weight:700">${c.p}~${c.e}쪽</small></b><div class="eb-sub">${(/^PART\s{0,3}7/.test(c.t) ? ebP7Pages(c) : c.s && c.s.length ? c.s : [{ t: "처음부터", p: c.p }]).map(function (x) { return `<button data-go="#/eb/${bk.id}/${x.p}">${esc(x.t)}<small>${x.p}쪽</small></button>`; }).join("")}</div></div>`;
      }).join("") : `<div class="empty">이 책에는 ${S.area} 파트가 없어요.</div>`) +
      `<button class="row" data-go="#/eb/note" style="border:2px solid #E95721;background:#FFF4EC"><span class="pill" style="background:#E95721;color:#fff">필기</span><span class="t"><b>📒 필기 노트</b><small>쪽 위 📸 버튼으로 캡처 → 날짜별로 모아 예쁜 수업 필기 PDF로</small></span>›</button>` +
      `<button class="row" data-go="#/eb/voc" style="border:2px solid #E8B500;background:#FFFBEA"><span class="pill" style="background:#E8B500;color:#fff">단어</span><span class="t"><b>⭐ 내 단어장 · ${ebVoc().length}개</b><small>모르는 단어를 눌러 ☆ 저장 → 모아서 PDF로 저장·보내기</small></span>›</button>` +
      `<button class="row" id="eb-pdf" data-ebook="${bk.id}" style="border:2px dashed #5B2A86"><span class="pill" style="background:#5B2A86;color:#fff">PDF</span><span class="t"><b>📄 쪽 골라 PDF로 저장</b><small>당일 수업 필기 쪽 번호를 적으면 그 쪽들만 PDF 파일로 만들어요</small></span>›</button>${ebPdfFolder(ser)}<p class="eb-tip">💡 휴대폰은 가로로 돌리면 더 크게 보여요. 페이지 안에서 두 손가락으로 확대할 수 있어요.</p>`);
    bindCommon();
    // 목차 파트별 접기/펼치기 (2026-12-20) — 처음엔 접힘, 이어 보기 쪽이 든 파트만 펼침, 상태 기억
    app.querySelectorAll(".eb-ch").forEach(function (ch) {
      if (ch.id || ch.querySelector(".rcb-fold")) return;
      var hd = ch.querySelector(":scope>b"), sub = ch.querySelector(":scope>.eb-sub"); if (!hd || !sub) return;
      var ps = [].map.call(sub.querySelectorAll("[data-go]"), function (x) { return +(String(x.dataset.go).split("/").pop()) || 0; });
      var hasLast = last && ps.length && last >= Math.min.apply(null, ps) && last <= Math.max.apply(null, ps) + 3;
      var key = "ebf:" + bk.id + ":" + hd.textContent.replace(/\s+/g, " ").trim(), st = null, open; try { st = localStorage.getItem("mkst:" + key); } catch (_) {} open = st === "1" || (st == null && hasLast);
      var ar = document.createElement("span"); ar.className = "eb-fold-ar"; hd.appendChild(ar);
      hd.classList.add("eb-fold-hd"); hd.setAttribute("role", "button");
      function set(v) { open = v; sub.style.display = open ? "" : "none"; ch.classList.toggle("eb-folded", !open); ar.textContent = open ? "▲" : "▼"; }
      hd.onclick = function () { set(!open); try { localStorage.setItem("mkst:" + key, open ? "1" : "0"); } catch (_) {} };
      set(open);
    });
    // 큰 카테고리(PART 2 · PART 3·4 · PART 5 문법 …)로 묶어 한 번 더 접기/펼치기 + 색으로 구분 (2026-12-20)
    (function () {
      function gkey(t) {
        t = t.replace(/^\s{0,9}(LC|RC)\s{0,9}/, "").replace(/\s{0,9}\d+(~\d+)?쪽.*$/, "").replace(/[▲▼]/g, "").trim();
        if (/^PART\s{0,9}2/.test(t)) return ["PART 2", "질의응답", "#E95721"];
        if (/^PART\s{0,9}3·4/.test(t)) return ["PART 3·4", "대화·담화", "#1D4E89"];
        if (/^PART\s{0,9}5.*(어휘)/.test(t)) return ["PART 5 어휘", "", "#1E8E5A"];
        if (/^PART\s{0,9}5/.test(t)) return ["PART 5 문법", "", "#5B2A86"];
        if (/^PART\s{0,9}[67]/.test(t)) return ["PART 7 독해", "", "#0E7A8A"];
        if (/^문법 Unit/.test(t)) return ["문법", "Unit 01~18", "#5B2A86"];
        if (/^독해 Unit/.test(t)) return ["독해", "PART 7 유형", "#0E7A8A"];
        if (/^A급/.test(t)) return ["A급 과제", "1~15회", "#B45309"];
        var m = /^(.+?)\s{0,9}·\s{0,9}\d+회$/.exec(t); if (m) return [m[1], "회차별", "#1D4E89"];
        return t ? [t.replace(/\s{0,9}·.*$/, ""), "", "#172844"] : null;
      }
      var chs = [].slice.call(app.querySelectorAll(".eb-ch")).filter(function (c) { return !c.id && c.parentNode && !c.parentNode.closest(".eb-grp"); });
      var runs = [], cur = null;
      chs.forEach(function (c) {
        var hd = c.querySelector(":scope>b"), k = hd ? gkey(hd.textContent) : null;
        if (k && cur && cur.k[0] === k[0] && cur.last.nextElementSibling === c) { cur.items.push(c); cur.last = c; return; }
        cur = k ? { k: k, items: [c], last: c } : null; if (cur) runs.push(cur);
      });
      runs.forEach(function (r) {
        var col = r.k[2], g = document.createElement("div"); g.className = "eb-grp"; g.style.setProperty("--gc", col);
        var ps = []; r.items.forEach(function (c) { c.querySelectorAll("[data-go]").forEach(function (x) { var n = +(String(x.dataset.go).split("/").pop()); if (n) ps.push(n); }); c.style.borderLeft = "4px solid " + col; });
        var a = ps.length ? Math.min.apply(null, ps) : 0, z = ps.length ? Math.max.apply(null, ps) : 0;
        var hd = document.createElement("button"); hd.type = "button"; hd.className = "eb-grp-hd";
        hd.innerHTML = '<span class="eb-grp-bar"></span><span class="eb-grp-t"><b>' + esc(r.k[0]) + '</b>' + (r.k[1] ? '<small>' + esc(r.k[1]) + '</small>' : '') + '</span><span class="eb-grp-n">' + r.items.length + '개 · ' + (a ? a + "~" + z + "쪽" : "") + '</span><span class="eb-grp-ar"></span>';
        var body = document.createElement("div"); body.className = "eb-grp-body";
        r.items[0].parentNode.insertBefore(g, r.items[0]); g.appendChild(hd); g.appendChild(body);
        r.items.forEach(function (c) { body.appendChild(c); });
        var key = "mkst:ebg:" + bk.id + ":" + r.k[0], st = null; try { st = localStorage.getItem(key); } catch (_) {}
        var open = st === "1" || (st == null && last && last >= a && last <= z + 3);
        function set(v) { open = v; body.style.display = open ? "" : "none"; g.classList.toggle("on", open); }
        hd.onclick = function () { set(!open); try { localStorage.setItem(key, open ? "1" : "0"); } catch (_) {} };
        set(open);
      });
    })();
    try { window.mkSeasonIndex(app,bk,ser,last,go); } catch(e) { console.error("교재 목차", e); }
    try { window.mkStudyFolders(app); } catch(e) { console.error("교재 폴더", e); }
    try { window.mkBookFolder(app,bk,last,go); } catch(e) { console.error("전자책 폴더", e); }
    app.querySelectorAll("[data-ebt]").forEach(function (b) { b.onclick = function () { if (b.dataset.ebt === "2" && !(typeof hasRcm === "function" && hasRcm())) { go("#/rcm"); return; } ls("ebtab", b.dataset.ebt); viewEb(all); }; });
  }).catch(function () { render(topbar("교재 전자책") + '<div class="empty">전자책을 불러오지 못했어요. 새로고침해 주세요.</div>'); bindCommon(); });
}
// 페이지 보기: #/eb/<책>/<쪽>
function viewEbPage(id, n) {
  ebStyle();
  var ser = curSer(), bk = ebBooks(ser).filter(function (b) { return b.id === id; })[0];
  if (!bk) { render(topbar("교재 전자책") + '<div class="empty">이 Season에서는 볼 수 없는 교재예요.</div>'); bindCommon(); return; }
  if (/^r\d/.test(id) && !(typeof hasRcm === "function" && hasRcm())) { if (typeof rcmLocked === "function") return rcmLocked(); render(topbar("풀패키지 RC 모의고사") + '<div class="empty">풀패키지 등록 학생만 볼 수 있어요.</div>'); bindCommon(); return; }
  ebMeta(id).then(function (m) {
    n = Math.max(1, Math.min(m.n, n || 1)); ls("ebp:" + id, n);
    if (EB.zBook !== id) { EB.zBook = id; ls("ebz2", 1); }   // 다른 교재를 열거나 앱을 새로 열면 한 화면 맞춤으로 시작
    var z = +(ls("ebz2") || 1);
    var ch = (m.toc || []).filter(function (c) { return n >= c.p && n <= c.e; })[0];
    var opts = []; for (var i = 1; i <= m.n; i++) opts.push(i);
    render(topbar(bk.nm + " · " + n + "쪽") + (ch ? `<p class="eb-tip" style="margin-top:-6px"><b>${esc(ch.t)}</b></p>` : "") +
      `<div class="eb-bar"><button data-ebtoc="1" title="목차로 나가기" aria-label="목차" style="padding:0;width:34px;min-width:34px;flex:0 0 34px">📑</button><button data-ebn="${n - 1}" ${n <= 1 ? "disabled" : ""}>◀</button><select id="eb-sel" style="min-width:64px;flex:1 1 64px">${opts.map(function (i) { return `<option value="${i}" ${i === n ? "selected" : ""}>${i} / ${m.n}쪽</option>`; }).join("")}</select><button data-ebn="${n + 1}" ${n >= m.n ? "disabled" : ""}>▶</button><button id="eb-zo">－</button><button id="eb-zi">＋</button><button id="eb-cap" title="화면 캡처 → 필기 노트" style="background:#FFF4EC;border-color:#E95721">📸</button><button class="eb-inkb" id="eb-inkb" title="필기" style="background:#EEF4FF;border-color:#1F5FD6">✏️</button></div>
      <div class="eb-scroll" id="eb-sc"><div class="eb-pg" id="eb-pg" style="width:${z * 100}%"><img id="eb-img" alt="${n}쪽" src="${EB_BASE + id}/i/${n}.webp?v=${m.v || 1}"><div id="eb-ov"></div></div></div>
      <div id="eb-trk" class="eb-trk" style="display:none;margin-top:10px"></div>
      <div id="eb-psbox"></div>
      <div id="eb-qbox"></div>
      <div class="eb-nav"><button class="btn ghost" data-ebn="${n - 1}" ${n <= 1 ? "disabled" : ""}>◀ 이전 쪽</button><button class="btn navy" data-ebn="${n + 1}" ${n >= m.n ? "disabled" : ""}>다음 쪽 ▶</button></div>
      <div style="display:grid;gap:8px;margin-top:8px"><button class="btn ghost" data-go="#/eb/note">📒 필기 노트 (캡처 모음) · 오늘 필기 PDF</button><button class="btn ghost" data-go="#/eb/voc">⭐ 내 단어장 (${ebVoc().length}개) · PDF로 보내기</button><button class="btn ghost" id="eb-pdf" data-ebook="${id}" data-cur="${n}">📄 쪽 골라 PDF로 저장</button><button class="btn ghost" data-go="#/eb${ls("eball") === "1" ? "/all" : ""}">목차로</button></div>
      <audio id="eb-au" preload="none"></audio>`);
    bindCommon();
    if (n < m.n) { var pre = new Image(); pre.src = EB_BASE + id + "/i/" + (n + 1) + ".webp?v=" + (m.v || 1); }
    function goP(p) { if (p >= 1 && p <= m.n) { ebHide(); ebSideClose(); location.replace("#/eb/" + id + "/" + p); } }
    // ‹ 뒤로 = 쪽 넘긴 기록을 되짚지 않고 바로 목차로 (쪽을 넘겨도 한 번에 나가기)
    app.querySelectorAll("[data-back],[data-ebtoc]").forEach(function (b) { if (b.dataset.back != null) b.textContent = "‹ 목차"; b.onclick = function () { ebHide(); ebSideClose(); go(ls("eball") === "1" ? "#/eb/all/" + ser : "#/eb"); }; });
    app.querySelectorAll("[data-ebn]").forEach(function (b) { b.onclick = function () { goP(+b.dataset.ebn); }; });
    // One gesture per page. Only claim a vertical flick that starts at the relevant edge.
    (function () {
      var sw=app.querySelector("#eb-sc"), start=null;
      if(!sw)return;
      function blocked(){return sw.classList.contains("eb-magnified") || EBI.on || (window.visualViewport && window.visualViewport.scale>1.05) || document.querySelector(".mkst .eb-pop,.mkst .eb-side,.mkst .eb-auds,.mkst .ebv-md");}
      function cancel(){start=null;}
      function vertical(a,dy){
        return (z<=1.01 || sw.classList.contains("eb-fitted")) && (sw.classList.contains("eb-fitted") || sw.scrollHeight-sw.clientHeight>4) && Math.abs(sw.scrollTop-a.top)<6 &&
          (dy<0 ? a.bottom<=4 && n<m.n : a.top<=4 && n>1);
      }
      sw.addEventListener("touchstart",function(e){
        cancel();
        if(e.touches.length!==1 || blocked() || e.target.closest("button,a,select,input,textarea,[contenteditable=true]"))return;
        var t=e.touches[0];
        start={id:t.identifier,x:t.clientX,y:t.clientY,time:Date.now(),left:sw.scrollLeft,top:sw.scrollTop,bottom:sw.scrollHeight-sw.clientHeight-sw.scrollTop};
      },{passive:true});
      sw.addEventListener("touchcancel",cancel,{passive:true});
      sw.addEventListener("touchmove",function(e){
        if(!start)return;
        if(e.touches.length!==1||blocked())return cancel();
        var t=e.touches[0],dx=t.clientX-start.x,dy=t.clientY-start.y;
        if(Math.abs(dy)<7||Math.abs(dy)<1.7*Math.abs(dx))return;
        if(!vertical(start,dy)||(!start.locked&&Date.now()-start.time>190))return cancel();
        if(e.cancelable){e.preventDefault();start.locked=true;}
      },{passive:false});
      sw.addEventListener("touchend",function(e){
        var a=start;cancel();
        if(!a||e.touches.length||blocked()||!e.changedTouches.length)return;
        var t=e.changedTouches[0],dx=t.clientX-a.x,dy=t.clientY-a.y,elapsed=Date.now()-a.time;
        if(t.identifier!==a.id||elapsed>700||Math.abs(sw.scrollLeft-a.left)>6)return;
        if(Math.abs(dy)>=68 && Math.abs(dy)>=1.7*Math.abs(dx) && elapsed<=550 && vertical(a,dy)){
          if(e.cancelable)e.preventDefault();
          goP(n+(dy<0?1:-1));return;
        }
        if(a.locked||Math.abs(dx)<70||Math.abs(dx)<Math.abs(dy)*2)return;
        var max=sw.scrollWidth-sw.clientWidth;
        if(dx<0&&(max<=4||a.left>=max-4))goP(n+1);
        else if(dx>0&&a.left<=4&&a.x>28)goP(n-1);
      },{passive:false});
    })();
    app.querySelector("#eb-sel").onchange = function () { goP(+this.value); };
    var pg = app.querySelector("#eb-pg"), sc = app.querySelector("#eb-sc");
    function zoom(d) { var nz = Math.max(1, Math.min(4, z + d)); if (nz === z) return; var cx = (sc.scrollLeft + sc.clientWidth / 2) / pg.offsetWidth, cy = (sc.scrollTop + sc.clientHeight / 2) / pg.offsetHeight; z = nz; ls("ebz2", z); pg.style.width = z * 100 + "%"; zUi(); sc.scrollLeft = cx * pg.offsetWidth - sc.clientWidth / 2; sc.scrollTop = cy * pg.offsetHeight - sc.clientHeight / 2; }
    // 필기 중 두 손가락 확대: 쪽의 (ax,ay) 지점이 화면 (cx,cy)에 오도록 크기·위치를 맞춘다
    EBI.zoom = { get: function () { return z; }, keep: function () { ls("ebz2", z); }, to: function (nz, ax, ay, cx, cy) {
      z = Math.max(1, Math.min(4, nz)); if (z < 1.03) z = 1; pg.style.width = z * 100 + "%"; zUi();
      var b = pg.getBoundingClientRect(), dy = b.top + ay * b.height - cy, t = sc.scrollTop;
      sc.scrollLeft += b.left + ax * b.width - cx; sc.scrollTop += dy; dy -= sc.scrollTop - t; if (Math.abs(dy) >= 1) window.scrollBy(0, dy);
    } };
    // 확대돼 있으면 '맞춤' 버튼을 보인다 (한 번에 화면 폭으로)
    function zUi() {
      var h = sc.parentNode && sc.parentNode.querySelector(".eb-fit-head"), b = h && h.querySelector(".eb-zfit"); if (!h) return;
      if (!b) { b = document.createElement("button"); b.type = "button"; b.className = "eb-zfit"; b.onclick = function () { zoom(1 - z); }; h.insertBefore(b, h.querySelector(".eb-answers-trigger") || h.querySelector("#eb-fit")); }
      b.textContent = "맞춤 " + Math.round(z * 100) + "%"; b.style.display = z > 1 ? "" : "none";
    }
    // 두 손가락으로 쪽 크기 조절 (필기 중에는 필기 쪽 코드가, 전체화면은 MKFitSheet가 처리)
    (function () {
      var g = null, raf = 0;
      function two(t) { return { x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2, d: Math.max(1, Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY)) }; }
      function put() { raf = 0; if (g && g.m) EBI.zoom.to(g.z * g.m.d / g.d, g.ax, g.ay, g.m.x, g.m.y); }
      function end() { if (!g) return; if (raf) { cancelAnimationFrame(raf); put(); } g = null; EBI.zoom.keep(); }
      sc.addEventListener("touchstart", function (e) {
        if (EBI.on || sc.classList.contains("eb-fitted") || e.touches.length !== 2 || (window.visualViewport && window.visualViewport.scale > 1.05)) { end(); return; }
        if (e.cancelable) e.preventDefault();
        var m = two(e.touches), b = pg.getBoundingClientRect(); g = { z: z, d: m.d, ax: (m.x - b.left) / b.width, ay: (m.y - b.top) / b.height };
      }, { passive: false });
      sc.addEventListener("touchmove", function (e) { if (!g || e.touches.length < 2) return; if (e.cancelable) e.preventDefault(); g.m = two(e.touches); if (!raf) raf = requestAnimationFrame(put); }, { passive: false });
      sc.addEventListener("touchend", function (e) { if (e.touches.length < 2) end(); }); sc.addEventListener("touchcancel", end);
    })();
    app.querySelector("#eb-zo").onclick = function () { zoom(-0.5); };
    app.querySelector("#eb-zi").onclick = function () { zoom(0.5); };
    app.querySelector("#eb-cap").onclick = function () { ebCapture(bk, n, sc, pg); };
    ebCamFloat(function () { ebCapture(bk, n, sc, pg); });
    ebInk(id, n, sc, pg); app.querySelector("#eb-inkb").onclick = function () { ebInkToggle(); };
    requestAnimationFrame(function(){
      if(sc.isConnected)window.MKFitSheet(sc,pg,n,m,goP,function(){if(EBI.on)ebInkToggle(false);ebHide();ebSideClose();});
      if(sc.isConnected)zUi();
    });
    EB.cur = { nm: bk.nm, n: n, id: id };
    ebPage(id, n).then(function (d) { if(!sc.isConnected)return; ebDraw(m, d); ebPs(d); ebQuiz(id, n, d); ebAudFloat(); ebvShortcuts(id,n,d,m); });
  }).catch(function () { render(topbar("교재 전자책") + '<div class="empty">전자책을 불러오지 못했어요. 새로고침해 주세요.</div>'); bindCommon(); });
}
var EBP = { stop: 0, cur: null };
// 쪽 골라 PDF로 저장 (당일 수업 필기 쪽) — 쪽 그림을 그대로 A4 가로 PDF로
function ebPages(txt, max) {
  var out = [];
  String(txt || "").replace(/[~–—]/g, "-").split(/[,\s/]+/).forEach(function (p) {
    var m = p.match(/^(\d+)(?:-(\d+))?$/); if (!m) return;
    var a = +m[1], b = m[2] ? +m[2] : a; if (a > b) { var t = a; a = b; b = t; }
    for (var i = a; i <= b && out.length < 120; i++) if (i >= 1 && i <= max && out.indexOf(i) < 0) out.push(i);
  });
  return out;
}
function ebLoadJsPDF() {
  if (window.jspdf) return Promise.resolve(window.jspdf.jsPDF);
  return new Promise(function (res, rej) { var sc = document.createElement("script"); sc.src = "https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"; sc.onload = function () { res(window.jspdf.jsPDF); }; sc.onerror = rej; document.head.appendChild(sc); });
}
function ebImgJpeg(url) {
  return new Promise(function (res, rej) {
    var im = new Image(); im.crossOrigin = "anonymous";
    im.onload = function () { var c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; var x = c.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0); res({ d: c.toDataURL("image/jpeg", 0.85), w: c.width, h: c.height }); };
    im.onerror = rej; im.src = url;
  });
}
function ebPdfDialog(id, cur) {
  ebMeta(id).then(function (m) {
    var bk = null; Object.keys(EB_BOOKS).forEach(function (k) { EB_BOOKS[k].forEach(function (b) { if (b.id === id) bk = b; }); });
    var last = ls("ebpdf:" + id) || (cur ? String(cur) : "");
    var box = document.createElement("div"); box.className = "eb-pop"; box.style.bottom = "auto"; box.style.top = "18%";
    box.innerHTML = `<button class="x" aria-label="닫기">×</button><div style="font-size:18px;font-weight:900;margin-bottom:6px">📄 쪽 골라 PDF로 저장</div>
      <p class="eb-tip" style="margin:0 0 8px">${esc(bk ? bk.nm : "")} · 1~${m.n}쪽. 쪽 번호를 적어 주세요.<br>예) <b>32-35, 71, 88</b></p>
      <input class="in" id="eb-pdfin" inputmode="text" value="${esc(last)}" placeholder="예: 32-35, 71" style="margin:0 0 10px">
      <div id="eb-pdfmsg" class="eb-tip" style="min-height:20px"></div>
      <div class="pl"><button id="eb-pdfgo">PDF 만들기</button><button class="g" id="eb-pdfx">닫기</button></div>`;
    app.appendChild(box);
    var inp = box.querySelector("#eb-pdfin"), msg = box.querySelector("#eb-pdfmsg");
    box.querySelector(".x").onclick = box.querySelector("#eb-pdfx").onclick = function () { box.remove(); };
    box.querySelector("#eb-pdfgo").onclick = function () {
      var P = ebPages(inp.value, m.n);
      if (!P.length) { msg.textContent = "쪽 번호를 확인해 주세요. 예) 32-35, 71"; return; }
      ls("ebpdf:" + id, inp.value);
      var btn = this; btn.disabled = true; msg.textContent = "PDF 만드는 중… 0 / " + P.length + "쪽";
      ebLoadJsPDF().then(function (jsPDF) {
        var doc = null, i = 0;
        function nx() {
          if (i >= P.length) {
            var nm = (bk ? bk.nm : "교재") + "_" + inp.value.replace(/[^0-9,\-]+/g, "").replace(/,/g, "_") + "쪽.pdf";
            doc.save(nm); msg.textContent = "✓ " + P.length + "쪽 PDF를 저장했어요. (다운로드 폴더 확인)"; btn.disabled = false; return;
          }
          var p = P[i++];
          return ebImgJpeg(EB_BASE + id + "/i/" + p + ".webp?v=" + (m.v || 1)).then(function (im) {
            var o = im.w >= im.h ? "l" : "p";
            if (!doc) doc = new jsPDF({ orientation: o, unit: "mm", format: "a4", compress: true }); else doc.addPage("a4", o);
            var W = o === "l" ? 297 : 210, H = o === "l" ? 210 : 297, r = Math.min(W / im.w, H / im.h), w = im.w * r, h = im.h * r;
            doc.addImage(im.d, "JPEG", (W - w) / 2, (H - h) / 2, w, h, undefined, "FAST");
            msg.textContent = "PDF 만드는 중… " + i + " / " + P.length + "쪽"; return nx();
          });
        }
        return nx();
      }).catch(function () { msg.textContent = "PDF를 만들지 못했어요. 잠시 뒤 다시 눌러 주세요."; btn.disabled = false; });
    };
  });
}
document.addEventListener("click", function (e) { var b = e.target.closest && e.target.closest("#eb-pdf"); if (b) ebPdfDialog(b.dataset.ebook, +b.dataset.cur || 0); });
function ebAudio() { return app.querySelector("#eb-au"); }
function ebSrc(m, s) { return /^https?:/.test(s) ? s : (m.au || {})[s] || s; }
function ebPlay(m, a, onEnd) {
  var au = ebAudio(); if (!au || !a) return;
  stopPlay();
  var src = ebSrc(m, a[0]), st = +a[1] || 0, en = +a[2] || 0, run = ++EBP.stop;
  var mid = +a[3] || 0, rev = mid > st && /^문제/.test(a[4] || "");   // 원본은 문제가 먼저 녹음된 묶음: 지문 → 문제 순서로 들려준다 (2026-12-27)
  var SG = window.MKST_EBSEG = [src, st, en, mid, a[4] || "", 0]; if (rev) st = mid;   // 음파 창: 지금 트는 구간만 보여 주기
  // 파일 앞부분이 잠깐 들렸다 끊기지 않게: 시작 위치로 옮길 때까지 소리를 끄고, 옮긴 뒤 켠다 (2026-12-27)
  function on() { au.muted = false; var p = au.play(); if (p && p.catch) p.catch(function () { }); }
  function seekPlay() { au.pause(); var tries = 0; au.onseeked = function () { if (run !== EBP.stop) return; if (Math.abs(au.currentTime - st) > 0.25 && tries++ < 3) { try { au.currentTime = st; } catch (e) { } return; } au.onseeked = null; on(); }; try { au.currentTime = st; } catch (e) { } if (Math.abs(au.currentTime - st) < 0.05 && au.readyState >= 2) { au.onseeked = null; on(); } }
  au.ontimeupdate = function () { if (run !== EBP.stop || au.seeking) return;
    if (rev && SG[5] === 1) { if (au.currentTime >= mid - 0.06) { au.pause(); if (onEnd) onEnd(); } return; }
    if (en && au.currentTime >= en) { au.pause(); if (rev) { SG[5] = 1; setTimeout(function () { if (run !== EBP.stop || SG[5] !== 1) return; try { au.currentTime = SG[1]; } catch (e) { } on(); }, 500); return; } if (onEnd) onEnd(); } };
  au.onended = function () { if (run === EBP.stop && onEnd) onEnd(); };
  if (au.dataset.src !== src) { au.dataset.src = src; au.src = src; au.preload = "auto"; au.onloadedmetadata = function () { au.onloadedmetadata = null; if (run !== EBP.stop) return; if (st < 0.05) { on(); return; } seekPlay(); }; au.muted = st >= 0.05; au.load(); var p = au.play(); if (p && p.catch) p.catch(function () { }); }
  else seekPlay();
}
// 문장을 누르면 그 문항(질문·정답 등) 원음을 한 번씩만 순서대로 — 같은 구간은 다시 틀지 않는다(반복 없음)
function ebGrp(d, i) { var A = d.a || [], g = d.aq && d.aq[i]; return (g && g.length ? g : [i]).map(function (j) { return A[j]; }).filter(Boolean); }
function ebSeq(m, L, onEnd) {
  var i = 0, tok;
  window.MKST_EBPAIR = L.length === 2 && L[0] && L[1] ? [[ebSrc(m, L[0][0]), L[0][1], L[0][2]], [ebSrc(m, L[1][0]), L[1][1], L[1][2]]] : null;
  (function nx() { if (i >= L.length) { if (onEnd) onEnd(); return; } var a = L[i++]; ebPlay(m, a, function () { var t = EBP.stop; setTimeout(function () { if (t === EBP.stop) nx(); }, 450); }); tok = EBP.stop; })();
}
function ebSideClose() { var x = document.querySelector(".mkst .eb-side"); if (x) x.remove(); var r = document.querySelector(".mkst"); if (r) r.classList.remove("eb-sideon"); }
window.addEventListener("hashchange", function () { if (!/^#\/eb\//.test(location.hash)) ebSideClose(); });
function ebFmt(t) {
  return esc(t || "").replace(/^(▶ [^\n]+)$/gm, '<span class="sh">$1</span>').replace(/^(■ [^\n]+)$/gm, '<span class="sh" style="margin-top:0;font-size:16px;color:#172844">$1</span>').replace(/^(\d{3}번 · [^\n]+)$/gm, '<span class="qh">$1</span>').replace(/^(\[지문 \d\])/gm, '<b style="color:#5B2A86">$1</b>').replace(/^(정답 근거|오답 분석|의식의 흐름|보기 정리|암기|해석|어휘|이렇게 본다|정답 포인트)(?=\s|$)/gm, '<b style="color:#172844">$1</b>').replace(/^(정답 \([A-D]\))/gm, '<b style="color:#1E8E5A">$1</b>').replace(/\n{2,}/g, "\n").replace(/<\/span>\n/g, "</span>").replace(/\n(<span class="(?:sh|qh)")/g, "$1");
}
// 지문마다 해석 · 지문 분석 (옆에 펼침)
function ebPs(d) {
  var box = app.querySelector("#eb-psbox"), P = d.ps || []; ebSideClose(); if (!box || !P.length) return;
  box.innerHTML = `<div class="card eb-ps"><h3>📖 지문 해석 · 🔍 지문 분석</h3><p class="eb-tip" style="margin:0 0 4px">버튼을 누르면 옆에 펼쳐져요. 교재를 보면서 같이 읽으세요.</p>` +
    P.map(function (p, i) { return `<div class="eb-pr"><span class="no">${esc(p.h)}</span>${p.tr ? `<button data-pst="${i}" data-k="tr">📖 해석</button>` : ""}${p.an ? `<button class="an" data-pst="${i}" data-k="an">🔍 지문 분석</button>` : ""}</div>`; }).join("") + `</div>`;
  function open(i, k) {
    ebSideClose(); ebHide();
    var p = P[i], sd = document.createElement("div"); sd.className = "eb-side";
    sd.innerHTML = `<div class="hd"><b>${esc(p.h)}</b>${p.tr ? `<button data-sk="tr" class="${k === "tr" ? "on" : ""}">해석</button>` : ""}${p.an ? `<button data-sk="an" class="${k === "an" ? "on" : ""}">분석</button>` : ""}<button data-sx="1" aria-label="닫기">✕</button></div><div class="bd">${ebFmt(k === "tr" ? p.tr : p.an)}</div>`;
    var root = document.querySelector(".mkst") || document.body; root.appendChild(sd); root.classList.add("eb-sideon");
    sd.querySelector("[data-sx]").onclick = ebSideClose;
    sd.querySelectorAll("[data-sk]").forEach(function (b) { b.onclick = function () { open(i, b.dataset.sk); }; });
  }
  box.querySelectorAll("[data-pst]").forEach(function (b) { b.onclick = function () { open(+b.dataset.pst, b.dataset.k); }; });
}
// 화면을 두 손가락으로 확대해도 📸 버튼이 보이는 화면 왼쪽 아래에 따라옴
function ebCamFloat(fn) {
  var old = document.querySelector(".mkst .eb-camf"); if (old) old.remove();
  var b = document.createElement("button"); b.className = "eb-camf"; b.innerHTML = "📸<small>캡처</small>"; b.onclick = fn;
  (document.querySelector(".mkst") || document.body).appendChild(b);
  var old2 = document.querySelector(".mkst .eb-inkf"); if (old2) old2.remove();
  var bi = document.createElement("button"); bi.className = "eb-inkf eb-inkb"; bi.innerHTML = "✏️<small>필기</small>"; bi.onclick = function () { ebInkToggle(); };
  (document.querySelector(".mkst") || document.body).appendChild(bi); ebFollow(bi, 158, 96);
  var V = window.visualViewport;
  function place() {
    if (!b.isConnected || !ebOnPg()) { b.remove(); if (V) { V.removeEventListener("resize", place); V.removeEventListener("scroll", place); } return; }
    var sc = V ? V.scale || 1 : 1;
    if (sc <= 1.01) { b.style.transform = ""; b.style.left = ""; b.style.top = ""; b.style.bottom = ""; return; }
    b.style.left = "0"; b.style.top = "0"; b.style.bottom = "auto"; b.style.transformOrigin = "0 0";
    var x = V.offsetLeft + 14 / sc, y = V.offsetTop + V.height - (b.offsetHeight + 96) / sc;
    b.style.transform = "translate(" + x + "px," + y + "px) scale(" + 1 / sc + ")";
  }
  if (V) { V.addEventListener("resize", place); V.addEventListener("scroll", place); }
  window.addEventListener("hashchange", function h() { if (!ebOnPg()) { b.remove(); window.removeEventListener("hashchange", h); } });
  place();
}
// 📸 캡처 버튼 옆 🎧 음원 버튼: 누르면 이 쪽 음원 목록(전체 듣기·문제 골라 듣기·받기)이 아래에서 올라옴 — 확대해도 따라옴
function ebFollow(el, left, bottom) {
  var V = window.visualViewport;
  function place() {
    if (!el.isConnected || !ebOnPg()) { el.remove(); if (V) { V.removeEventListener("resize", place); V.removeEventListener("scroll", place); } return; }
    var sc = V ? V.scale || 1 : 1;
    if (sc <= 1.01) { el.style.transform = ""; el.style.left = ""; el.style.top = ""; el.style.bottom = ""; return; }
    el.style.left = "0"; el.style.top = "0"; el.style.bottom = "auto"; el.style.transformOrigin = "0 0";
    el.style.transform = "translate(" + (V.offsetLeft + (left === 86 || left === 158 || left === 230 ? 14 + (left === 86 ? 1 : left === 158 ? 2 : 3) * (el.offsetWidth + 10) : left) / sc) + "px," + (V.offsetTop + V.height - (el.offsetHeight + bottom) / sc) + "px) scale(" + 1 / sc + ")";
  }
  if (V) { V.addEventListener("resize", place); V.addEventListener("scroll", place); }
  window.addEventListener("hashchange", function h() { if (!ebOnPg()) { el.remove(); window.removeEventListener("hashchange", h); } });
  place(); return place;
}
function ebAudFloat() {
  document.querySelectorAll(".mkst .eb-audf,.mkst .eb-auds").forEach(function (x) { x.remove(); });
  var tk = app.querySelector("#eb-trk"); if (!tk || tk.style.display === "none" || !tk.querySelector("button")) return;
  var host = document.querySelector(".mkst") || document.body;
  var b = document.createElement("button"); b.className = "eb-audf"; b.innerHTML = "🎧<small>음원</small>"; host.appendChild(b);
  ebFollow(b, 86, 96);
  b.onclick = function () {
    var old = document.querySelector(".mkst .eb-auds"); if (old) { old.remove(); b.classList.remove("on"); return; }
    b.classList.add("on");
    var sh = document.createElement("div"); sh.className = "eb-auds"; host.appendChild(sh);
    var src = [].slice.call(tk.querySelectorAll("button")).filter(function (x) { return x.id !== "eb-tog"; });
    function draw() {
      sh.innerHTML = '<div class="eb-audh"><b>🎧 이 쪽 음원</b><button class="x">✕</button></div><div class="eb-audt">' +
        src.filter(function (x) { return !x.dataset.tk; }).map(function (x, k) { return '<button data-sk="' + src.indexOf(x) + '"' + (x.classList.contains("on") ? ' class="on"' : "") + ">" + esc(x.textContent) + "</button>"; }).join("") + "</div>" +
        (src.some(function (x) { return x.dataset.tk; }) ? '<div class="eb-audl">' + src.filter(function (x) { return x.dataset.tk; }).map(function (x) { return '<button data-sk="' + src.indexOf(x) + '"' + (x.classList.contains("on") ? ' class="on"' : "") + ">" + esc(x.textContent) + "</button>"; }).join("") + "</div>" : "");
      sh.querySelector(".x").onclick = function () { sh.remove(); b.classList.remove("on"); };
      sh.querySelectorAll("[data-sk]").forEach(function (x) { x.onclick = function () { src[+x.dataset.sk].click(); setTimeout(draw, 60); }; });
    }
    draw();
    var mo = new MutationObserver(function () { if (!sh.isConnected) { mo.disconnect(); return; } clearTimeout(sh._t); sh._t = setTimeout(draw, 50); });
    mo.observe(tk, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ["class"] });
    ebFollow(sh, 0, 0);
  };
}
// ✏️ 전자책 필기: 볼펜·연필·형광펜·지우개·줄자(곧은 줄)·글자 입력 — 쪽마다 이 기기에 저장, 애플펜슬이면 손가락은 화면 넘기기
var EBI = { on: false, tool: "pen", c: { pen: "#1F2A44", pencil: "#4A4A4A", hl: "#FFE14D", text: "#E0322B" }, w: { pen: 1, pencil: 1, hl: 1, text: 1 }, ruler: false, S: [], key: "", hist: [], pen: false, hand: ls("ebhand") === "1" };
// 필기 중 손가락 = 스크롤 (✋ 버튼, 또는 펜을 한 번이라도 쓴 기기). 스크롤은 브라우저가 직접 처리해 부드럽게
function ebInkFinger() { return EBI.hand || EBI.pen; }
function ebInkHand() { var c = document.querySelector(".mkst #eb-ink"); if (c) c.classList.toggle("hand", ebInkFinger()); }
var EBI_W = { pen: [0.0016, 0.0026, 0.004], pencil: [0.0014, 0.0022, 0.0034], hl: [0.012, 0.018, 0.026], text: [0.014, 0.019, 0.026], er: 0.014 };
function ebInkDB() { return new Promise(function (res, rej) { try { var q = indexedDB.open("mkst-ebink", 1); q.onupgradeneeded = function () { q.result.createObjectStore("p"); }; q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); }; } catch (e) { rej(e); } }); }
function ebInkGet(k) { return ebInkDB().then(function (db) { return new Promise(function (res) { var r = db.transaction("p").objectStore("p").get(k); r.onsuccess = function () { res(r.result || []); }; r.onerror = function () { res([]); }; }); }).catch(function () { try { return JSON.parse(localStorage.getItem("ebink:" + k) || "[]"); } catch (e) { return []; } }); }
function ebInkPut(k, v) { return ebInkDB().then(function (db) { return new Promise(function (res) { var tx = db.transaction("p", "readwrite"); if (v.length) tx.objectStore("p").put(v, k); else tx.objectStore("p").delete(k); tx.oncomplete = res; tx.onerror = res; }); }).catch(function () { try { localStorage.setItem("ebink:" + k, JSON.stringify(v)); } catch (e) { } }); }
function ebInkPaint(cv, S, cur) {
  var x = cv.getContext("2d"), W = cv.width, H = cv.height; x.clearRect(0, 0, W, H);
  (cur ? S.concat([cur]) : S).forEach(function (s) {
    if (s.t === "text") { x.globalAlpha = 1; x.fillStyle = s.c; x.font = "700 " + Math.round(s.s * W) + "px 'Pretendard','Apple SD Gothic Neo',sans-serif"; x.textBaseline = "top"; String(s.txt).split("\n").forEach(function (l, i) { x.fillText(l, s.x * W, s.y * H + i * s.s * W * 1.25); }); return; }
    var p = s.p; if (!p || !p.length) return;
    x.strokeStyle = s.c; x.lineCap = s.t === "hl" ? "butt" : "round"; x.lineJoin = "round"; x.lineWidth = Math.max(1, s.w * W);
    x.globalAlpha = s.t === "hl" ? 0.38 : s.t === "pencil" ? 0.72 : 1;
    x.beginPath(); x.moveTo(p[0][0] * W, p[0][1] * H);
    if (p.length === 1) x.lineTo(p[0][0] * W + 0.1, p[0][1] * H);
    for (var i = 1; i < p.length - 1; i++) { var mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2; x.quadraticCurveTo(p[i][0] * W, p[i][1] * H, mx * W, my * H); }
    if (p.length > 1) x.lineTo(p[p.length - 1][0] * W, p[p.length - 1][1] * H);
    x.stroke();
    if (s.t === "pencil") { x.globalAlpha = 0.25; x.lineWidth = Math.max(1, s.w * W * 0.5); x.save(); x.translate(0.6, 0.5); x.stroke(); x.restore(); }
  });
  x.globalAlpha = 1;
}
function ebInk(bid, n, sc, pg) {
  EBI.on = false; EBI.key = bid + ":" + n; EBI.S = []; EBI.hist = [];
  var cv = document.createElement("canvas"); cv.id = "eb-ink"; cv.className = "eb-ink"; pg.appendChild(cv);
  var key = EBI.key, cur = null, raf = 0, T = new Map(), multi = false, g = null, graf = 0, pid = null, t0 = 0, txt = null;
  function size() { if (g) return; var d = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(14e6 / Math.max(1, pg.offsetWidth * pg.offsetHeight))), w = Math.round(pg.offsetWidth * d), h = Math.round(pg.offsetHeight * d); if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; paint(); } }
  function paint() { ebInkPaint(cv, EBI.S, cur); }
  function save() { if (key === EBI.key) ebInkPut(key, EBI.S); }
  if (window.ResizeObserver) new ResizeObserver(size).observe(pg); var im = app.querySelector("#eb-img"); if (im) im.addEventListener("load", size); size();
  ebInkGet(key).then(function (v) { if (key !== EBI.key) return; EBI.S = v || []; size(); paint(); });
  function pt(e) { var r = cv.getBoundingClientRect(); return [Math.round((e.clientX - r.left) / r.width * 10000) / 10000, Math.round((e.clientY - r.top) / r.height * 10000) / 10000]; }
  function snap(a, b) { var r = cv.getBoundingClientRect(), dx = (b[0] - a[0]) * r.width, dy = (b[1] - a[1]) * r.height, ang = Math.abs(Math.atan2(dy, dx) * 180 / Math.PI); if (ang < 6 || ang > 174) return [b[0], a[1]]; if (Math.abs(ang - 90) < 6) return [a[0], b[1]]; return b; }
  function erase(p) { var r = cv.getBoundingClientRect(), rad = EBI_W.er * r.width, hit = false; EBI.S = EBI.S.filter(function (s) { var near = s.t === "text" ? (p[0] >= s.x - 0.005 && p[0] <= s.x + s.s * String(s.txt).length * 0.9 && p[1] >= s.y - 0.005 && p[1] <= s.y + s.s * r.width / r.height * 1.3 * String(s.txt).split("\n").length) : s.p.some(function (q) { return Math.hypot((q[0] - p[0]) * r.width, (q[1] - p[1]) * r.height) < rad + s.w * r.width / 2; }); if (near) hit = true; return !near; }); if (hit) paint(); return hit; }
  function textAt(p, old) {
    var r = cv.getBoundingClientRect(), ta = document.createElement("textarea"), s = old ? old.s : EBI_W.text[EBI.w.text], c = old ? old.c : EBI.c.text;
    ta.className = "eb-inkt"; ta.value = old ? old.txt : ""; ta.style.left = p[0] * 100 + "%"; ta.style.top = p[1] * 100 + "%"; ta.style.fontSize = s * pg.offsetWidth + "px"; ta.style.color = c; ta.rows = Math.max(1, (ta.value.match(/\n/g) || []).length + 1);
    pg.appendChild(ta); setTimeout(function () { ta.focus(); }, 30);
    ta.oninput = function () { ta.rows = Math.max(1, (ta.value.match(/\n/g) || []).length + 1); };
    ta.onblur = function () { var v = ta.value.replace(/\s+$/, ""); ta.remove(); if (v) { EBI.hist.push(EBI.S.slice()); EBI.S.push({ t: "text", c: c, s: s, x: p[0], y: p[1], txt: v }); } paint(); save(); };
  }
  var sx = 0, sy = 0, scrolling = false, holdT = 0;
  // 두 손가락 = 확대·이동. 둘째 손가락이 닿으면 그리던 줄은 버리고, 손을 다 뗄 때까지 필기하지 않는다.
  function drop() { clearTimeout(holdT); txt = null; tap = hold = null; scrolling = false; pid = null; if (!cur) return; if (cur.er) EBI.S = EBI.hist.pop() || EBI.S; cur = null; paint(); }
  function two() { var a = Array.from(T.values()), p = a[0], q = a[1]; return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2, d: Math.max(1, Math.hypot(p.x - q.x, p.y - q.y)) }; }
  function native() { return cv.classList.contains("nz"); }
  function pinch() { graf = 0; if (!g || T.size < 2) return; var m = two(); EBI.zoom.to(g.z * m.d / g.d, g.ax, g.ay, m.x, m.y); }
  function pinchEnd() { if (!g) return; if (graf) { cancelAnimationFrame(graf); graf = 0; } g = null; EBI.zoom.keep(); size(); }
  sc.addEventListener("pointerdown", function (e) {
    if (!EBI.on || e.pointerType !== "touch" || cur && cur.pen || e.target.closest("button,a,select,.eb-fit-nav,.eb-fx,.eb-fxd,.eb-inkt")) return;
    if (e.isPrimary) { T.clear(); multi = false; pinchEnd(); }
    if (T.size >= 2) return;
    T.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (T.size < 2) return;
    if (cur && Date.now() - t0 > 700 && (cur.er || cur.p.length > 8)) up(); else drop();
    multi = true;
    if (sc.classList.contains("eb-fitted") || native() || !EBI.zoom) return;   // 전체화면은 MKFitSheet, 브라우저 확대 상태는 브라우저가 처리
    var m = two(), b = pg.getBoundingClientRect(); g = { z: EBI.zoom.get(), d: m.d, ax: (m.x - b.left) / b.width, ay: (m.y - b.top) / b.height };
  }, true);
  sc.addEventListener("pointermove", function (e) { var t = T.get(e.pointerId); if (!t) return; t.x = e.clientX; t.y = e.clientY; if (g && !graf) graf = requestAnimationFrame(pinch); }, true);
  function lift(e) { if (!T.has(e.pointerId)) return; if (g && T.size === 2) { pinch(); } T.delete(e.pointerId); if (T.size < 2) pinchEnd(); }
  sc.addEventListener("pointerup", lift, true); sc.addEventListener("pointercancel", lift, true);
  sc.addEventListener("touchmove", function (e) { if (EBI.on && !native() && e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });
  // 필기 중에도 정답 선택지는 눌린다: 톡 누르면 답 고르기, 그 위로 그으면 필기 (2026-12-22)
  var tap = null, hold = null, penDn = false;
  sc.addEventListener("touchstart", function (e) { if (EBI.on && penDn && e.cancelable) e.preventDefault(); }, { passive: false });   // 펜으로 쓰는 동안은 화면이 밀리지 않게
  ["pointerup", "pointercancel"].forEach(function (t) { cv.addEventListener(t, function (e) { if (e.pointerType === "pen") penDn = false; }); });
  function omrAt(x, y) {
    var best = null, bd = 1e9;
    pg.querySelectorAll(".eb-qo button,.eb-qc").forEach(function (b) {
      var q = b.getBoundingClientRect(); if (!q.width || x < q.left - 4 || x > q.right + 4 || y < q.top - 5 || y > q.bottom + 5) return;
      var d = Math.hypot(x - (q.left + q.right) / 2, y - (q.top + q.bottom) / 2); if (d < bd) { bd = d; best = b; }
    }); return best;
  }
  function tapUp(e) {
    var t = tap; tap = null;
    if (!t || t.id !== e.pointerId || (e.pointerType === "touch" && multi) || Date.now() - t.t > 600 || !t.b.isConnected) return false;
    drop(); t.b.click(); return true;
  }
  cv.addEventListener("pointerdown", function (e) {
    if (!EBI.on) return; tap = null;
    if (e.pointerType === "touch" && (multi || pid !== null && cur && cur.pen)) return;
    if (e.pointerType === "pen") { EBI.pen = penDn = true; ebInkHand(); if (cur || scrolling || txt) drop(); }
    var pan = e.pointerType === "touch" && ebInkFinger(); cv.classList.toggle("pan", pan); pid = e.pointerId; t0 = Date.now(); hold = null;
    var ob = omrAt(e.clientX, e.clientY); if (ob) tap = { id: e.pointerId, x: e.clientX, y: e.clientY, t: t0, b: ob };
    if (pan) return;   // 손가락 스크롤 (선택지 톡 누르기만 받음)
    e.preventDefault(); cv.setPointerCapture(e.pointerId); var p = pt(e);
    if (tap) { hold = [e, p]; return; }   // 선택지 위: 움직이기 시작해야 필기로 본다
    if (EBI.tool === "text" && e.pointerType === "touch") { txt = p; return; }   // 손가락은 뗄 때 글자칸을 연다 (두 손가락 확대와 구분)
    begin(e, p);
  });
  function begin(e, p) {
    if (EBI.tool === "er") { EBI.hist.push(EBI.S.slice()); cur = { er: 1, pen: e.pointerType === "pen" }; erase(p); return; }
    if (EBI.tool === "text") {
      var r = cv.getBoundingClientRect(), hitT = EBI.S.filter(function (s) { return s.t === "text" && p[0] >= s.x - 0.01 && p[0] <= s.x + s.s * String(s.txt).length * 0.9 && p[1] >= s.y - 0.01 && p[1] <= s.y + s.s * r.width / r.height * 1.3 * String(s.txt).split("\n").length; })[0];
      if (hitT) { EBI.hist.push(EBI.S.slice()); EBI.S.splice(EBI.S.indexOf(hitT), 1); paint(); textAt([hitT.x, hitT.y], hitT); } else textAt(p); return;
    }
    cur = { t: EBI.tool, c: EBI.c[EBI.tool], w: EBI_W[EBI.tool][EBI.w[EBI.tool]] * (e.pointerType === "pen" && e.pressure && EBI.tool !== "hl" ? 0.7 + e.pressure * 0.6 : 1), p: [p] };
    if (EBI.ruler || EBI.tool === "hl" && EBI.ruler) cur.r = 1;
    if (e.pointerType === "pen") Object.defineProperty(cur, "pen", { value: true });   // 저장되지 않는 표시
    if (e.pointerType !== "touch") paint();   // 손가락은 움직이기 시작할 때부터 그린다
  }
  cv.addEventListener("pointermove", function (e) {
    if (e.pointerId !== pid) return;
    if (tap && Math.hypot(e.clientX - tap.x, e.clientY - tap.y) > 6) { tap = null; if (hold && EBI.tool !== "text") begin(hold[0], hold[1]); hold = null; }
    if (tap) return;
    if (!cur) return; e.preventDefault();
    if (cur.er) { erase(pt(e)); return; }
    var ev = e.getCoalescedEvents ? e.getCoalescedEvents() : [e]; if (!ev.length) ev = [e];
    clearTimeout(holdT); var lastE = pt(ev[ev.length - 1]);
    if (!cur.r && cur.p.length > 4) holdT = setTimeout(function () { if (cur && !cur.er && cur.p && cur.p.length > 2) { cur.r = 1; cur.p = [cur.p[0], snap(cur.p[0], lastE)]; paint(); } }, 550);   // 그리다 멈추고 꾹 누르면 곧은 줄
    if (cur.r) cur.p = [cur.p[0], snap(cur.p[0], lastE)];
    else ev.forEach(function (q) { var p = pt(q), l = cur.p[cur.p.length - 1]; if (Math.abs(p[0] - l[0]) + Math.abs(p[1] - l[1]) > 0.0008) cur.p.push(p); });
    if (!raf) raf = requestAnimationFrame(function () { raf = 0; paint(); });
  });
  function straight(c) {
    var p = c.p; if (!p || p.length < 3 || c.r) return;
    var r = cv.getBoundingClientRect(), a = p[0], z = p[p.length - 1], dx = (z[0] - a[0]) * r.width, dy = (z[1] - a[1]) * r.height, L = Math.hypot(dx, dy);
    if (L < 24) return;
    var dev = 0; p.forEach(function (q) { var d = Math.abs(((q[0] - a[0]) * r.width) * dy - ((q[1] - a[1]) * r.height) * dx) / L; if (d > dev) dev = d; });
    if (dev < Math.max(3, L * 0.045)) c.p = [a, snap(a, z)];
  }
  function up() { clearTimeout(holdT); if (scrolling) { scrolling = false; return; } if (!cur) return; if (cur.er) { cur = null; save(); return; } straight(cur); EBI.hist.push(EBI.S.slice()); EBI.S.push(cur); cur = null; paint(); save(); }
  cv.addEventListener("pointerup", function (e) {
    if (e.pointerId !== pid) return; if (tapUp(e)) return; hold = null; pid = null;
    if (txt) { var p = txt; txt = null; begin(e, p); return; }
    up();
  });
  cv.addEventListener("pointercancel", function (e) { if (e.pointerId !== pid) return; if (e.pointerType === "touch") drop(); else { pid = null; up(); } });
  EBI.paint = paint; EBI.save = save; EBI.cv = cv;
}
// 브라우저 자체 확대가 걸린 채 필기를 켰으면 두 손가락은 브라우저에 맡긴다
function ebInkNz() { var c = document.querySelector(".mkst .eb-ink"), V = window.visualViewport; if (c) c.classList.toggle("nz", !!V && V.scale > 1.05); }
if (window.visualViewport) window.visualViewport.addEventListener("resize", ebInkNz);
function ebInkToggle(on) {
  EBI.on = on === undefined ? !EBI.on : on;
  var cv = app.querySelector("#eb-ink"), host = document.querySelector(".mkst") || document.body;
  if (cv) { cv.classList.toggle("on", EBI.on); ebInkNz(); ebInkHand(); }
  host.classList.toggle("eb-inking", EBI.on);
  app.querySelectorAll(".eb-inkb").forEach(function (b) { b.classList.toggle("on", EBI.on); });
  var old = document.querySelector(".mkst .eb-inkbar"); if (old) old.remove();
  if (!EBI.on) { app.querySelectorAll(".eb-inkt").forEach(function (t) { t.blur(); }); return; }
  ebHide(); var bar = document.createElement("div"); bar.className = "eb-inkbar"; host.appendChild(bar);
  var COL = { pen: ["#1F2A44", "#E0322B", "#1F5FD6", "#0E9F6E"], pencil: ["#4A4A4A", "#E0322B", "#1F5FD6", "#8A5A2B"], hl: ["#FFE14D", "#8BE38B", "#FF9AD5", "#7FD3FF"], text: ["#E0322B", "#1F2A44", "#1F5FD6", "#0E9F6E"] };
  function hand(v) { EBI.hand = v; ls("ebhand", v ? "1" : "0"); ebInkHand(); draw(); }
  function draw() {
    var t = EBI.tool, cols = COL[t] || [];
    bar.innerHTML = '<div class="r1"><button data-ih class="' + (EBI.hand ? "on" : "") + '"><svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="flex:none"><path d="M8 12V5.500a1.500 1.500 0 0 1 3 0V11M11 10.500V4a1.500 1.500 0 0 1 3 0v6.500M14 11V5.500a1.500 1.500 0 0 1 3 0V13M17 9.500a1.500 1.500 0 0 1 3 0V15a6.500 6.500 0 0 1-6.500 6.500h-1.200a6 6 0 0 1-4.600-2.200L4.300 15a1.600 1.600 0 0 1 2.400-2.100L8 14.300"/></svg><small>손가락 스크롤</small></button>' + [["pen", "🖊️", "볼펜"], ["pencil", "✏️", "연필"], ["hl", "🖍️", "형광펜"], ["er", "🧽", "지우개"], ["text", "🔤", "글자"]].map(function (a) { return '<button data-it="' + a[0] + '" class="' + (t === a[0] && !EBI.hand ? "on" : "") + '">' + a[1] + "<small>" + a[2] + "</small></button>"; }).join("") +
      '<button data-ir class="' + (EBI.ruler ? "on" : "") + '">📏<small>줄자 ' + (EBI.ruler ? "켜짐" : "꺼짐") + "</small></button></div>" +
      '<div class="r2">' + (EBI.hand ? '<span class="tip">밀면 스크롤 · 도구를 누르면 필기</span>' : cols.length ? cols.map(function (c) { return '<button data-ic="' + c + '" class="dot' + (EBI.c[t] === c ? " on" : "") + '" style="background:' + c + '"></button>'; }).join("") +
      [0, 1, 2].map(function (k) { return '<button data-iw="' + k + '" class="wd' + (EBI.w[t] === k ? " on" : "") + '"><i style="height:' + (t === "hl" ? 6 + k * 4 : 2 + k * 2) + 'px"></i></button>'; }).join("") : '<span class="tip">지울 곳을 문지르면 그 줄이 지워져요</span>') +
      '<button data-ib title="방금 그은 것 지우기 (키보드 백스페이스)">⌫</button><button data-iu>↶</button><button data-ix>🗑</button><button data-id class="done">완료</button></div>' +
      (EBI.hand ? "" : EBI.ruler && t !== "er" && t !== "text" ? '<p class="tip">줄자: 누른 곳에서 뗀 곳까지 곧은 줄 (가로·세로는 자동으로 반듯하게)</p>' : t !== "er" && t !== "text" ? '<p class="tip">대충 곧게 그으면 자동으로 똑바로 · 긋다가 멈추고 꾹 누르면 곧은 줄 · ⌫(백스페이스) 방금 그은 것 지우기 · 두 손가락 = 확대·이동</p>' : t === "text" ? '<p class="tip">쓰고 싶은 곳을 누르면 글자를 칠 수 있어요 · 쓴 글자를 누르면 고쳐요</p>' : "");
    bar.querySelectorAll("[data-it]").forEach(function (b) { b.onclick = function () { EBI.tool = b.dataset.it; hand(false); }; });
    bar.querySelector("[data-ih]").onclick = function () { hand(!EBI.hand); };
    bar.querySelector("[data-ir]").onclick = function () { EBI.ruler = !EBI.ruler; if (EBI.tool === "er" || EBI.tool === "text") EBI.tool = "pen"; hand(false); };
    bar.querySelectorAll("[data-ic]").forEach(function (b) { b.onclick = function () { EBI.c[t] = b.dataset.ic; draw(); }; });
    bar.querySelectorAll("[data-iw]").forEach(function (b) { b.onclick = function () { EBI.w[t] = +b.dataset.iw; draw(); }; });
    bar.querySelector("[data-ib]").onclick = ebInkBack;
    bar.querySelector("[data-iu]").onclick = function () { if (!EBI.hist.length) return; EBI.S = EBI.hist.pop(); EBI.paint && EBI.paint(); EBI.save && EBI.save(); };
    bar.querySelector("[data-ix]").onclick = function () { if (!EBI.S.length || !confirm("이 쪽 필기를 모두 지울까요?")) return; EBI.hist.push(EBI.S.slice()); EBI.S = []; EBI.paint && EBI.paint(); EBI.save && EBI.save(); };
    bar.querySelector("[data-id]").onclick = function () { ebInkToggle(false); };
  }
  draw(); ebFollow(bar, 0, 0);
}
function ebInkBack() { if (!EBI.S.length) return; EBI.hist.push(EBI.S.slice()); EBI.S.pop(); EBI.paint && EBI.paint(); EBI.save && EBI.save(); }
document.addEventListener("keydown", function (e) { if (!EBI.on || (e.key !== "Backspace" && e.key !== "Delete")) return; var t = e.target; if (t && (t.tagName === "TEXTAREA" || t.tagName === "INPUT" || t.isContentEditable)) return; e.preventDefault(); ebInkBack(); });
window.addEventListener("hashchange", function () { if (EBI.on) { EBI.on = false; var b = document.querySelector(".mkst .eb-inkbar"); if (b) b.remove(); var h = document.querySelector(".mkst"); if (h) h.classList.remove("eb-inking"); } });
// 한 단어 여러 품사: 이 문장에서 쓰인 용도를 맨 위(우선)로, 다른 쓰임은 아래에
var EB_ALT = null;
function ebAlt() { if (EB_ALT) return EB_ALT; EB_ALT = fetch(EB_BASE + "alt.json?v=" + (window.MKST_EB_VER || 1) + "psD").then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); return EB_ALT; }
function ebAltShow(pop, word, g) {
  var k = String(word || "").toLowerCase().replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, "");
  ebAlt().then(function (A) {
    var L = A[k]; if (!L || !pop.isConnected) return;
    var base = function (p) { return String(p).replace(/\(.*$/, ""); };
    var rest = L.filter(function (r) { return base(r[0]) !== base(g[0]) && r[0] !== g[0]; });
    if (!rest.length) return;
    var box = document.createElement("div"); box.className = "eb-alt";
    box.innerHTML = `<div class="h">이 문장에서는 <b>${esc(g[0])}</b></div><div class="eb-alt-title">다른 쓰임</div>` + rest.map(function (r, i) { return `<div class="r"><span class="n">${i + 2}</span><span class="p">${esc(r[0])}</span><span class="m">${esc(r[1])}</span></div>`; }).join("");
    var mn = pop.querySelector(":scope > .mn") || pop.querySelector(".mn"); if (mn) { mn.insertAdjacentHTML("afterbegin", '<span class="eb-no1">1</span>'); (pop.querySelector(".eb-expansion") || pop.querySelector(".eb-use") || pop.querySelector(".eb-role-note") || mn).after(box); } else pop.appendChild(box);
    if (pop.style.transform) ebPopFollow(pop);
  });
}
// 이 쪽 음원 받기: 듣기 묶음 구간을 원본 음원에서 잘라 순서대로 이어 MP3 한 파일로
function ebAudDl(m, segs, btn) {
  segs = [].concat.apply([], (segs || []).filter(Boolean).map(function (a) { return +a[3] > +a[1] && /^문제/.test(a[4] || "") ? [[a[0], a[3], a[2]], [a[0], a[1], a[3]]] : [a]; })); if (!segs.length) return;
  var old = btn.textContent; btn.disabled = true; btn.textContent = "음원 준비 중…";
  var R = 22050, Ctx = window.OfflineAudioContext || window.webkitOfflineAudioContext, cache = {};
  function dec(url) {
    if (!cache[url]) cache[url] = fetch(url).then(function (r) { if (!r.ok) throw new Error("http"); return r.arrayBuffer(); }).then(function (ab) {
      var c = new Ctx(1, 1, R); return new Promise(function (res, rej) { var p = c.decodeAudioData(ab, res, rej); if (p && p.then) p.then(res, rej); });
    });
    return cache[url];
  }
  var parts = [], i = 0;
  function nx() {
    if (i >= segs.length) return Promise.resolve();
    var a = segs[i++]; btn.textContent = "음원 자르는 중 " + i + " / " + segs.length;
    return dec(ebSrc(m, a[0])).then(function (buf) {
      var ch = buf.getChannelData(0), sr = buf.sampleRate, s0 = Math.max(0, Math.floor((+a[1] || 0) * sr)), s1 = Math.min(ch.length, a[2] ? Math.ceil(+a[2] * sr) : ch.length);
      var seg = ch.slice(s0, s1);
      if (sr !== R) { var k = sr / R, n = Math.floor(seg.length / k), o = new Float32Array(n); for (var j = 0; j < n; j++) o[j] = seg[Math.floor(j * k)]; seg = o; }
      parts.push(seg, new Float32Array(Math.round(R * 0.8)));
    }).catch(function () { }).then(nx);
  }
  nx().then(function () {
    var tot = parts.reduce(function (s, p) { return s + p.length; }, 0); if (!tot) throw new Error("none");
    var pcm = new Int16Array(tot), o = 0;
    parts.forEach(function (p) { for (var j = 0; j < p.length; j++) { var v = Math.max(-1, Math.min(1, p[j])); pcm[o++] = v < 0 ? v * 32768 : v * 32767; } });
    btn.textContent = "MP3 만드는 중…";
    return new Promise(function (res) {
      if (window.lamejs) return res(window.lamejs);
      var sc = document.createElement("script"); sc.src = "https://cdnjs.cloudflare.com/ajax/libs/lamejs/1.2.1/lame.min.js"; sc.onload = function () { res(window.lamejs || null); }; sc.onerror = function () { res(null); }; document.head.appendChild(sc);
    }).then(function (lame) {
      var blob, ext;
      if (lame) {
        var enc = new lame.Mp3Encoder(1, R, 64), out = [];
        for (var j = 0; j < pcm.length; j += 1152) { var b = enc.encodeBuffer(pcm.subarray(j, j + 1152)); if (b.length) out.push(new Uint8Array(b)); }
        var e = enc.flush(); if (e.length) out.push(new Uint8Array(e));
        blob = new Blob(out, { type: "audio/mpeg" }); ext = "mp3";
      } else {
        var bf = new ArrayBuffer(44 + pcm.length * 2), v = new DataView(bf);
        function w(o2, t) { for (var q = 0; q < t.length; q++) v.setUint8(o2 + q, t.charCodeAt(q)); }
        w(0, "RIFF"); v.setUint32(4, 36 + pcm.length * 2, true); w(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, R, true); v.setUint32(28, R * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, "data"); v.setUint32(40, pcm.length * 2, true);
        new Int16Array(bf, 44).set(pcm); blob = new Blob([bf], { type: "audio/wav" }); ext = "wav";
      }
      var c = EB.cur || {}, a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "메이크토익_" + String(c.nm || "교재").replace(/\s+/g, "_") + "_" + (c.n || "") + "쪽_음원." + ext;
      document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      btn.textContent = "✔ 받았어요"; setTimeout(function () { btn.textContent = old; btn.disabled = false; }, 3000);
    });
  }).catch(function () { alert("음원을 받지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요."); btn.textContent = old; btn.disabled = false; });
}
function ebPopFollow(pop) {
  var V = window.visualViewport; if (!V) return;
  function place() {
    if (!pop.isConnected) { V.removeEventListener("resize", place); V.removeEventListener("scroll", place); return; }
    var sc = V.scale || 1;
    if (sc <= 1.01) { pop.style.cssText = ""; return; }
    var w = Math.min(560, V.width * sc - 20);
    pop.style.left = "0"; pop.style.top = "0"; pop.style.bottom = "auto"; pop.style.width = w + "px"; pop.style.transformOrigin = "0 0";
    var h = pop.offsetHeight;
    var x = V.offsetLeft + (V.width - w / sc) / 2, y = V.offsetTop + V.height - (h + 12) / sc;
    pop.style.transform = "translate(" + x + "px," + y + "px) scale(" + 1 / sc + ")";
  }
  V.addEventListener("resize", place); V.addEventListener("scroll", place); place();
}
// 단어 팝업 드래그로 옮기기 (2026-12-20) — 옮긴 위치는 다음 팝업에도 유지
var ebPopXY = (function () { try { var v = JSON.parse(localStorage.getItem("ebpopxy") || "null"); return v && isFinite(v.x) && isFinite(v.y) ? v : { x: 0, y: 0 }; } catch (e) { return { x: 0, y: 0 }; } })();
function ebPopApply(pop) {
  pop.style.translate = ebPopXY.x + "px " + ebPopXY.y + "px";
  pop.style.touchAction = pop.scrollHeight > pop.clientHeight + 2 ? "pan-y" : "";
  var r = pop.getBoundingClientRect(), vw = window.innerWidth, vh = window.innerHeight, dx = 0, dy = 0;
  if (r.left < 4) dx = 4 - r.left; else if (r.right > vw - 4) dx = vw - 4 - r.right;
  if (r.top < 4) dy = 4 - r.top; else if (r.bottom > vh - 4) dy = vh - 4 - r.bottom;
  if (dx || dy) { ebPopXY.x += dx; ebPopXY.y += dy; pop.style.translate = ebPopXY.x + "px " + ebPopXY.y + "px"; }
}
function ebPopDrag(pop) {
  var gr = document.createElement("div"); gr.className = "eb-grip"; gr.title = "끌어서 옮기기"; gr.innerHTML = "<i></i>";
  pop.insertBefore(gr, pop.firstChild);
  ebPopApply(pop); setTimeout(function () { if (pop.isConnected) ebPopApply(pop); }, 60);
  if (window.visualViewport) { var V = window.visualViewport, re = function () { if (!pop.isConnected) { V.removeEventListener("resize", re); V.removeEventListener("scroll", re); return; } requestAnimationFrame(function () { ebPopApply(pop); }); }; V.addEventListener("resize", re); V.addEventListener("scroll", re); }
  var st = null;
  pop.addEventListener("pointerdown", function (e) {
    if (e.button > 0 || e.target.closest("button,a,input,select,textarea,.eb-alt,.ps,.eb-role,.eb-role-note")) return;
    if (pop.scrollHeight > pop.clientHeight + 2 && !e.target.closest(".eb-grip")) return; // 내용이 길어 스크롤되는 팝업은 손잡이로만
    st = { id: e.pointerId, x: e.clientX, y: e.clientY, ox: ebPopXY.x, oy: ebPopXY.y };
    try { pop.setPointerCapture(e.pointerId); } catch (_) {}
    pop.classList.add("drag"); e.preventDefault();
  });
  pop.addEventListener("pointermove", function (e) {
    if (!st || e.pointerId !== st.id) return;
    ebPopXY.x = st.ox + e.clientX - st.x; ebPopXY.y = st.oy + e.clientY - st.y; ebPopApply(pop);
  });
  function end(e) {
    if (!st || e.pointerId !== st.id) return; st = null; pop.classList.remove("drag");
    try { localStorage.setItem("ebpopxy", JSON.stringify(ebPopXY)); } catch (_) {}
  }
  pop.addEventListener("pointerup", end); pop.addEventListener("pointercancel", end);
  gr.ondblclick = function () { ebPopXY = { x: 0, y: 0 }; ebPopApply(pop); try { localStorage.removeItem("ebpopxy"); } catch (_) {} };
}
// 발음 듣기 (일레븐랩스 음원 없는 지문): 기기 내장 영어 음성 → 안 나오면 무료 사전 음원 (2026-12-20)
var EBSAY = { n: 0, au: null };
function ebSayWord(raw) {
  var q = String(raw || "").replace(/[^A-Za-z' -]/g, " ").replace(/\s+/g, " ").trim(); if (!q) return;
  var my = ++EBSAY.n, ok = false;
  try { stopPlay(); EBP.stop++; } catch (_) {}
  if (EBSAY.au) { try { EBSAY.au.pause(); } catch (_) {} }
  function dictFallback() {
    if (my !== EBSAY.n || ok) return;
    var one = q.split(" ")[0].toLowerCase();
    fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(q.indexOf(" ") > 0 ? one : q.toLowerCase())).then(function (r) { return r.ok ? r.json() : []; }).then(function (js) {
      if (my !== EBSAY.n || ok) return;
      var urls = []; (js || []).forEach(function (e) { (e.phonetics || []).forEach(function (p) { if (p.audio) urls.push(p.audio); }); });
      var u = urls.filter(function (x) { return /-us\./.test(x); })[0] || urls[0];
      if (!u) { ebToast("발음이 안 나오면 휴대폰 설정 › 텍스트 음성 변환(TTS)에서 영어 음성을 설치해 주세요"); return; }
      var au = new Audio(u); EBSAY.au = au; ok = true;
      au.play().catch(function () { ebToast("소리를 재생하지 못했어요 — 무음 모드인지 확인해 주세요"); });
    }).catch(function () { ebToast("발음이 안 나오면 휴대폰 설정 › 텍스트 음성 변환(TTS)에서 영어 음성을 설치해 주세요"); });
  }
  var S = window.speechSynthesis;
  if (!S || !window.SpeechSynthesisUtterance) { dictFallback(); return; }
  var go = function () {
    if (my !== EBSAY.n) return;
    var u = new SpeechSynthesisUtterance(q); u.lang = "en-US"; u.rate = 0.9; u.volume = 1;
    var vs = (S.getVoices() || []).filter(function (v) { return /^en[-_](US|GB)/i.test(v.lang); });
    var pick = vs.filter(function (v) { return /^en[-_]US/i.test(v.lang) && /Samantha|Google US English|Aaron|Nicky|Ava|Allison|Samsung/i.test(v.name); })[0] || vs.filter(function (v) { return /^en[-_]US/i.test(v.lang); })[0] || vs[0];
    if (pick) { u.voice = pick; u.lang = pick.lang; }
    u.onstart = function () { ok = true; };
    u.onerror = function () { if (!ok) dictFallback(); };
    try { S.resume(); } catch (_) {}
    S.speak(u);
    setTimeout(function () { if (!ok && !S.speaking) dictFallback(); }, 1500);
  };
  if (S.speaking || S.pending) { S.cancel(); setTimeout(go, 120); } else go();
}
try { window.speechSynthesis && window.speechSynthesis.getVoices(); } catch (_) {}
// 문법적으로 이어진 단어 묶음 (2026-12-20): were advertised(be pp)·has been pp·will retire·a variety of 등 — 누르면 같이 표시
var EBC_BE = { am: 1, is: 1, are: 1, was: 1, were: 1, be: 1, been: 1, being: 1, "'m": 1, "'re": 1, "'s": 1 };
var EBC_HV = { have: 1, has: 1, had: 1, having: 1, "'ve": 1, "'d": 1 };
var EBC_MD = { will: 1, would: 1, can: 1, could: 1, may: 1, might: 1, must: 1, shall: 1, should: 1, "'ll": 1 };
var EBC_ADV = { not: 1, never: 1, also: 1, already: 1, just: 1, still: 1, recently: 1, always: 1, often: 1, currently: 1, now: 1, soon: 1, yet: 1, ever: 1, newly: 1, "n't": 1 };
// 쪽 데이터에 미리 넣어 둔 묶음 d.c = [[단어 순번…], 이름, 뜻, (표시 글자)] — 기초 RC 입문 (2026-12-23)
// 이름(고유명사) 묶음 d.pn = [[단어 순번…], 종류(업체명·제품명·프로그램명·인명…), 설명, 표시 글자] — 여러 단어라도 한 이름으로 (2026-12-29)
function ebPhrase(d, i) {
  var N = d.pn || [];
  for (var q = 0; q < N.length; q++) if (N[q][0].indexOf(i) >= 0) return { ix: N[q][0], lab: N[q][1], mn: N[q][2], tx: N[q][3], dc: 1, pn: 1, sv: 1 };
  var L = d.c || [];
  for (var k = 0; k < L.length; k++) if (L[k][0].indexOf(i) >= 0) return { ix: L[k][0], lab: L[k][1], mn: L[k][2], tx: L[k][3] || "", dc: 1, sv: !!L[k][2] && /^(표현|명사 표현|복합명사|전치사|부사절)/.test(L[k][1]) };
  return null;
}
// Resolve one local noun span per occurrence; never group by glossary ID across a page.
// Keep partitive quantifiers separate from their of-complements in the reader.
// Work on local clause copies so the source analysis and saved data stay intact.
function ebPartitives(d) {
  var W=d.w || [], G=d.g || [], cuts={}, tail={}, heads={};
  function word(i) { return String(W[i] && W[i][6] || "").toLowerCase().replace(/^[("“]+|[)"”]+$/g,""); }
  function pos(i) { return String((W[i] && G[W[i][4]] || [])[0] || ""); }
  function adjacent(i) {
    var a=W[i-1], b=W[i]; if (!a || !b) return false;
    var h=Math.max(a[3],b[3]), y=b[1]-a[1], gap=b[0]-a[0]-a[2];
    return Math.abs(y)<.55*h ? gap>=-.004 && gap<.018 : y>0 && y<1.85*h && b[0]<a[0];
  }
  W.forEach(function(w,i) {
    if (word(i)!=="of" || !adjacent(i)) return;
    var q=word(i-1);
    if (!/^(most|all|some|any|many|much|few|fewer|fewest|several|both|each|either|neither|none|one|two|three|four|five|six|seven|eight|nine|ten|half|more|less|least|little|enough|plenty|lots?|number|amount|majority|minority|part|portion|rest|remainder|percent|percentage|fraction|dozens|hundreds|thousands|millions|\d+(?:\.\d+)?%?)$/.test(q) && !/^숫자/.test(pos(i-1))) return;
    cuts[i]=true;
    var end=i+1;
    while (end<W.length && end<=i+14 && adjacent(end) && !/^(동사|조동사|접속사|관계|부사절|등위|명사절)/.test(pos(end)) && !/^(is|are|was|were|has|have|had|will|must|can|could|should|would|may|might)$/.test(word(end))) {
      tail[end]=i;
      if (/[.,;!?]$/.test(word(end))) break;
      end++;
    }
    if (end>i+1 && adjacent(end) && /^(조동사|동사)/.test(pos(end)) && !/^전치사/.test(pos(i-2))) heads[i-1]=true;
  });
  var sv=(d.sv || []).map(function(s) {
    var copy=s.slice();
    copy[1]=(s[1] || []).map(function(c) {
      var ix=c[0] || [], cut=0;
      ix.forEach(function(j) { if (cuts[j] && ix.indexOf(j-1)>=0 && (!cut || j<cut)) cut=j; });
      if (!cut) return c;
      var local=c.slice();
      local[0]=ix.filter(function(j){return j<cut;});
      heads[cut-1]=true;
      return local;
    });
    return copy;
  });
  return {sv:sv,cuts:cuts,tail:tail,heads:heads};
}
function ebNounSpans(d, quant) {
  quant=quant || ebPartitives(d);
  var W = d.w || [], G = d.g || [], spans = [], clauses = [], linked = {}, named = {}, subjects = {}, verbs = {}, compound = {};
  function raw(i) { return String(W[i] && W[i][6] || ""); }
  function pos(i) { return String((W[i] && G[W[i][4]] || [])[0] || ""); }
  function noun(i) { return named[i] || /^(명사(?!절)|고유명사|복합명사|대명사)/.test(pos(i)); }
  function poss(i) { return /['’]s$|s['’]$/i.test(raw(i)) || /소유격/.test(pos(i)); }
  function det(i) { return /^(a|an|the|our|his|her|my|your|their|its|this|these|those|that|each|every|any|all|some)$/i.test(raw(i)); }
  function adj(i) { return /^(형용사|숫자|현재분사|과거분사)/.test(pos(i)) && !/부사절|분사구문/.test(pos(i)); }
  function connect(ix) {
    ix.forEach(function(i,k) { if (k && ix[k-1]+1 === i) linked[i] = true; });
  }
  (d.pn || []).forEach(function(p) { connect(p[0]); p[0].forEach(function(i){named[i] = true;}); });
  (d.c || []).forEach(function(p) {
    if (!/^(복합명사|명사 표현)/.test(p[1])) return;
    connect(p[0]); p[0].forEach(function(i){compound[i] = true;});
  });
  quant.sv.forEach(function(s) {
    (s[1] || []).forEach(function(c) {
      (c[1] || []).forEach(function(i){ verbs[i] = true; });
      if (c[4]) return;
      var ix = (c[0] || []).filter(function(i){return /[a-z]/i.test(raw(i));}).sort(function(a,b){return a-b;});
      if (ix.length) clauses.push(ix);
      connect(ix); ix.forEach(function(i){ subjects[i] = true; });
    });
  });
  function near(i) {
    var a=W[i-1], b=W[i];
    if (!a || !b || /[!?;:,]$/.test(raw(i-1)) || (/\.$/.test(raw(i-1)) && !/^(Mr|Mrs|Ms|Dr|St|Inc|Co|Ltd)\.$/i.test(raw(i-1)))) return false;
    var h=Math.max(a[3],b[3]), gap=b[0]-a[0]-a[2], dy=b[1]-a[1];
    if (a[5]>=0 && b[5]>=0 && a[5]!==b[5]) return false;
    if (Math.abs(dy)<h*.55) return gap>=-.004 && gap<Math.min(.016,h*.85);
    return dy>0 && dy<h*1.85 && b[0]<a[0] && (linked[i] || (a[4]===b[4] && /^복합명사/.test(pos(i-1))));
  }
  function part(i) {
    return !quant.cuts[i] && !verbs[i] && !/^\([A-D]\)$/i.test(raw(i)) && /[a-z]/i.test(raw(i)) && (noun(i) || compound[i] || adj(i) || poss(i));
  }
  function finite(i) {
    return verbs[i] || /^조동사|^동사(?!원형|구)/.test(pos(i)) && !/명령문/.test(pos(i)) ||
      /^(is|are|was|were|has|have|had|will|would|can|could|must|should|may|might)$/i.test(raw(i));
  }
  for (var i=0; i<W.length;) {
    if (!part(i)) { i++; continue; }
    var start=i, head=-1, count=0, known=false, sub=false;
    do {
      if (noun(i) || compound[i]) { head=i; count++; }
      known = known || compound[i] || /^복합명사/.test(pos(i));
      sub = sub || !!subjects[i];
      i++;
      if (!part(i) || !near(i)) break;
      if (linked[i] || (W[i][4]===W[i-1][4] && /^복합명사/.test(pos(i)))) continue;
      if (/^(Mr|Mrs|Ms|Dr)\.?$/i.test(raw(i)) || det(i) || /대명사/.test(pos(i)) || /대명사/.test(pos(i-1))) break;
      if (head>=0 && !poss(head) && !noun(i) && !poss(i)) break;
      if (head>=0 && !poss(head) && /^(him|her|us|them|me|today|tomorrow|yesterday)$/i.test(raw(i))) break;
    } while (true);
    if (head<0 || poss(head)) continue;
    var end=head+1;
    if (!sub && near(end) && finite(end) && !/^전치사/.test(pos(start-1))) sub=true;
    if (quant.tail[head]) sub=false;
    if (!sub && !known && count<2) continue;
    if (!sub) while (start<head && !noun(start) && !compound[start] && !poss(start)) start++;
    if (start===head) continue;
    var span={ix:[], head:head, subject:sub};
    for (var j=start;j<=head;j++) { span.ix.push(j); spans[j]=span; }
  }
  // In an annotated subject, the noun before a prepositional modifier is the head.
  clauses.forEach(function(ix) {
    var first=ix[0], last=ix[ix.length-1];
    if (spans[first] && spans[first].subject) first=spans[first].ix[0];
    if (spans[last]) last=Math.max(last,spans[last].head);
    if (first===last || last-first>ix.length+10) return;
    var whole=[], main=-1, modifier=false;
    for (var p=first;p<=last;p++) {
      if (!W[p] || verbs[p] || !/[a-z0-9]/i.test(raw(p))) return;
      if (p>first && !near(p)) return;
      if (/^전치사|관계대명사|관계부사/.test(pos(p))) modifier=true;
      if (!modifier && (noun(p) || compound[p]) && !poss(p)) main=p;
      whole.push(p);
    }
    if (main<0 || quant.tail[main] || whole.some(function(j){return quant.cuts[j];})) return;
    var full={ix:whole,head:main,subject:true};
    whole.forEach(function(k){spans[k]=full;});
  });
  return spans;
}
function ebChunk(W, G, i) {
  function T(j) { var w = W[j]; if (!w) return ""; var g = w[4] >= 0 ? G[w[4]] : null; return String(w[6] || (g && g[3]) || "").toLowerCase().replace(/[’]/g, "'").replace(/^[^a-z']+|[^a-z']+$/g, ""); }
  function P(j) { var w = W[j]; var g = w && w[4] >= 0 ? G[w[4]] : null; return g ? String(g[0] || "") : ""; }
  function aux(j) { var t = T(j); return !!(EBC_BE[t] || EBC_HV[t] || EBC_MD[t]); }
  function adv(j) { var t = T(j); return !!(EBC_ADV[t] || (/^부사/.test(P(j)) && /ly$/.test(t))); }
  function isPP(j) { var p = P(j), t = T(j); return /과거분사|have pp|had pp/.test(p) || (/^동사/.test(p) && /(ed|en|wn|ne|t)$/.test(t) && false); }
  function isING(j) { var p = P(j), t = T(j); return /현재분사|동명사/.test(p) || (/ing$/.test(t) && /동사|분사/.test(p)); }
  function isVB(j) { return /^동사|^과거분사|현재분사|동명사|^형용사\(과거분사\)/.test(P(j)); }
  var n = W.length, out = null;
  // ① 동사 덩어리: 조동사/be/have (+부사) … + 본동사
  var s = i, e = i;
  while (s - 1 >= 0 && i - s < 5 && (aux(s - 1) || (adv(s - 1) && s - 2 >= 0 && aux(s - 2)))) s--;
  if (aux(e) || adv(e)) { while (e + 1 < n && e - i < 5 && (aux(e) || adv(e))) { e++; if (!aux(e) && !adv(e)) break; } }
  if (aux(e) && !(e > s)) e = e; // 혼자 있는 조동사
  function pz(j) { var w = W[j]; return w && /[.?!,;:)"\]]$/.test(String(w[6] || "")); }
  for (var k = s; k < i; k++) if (pz(k)) s = k + 1;
  for (k = i; k < e; k++) if (pz(k)) { e = k; break; }
  while (s < e && adv(s)) s++; while (e > s && adv(e)) e--;
  var core = []; for (k = s; k <= e; k++) if (!adv(k)) core.push(k);
  var auxs = core.filter(aux), main = core[core.length - 1];
  var okOrd = true, st0 = 0; // 순서 검사: 조동사 → have → been/be → being → 본동사
  core.forEach(function (k, ci) { if (!aux(k)) { if (ci !== core.length - 1) okOrd = false; return; } var t = T(k), r = EBC_MD[t] ? 1 : EBC_HV[t] ? 2 : t === "been" ? 3 : t === "be" ? 3 : t === "being" ? 4 : 3.5; if (r === 1 && ci > 0) okOrd = false; if (r <= st0 && !(r === 3.5 && st0 === 0)) okOrd = false; if (r === 3.5 && st0 > 0) okOrd = false; if (r === 3 && t === "be" && st0 !== 1 && st0 !== 0) okOrd = false; if (r === 3 && t === "been" && st0 !== 2) okOrd = false; st0 = r; });
  if (auxs.length > 3 || core.length > 5) okOrd = false;
  if (okOrd && auxs.length && main !== undefined && core.length >= 2 && e > s) {
    var A = auxs.map(T), mT = T(main), last = A[A.length - 1], lab = "", lastIsMain = aux(main);
    var hasBe = function (x) { return EBC_BE[x]; }, hasHv = function (x) { return EBC_HV[x]; };
    var pre = lastIsMain ? A.slice(0, -1) : A, pl = pre[pre.length - 1] || "";
    if (lastIsMain) { // will be / have been 처럼 be동사가 본동사
      if (pre.some(function (x) { return EBC_MD[x]; }) && mT === "be") lab = "조동사 + 동사원형(be)";
      else if (pre.some(hasHv) && mT === "been") lab = "현재완료 (have pp)";
    } else if (isPP(main) && hasBe(pl)) {
      lab = pl === "being" ? "수동태 진행 (be being pp)" : (pre.indexOf("been") >= 0 && pre.some(hasHv)) ? "완료 수동 (have been pp)" : (pre.some(function (x) { return EBC_MD[x]; }) ? "조동사 + be pp (수동태)" : "수동태 (be pp)");
    } else if (isPP(main) && hasHv(pl)) lab = pl === "had" || pl === "'d" ? "과거완료 (had pp)" : "현재완료 (have pp)";
    else if (isING(main) && hasBe(pl)) lab = pre.indexOf("been") >= 0 ? "완료 진행 (have been -ing)" : "진행형 (be -ing)";
    else if (EBC_MD[pl] && isVB(main) && !isPP(main) && !isING(main)) lab = "조동사 + 동사원형";
    else if (/^(do|does|did)$/.test(pl) && isVB(main)) lab = "조동사 do + 동사원형";
    if (lab && A[0] === "being" && isPP(main)) lab = "being pp (수동)";
    if (lab && A[0] === "having") lab = isPP(main) ? (A.indexOf("been") >= 0 ? "having been pp (수동)" : "having pp (완료)") : lab;
    if (lab) {
      var g = W[main][4] >= 0 ? G[W[main][4]] : null, mn = g && /수동/.test(lab) ? String(g[1] || "").replace(/^\([^)]*\)\s{0,9}/, "") : "";
      if (/수동태 \(be pp\)/.test(lab)) { if (/^(was|were)$/.test(pl)) mn = mn.replace(/(되|받)는$/, function (m, a) { return a === "되" ? "되었다" : "받았다"; }); else if (/^(am|is|are|'m|'re|'s)$/.test(pl)) mn = mn.replace(/되는$/, "된다").replace(/받는$/, "받는다"); }
      out = { ix: [], lab: lab, mn: mn }; for (k = s; k <= e; k++) out.ix.push(k);
    }
  }
  if (out) return out;
  // ② 뜻에 적힌 (표현) 그대로 이어져 있으면 묶기: (a variety of), (be attracted to), (in order to)…
  var g0 = W[i][4] >= 0 ? G[W[i][4]] : null, m = g0 && /^\(([^)]+)\)\s*(.*)$/.exec(String(g0[1] || ""));
  if (!m) return null;
  var ph = m[1].toLowerCase().split(/\s+/), cut = ph.length;
  for (var q = 0; q < ph.length; q++) if (/^(~|a\/b|sb|sth|someone|something|…|\.\.\.)$/.test(ph[q]) || /[~…]/.test(ph[q])) { cut = q; break; }
  ph = ph.slice(0, cut); if (ph.length < 2) return null;
  var me = T(i), bs = g0 && g0[2] ? String(g0[2]).toLowerCase() : "";
  function eq(pt, j) { var t = T(j), w = W[j], g = w && w[4] >= 0 ? G[w[4]] : null, b = g && g[2] ? String(g[2]).toLowerCase() : ""; if (pt === "be") return !!EBC_BE[t]; if (pt === "one's") return /^(my|your|his|her|its|our|their|one's)$/.test(t); return t === pt || (b && b === pt); }
  for (var k2 = 0; k2 < ph.length; k2++) {
    if (!(ph[k2] === me || (bs && ph[k2] === bs) || (ph[k2] === "be" && EBC_BE[me]))) continue;
    var st = i - k2, ok = st >= 0 && st + ph.length <= n;
    for (var r = 0; ok && r < ph.length; r++) if (!eq(ph[r], st + r)) ok = false;
    if (ok) {
      var ix = [], best = m[2], key = m[1].toLowerCase();
      for (r = 0; r < ph.length; r++) { ix.push(st + r); var gr = W[st + r][4] >= 0 ? G[W[st + r][4]] : null, mr = gr && /^\(([^)]+)\)\s{0,9}(.*)$/.exec(String(gr[1] || "")); if (mr && mr[1].toLowerCase() === key && mr[2] && mr[2].length >= best.length) best = mr[2]; }
      var FIXM = { "most likely": "아마도, ~할 가능성이 가장 높은" }; if (FIXM[ph.join(" ")]) best = FIXM[ph.join(" ")];
      return { ix: ix, lab: "표현", mn: best };
    }
  }
  return null;
}
var EBR_SW = { a: 1, an: 1, the: 1, to: 1, of: 1, "in": 1, on: 1, at: 1, "for": 1, by: 1, "with": 1, and: 1, or: 1, is: 1, are: 1, was: 1, were: 1, be: 1, been: 1, am: 1, it: 1, its: 1, you: 1, your: 1, i: 1, we: 1, he: 1, she: 1, they: 1, this: 1, that: 1, my: 1, our: 1, his: 1, her: 1, their: 1, will: 1, can: 1, do: 1, does: 1, did: 1, have: 1, has: 1, had: 1, not: 1, from: 1, up: 1 };
var EBR_IRR = { took: "take", taken: "take", made: "make", got: "get", gotten: "get", went: "go", gone: "go", gave: "give", given: "give", sent: "send", left: "leave", held: "hold", brought: "bring", bought: "buy", kept: "keep", met: "meet", paid: "pay", put: "put", ran: "run", set: "set", told: "tell", thought: "think", found: "find", began: "begin", begun: "begin", came: "come", saw: "see", seen: "see", wrote: "write", written: "write", built: "build", spent: "spend", chose: "choose", chosen: "choose" };
function ebStem(t) { t = String(t || "").toLowerCase().replace(/[’]/g, "'").replace(/^[^a-z0-9']+|[^a-z0-9']+$/g, ""); if (EBR_IRR[t]) return EBR_IRR[t]; if (t.length > 4) t = t.replace(/ies$/, "y").replace(/(ing|ed|es|s)$/, "").replace(/e$/, ""); return t; }
function ebRelMark(W, i0, phrase) {
  if (!phrase) return;
  var S = String(phrase).split(/\s+/).map(ebStem).filter(function (t) { return t && !EBR_SW[t] && t.length > 1; });
  if (!S.length) return;
  var hy = 2; W.forEach(function (w) { if (w && /^Expressions?$/.test(String(w[6] || "")) && w[1] < hy) hy = w[1]; }); // 표현 표(Expression 머리글) 아래만
  if (hy > 1) return 0;
  var y0 = Math.max(W[i0][1], hy), runs = [], cur = null;
  W.forEach(function (w, j) {
    if (!w || w[1] <= y0 + 0.006 || !/[A-Za-z]/.test(String(w[6] || ""))) { cur = null; return; }
    if (cur && Math.abs(W[cur[cur.length - 1]][1] - w[1]) < 0.004 && w[0] - (W[cur[cur.length - 1]][0] + W[cur[cur.length - 1]][2]) < 0.015 && w[0] > W[cur[cur.length - 1]][0]) cur.push(j);
    else { cur = [j]; runs.push(cur); }
  });
  var hit = 0;
  runs.forEach(function (r) {
    if (r.length > 5 || /[.!?]$/.test(String(W[r[r.length - 1]][6] || ""))) return;
    var E = r.map(function (j) { return ebStem(W[j][6]); }).filter(function (t) { return t && !EBR_SW[t] && t.length > 1; });
    if (!E.length) return;
    var eInS = E.every(function (t) { return S.indexOf(t) >= 0; }), sInE = S.every(function (t) { return E.indexOf(t) >= 0; });
    if (!eInS && !sInE) return;
    hit++;
    document.querySelectorAll(".mkst .eb-w").forEach(function (x) { if (r.indexOf(+x.dataset.i) >= 0) x.classList.add("rel"); });
  });
  return hit;
}
function ebHide() { var p = document.querySelector(".mkst .eb-pop"); if (p) p.remove(); document.querySelectorAll(".mkst .eb-ft.on").forEach(function (x) { x.classList.remove("on"); x.textContent = x.textContent.replace(/^■ /, "▶ ").replace(/ 멈춤$/, ""); }); app.querySelectorAll(".eb-w.on,.eb-w.play,.eb-w.rel,.eb-head-word").forEach(function (x) { x.classList.remove("on"); x.classList.remove("play"); x.classList.remove("rel","eb-head-word"); }); }
function ebDraw(m, d) {
  var ov = app.querySelector("#eb-ov"); if (!ov) return;
  var W = d.w || [], G = d.g || [], A = d.a || [];
  ov.innerHTML = W.map(function (w, i) {
    return `<span class="eb-w${w[5] >= 0 ? " au" : ""}" data-i="${i}" style="left:${w[0] * 100}%;top:${w[1] * 100}%;width:${w[2] * 100}%;height:${w[3] * 100}%"></span>`;
  }).join("");
  // 예문 음원이 있는 쪽(파트2 이론·표현 정리 등): 쪽 예문 전체 듣기 · 음원 받기
  if (!(d.t || []).length && !(d.ft || []).length) {
    var ex = [], ek = {};
    W.forEach(function (w) { var a = A[w[5]]; if (w[5] < 0 || !a) return; var k = a.join("|"); if (ek[k]) return; ek[k] = 1; ex.push(a); });
    var tk2 = app.querySelector("#eb-trk");
    if (ex.length && tk2) {
      tk2.style.display = "block";
      tk2.innerHTML = `<div class="eb-tt"><button id="eb-xall">▶ 이 쪽 예문 전체 듣기 (${ex.length}문장)</button><button id="eb-xstop">■ 멈춤</button><button id="eb-xdl" style="border-color:#1E8E5A;color:#1E8E5A">⬇ 예문 음원 받기</button></div>`;
      var xr = 0;
      tk2.querySelector("#eb-xall").onclick = function () {
        var r = ++xr, i = 0; EBP.stop++; stopPlay();
        (function nx() { if (r !== xr || i >= ex.length) return; ebPlay(m, ex[i++], function () { setTimeout(function () { if (r === xr) nx(); }, 600); }); })();
      };
      tk2.querySelector("#eb-xstop").onclick = function () { xr++; EBP.stop++; stopPlay(); };
      tk2.querySelector("#eb-xdl").onclick = function () { ebAudDl(m, ex, this); };
    }
  }
  if ((d.ft || []).length && !(d.t || []).length) {
    var tk1 = app.querySelector("#eb-trk");
    if (tk1) { tk1.style.display = "block"; var db = document.createElement("button"); db.className = "eb-ft in"; db.style.background = "#1E8E5A"; db.textContent = "⬇ 이 쪽 음원 받기"; db.onclick = function () { ebAudDl(m, d.ft.map(function (f) { return A[f[1]]; }), db); }; tk1.appendChild(db); }
  }
  // 대화·담화 스크립트 쪽: 단마다 전체 듣기 (쪽 아래 빈 곳)
  (d.ft || []).forEach(function (f, k) {
    var b = document.createElement("button"); b.className = "eb-ft"; b.textContent = "▶ " + f[0];
    if (f[3] >= 0) { b.style.left = f[2] * 100 + "%"; b.style.top = f[3] * 100 + "%"; ov.appendChild(b); }
    else { var tk0 = app.querySelector("#eb-trk"); if (!tk0) return; tk0.style.display = "block"; b.classList.add("in"); tk0.appendChild(b); }
    b.onclick = function (e) {
      e.stopPropagation(); var on = b.classList.contains("on");
      app.querySelectorAll(".eb-ft.on").forEach(function (x) { x.classList.remove("on"); x.textContent = "▶ " + d.ft[+x.dataset.k][0]; });
      EBP.stop++; stopPlay(); ebHide(); if (on) return;
      b.classList.add("on"); b.textContent = "■ " + f[0] + " 멈춤";
      ebPlay(m, A[f[1]], function () { b.classList.remove("on"); b.textContent = "▶ " + f[0]; });
    };
    b.dataset.k = k;
  });
  // 듣기 묶음(파트2 마킹 시트·파트3·4 실전): 전체 듣기 / 문제 골라 듣기 / 정답 반복 듣기
  var tk = app.querySelector("#eb-trk"), T2 = d.t || [];
  if (tk && T2.length) {
    var hasQA = T2.some(function (t) { return t[2]; }), rep = ls("ebrep") === "1" && hasQA, run = 0;
    tk.style.display = "block";
    tk.innerHTML = `<div class="eb-tt"><button id="eb-tall">▶ 전체 듣기</button>${hasQA ? `<button id="eb-trep" class="${rep ? "on" : ""}">🔁 정답 반복 듣기 ${rep ? "켜짐" : "꺼짐"}</button>` : ""}<button id="eb-tstop">■ 멈춤</button><button id="eb-tdl" style="border-color:#1E8E5A;color:#1E8E5A">⬇ 음원 받기</button></div>` +
      `<p class="eb-tip" style="margin:4px 2px 6px">${hasQA ? "문제를 누르면 그 문제만 들어요. <b>정답 반복 듣기</b>를 켜면 질문과 정답만 계속 반복해요." : "문제 묶음을 누르면 그 부분만 들어요."}</p>` +
      `<button class="eb-tog" id="eb-tog">📋 문제 골라 듣기 <span>${T2.length}문제</span><b>${ls("ebtog") === "1" ? "▲ 접기" : "▼ 펼치기"}</b></button>` +
      `<div class="eb-tch" id="eb-tch" style="display:${ls("ebtog") === "1" ? "grid" : "none"}">${T2.map(function (t, i) { return `<button data-tk="${i}">▶ ${esc(t[0])}</button>`; }).join("")}</div>`;
    tk.querySelector("#eb-tog").onclick = function () { var g = tk.querySelector("#eb-tch"), on = g.style.display === "none"; g.style.display = on ? "grid" : "none"; ls("ebtog", on ? "1" : "0"); this.querySelector("b").textContent = on ? "▲ 접기" : "▼ 펼치기"; };
    function once(a) { return new Promise(function (res) { ebPlay(m, a, res); }); }
    function gap(ms, r) { return new Promise(function (res, rej) { setTimeout(function () { r === run ? res() : rej(); }, ms); }); }
    function mark(i) { tk.querySelectorAll("[data-tk]").forEach(function (x) { var on = +x.dataset.tk === i; x.classList.toggle("on", on); x.textContent = (on ? "■ " : "▶ ") + T2[+x.dataset.tk][0]; }); if (i >= 0) { var c = tk.querySelector('[data-tk="' + i + '"]'); if (c && c.offsetParent && c.scrollIntoView) c.scrollIntoView({ block: "nearest", behavior: "smooth" }); } }
    function stopAll() { run++; EBP.stop++; stopPlay(); mark(-1); }
    function playOneTrack(i, r) {
      var t = T2[i]; mark(i);
      window.MKST_EBPAIR = t[2] && A[t[2][0]] && A[t[2][1]] ? [[ebSrc(m, A[t[2][0]][0]), A[t[2][0]][1], A[t[2][0]][2]], [ebSrc(m, A[t[2][1]][0]), A[t[2][1]][1], A[t[2][1]][2]]] : null;
      if (rep && t[2]) return once(A[t[2][0]]).then(function () { return gap(600, r); }).then(function () { if (r !== run) throw 0; return once(A[t[2][1]]); }).then(function () { return gap(1000, r); });
      if (d.p2t && t[2] && A[t[2][1]]) return once(A[t[2][0]]).then(function () { return gap(500, r); }).then(function () { if (r !== run) throw 0; return once(A[t[2][1]]); }).then(function () { return gap(900, r); });
      return once(A[t[1]]).then(function () { return gap(800, r); });
    }
    function loopRep(i, r) { return playOneTrack(i, r).then(function () { if (r === run) return loopRep(i, r); }); }
    tk.querySelector("#eb-tall").onclick = function () {
      stopAll(); var r = run, i = 0;
      (function nx() { if (r !== run || i >= T2.length) { if (r === run) mark(-1); return; } var k = i++; playOneTrack(k, r).then(function () { if (rep && T2[k][2]) return playOneTrack(k, r); }).then(nx).catch(function () { }); })();
    };
    tk.querySelector("#eb-tstop").onclick = stopAll;
    tk.querySelector("#eb-tdl").onclick = function () { var sg = []; T2.forEach(function (t) { if (d.p2t && t[2] && A[t[2][1]]) sg.push(A[t[2][0]], A[t[2][1]]); else sg.push(A[t[1]]); }); ebAudDl(m, sg, this); };
    var rb = tk.querySelector("#eb-trep"); if (rb) rb.onclick = function () { rep = !rep; ls("ebrep", rep ? "1" : "0"); rb.classList.toggle("on", rep); rb.textContent = "🔁 정답 반복 듣기 " + (rep ? "켜짐" : "꺼짐"); };
    tk.querySelectorAll("[data-tk]").forEach(function (b) {
      b.onclick = function () {
        var i = +b.dataset.tk, on = b.classList.contains("on"); stopAll(); if (on) return;
        var r = run; (rep && T2[i][2] ? loopRep(i, r) : playOneTrack(i, r)).then(function () { if (r === run) mark(-1); }).catch(function () { });
      };
    });
    // Use the existing track list and audio panel without covering the printed questions.
  }
  // RC 문장 구조: 단어를 누르면 그 문장의 주어·동사·목적어를 네모로 채우고 선으로 연결, 한 번 더 누르면 사라짐
  var quant = ebPartitives(d), SVM = {}, svOn = -1, SVD = quant.sv;
  SVD.forEach(function (s, k) { s[0].forEach(function (i) { if (SVM[i] === undefined) SVM[i] = k; }); });
  function ebSvDraw() {
    var old = app.querySelector("#eb-svl"); if (old) old.remove(); var oldl = app.querySelector("#eb-svlg"); if (oldl) oldl.remove();
    var LIST = svOn === "all" ? SVD.map(function (_, k) { return k; }) : (svOn >= 0 && SVD[svOn] ? [svOn] : []);
    if (!LIST.length) return;
    var L = document.createElement("div"); L.id = "eb-svl"; L.className = "eb-svl";
    var lines = [], OT = ["", "목적어(명사)", "목적어(명사절)", "목적어(to부정사)", "목적어(동명사)"]; var LG = { s: 0, imp: 0, o: {}, p: 0 };
    function boxes(ix) {
      var B = []; ix.slice().sort(function (p, q) { return W[p][1] - W[q][1] || W[p][0] - W[q][0]; }).forEach(function (i) {
        var r = W[i], l = B[B.length - 1];
        if (l && Math.abs(r[1] - l[1]) < r[3] * 0.5 && r[0] - (l[0] + l[2]) < 0.03 && r[0] >= l[0]) { var e = Math.max(l[0] + l[2], r[0] + r[2]); l[3] = Math.max(l[3], r[3]); l[2] = e - l[0]; }
        else B.push([r[0], r[1], r[2], r[3]]);
      }); return B;
    }
    LIST.forEach(function (sk0) { SVD[sk0][1].forEach(function (c) {
      var R = [[c[0], "s", c[4] ? "" : "주어"], [c[1], "v", "동사"], [c[2], "o", OT[c[3]] || "목적어"]], an = [];
      R.forEach(function (r) {
        if (!r[0].length) { an.push(null); return; }
        var B = boxes(r[0]);
        B.forEach(function (b, k) {
          var e = document.createElement("div"); e.className = "eb-sb " + r[1];
          e.style.cssText = "left:" + (b[0] - 0.002) * 100 + "%;top:" + (b[1] - 0.002) * 100 + "%;width:" + (b[2] + 0.004) * 100 + "%;height:" + (b[3] + 0.004) * 100 + "%";
          L.appendChild(e);
        });
        an.push([B[0], B[B.length - 1]]);
      });
      if (c[4]) LG.imp = 1; if (c[2].length) LG.o[OT[c[3]] || "목적어"] = 1; if (c[0].length) LG.s = 1;
      function bot(b) { return [(b[0] + b[2] / 2) * 1000, (b[1] + b[3] + 0.003) * 1000, b[3] * 1000]; }
      if (an[0] && an[1]) lines.push([bot(an[0][1]), bot(an[1][0]), "#1F5FD6"]);
      if (an[1] && an[2]) lines.push([bot(an[1][1]), bot(an[2][0]), "#0E9F6E"]);
    }); });
    LIST.forEach(function (sk0) { (SVD[sk0][2] || []).forEach(function (pp) {
      var bp = boxes(pp[0]), bo = boxes(pp[1]); if (!bp.length || !bo.length) return; LG.p = 1;
      bp.forEach(function (b) { var e = document.createElement("div"); e.className = "eb-sb p"; e.style.cssText = "left:" + (b[0] - 0.002) * 100 + "%;top:" + (b[1] - 0.002) * 100 + "%;width:" + (b[2] + 0.004) * 100 + "%;height:" + (b[3] + 0.004) * 100 + "%"; L.appendChild(e); });
      bo.forEach(function (b) { var e = document.createElement("div"); e.className = "eb-sb q"; e.style.cssText = "left:" + (b[0] - 0.001) * 100 + "%;top:" + (b[1] - 0.001) * 100 + "%;width:" + (b[2] + 0.002) * 100 + "%;height:" + (b[3] + 0.002) * 100 + "%"; L.appendChild(e); });
      lines.push([[(bp[0][0] + bp[0][2] / 2) * 1000, (bp[0][1] + bp[0][3] + 0.003) * 1000, bp[0][3] * 600], [(bo[bo.length - 1][0] + bo[bo.length - 1][2] / 2) * 1000, (bo[bo.length - 1][1] + bo[bo.length - 1][3] + 0.003) * 1000], "#8E44AD"]);
    }); });
    L.insertAdjacentHTML("afterbegin", '<svg viewBox="0 0 1000 1000" preserveAspectRatio="none">' + lines.map(function (l) { var dy = Math.max(l[0][1], l[1][1]) + Math.max(6, l[0][2] * 0.9); return '<path d="M' + l[0][0] + " " + l[0][1] + " C" + l[0][0] + " " + dy + " " + l[1][0] + " " + dy + " " + l[1][0] + " " + l[1][1] + '" fill="none" stroke="' + l[2] + '" stroke-width="2.5" vector-effect="non-scaling-stroke" stroke-linecap="round" stroke-dasharray="5 3"/>'; }).join("") + "</svg>");
    ov.parentNode.insertBefore(L, ov);
    // 무슨 색이 무엇인지: 화면 위 빈 곳에 표시
    var sc0 = app.querySelector("#eb-sc"), lw = document.createElement("div"); lw.id = "eb-svlg"; lw.className = "eb-svlg";
    lw.innerHTML = "<div>" + (LG.s ? '<i class="s"></i>주어' : "") + (LG.imp ? '<i class="s"></i>주어 (You) 생략 · 명령문' : "") + '<i class="v"></i>동사' + Object.keys(LG.o).map(function (k) { return '<i class="o"></i>' + k; }).join("") + (LG.p ? '<i class="p"></i>전치사<i class="q"></i>전치사의 목적어(명사)' : "") + '<button aria-label="닫기">✕</button></div>';
    lw.querySelector("button").onclick = function () { if (svOn === "all" && EB.posTog) { EB.posTog(); return; } svOn = -1; ebSvDraw(); };
    if (sc0) sc0.insertBefore(lw, sc0.firstChild);
  }
  var PPM = {}, ppOn = {};
  if (d.p5g) SVD.forEach(function (s) { (s[2] || []).forEach(function (pp) { pp[0].forEach(function (i) { PPM[i] = pp[0].concat(pp[1]); }); }); });
  function ebPpDraw() {
    var old = app.querySelector("#eb-ppl"); if (old) old.remove();
    var ks = Object.keys(ppOn); if (!ks.length) return;
    var L = document.createElement("div"); L.id = "eb-ppl"; L.className = "eb-svl";
    ks.forEach(function (k) {
      var ix = PPM[k].slice().sort(function (p, q) { return W[p][1] - W[q][1] || W[p][0] - W[q][0]; }), B = [];
      ix.forEach(function (i) { var r = W[i], l = B[B.length - 1]; if (l && Math.abs(r[1] - l[1]) < r[3] * 0.5 && r[0] >= l[0] && r[0] - (l[0] + l[2]) < 0.03) { l[2] = Math.max(l[0] + l[2], r[0] + r[2]) - l[0]; } else B.push([r[0], r[1], r[2], r[3]]); });
      B.forEach(function (b) { var e = document.createElement("div"); e.className = "eb-strk"; e.style.cssText = "left:" + (b[0] - 0.002) * 100 + "%;top:" + b[1] * 100 + "%;width:" + (b[2] + 0.004) * 100 + "%;height:" + b[3] * 100 + "%"; L.appendChild(e); });
    });
    ov.parentNode.insertBefore(L, ov);
  }
  // 문장 성분: 주어 / 동사의 목적어 / 전치사의 목적어 (명사 덩어리의 마지막 명사 = 중심 명사에만)
  var nounSpans = ebNounSpans(d, quant);
  var ROLE = {}, RRUN = {};
  (function () {
    var isNn = function (j) { var z = W[j], e = z && z[4] >= 0 ? G[z[4]] : null; return e && /(명사|대명사)/.test(e[0]) && !/접속사|관계/.test(e[0]); };
    var heads = function (ix) { var out = [], s = ix.slice().sort(function (a, b) { return a - b; }); s.forEach(function (j, k) { if (isNn(j) && !(s[k + 1] === j + 1 && isNn(j + 1))) out.push(j); }); return out; };
    var set = function (ix, r, force) { heads(ix).forEach(function (j) { if (force || !ROLE[j]) { ROLE[j] = r; var run = [j], k = j - 1; while (k >= 0 && isNn(k) && ix.indexOf(k) >= 0) { run.unshift(k); k--; } RRUN[j] = run; } }); };
    SVD.forEach(function (sv) { (sv[2] || []).forEach(function (pp) { set(pp[1], "전치사의 목적어", 1); }); });
    W.forEach(function (w, i) {
      var e = w[4] >= 0 ? G[w[4]] : null; if (!e || e[4] || !/^전치사/.test(e[0])) return;
      var run = [], j = i + 1;
      while (W[j] && run.length < 6) { var f = W[j][4] >= 0 ? G[W[j][4]] : null; if (!f || f[4] && !/명사/.test(f[0])) break; if (/(명사|대명사)/.test(f[0]) && !/접속사|관계/.test(f[0]) && !/^(i|he|she|we|they)$/i.test(String(W[j][6]).replace(/[^A-Za-z]/g, ""))) { run.push(j); if (/[.,;:!?)]$/.test(W[j][6]) || !(W[j + 1] && isNn(j + 1))) break; } else if (/^(형용사|과거분사|현재분사|숫자)/.test(f[0]) && !run.length) { } else break; j++; }
      if (run.length) set(run, "전치사의 목적어");
    });
    SVD.forEach(function (sv) { (sv[1] || []).forEach(function (c) { if (c[2] && c[2].length) { if (!c[3] || c[3] === 1) set(c[2], "동사의 목적어"); else { var o2 = c[2].slice().sort(function (x, y) { return x - y; }), run2 = []; for (var q = 0; q < o2.length; q++) { var f2 = W[o2[q]][4] >= 0 ? G[W[o2[q]][4]] : null; if (!f2 || !/(명사|형용사|숫자)/.test(f2[0]) || /접속사|관계/.test(f2[0])) break; run2.push(o2[q]); } if (run2.length) set(run2, "동사의 목적어"); } } }); });
    SVD.forEach(function (sv) { (sv[1] || []).forEach(function (c) { if (c[0] && c[0].length) set(c[0], "주어"); }); });
  })();
  nounSpans.forEach(function(span,i) {
    if (span.subject && span.head===i) ROLE[i]="주어";
    else if (span.subject && ROLE[i]==="주어") delete ROLE[i];
  });
  Object.keys(quant.heads).forEach(function(k){ ROLE[k]="주어"; RRUN[k]=[+k]; });
  Object.keys(quant.tail).forEach(function(k){ if (ROLE[k]==="주어") delete ROLE[k]; });
  // 접속사 뒤 형용사류(pp·형용사) → 2형식(주어 + be동사) 생략 설명 / 부사절 접속사 → 동사 2개
  // Prefer local clause annotations. For unannotated pages only use adjacent words.
  function ebNounRole(i) {
    function tag(j) { return String((W[j] && G[W[j][4]] || [])[0] || ""); }
    function token(j) { return String(W[j] && W[j][6] || ""); }
    function noun(j) { return /^(명사(?!절)|복합명사|대명사|고유명사|동명사)/.test(tag(j)); }
    function near(j) {
      var a=W[j-1], b=W[j];
      if (!a || !b || /[.,;:!?]$/.test(token(j-1)) || /^\([A-D]\)$/i.test(token(j))) return false;
      var h=Math.max(a[3],b[3]), gap=b[0]-a[0]-a[2];
      return Math.abs(a[1]-b[1])<h*.55 && gap>=-.004 && gap<.017 && !(a[5]>=0 && b[5]>=0 && a[5]!==b[5]);
    }
    var S="주어", O="동사의 목적어", P="전치사의 목적어";
    if (!noun(i) && !quant.heads[i]) return null;
    if (/^(?:\([A-D]\)|[a-z]+[’\x27]s)$/i.test(token(i))) return null;
    var h=i, first=i, r="", link=-1, inferred=false;
    // A noun inside a prepositional modifier has its own role, even in a long subject.
    while (near(h+1) && noun(h+1) && !/^대명사|^동명사/.test(tag(h+1)) &&
           !/^대명사/.test(tag(h)) && !/['’]s$/i.test(token(h)) && !/^(Mr|Mrs|Ms|Dr)\.?$/i.test(token(h+1)) && !/^동명사/.test(tag(h)) && !ROLE[h] && h-i<6) h++;
    while (first>0 && near(first) && first>i-8 &&
           /^(명사(?!절)|고유명사|복합명사|형용사|숫자|현재분사|과거분사)/.test(tag(first-1)) &&
           !/^\([A-D]\)$/i.test(token(first-1))) first--;
    var pair=(d.c||[]).concat(d.pn||[]).find(function(p){
      return p[0].indexOf(i)>=0 && p[0].length>1 && (p[1]==="복합명사" || /명$/.test(p[1])) &&
        p[0].every(function(j,k){return !k || (j===p[0][k-1]+1 && Math.abs(W[j][1]-W[j-1][1])<W[j][3]*1.9);});
    });
    if (pair) { first=Math.min(first,pair[0][0]); h=pair[0][pair[0].length-1]; }
    var prev=first-1, next=h+1;
    SVD.forEach(function(s) {
      (s[2] || []).forEach(function(pp) {
        if (pp[1].indexOf(h)>=0 && noun(h)) { r=P; link=pp[0][pp[0].length-1]; }
      });
      (s[1] || []).forEach(function(c) {
        if (r===P) return;
        if (c[0].indexOf(h)>=0 && ROLE[h]===S && !c[4]) { r=S; link=c[1][0]; }
        if (c[2] && c[2].indexOf(h)>=0 && ROLE[h]===O && (!c[3] || c[3]===1)) {
          r=O; link=c[1][c[1].length-1];
        }
      });
    });
    if (!r && near(first) && (/^전치사/.test(tag(prev)) || quant.cuts[prev])) {
      r=P; link=prev;
    }
    var outer=nounSpans[h], embedded=outer && outer.subject && outer.head<h &&
      outer.ix.some(function(k){return k>outer.head && k<h && /^(관계대명사|관계부사)/.test(tag(k));});
    if (embedded && near(first) && /^동사/.test(tag(prev)) &&
        !/수동태|자동사|2형식/.test(tag(prev)) && !/^(is|am|are|were|was|be|been|being|become|remain)$/i.test(token(prev))) {
      r=O; link=prev;
    }
    if (!r && quant.heads[h]) r=S;
    if (!r && ROLE[h]===S && !quant.tail[h] && nounSpans[h] && nounSpans[h].head===h) {
      r=S; inferred=true;
    }
    if (!r && ROLE[h]===O) { r=O; inferred=true; }
    if (!r && !embedded && !quant.tail[h] && !/^동명사/.test(tag(prev)) && near(next) && /^(조동사|동사)/.test(tag(next)) &&
        !/명령문|원형/.test(tag(next)) && !/^전치사/.test(tag(prev))) {
      r=S; link=next; inferred=true;
    }
    if (!r && near(first) && /^(동사|동명사|to부정사)/.test(tag(prev)) &&
        !/수동태|자동사|2형식/.test(tag(prev)) &&
        !/^(am|is|are|was|were|be|been|being|become|becomes|became|remain|remains|seem|seems|to)$/i.test(token(prev))) {
      r=O; link=prev; inferred=true;
    }
    if (!r || (r===S && quant.tail[h])) return null;
    if (link<0 && r===P && near(first) && /^전치사/.test(tag(prev))) link=prev;
    if (link<0 && r===O && near(first) && /^동사/.test(tag(prev))) link=prev;
    if (link<0 && r===S && near(next) && /^(조동사|동사)/.test(tag(next))) link=next;
    return {role:r, head:h, link:token(link), inferred:inferred};
  }
  function ebRoleTag(i,info) {
    if (!info) return "";
    var r=info.role, kind=r==="주어" ? "subject" : r==="동사의 목적어" ? "verb" : "prep";
    var phrase=info.head!==i && !(G[W[i][4]] || [])[4] ? "명사구 · " : "";
    return '<span class="eb-role eb-role-'+kind+'">'+phrase+r+(info.inferred ? ' (추정)' : '')+'</span>';
  }
  // Restore the clicked clause inside the definition popup. Do not fill test blanks.
  function ebExpansion(ix) {
    function w(i){return String(W[i] && W[i][6] || "");}
    function lower(i){return w(i).toLowerCase().replace(/^[^a-z]+|[^a-z]+$/g,"");}
    function entry(i){return W[i] && G[W[i][4]] || [];}
    function tag(i){return String(entry(i)[0] || "");}
    function close(i) {
      var a=W[i-1], b=W[i]; if (!a || !b || /[.!?;:]$/.test(w(i-1))) return false;
      var h=Math.max(a[3],b[3]), gap=b[0]-a[0]-a[2], dy=b[1]-a[1];
      return (Math.abs(dy)<.55*h && gap>=-.004 && gap<.018) ||
        (dy>.6*h && dy<1.69*h && b[0]<a[0] && !/^\([A-D]\)$/i.test(w(i)));
    }
    function bold(t){return "<b>"+esc(t)+"</b>";}
    function box(kind,t,detail) {
      return '<div class="eb-expansion"><strong>'+kind+' · 복원 예문</strong><div lang="en">'+t+'</div><small>'+esc(detail)+'</small></div>';
    }
    var rel="관계대명사절 축약", adv="부사절 축약", x=lower(ix), label=tag(ix);
    var conj=/^(when|while|before|after|since|if|unless|once|until|though|although|whenever|whereas)$/;
    var j=conj.test(x) && close(ix+1) ? ix+1 : ix, t=lower(j), p=tag(j);
    var ing=/ing$/.test(t), pp=/과거분사|형용사\(pp|관계대명사 축약/.test(p) || /ed$/.test(t);
    if (!ing && !pp) return "";
    var prev=close(j) ? lower(j-1) : "", c=conj.test(prev) ? prev : "";
    // 문장 분석 용법(d.u)이 있으면 그 기준으로: 진행형·수동태·완료·동명사는 축약 복원을 하지 않는다
    var uc=String(d.u && d.u[j] || "").split("|")[0];
    if (/^(ing_be|pp_be|pp_hv|ger_|pp_caus|past|v5p)/.test(uc) && !/축약|분사구문/.test(p) && !conj.test(prev)) return "";
    if (/^(ing_adv|pp_adv)$/.test(uc) && prev && !c) return "";
    var context=W.slice(Math.max(0,j-1),j+9).map(function(z){return z[6];}).join(" ").toLowerCase();
    // Reviewed clauses where the PDF text layer skips articles, blanks or punctuation.
    if (t==="left" && /items left in the building/.test(context)) return box(rel,"Any personal items "+bold("that are")+" left in the building that are not ______ within one week will be discarded.","left는 leave의 과거분사로, 앞의 items를 꾸며요.");
    if (t==="connecting" && /concourse connecting the hotel/.test(context)) return box(rel,"A concourse "+bold("that connects")+" the hotel to the conference center is available for ______ by our guests.","connecting은 앞의 concourse를 꾸며요. 단수이므로 connects를 써요.");
    if (t==="painted" && /hand painted by well-known graffiti/.test(context)) return box(rel,"Styleso ______ T-shirts "+bold("that are")+" hand-painted by well-known graffiti artists.","T-shirts가 그림이 그려지는 대상이므로 수동태로 풀어요.");
    if (t==="seeking" && /seeking new sources of income many regional orchards/.test(context)) return box(adv,bold("While many regional orchards were")+" seeking new sources of income, they ______ catering to tourists in the last few years.","주절과 부사절의 주어가 같아요. 동시 동작으로 보고 while로 풀었어요.");
    if (t==="approved" && /if approved by the planning board/.test(context)) return box(adv,"If "+bold("the ______ is")+" approved by the planning board, it will occur in March.","if는 남고 주어와 be동사가 생략됐어요. 빈칸이 포함된 주어를 짧게 표시했어요.");
    if (t==="choosing" && /while choosing the right apartment/.test(context)) return box(adv,"Our expert housing agents help clients remain within ______ budgets while "+bold("the clients are")+" choosing the right apartment.","아파트를 고르는 사람은 clients예요.");
    if (t==="combining" && /combining humor and musical talents/.test(context)) return box(adv,bold("Because the ______ by the Arieli Sisters combine")+" humor and musical talents, they have attracted large audiences to Café Baron.","이유로 해석해 because를 쓴 예문이에요.");
    if (t==="hiring" && /after hiring an additional manager/.test(context)) return box(adv,"After "+bold("the company hired")+" an additional manager, employee productivity increased ______.","채용한 주체를 회사로 가정해 쓴 예문이에요.");
    if (t==="trying" && /before trying to install your new/.test(context)) return box(adv,"Please read carefully through all ______ materials before "+bold("you try")+" to install your new Simplematch word processing software.","명령문의 생략된 주어 you를 넣고 trying을 try로 풀었어요.");
    if (t==="attending" && /since attending the seminar four months ago/.test(context)) return box(adv,"Salespeople at Lindsey Automotive have steadily increased ______ level of service since "+bold("they attended")+" the seminar four months ago.","since 뒤에 주절의 주어를 받는 they를 넣고 과거 시제로 풀었어요.");
    if(t==="containing" && prev==="spreadsheet") return box(rel,"The spreadsheet "+bold("which contains")+" data …","containing은 spreadsheet를 수식해요. 상태를 나타내는 contain은 여기서 단순현재로 풀어요.");
    if(t==="presenting" && /while presenting the annual budget/.test(context))return box(adv,"Ms. Asik faced some technical difficulties while "+bold("she was")+" presenting the annual budget.","주절의 주어 Ms. Asik을 she로 받아요.");
    if(t==="interviewing" && /after interviewing job candidates/.test(context))return box(adv,"After "+bold("we interviewed")+" job candidates for the editorial position all day, we …","주절과 부사절의 주어가 we로 같아요.");
    if(t==="signing" && /agreement/.test(lower(j-2)) && c==="before")return box(adv,"… before "+bold("they sign")+" the agreement.","계약서에 서명하는 고객들을 they로 받아요.");
    if(t==="shipped" && /packages shipped via express mail/.test(context))return box(rel,"… oversized packages "+bold("which are")+" shipped via express mail.","발송되는 대상인 packages를 수식해요.");
    if(t==="manufactured" && /products manufactured by saulsberry/.test(context))return box(rel,"… several products "+bold("which are")+" manufactured by Saulsberry Optical.","제조되는 대상인 products를 수식해요.");
    if(t==="representing" && /letters to the editor$/i.test(W.slice(Math.max(0,j-4),j).map(function(y){return y[6];}).join(" ")))return box(rel,"The Singapore Times welcomes letters to the editor "+bold("that represent")+" a ______ variety of viewpoints.","representing은 editor가 아닌 letters를 수식해요.");
    if(t==="based" && /planners based in lilongwe/.test(context))return box(rel,"… Maravi Urban Planners, "+bold("which is")+" based in Lilongwe, …","회사 이름 전체를 단수로 보고 풀어 쓴 예문이에요.");
    if(t==="leaving" && c==="before" && lower(j-2)==="to")return box(adv,"Before "+bold("you leave")+", …","주어를 you로 가정한 절의 예시예요.");
    if(t==="depending" || /^(including|according|regarding|excluding)$/.test(t))return "";
    if (/hearing protection devices/.test(context) && t==="hearing") return "";
    if (SVD.some(function(s){return s[1].some(function(a){return a[1].indexOf(j)>=0 && !/축약|분사구문/.test(p);});})) return "";
    if (/^(is|am|are|was|were|be|been|have|has|had|being|will|would|could|should|to)$/.test(prev)) return "";
    var named=/관계대명사.*(축약|생략)|관계절 축약/.test(p), adverb=/부사절 축약|분사구문/.test(p);
    if (!named && !adverb && !c && !/^(현재분사|과거분사|형용사\(pp|형용사\(과거분사)/.test(p) && !(ing && /^동명사/.test(p))) return "";
    if (!named && !adverb && /^(복합명사|전치사|접속사|명사|부사|숙어)/.test(p)) return "";
    var plural=function(n){return /^(we|you|they|those|these|people|children|men|women|personnel|staff)$/.test(n) || /s$/.test(n) && !/(ss|us|is|news)$/.test(n);};
    function be(n,past){return past ? (plural(n)?"were":"was") : n==="i"?"am":plural(n)?"are":"is";}
    function tail(stop) {
      var out=[];
      for(var k=j+1;k<stop && k<=j+12 && close(k);k++){
        if (/[,;:]$/.test(w(k-1)) || /^(조동사|관계대명사|관계부사|등위접속사)/.test(tag(k)) || (/^동사/.test(tag(k)) && lower(k-1)!=="to") || /^\([A-D]\)$/.test(w(k))) break;
        if (k>j+1 && /^(which|that|who|if|when|unless|while|before|after|please)$/i.test(lower(k)))break;
        if (k>j+1 && /^(형용사|부사)/.test(tag(k)) && /^(명사|부사)/.test(tag(k-1)) && !/^(the|a|an|my|his|its|her|their|our)$/.test(lower(k)))break;
        out.push(w(k).replace(/[.,;:!?]+$/,""));
      }
      while(out.length && /^(and|or|the|a|an|of|to|in|for|by|with)$/i.test(out[out.length-1]))out.pop();
      return out.length?" "+esc(out.join(" ")):"";
    }
    if (!named && !adverb && !c && (!close(j+1) || /^\([A-D]\)$/i.test(w(j-1)) || /^(have|has|had|get|got|keep|kept|make|made|find|found)$/.test(lower(j-2)))) return "";
    if(!named && !adverb && !c && /^(형용사|과거분사)/.test(p) && /^(명사|고유명사|형용사|과거분사)/.test(tag(j+1)))return "";
    if(!named && !adverb && !c && !ing && !/^(by|in|on|at|for|with|from|during|via|under|between|through|before|after|since|as)$/.test(lower(j+1)) && !/^(조동사|동사)/.test(tag(j+1)))return "";
    if (!c && !named && !adverb && /^(have|has|had|get|got|keep|kept|make|made|find|found)$/.test(lower(j-3)))return "";
    if (c || adverb || (!prev && /^(현재분사|과거분사)/.test(p) && !/^(starting|including|according|following|regarding)$/.test(t) && W.slice(j,j+8).some(function(z,k){return /,$/.test(z[6]) && close(j+k);}))) {
      var subject="", head="", past=false, stop=j+13;
      var sv=SVD.find(function(s){return s[0].indexOf(j)>=0;});
      var main=sv && sv[1].find(function(a){return a[4] || a[0].some(function(k){return /[a-z]/i.test(w(k)) && k!==j;});});
      if(main && main[4]) {subject=head="you"; if(main[1][0]>j)stop=main[1][0];}
      else if(main) {
        var ids=main[0].filter(function(k){return /[a-z]/i.test(w(k));}).sort(function(a,b){return a-b;});
        if(ids.length && ids.indexOf(j)<0 && ids.length<=8) {
          subject=ids.map(w).join(" "); head=lower(ids.find(function(k){return ROLE[k]==="주어";}) || ids[ids.length-1]);
          if(ids[0]>j)stop=ids[0];
          past=/^(was|were|had|did|made|went|took|found|said|began|came|saw)$|ed$/.test(lower(main[1][0]));
        }
      }
      if(!subject) {
        for(var z=j+1;z<j+14 && close(z);z++) {
          if (/^(i|we|they|he|she|it|you)$/.test(lower(z)) && /^(동사|조동사)/.test(tag(z+1))) {subject=w(z);head=lower(z);stop=z;break;}
          if (/^(please)$/.test(lower(z)) || /명령문/.test(tag(z))) {subject=head="you";stop=z;break;}
        }
      }
      var unknown=!subject;
      if(unknown) {subject=ing?"they":"it";head=subject;}
      if (t==="having" && /과거분사/.test(tag(j+1))) return box(adv,"After "+bold(subject+" had")+" "+esc(lower(j+1))+" …","having + 과거분사는 주절보다 앞선 동작을 나타내요.");
      if(t==="having" && (!close(j+1) || lower(j+1)==="having" || !c))return "";
      if(adverb && !c && !close(j+1)) return "";
      if(subject!=="I" && /^(The |A |An |They$|We$|She$|He$|It$|You$)/.test(subject))subject=subject[0].toLowerCase()+subject.slice(1);
      var con=c || (ing?"while":"when"), base=String(entry(j)[2]||"").split(/[\s,(]/)[0];
      if (unknown && !c && adverb && !/^[A-Z]/.test(w(j))) return "";
      var aux=be(head,past);
      var body=bold(subject+" "+aux)+" "+esc(t);
      if(ing && /^(before|after|since)$/.test(con) && /^[a-z]+$/.test(base) && !past && !unknown && (plural(head)||head==="i")) body=bold(subject+" "+base);
      if (unknown && ing && /^(before|after|since)$/.test(con)) {
        var fallback={beginning:"begin",signing:"sign",leaving:"leave",ordering:"order",trying:"try",taking:"take",writing:"write",making:"make",submitting:"submit"};
        var stem=base || fallback[t];
        if (stem && /^[a-z]+$/.test(stem))body=bold(subject+" "+stem);
      }
      var lead=con[0].toUpperCase()+con.slice(1);
      return box(adv,(c?esc(lead):bold(lead))+" "+body+tail(stop)+", …",unknown?"주어를 "+subject+"로 가정한 절의 예시예요.":c?"남아 있는 접속사 뒤에 주절과 같은 주어를 넣어 풀었어요.":"생략된 접속사를 "+con+"로 가정한 예문이에요.");
    }
    var n=lower(j-1);
    if (!named && !tail(j+13) && !/^(동사|조동사)/.test(tag(j+1))) return "";
    if (!prev || /[,;]$/.test(w(j-1)) || !n || /^(i|we|they|you|he|she|it|him|her|us|them)$/.test(n)) return "";
    if(!named && !/^(those|anyone|someone)$/.test(n) && /^(동명사|형용사)/.test(p) && !/^(명사|고유명사|복합명사)/.test(tag(j-1)))return "";
    if(!named && n!=="those" && (!/^(명사(?!절)|복합명사|고유명사|대명사)/.test(tag(j-1)) || /^(keep|kept|find|found|make|made|leave|left|have|has|had|get|got)$/.test(lower(j-2)))) return "";
    if(!named && !ing && /^(a|an|the|my|your|his|our|their|its)$/.test(lower(j+1)))return "";
    if(!named && /^동명사/.test(p) && !/^(조동사|동사)/.test(tag(j+1)) && !W.slice(j+1,j+8).some(function(z){return /^(will|can|must|are|is|were|was)$/i.test(z[6]);})) return "";
    var human=/^(those|anyone|someone|people|person|men|women|children|staff|artists?|attendees?|employees?|customers?|passengers?|members?|guests?|visitors?|residents?|applicants?|participants?|candidates?|workers?|clients?|patrons?|students?|managers?|users?|drivers?|travelers?|technicians?|representatives?)$/.test(n);
    return box(rel,esc(w(j-1))+" "+bold((human?"who":"which")+" "+be(n,false))+" "+esc(t)+tail(j+13)+" …","앞 명사 "+w(j-1)+" 수식 · "+(ing?"능동 진행형으로 풀어 쓴 예문이에요.":"관계대명사와 be동사를 넣어 수동태로 풀었어요."));
  }
  function ebRules(ix, g, expanded) {
    var L = [];
    var P = function (j) { var z = W[j]; return z && z[4] >= 0 && G[z[4]] ? G[z[4]] : null; };
    var wd = function (j) { return W[j] ? String(W[j][6]).toLowerCase().replace(/[^a-z'-]/g, "") : ""; };
    var raw = function (j) { return W[j] ? String(W[j][6]).replace(/[^A-Za-z'-]/g, "") : ""; };
    var endP = function (j) { return W[j] && /[.,;:!?)]$/.test(W[j][6]); };
    var isN = function (e) { return e && /(명사|대명사)/.test(e[0]) && !/접속사/.test(e[0]); };
    var DET = /^(the|a|an|all|this|that|these|those|some|any|each|every|many|much|no|several|few|other|another|both|either|neither|such|next|last|key|right|own|same|half|third|further|additional|lower)$/;
    var isC = function (e) { return e && !e[4] && /부사절 접속사/.test(e[0]); };
    var isA = function (j) {
      var e = P(j); if (!e || e[4] || !/^(과거분사|형용사)/.test(e[0]) || /관사|소유격|한정|지시|수량|숫자|비교급|최상급/.test(e[0]) || DET.test(wd(j))) return false;
      if (/^과거분사/.test(e[0])) return true;
      var n2 = P(j + 1); return endP(j) || !n2 || /^(전치사|부사|to부정사|숙어|등위|부사절|접속사|동사|5형식)/.test(n2[0]);
    };
    var isPart = function (j) { var e = P(j); return e && !e[4] && /^(현재분사|과거분사|형용사|동명사|동사)/.test(e[0]) && /(ing|ed)$/.test(wd(j)) && wd(j).length > 4; };
    var ADV5 = /^(after|before|while|when|since)$/;
    var EMO = /^(satisf|pleas|interest|amus|confus|amaz|excit|disappoint|surpris|impress|bor|tir|frustrat|embarrass|overwhelm|thrill|delight|astonish|shock|annoy|fascinat|encourag|discourag|reliev|worr|depress|exhaust)(ing|ed|ied)$/;
    var V5 = /\b(ask|asked|asks|require|required|requires|request|requested|urge|urged|invite|invited|persuade|persuaded|allow|allowed|allows|encourage|encouraged|expect|expected|advise|advised|remind|reminded|instruct|instructed|enable|enabled|permit|permitted|want|wants|wanted)\b/i;
    var nb = function (j, k) { var a = W[j], b = W[k]; if (!a || !b) return false; var h = Math.max(a[3], b[3]); if (Math.abs(a[1] - b[1]) < h * 0.5) return b[0] - (a[0] + a[2]) < 0.07 && b[0] > a[0]; return b[1] > a[1] && b[1] - a[1] < h * 1.6 && b[0] < a[0]; };
    var _P = P; P = function (j) { if (j !== ix && !(j < ix ? (function () { for (var t = j; t < ix; t++) if (!nb(t, t + 1)) return false; return true; })() : (function () { for (var t = ix; t < j; t++) if (!nb(t, t + 1)) return false; return true; })())) return null; return _P(j); };
    var _wd = wd; wd = function (j) { return P(j) || j === ix ? _wd(j) : ""; };
    var w0 = wd(ix), st = w0.slice(0, 4);
    if (st.length === 4 && !g[4] && [ix - 1, ix + 1].some(function (j) { return _wd(j).slice(0, 4) === st; })) { var _P2 = P; P = function (j) { return j === ix ? _P2(j) : null; }; }
    // 부사절 접속사: 동사 2개
    var cw = "", aw = "";
    var ci = -1;
    if (isC(g) && isA(ix + 1)) { cw = raw(ix); aw = raw(ix + 1); ci = ix; }
    else if (!g[4] && /^(과거분사|형용사)/.test(g[0]) && isC(P(ix - 1)) && isA(ix)) { cw = raw(ix - 1); aw = raw(ix); ci = ix - 1; }
    else if (g[4] && g[3]) { var mm = /^(than|as|if|when|once|unless|while|though|although|until|before|after|where|whenever)\s+(\w+ed|forecast|usual|normal|necessary|possible|needed|applicable|available|appropriate)$/i.exec(String(g[3]).trim()); if (mm) { cw = mm[1]; aw = mm[2]; } }
    if (/부사절 접속사/.test(g[0]) || cw) L.push("부사절 접속사 → 주어 + 동사, 주어 + 동사 (동사 2개 나옴)");
    if (cw && !expanded) L.push("2형식 생략: " + esc(cw) + " <b>(주어 + be동사)</b> " + esc(aw) + " — 접속사 다음에 형용사류(pp·형용사)가 혼자 오면 2형식의 주어 + be동사가 생략된 것. 형용사가 단독으로 남는 형식은 2형식뿐");
    // after·before·while·when·since + ing → 분사구문
    var c5 = ADV5.test(w0) && /ing$/.test(wd(ix + 1)) ? ix : (/ing$/.test(w0) && ADV5.test(wd(ix - 1)) ? ix - 1 : -1);
    if (c5 >= 0 && !expanded && !g[4]) L.push("접속사 뒤의 -ing는 주절과 주어가 같은지 확인하세요.");
    // 두 단어 이상 한 덩어리 전치사 (because of · due to · instead of …)
    if (g[4] && /^전치사/.test(g[0]) && /\s/.test(String(g[3] || "").trim())) L.push("<b>" + esc(String(g[3]).trim()) + "</b>까지가 한 단어 — 전치사 → 뒤에 명사 (전치사의 목적어), 동사가 바로 못 옴" + (/^because of$/i.test(String(g[3]).trim()) ? " · because + 주어 + 동사(부사절 접속사) / because of + 명사(전치사)" : /^(due|owing) to$|^thanks to$/i.test(String(g[3]).trim()) ? " · to는 to부정사의 to가 아니라 전치사의 일부" : /^instead of$/i.test(String(g[3]).trim()) ? " · instead 혼자면 부사" : ""));
    // 명사절 접속사
    if (/명사절 접속사/.test(g[0])) L.push("명사절 접속사도 명사 — 대신 명사절부터 다시 주어 + 동사가 시작되고, 그 동사에 따라 뒤에 형용사가 올지 명사가 올지 결정 (동사 2개 나옴)" + (/^(that|if)$/.test(w0) ? " · that·if는 전치사 뒤에 못 옴" : ""));
    // 관계사
    if (/^관계/.test(g[0])) L.push("관계사 — 앞 명사를 꾸며 주는 절이 시작됨: 명사 + 관계사 + (주어) + 동사 (동사 2개 나옴)");
    // 전치사 + ing + a·an·the + 명사
    var pj = /^전치사/.test(g[0]) && /ing$/.test(wd(ix + 1)) ? ix + 1 : (/ing$/.test(w0) && P(ix - 1) && /^전치사/.test(P(ix - 1)[0]) ? ix : -1);
    if (pj >= 0 && !g[4] && !(c5 >= 0)) L.push("전치사 다음엔 동사가 못 온다 → 전치사 + ing(동명사)" + (/^(a|an|the)$/.test(wd(pj + 1)) || isN(P(pj + 1)) ? " + " + esc(raw(pj + 1)) + " … (ing 뒤 명사 = ing의 목적어)" : ""));
    // 감정동사
    if (!g[4] && EMO.test(w0)) L.push("감정동사 ing / ed — 꾸며 주는 대상이 <b>사물이면 ing, 사람이면 ed</b>");
    // 명사 앞 ing/ed (명사 바로 앞)
    else if (!/^(ing_adv|pp_adv|ing_post|pp_post|ger_|ing_be|pp_be|pp_hv|past)/.test(String(d.u && d.u[ix] || "")) && !expanded && !cw && isPart(ix) && !(c5 >= 0) && !(pj >= 0) && isN(P(ix + 1)) && !(P(ix - 1) && /^(동사|조동사)/.test(P(ix - 1)[0]) && /^(is|are|was|were|be|been|being|am|has|have|had)$/.test(wd(ix - 1))) && (/^(현재분사|과거분사|형용사)/.test(g[0]))) L.push("명사 바로 앞 ing / ed — <b>자동사면 ing, 아니면 pp</b> (자동사 예: remain · expire · exist · exit · last · occur · surround · act)");
    // 명사 뒤 ing / pp (관계대명사 생략)
    else if (!/^(ing_adv|pp_adv|ger_|ing_be|pp_be|pp_hv|past)/.test(String(d.u && d.u[ix] || "")) && !expanded && !cw && isPart(ix) && /^(현재분사|과거분사)/.test(g[0]) && isN(P(ix - 1)) && !endP(ix - 1) && !(pj >= 0) && !(c5 >= 0)) {
      if (/ing$/.test(w0)) L.push("명사 뒤 ing = 관계대명사 생략 — 명사 + (관계사) + 동사에서 관계사가 앞 명사를 반복해서 생략되고, 관계사가 있었다는 표시로 동사를 ing로 바꾼 것");
      else L.push("명사 뒤 pp = 관계대명사 생략 — 명사 + (관계사 + be동사) + pp에서 pp는 형용사, 형용사가 단독으로 쓰이는 형식은 2형식뿐이라 의미 없는 be동사도 함께 생략 (being pp → being 생략)");
    }
    // those + pp / ing
    if (!expanded && !g[4] && /^those$/.test(wd(ix - 1)) && /(ing|ed)$/.test(w0)) L.push("those + " + esc(raw(ix)) + " = Those who are " + esc(raw(ix)) + " → being → being 생략");
    // 5형식 + to부정사 / be pp to
    if (/5형식 수동태/.test(g[0])) L.push(/관계대명사 생략/.test(g[0]) ? "5형식 수동태 be pp + to부정사 = 명령문 → <b>「~해야만 한다」</b> · 명사 + (관계사 + be동사) + pp + to부정사에서 관계사 + be동사 생략" : "5형식 수동태 be pp + to부정사 = 명령문 (관계사 생략 아님) → <b>「주어가 ~해야만 한다」</b> · 동사 뒤 목적어(명사) 없음 → 수동");
    else if (g[4] && g[3] && V5.test(g[3]) && /\bto$/i.test(String(g[3]).trim())) L.push("5형식: 명사 + to부정사 / be pp + to부정사 → <b>「(명사)가 ~해야만 한다」</b>로 해석");
    // have pp
    if (g[4] && /현재완료|과거완료|have pp/.test(g[0]) && !/수동/.test(g[0])) L.push("have pp의 pp는 동사 — 타동사면 뒤에 명사(목적어)가 와야 함");
    // 수동태
    if (g[4] && /수동/.test(g[0]) && !/5형식/.test(g[0])) L.push("동사 뒤에 목적어(명사)가 없으면 수동 — be pp / be being pp / have been pp");
    // in order for
    if ((w0 === "for" && wd(ix - 1) === "order" && wd(ix - 2) === "in") || (g[4] && /^in order for\b/i.test(String(g[3] || "")))) L.push("in order for = in order to 사이에 for + 의미상의 주어 → 「(의미상의 주어)가 ~하기 위해서」");
    // 명령문
    if (w0 === "please" && !g[4]) L.push("명령문 — you must가 생략된 문장");
    return L.map(function (t) { return '<div class="rl">' + t + "</div>"; }).join("");
  }
  // 🔤 품사 버튼: 쪽 위 모든 단어 아래에 품사 + 문장 구조(주어·동사·목적어)를 한꺼번에 표시
  function ebPosShort(p) {
    p = String(p || "");
    if (/부사절 접속사/.test(p)) return ["부사절접", "c"]; if (/명사절 접속사/.test(p)) return ["명사절접", "c"];
    if (/^관계/.test(p)) return ["관계사", "c"]; if (/등위/.test(p)) return ["등위접", "c"]; if (/상관/.test(p)) return ["상관접", "c"];
    if (/^숙어/.test(p)) return ["숙어", "i"]; if (/^to부정사|to부정사/.test(p) && !/^동사/.test(p)) return ["to부정사", "v"];
    if (/^과거분사/.test(p)) return ["pp", "a"]; if (/^현재분사/.test(p)) return ["ing", "a"]; if (/^동명사/.test(p)) return ["동명사", "n"];
    if (/^(동사|조동사|5형식)/.test(p)) return ["동", "v"];
    if (/^전치사/.test(p)) return ["전", "p"]; if (/^부사/.test(p)) return ["부", "d"];
    if (/^형용사/.test(p)) return ["형", "a"];
    if (/(명사|대명사)/.test(p)) return ["명", "n"];
    if (/^숫자/.test(p)) return ["형", "a"];
    return [p.replace(/\(.*$/, "").slice(0, 4), ""];
  }
  function ebPosDraw() {
    var old = app.querySelector("#eb-posl"); if (old) old.remove(); var oldg = app.querySelector("#eb-poslg"); if (oldg) oldg.remove();
    if (ls("ebpos") !== "1") return;
    var L = document.createElement("div"); L.id = "eb-posl"; L.className = "eb-posl"; var seen = {};
    W.forEach(function (w, i) {
      var g = w[4] >= 0 ? G[w[4]] : null; if (!g || !g[0] || w[1] < 0.075) return;
      var lab = ebPosShort(g[0]), x = w[0] + w[2] / 2, y = w[1] + w[3] * 0.9; 
      if (ROLE[i] && RRUN[i] && lab[1] === "n") { var rr = RRUN[i].filter(function (k) { return Math.abs(W[k][1] - w[1]) < 0.004; }), bx0 = Math.min.apply(null, rr.map(function (k) { return W[k][0]; })), bx1 = Math.max.apply(null, rr.map(function (k) { return W[k][0] + W[k][2]; })), bb = document.createElement("div"); bb.className = "eb-rb " + (ROLE[i] === "주어" ? "s" : ROLE[i] === "동사의 목적어" ? "o" : "q"); bb.innerHTML = "<b>" + ROLE[i] + "</b>"; bb.style.cssText = "left:" + (bx0 - 0.002) * 100 + "%;top:" + (w[1] - 0.002) * 100 + "%;width:" + (bx1 - bx0 + 0.004) * 100 + "%;height:" + (w[3] + 0.004) * 100 + "%"; L.appendChild(bb); }
      if (g[4]) {
        var k = w[4] + ":" + Math.round(w[1] * 200); if (seen[w[4]] && seen[w[4]].some(function (z) { return Math.abs(z - w[1]) < 0.06; })) return;
        (seen[w[4]] = seen[w[4]] || []).push(w[1]);
        var grp = W.filter(function (z) { return z[4] === w[4] && Math.abs(z[1] - w[1]) < 0.004; }); var x0 = Math.min.apply(null, grp.map(function (z) { return z[0]; })), x1 = Math.max.apply(null, grp.map(function (z) { return z[0] + z[2]; })); x = (x0 + x1) / 2;
      }
      var e = document.createElement("span"); e.className = "eb-pt " + lab[1]; e.textContent = lab[0];
      e.style.left = x * 100 + "%"; e.style.top = y * 100 + "%"; L.appendChild(e);
    });
    ov.parentNode.insertBefore(L, ov);
    var sc0 = app.querySelector("#eb-sc"), lg = document.createElement("div"); lg.id = "eb-poslg"; lg.className = "eb-poslg";
    lg.innerHTML = '<div><span class="k s">주어</span><span class="k o">동사의 목적어</span><span class="k q">전치사의 목적어</span><span class="sep"></span><span class="eb-pt n">명</span><span class="eb-pt v">동</span><span class="eb-pt a">형</span><span class="eb-pt d">부</span><span class="eb-pt p">전</span><span class="eb-pt c">접속사</span><span class="eb-pt i">숙어</span><button aria-label="닫기">✕</button></div>';
    lg.querySelector("button").onclick = function () { EB.posTog(); };
    if (sc0) sc0.insertBefore(lg, sc0.firstChild);
  }
  EB.posTog = function () {
    var on = ls("ebpos") !== "1"; ls("ebpos", on ? "1" : "0");
    document.querySelectorAll(".mkst .eb-posf").forEach(function (b) { b.classList.toggle("on", on); });
    ebHide(); if (svOn === "all") { svOn = -1; ebSvDraw(); } ebPosDraw();
    if (on) ebToast("품사 · 주어/목적어 보기 켜짐");
  };
  ls("ebpos", "0");
  ov.onclick = function (e) {
    var el = e.target.closest(".eb-w"); if (!el) return;
    var w = W[+el.dataset.i], g = w[4] >= 0 ? G[w[4]] : null, a = w[5] >= 0 && A[w[5]] ? ebGrp(d, w[5]) : null;
    if (PPM[+el.dataset.i]) { var pk = +el.dataset.i; if (ppOn[pk]) delete ppOn[pk]; else ppOn[pk] = 1; ebPpDraw(); }
    var sk = undefined; // 주어·동사·목적어 색 박스 표시는 끔 (2026-11-05 요청)
    if (sk !== undefined) { if (svOn === sk) { svOn = -1; ebSvDraw(); ebHide(); return; } svOn = sk; ebSvDraw(); }
    else if (svOn !== "all" && svOn >= 0) { svOn = -1; ebSvDraw(); }
    ebHide();
    el.classList.add("on");
    var group = nounSpans[+el.dataset.i];
    function samePart(j) {
      var i=+el.dataset.i;
      for (var k=Math.min(i,j);k<Math.max(i,j);k++) if (quant.cuts[k]) return false;
      return true;
    }
    if (group) ov.querySelectorAll(".eb-w").forEach(function(x) {
      var j=+x.dataset.i;
      if (group.ix.indexOf(j)>=0) x.classList.add("on");
      if (j===group.head) x.classList.add("eb-head-word");
    });
    var PNK = null; try { PNK = ebPhrase(d, +el.dataset.i); if (PNK && !PNK.pn) PNK = null; } catch (_) { PNK = null; }
    if (!PNK && g && g[4] && (!group || !/^복합명사/.test(g[0]))) ov.querySelectorAll(".eb-w").forEach(function (x) { var y = W[+x.dataset.i]; if (y[4] === w[4] && samePart(+x.dataset.i)) x.classList.add("on"); });
    if (a) { var gi = (d.aq && d.aq[w[5]]) || [w[5]]; ov.querySelectorAll(".eb-w").forEach(function (x) { if (gi.indexOf(W[+x.dataset.i][5]) >= 0 && !x.classList.contains("on")) x.classList.add("play"); }); }
    var word = w[6] || (g && g[3]) || "";
    var CK = null; try { CK = ebPhrase(d, +el.dataset.i); if (!CK && !(g && g[4])) CK = ebChunk(W, G, +el.dataset.i); } catch (_) { CK = null; }
    if (CK && !CK.ix.every(samePart)) CK=null;
    // Drop a dictionary match that straddles unrelated answer columns.
    if (CK && /^복합명사/.test(CK.lab) && CK.ix.some(function(j,k) {
      if (!k) return false;
      var prev=W[CK.ix[k-1]], next=W[j];
      return !prev || !next || Math.abs(next[1]-prev[1])>Math.max(prev[3],next[3])*2.5;
    })) CK=null;
    var groupText = "", groupInfo = "";
    if (group) {
      groupText = group.ix.map(function(j){ return String(W[j][6] || ""); }).join(" ").replace(/[.,;:!?]+$/, "");
      var headText = String(W[group.head][6] || "").replace(/[.,;:!?]+$/, "");
      var same = CK && CK.ix.length===group.ix.length && CK.ix.every(function(j){return group.ix.indexOf(j)>=0;});
      var sameGloss = g && g[4] && String(g[3]||"").toLowerCase()===groupText.toLowerCase();
      groupInfo = '<div class="eb-noun-info"><div>' + (group.subject ? '주어 전체' : '복합명사') +
        ' <span>중심 명사 <b>' + esc(headText) + '</b></span></div>' +
        (same || sameGloss ? '' : '<strong>' + esc(groupText) + '</strong>') + '</div>';
    }
    if (CK) ov.querySelectorAll(".eb-w").forEach(function (x) { if (CK.ix.indexOf(+x.dataset.i) >= 0) x.classList.add("on"); });
    var ckT = CK && CK.tx ? CK.tx : CK ? CK.ix.map(function (j) { var y = W[j], gy = y[4] >= 0 ? G[y[4]] : null; return String(y[6] || (gy && gy[3]) || "").replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, ""); }).join(" ") : "";
    // 2026-12-21 아래쪽 관련 표현(표·목록)에 같은 표현이 있으면 형광 표시
    var gT = (g && g[4]) ? W.map(function (y, j) { return j; }).filter(function (j) { return W[j][4] === w[4] && samePart(j) && Math.abs(W[j][1] - w[1]) < 0.004; }).sort(function (p1, p2) { return W[p1][0] - W[p2][0]; }).map(function (j) { return String(W[j][6] || "").replace(/^[^A-Za-z']+|[^A-Za-z']+$/g, ""); }).join(" ") : "";
    if (CK && CK.dc) gT = ckT; // 쪽 데이터에 든 묶음이 우선
    try { ebRelMark(W, +el.dataset.i, gT || ckT || word); } catch (_) {}
    var pop = document.createElement("div"); pop.className = "eb-pop";
    var tapped=+el.dataset.i, expansion=PNK?"":ebExpansion(tapped), roleInfo=expansion?null:ebNounRole(tapped), roleTag=ebRoleTag(tapped,roleInfo);
    var meaning=g && g[1];
    if (expansion && g) {
      meaning=String(meaning||"").split(/ · (?:부사절 축약|명사 뒤|분사구문)/)[0];
      var focus=String(word).toLowerCase();
      if (focus==="left" && /items.*left in the building/.test(expansion)) meaning="두고 간, 남겨진";
      if (focus==="approved" && /planning board/.test(expansion)) meaning="승인된";
      if (focus==="connecting" && /concourse/.test(expansion)) meaning="연결하는";
      if (focus==="seeking" && /orchards/.test(expansion)) meaning="찾으면서";
      if (focus==="painted" && /T-shirts/.test(expansion)) meaning="그려진";
    }
    var roleNote="";
    if (roleInfo && roleInfo.link && !roleInfo.inferred) {
      var governing=esc(roleInfo.link);
      if (roleInfo.role==="동사의 목적어") roleNote='<div class="eb-role-note">동사 <b>'+governing+'</b>의 목적어</div>';
      if (roleInfo.role==="전치사의 목적어") roleNote='<div class="eb-role-note">전치사 <b>'+governing+'</b>의 목적어</div>';
    }
    var useTx = window.ebUse && !(roleInfo && /^n_/.test(String(d.u && d.u[tapped] || ""))) ? window.ebUse(d, tapped) : "";
    var useRow = useTx ? `<div class="rl eb-use"><b>용법</b> ${useTx}</div>` : "";
    pop.innerHTML = `<button class="x" aria-label="닫기">×</button>` + groupInfo +
      (CK ? `<div class="eb-ck"><div><span class="wd">${esc(ckT)}</span><span class="ps">${esc(CK.lab)}</span>${PNK ? roleTag : ""}</div>${CK.mn ? `<div class="mn">${esc(CK.mn)}</div>` : ""}</div>` : "") +
      (CK && !PNK && window.ebMore ? window.ebMore(d, tapped, CK).map(function (c) { return `<div class="eb-ck"><div><span class="wd" style="font-size:.92em">${esc(c[3] || c[0].map(function (j) { return String(W[j][6] || "").replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, ""); }).join(" "))}</span><span class="ps">${esc(c[1])}</span></div>${c[2] ? `<div class="mn">${esc(c[2])}</div>` : ""}</div>`; }).join("") : "") +
      (PNK ? roleNote + ebRules((PNK.ix.filter(function (j) { return ROLE[j]; })[0] || PNK.ix[PNK.ix.length - 1]), ["고유명사", "", "", "", 0]) : g ? `<div><span class="wd">${esc(g[4] ? g[3] : word)}</span><span class="ps">${esc(g[0])}</span>${roleTag}${g[2] ? `<span class="bs">원형 ${esc(g[2])}</span>` : ""}</div><div class="mn">${esc(meaning)}</div>${roleNote}${useRow}${expansion}${ebRules(+el.dataset.i, g, expansion)}` : `<div><span class="wd">${esc(word)}</span></div>`) +
      `<div class="pl">${a ? `<button data-p="1">▶ 이 문장 다시 듣기</button><button class="g" data-p="0">■ 멈춤</button>` : ((g || word) ? `<button class="nv" data-nv="1">🔊 발음 듣기</button>` : "")}${g || (CK && CK.sv) ? `<button class="g sv" data-sv="1">☆ 단어장 저장</button>` : ""}</div>`;
    app.appendChild(pop); ebPopFollow(pop); ebPopDrag(pop);
    if (g && !g[4] && !PNK) ebAltShow(pop, word, g);
    var vw = CK && CK.sv ? { w: ckT, ps: CK.lab, mn: CK.mn, bs: "", b: (EB.cur || {}).nm || "", p: (EB.cur || {}).n || 0 } : g ? { w: g[4] ? (/^(동사\(|5형식)/.test(g[0]) ? g[3] : (g[2] || g[3])) : (w[6] || g[3]), ps: g[0], mn: g[1], bs: g[2] || "", b: (EB.cur || {}).nm || "", p: (EB.cur || {}).n || 0 } : null;
    var svb = pop.querySelector("[data-sv]");
    function svDraw() { var on = ebVocHas(vw); svb.classList.toggle("on", on); svb.textContent = on ? "★ 저장됨 (단어장)" : "☆ 단어장 저장"; }
    if (svb) { svDraw(); svb.onclick = function () { ebVocToggle(vw); svDraw(); }; }
    pop.querySelector(".x").onclick = function () { ebHide(); stopPlay(); EBP.stop++; };
    var nvb = pop.querySelector("[data-nv]");
    if (nvb) nvb.onclick = function () { ebSayWord(gT || ckT || String(word || (vw && vw.w) || "")); }; // 2026-12-21 원형 말고 화면에 보이는 지문 그대로 읽기
    if (a) {
      ebSeq(m, a);
      pop.querySelector('[data-p="1"]').onclick = function () { ebSeq(m, a); };
      pop.querySelector('[data-p="0"]').onclick = function () { stopPlay(); EBP.stop++; };
    }
  };
}
// ---------- 필기 노트: 화면 캡처 (이 기기 IndexedDB) ----------
function ebDB() {
  return new Promise(function (res, rej) {
    try { var q = indexedDB.open("mkst-ebnote", 1); q.onupgradeneeded = function () { q.result.createObjectStore("n", { keyPath: "id" }); }; q.onsuccess = function () { res(q.result); }; q.onerror = function () { rej(q.error); }; } catch (e) { rej(e); }
  });
}
function ebNotes() { return ebDB().then(function (db) { return new Promise(function (res) { var r = db.transaction("n").objectStore("n").getAll(); r.onsuccess = function () { res((r.result || []).sort(function (a, b) { return a.t - b.t; })); }; r.onerror = function () { res([]); }; }); }).catch(function () { return []; }); }
function ebNotePut(o) { return ebDB().then(function (db) { return new Promise(function (res) { var tx = db.transaction("n", "readwrite"); tx.objectStore("n").put(o); tx.oncomplete = res; tx.onerror = res; }); }); }
function ebNoteDel(id) { return ebDB().then(function (db) { return new Promise(function (res) { var tx = db.transaction("n", "readwrite"); tx.objectStore("n").delete(id); tx.oncomplete = res; tx.onerror = res; }); }); }
function ebDay(t) { var d = new Date(t); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
function ebToast(t) { var e = document.createElement("div"); e.className = "eb-toast"; e.innerHTML = t; (document.querySelector(".mkst") || document.body).appendChild(e); setTimeout(function () { e.classList.add("out"); }, 2200); setTimeout(function () { e.remove(); }, 2700); }
// 지금 보이는 부분(확대했으면 확대한 부분)을 그대로 잘라 저장
function ebCapture(bk, n, sc, pg) {
  var img = app.querySelector("#eb-img"); if (!img || !img.naturalWidth) return;
  var W = pg.offsetWidth, H = pg.offsetHeight, k = img.naturalWidth / W;
  var vr = sc.getBoundingClientRect(), V = window.visualViewport;
  var vt = V ? V.offsetTop : 0, vl = V ? V.offsetLeft : 0, vh = V ? V.height : window.innerHeight, vw = V ? V.width : window.innerWidth;
  var top = Math.max(vr.top, vt), bot = Math.min(vr.bottom, vt + vh), lf = Math.max(vr.left, vl), rt = Math.min(vr.right, vl + vw);
  var y0 = sc.scrollTop + Math.max(0, top - vr.top), y1 = sc.scrollTop + Math.max(0, bot - vr.top);
  var x0 = sc.scrollLeft + Math.max(0, lf - vr.left), x1 = sc.scrollLeft + Math.max(0, Math.min(sc.clientWidth, rt - vr.left));
  y0 = Math.max(0, Math.min(H, y0)); y1 = Math.max(y0 + 20, Math.min(H, y1)); x1 = Math.min(W, x1);
  var cw = Math.round((x1 - x0) * k), ch = Math.round((y1 - y0) * k), sc2 = Math.min(1, 1600 / cw);
  var cv = document.createElement("canvas"); cv.width = Math.round(cw * sc2); cv.height = Math.round(ch * sc2);
  var x = cv.getContext("2d"); x.fillStyle = "#fff"; x.fillRect(0, 0, cv.width, cv.height);
  x.drawImage(img, x0 * k, y0 * k, cw, ch, 0, 0, cv.width, cv.height);
  var ic = app.querySelector("#eb-ink"); if (ic && ic.width) { var ir = ic.width / W; x.drawImage(ic, x0 * ir, y0 * ir, (x1 - x0) * ir, (y1 - y0) * ir, 0, 0, cv.width, cv.height); }
  // 지금 표시 중인 단어(주황 칸)도 같이 남김
  app.querySelectorAll(".eb-w.on").forEach(function (e) { var r = e.getBoundingClientRect(), pr = pg.getBoundingClientRect(); var ex = (r.left - pr.left - x0) * k * sc2, ey = (r.top - pr.top - y0) * k * sc2; x.fillStyle = "rgba(255,145,60,.35)"; x.fillRect(ex, ey, r.width * k * sc2, r.height * k * sc2); });
  var flash = document.createElement("div"); flash.className = "eb-flash"; sc.appendChild(flash); setTimeout(function () { flash.remove(); }, 450);
  var o = { id: Date.now() + "-" + Math.random().toString(36).slice(2, 6), t: Date.now(), b: bk.nm, bid: bk.id, p: n, img: cv.toDataURL("image/jpeg", 0.86), w: cv.width, h: cv.height, memo: "" };
  ebNotePut(o).then(function () { ebToast('📸 필기 노트에 저장했어요 · <a href="#/eb/note" style="color:#FFD2B8;font-weight:900">필기 노트 보기</a>'); }).catch(function () { alert("이 기기에서는 캡처를 저장할 수 없어요."); });
}
function viewEbNote() {
  ebStyle(); render(topbar("필기 노트") + '<div class="empty">불러오는 중…</div>'); bindCommon();
  ebNotes().then(function (L) {
    var V = ebVoc(), days = {};
    L.forEach(function (o) { (days[ebDay(o.t)] = days[ebDay(o.t)] || { n: [], v: [] }).n.push(o); });
    V.forEach(function (v) { if (v.t) (days[ebDay(v.t)] = days[ebDay(v.t)] || { n: [], v: [] }).v.push(v); });
    var keys = Object.keys(days).sort().reverse();
    render(topbar("필기 노트") +
      `<div class="card hero"><span class="kicker">교재 전자책 · 당일 수업 필기</span><h1>📒 필기 노트</h1><p>교재 쪽 위 <b>📸</b> 버튼을 누르면 지금 보이는 화면이 여기에 저장돼요. 날짜마다 그날 캡처와 그날 저장한 단어를 묶어 <b>예쁘게 꾸민 수업 필기 PDF</b>로 만들어 줘요.</p></div>` +
      (keys.length ? keys.map(function (k) {
        var D = days[k], dt = new Date(k + "T00:00:00");
        return `<div class="card eb-nd"><div class="eb-ndh"><b>${dt.getMonth() + 1}월 ${dt.getDate()}일 (${"일월화수목금토"[dt.getDay()]})</b><small>캡처 ${D.n.length}장 · 단어 ${D.v.length}개</small></div>
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0 10px"><button class="btn" data-np="${k}" data-sh="1">📤 이 날 필기 PDF 보내기</button><button class="btn ghost" data-np="${k}">📄 PDF 저장</button></div>
          ${D.n.map(function (o) { return `<div class="eb-ni"><img src="${o.img}" alt=""><div class="eb-nm"><small>${esc(o.b)} · ${ebPg(o.p)} · ${new Date(o.t).toTimeString().slice(0, 5)}</small><textarea data-nm="${o.id}" placeholder="메모 (선생님 설명, 외울 것…)">${esc(o.memo || "")}</textarea><div style="display:flex;gap:6px"><button class="exb" data-ngo="${o.go || "#/eb/" + o.bid + "/" + o.p}">쪽 열기</button><button class="exb" data-nd="${o.id}" style="color:#D2453B">삭제</button></div></div></div>`; }).join("")}
          ${D.v.length ? `<div class="eb-nv">⭐ ${D.v.map(function (v) { return esc(v.w); }).join(" · ")}</div>` : ""}</div>`;
      }).join("") : `<div class="empty">아직 캡처가 없어요. 교재 쪽에서 📸 버튼을 눌러 보세요.</div>`) +
      `<div style="display:grid;gap:8px;margin-top:10px"><button class="btn ghost" data-go="#/eb/voc">⭐ 내 단어장</button><button class="btn ghost" data-go="#/eb${ls("eball") === "1" ? "/all" : ""}">교재 목차로</button></div>`);
    bindCommon();
    app.querySelectorAll("[data-ngo]").forEach(function (b) { b.onclick = function () { go(b.dataset.ngo); }; });
    app.querySelectorAll("[data-nd]").forEach(function (b) { b.onclick = function () { if (confirm("이 캡처를 지울까요?")) ebNoteDel(b.dataset.nd).then(viewEbNote); }; });
    app.querySelectorAll("[data-nm]").forEach(function (t) { t.onchange = function () { var o = L.filter(function (x) { return x.id === t.dataset.nm; })[0]; if (o) { o.memo = t.value; ebNotePut(o); } }; });
    app.querySelectorAll("[data-np]").forEach(function (b) { b.onclick = function () { var D = days[b.dataset.np]; app.querySelectorAll("[data-nm]").forEach(function (t) { D.n.forEach(function (o) { if (o.id === t.dataset.nm) o.memo = t.value; }); }); ebNotePdf(b.dataset.np, D.n, D.v, !!b.dataset.sh, b); }; });
  });
}
function ebLoadImg(src) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; }); }
function ebRR(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
// 당일 수업 필기 PDF — 표지 띠·날짜·캡처 카드·메모 말풍선·오늘의 단어 표를 자동으로 꾸밈
function ebNotePdf(day, N, V, share, btn) {
  var old = btn.textContent; btn.disabled = true; btn.textContent = "꾸미는 중…";
  Promise.all([ebLoadJsPDF()].concat(N.map(function (o) { return ebLoadImg(o.img); }))).then(function (R) {
    var jsPDF = R[0], IM = R.slice(1), PW = 1240, PH = 1754, M = 70, F = "'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif";
    var dt = new Date(day + "T00:00:00"), title = dt.getFullYear() + "년 " + (dt.getMonth() + 1) + "월 " + dt.getDate() + "일 (" + "일월화수목금토"[dt.getDay()] + ")";
    var pages = [], cv, x, y, pno = 0, books = {};
    N.forEach(function (o) { books[o.b] = (books[o.b] || []).concat(o.p); });
    function wrap(t, w, font) { x.font = font; var out = [], cur = ""; String(t || "").split("").forEach(function (ch) { if (ch === "\n") { out.push(cur); cur = ""; return; } if (x.measureText(cur + ch).width > w && cur) { out.push(cur); cur = ch.trim() ? ch : ""; } else cur += ch; }); if (cur) out.push(cur); return out; }
    function newPage(first) {
      if (cv) foot();
      cv = document.createElement("canvas"); cv.width = PW; cv.height = PH; x = cv.getContext("2d"); pno++;
      x.fillStyle = "#FFFDF8"; x.fillRect(0, 0, PW, PH);
      x.strokeStyle = "#EEE6D8"; x.lineWidth = 1; for (var gy = 40; gy < PH; gy += 40) { x.beginPath(); x.moveTo(0, gy); x.lineTo(PW, gy); x.stroke(); }   // 노트 줄
      x.fillStyle = "#F2B8A0"; x.fillRect(M - 26, 0, 3, PH);   // 노트 여백선
      if (first) {
        var g = x.createLinearGradient(0, 0, PW, 0); g.addColorStop(0, "#172844"); g.addColorStop(1, "#2B4A7A");
        x.fillStyle = g; x.fillRect(0, 0, PW, 250);
        x.fillStyle = "#E95721"; x.fillRect(0, 250, PW, 10);
        x.fillStyle = "#FF9A6B"; x.font = "800 26px " + F; x.fillText("MAKE TOEIC · 김정수 메이크토익", M, 72);
        x.fillStyle = "#fff"; x.font = "900 58px " + F; x.fillText("오늘의 수업 필기", M, 145);
        x.font = "700 30px " + F; x.fillStyle = "#DCE5F2"; x.fillText(title, M, 200);
        x.textAlign = "right"; x.font = "800 26px " + F; x.fillStyle = "#fff";
        x.fillText("📸 " + N.length + "장  ·  ⭐ 단어 " + V.length + "개", PW - M, 200); x.textAlign = "left";
        y = 300;
        var bl = Object.keys(books); if (bl.length) {
          x.font = "700 24px " + F; var tx = "오늘 본 쪽  " + bl.map(function (b) { return b + " " + books[b].filter(function (v, i, a) { return a.indexOf(v) === i; }).join("·") + "쪽"; }).join("  /  ");
          wrap(tx, PW - 2 * M - 40, "700 24px " + F).forEach(function (t) { x.fillStyle = "#5B2A86"; x.fillText(t, M + 20, y); y += 34; }); y += 16;
        }
      } else {
        x.fillStyle = "#172844"; x.fillRect(0, 0, PW, 70); x.fillStyle = "#fff"; x.font = "800 24px " + F; x.fillText("오늘의 수업 필기 · " + title, M, 45); y = 110;
      }
    }
    function foot() { x.fillStyle = "#9AA5B4"; x.font = "600 20px " + F; x.textAlign = "center"; x.fillText("MAKE TOEIC  ·  " + pno, PW / 2, PH - 30); x.textAlign = "left"; pages.push(cv.toDataURL("image/jpeg", 0.88)); }
    var COL = ["#E95721", "#5B2A86", "#1E8E5A", "#2B6CB0"];
    newPage(true);
    N.forEach(function (o, i) {
      var im = IM[i]; if (!im) return;
      var mw = PW - 2 * M, iw = mw - 40, ih = im.height * iw / im.width, maxH = PH - 260;
      if (ih > maxH) { ih = maxH; iw = im.width * ih / im.height; }
      var ml = o.memo ? wrap(o.memo, mw - 90, "600 26px " + F) : [], mh = ml.length ? ml.length * 36 + 40 : 0, h = ih + 110 + mh;
      if (y + h > PH - 70) {
        var av = PH - 70 - y - 110 - mh;
        if (av >= 520) { iw = iw * av / ih; ih = av; h = ih + 110 + mh; }
        else { newPage(false); if (y + h > PH - 70) { ih = PH - 70 - y - 110 - mh; iw = im.width * ih / im.height; h = ih + 110 + mh; } }
      }
      var c = COL[i % COL.length];
      x.save(); x.shadowColor = "rgba(23,40,68,.18)"; x.shadowBlur = 18; x.shadowOffsetY = 6; ebRR(x, M, y, mw, h - 20, 22); x.fillStyle = "#fff"; x.fill(); x.restore();
      x.fillStyle = c; ebRR(x, M, y, mw, 58, 22); x.fill(); x.fillRect(M, y + 30, mw, 28);
      x.fillStyle = "#fff"; x.font = "900 26px " + F; x.fillText("No." + (i + 1) + "   " + o.b + " · " + ebPg(o.p), M + 24, y + 39);
      x.textAlign = "right"; x.font = "700 22px " + F; x.fillText(new Date(o.t).toTimeString().slice(0, 5), M + mw - 24, y + 38); x.textAlign = "left";
      x.drawImage(im, M + (mw - iw) / 2, y + 74, iw, ih);
      x.strokeStyle = "#E3E8EF"; x.lineWidth = 2; x.strokeRect(M + (mw - iw) / 2, y + 74, iw, ih);
      if (ml.length) {
        var my = y + 74 + ih + 18; x.fillStyle = "#FFF6D6"; ebRR(x, M + 20, my, mw - 40, mh - 10, 16); x.fill();
        x.fillStyle = "#E8B500"; x.fillRect(M + 20, my, 8, mh - 10);
        x.fillStyle = "#3D2E00"; x.font = "600 26px " + F; ml.forEach(function (t, k) { x.fillText((k ? "" : "✎ ") + t, M + 46, my + 38 + k * 36); });
      }
      y += h + 6;
    });
    if (V.length) {
      if (y + 220 > PH - 70) newPage(false);
      x.fillStyle = "#E8B500"; ebRR(x, M, y, 300, 56, 28); x.fill(); x.fillStyle = "#fff"; x.font = "900 28px " + F; x.fillText("⭐ 오늘의 단어 " + V.length, M + 26, y + 38); y += 80;
      V.forEach(function (v, i) {
        var ml = wrap(v.ps + "  " + v.mn, PW - 2 * M - 420, "500 24px " + F), h = Math.max(1, ml.length) * 34 + 22;
        if (y + h > PH - 70) { newPage(false); }
        if (i % 2 === 0) { x.fillStyle = "#FFF8E1"; x.fillRect(M, y - 6, PW - 2 * M, h); }
        x.fillStyle = "#172844"; x.font = "700 28px Georgia,serif"; x.fillText(v.w, M + 18, y + 26);
        x.font = "500 24px " + F; ml.forEach(function (t, k) { x.fillStyle = "#172844"; x.fillText(t, M + 400, y + 25 + k * 34); });
        x.fillStyle = "#9AA5B4"; x.font = "500 18px " + F; x.textAlign = "right"; x.fillText((v.b || "") + (v.p ? " " + ebPg(v.p) : ""), PW - M - 10, y + 25); x.textAlign = "left";
        y += h;
      });
    }
    foot();
    var doc = new jsPDF({ unit: "pt", format: "a4" });
    pages.forEach(function (d, i) { if (i) doc.addPage(); doc.addImage(d, "JPEG", 0, 0, 595.28, 841.89); });
    var name = "메이크토익_수업필기_" + day + ".pdf", blob = doc.output("blob"), file = null;
    try { file = new File([blob], name, { type: "application/pdf" }); } catch (e) { }
    if (share && file && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: "메이크토익 수업 필기 " + day }).catch(function () { });
    else { doc.save(name); if (share) alert("이 기기에서는 바로 보내기가 안 돼서 PDF 파일로 저장했어요. 저장된 파일을 카톡이나 문자로 보내 주세요."); }
  }).catch(function () { alert("PDF를 만들지 못했어요. 인터넷 연결을 확인해 주세요."); }).then(function () { btn.disabled = false; btn.textContent = old; });
}
// 내 단어장 (모든 교재 공통, 이 기기에 저장)
function ebVoc() { try { return JSON.parse(ls("ebvoc") || "[]") || []; } catch (e) { return []; } }
function ebVocKey(v) { return (v.w || "").toLowerCase() + "|" + (v.mn || ""); }
function ebVocHas(v) { if (!v) return false; var k = ebVocKey(v); return ebVoc().some(function (x) { return ebVocKey(x) === k; }); }
function ebVocToggle(v) {
  var L = ebVoc(), k = ebVocKey(v), i = -1;
  L.forEach(function (x, j) { if (ebVocKey(x) === k) i = j; });
  if (i >= 0) L.splice(i, 1); else { v.t = Date.now(); L.unshift(v); }
  ls("ebvoc", JSON.stringify(L));
}
function viewEbVoc() {
  ebStyle(); var L = ebVoc();
  render(topbar("내 단어장") +
    `<div class="card hero"><span class="kicker">교재 전자책 · 모든 교재</span><h1>⭐ 내 단어장 ${L.length}개</h1><p>교재에서 단어를 누르고 <b>☆ 단어장 저장</b>을 누르면 여기에 모여요. 다 모으면 PDF로 저장하거나 카톡·문자로 보낼 수 있어요.</p></div>` +
    (L.length ? `<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 12px"><button class="btn" id="eb-vsend">📤 PDF 보내기</button><button class="btn ghost" id="eb-vsave">📄 PDF 저장</button></div>
      <div class="card" style="padding:6px 12px"><table class="eb-vt">${L.map(function (v, i) { return `<tr><td class="w">${esc(v.w)}</td><td><b style="color:#C2410C">${esc(v.ps)}</b> ${esc(v.mn)}${v.bs ? `<br><small style="color:#33404F">원형 ${esc(v.bs)}</small>` : ""}</td><td class="s">${esc(v.b)}<br>${v.p ? esc(ebPg(v.p)) : ""}</td><td><button data-vd="${i}">삭제</button></td></tr>`; }).join("")}</table></div>
      <div style="display:grid;gap:8px;margin-top:10px"><button class="btn ghost" id="eb-vclr">단어장 비우기</button></div>`
      : `<div class="empty">아직 저장한 단어가 없어요. 교재 쪽에서 모르는 단어를 눌러 보세요.</div>`) +
    `<div style="display:grid;gap:8px;margin-top:10px"><button class="btn ghost" data-go="#/eb${ls("eball") === "1" ? "/all" : ""}">교재 목차로</button></div>`);
  bindCommon();
  app.querySelectorAll("[data-vd]").forEach(function (b) { b.onclick = function () { var L2 = ebVoc(); L2.splice(+b.dataset.vd, 1); ls("ebvoc", JSON.stringify(L2)); viewEbVoc(); }; });
  var c = app.querySelector("#eb-vclr"); if (c) c.onclick = function () { if (confirm("저장한 단어를 모두 지울까요?")) { ls("ebvoc", "[]"); viewEbVoc(); } };
  var s1 = app.querySelector("#eb-vsave"), s2 = app.querySelector("#eb-vsend");
  if (s1) s1.onclick = function () { ebVocPdf(false, s1); };
  if (s2) s2.onclick = function () { ebVocPdf(true, s2); };
}
// 단어장 PDF: 글자를 그림(캔버스)으로 그려 A4 쪽마다 넣는다 → 한글 깨짐 없음
function ebVocPdf(share, btn) {
  var L = ebVoc(); if (!L.length) return;
  var old = btn.textContent; btn.disabled = true; btn.textContent = "PDF 만드는 중…";
  ebLoadJsPDF().then(function (jsPDF) {
    var W = 1240, H = 1754, M = 80, rows = [], cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    var x = cv.getContext("2d"), F = "'Noto Sans KR','Apple SD Gothic Neo','Malgun Gothic',sans-serif";
    function wrap(t, w, font) { x.font = font; var out = [], cur = ""; String(t).split("").forEach(function (ch) { if (x.measureText(cur + ch).width > w && cur) { out.push(cur); cur = ch.trim() ? ch : ""; } else cur += ch; }); if (cur) out.push(cur); return out.length ? out : [""]; }
    var C = [M, M + 70, M + 420, W - M - 210], pages = [], y = 0, doc = new jsPDF({ unit: "pt", format: "a4" });
    function head(first) {
      x.fillStyle = "#fff"; x.fillRect(0, 0, W, H);
      x.fillStyle = "#172844"; x.font = "900 40px " + F; x.fillText(first ? "메이크토익 내 단어장" : "메이크토익 내 단어장 (이어서)", M, M + 30);
      x.font = "600 22px " + F; x.fillStyle = "#33404F"; x.fillText(new Date().toLocaleDateString("ko-KR") + " · 단어 " + L.length + "개", M, M + 66);
      x.fillStyle = "#172844"; x.fillRect(M, M + 86, W - 2 * M, 44); x.fillStyle = "#fff"; x.font = "800 22px " + F;
      ["번호", "단어", "품사 · 뜻", "교재 · 쪽"].forEach(function (h, i) { x.fillText(h, C[i] + 8, M + 116); });
      y = M + 150;
    }
    function flush() { pages.push(cv.toDataURL("image/jpeg", 0.9)); }
    head(true);
    L.forEach(function (v, i) {
      var wl = wrap(v.w, 330, "700 28px Georgia,serif"), ml = wrap(v.ps + "  " + v.mn + (v.bs ? "  (원형 " + v.bs + ")" : ""), C[3] - C[2] - 20, "500 24px " + F), sl = wrap((v.b || "") + (v.p ? " " + ebPg(v.p) : ""), 190, "500 20px " + F);
      var h = Math.max(wl.length * 36, ml.length * 34, sl.length * 28) + 22;
      if (y + h > H - M) { flush(); head(false); }
      if (i % 2) { x.fillStyle = "#F4F6FA"; x.fillRect(M, y - 4, W - 2 * M, h); }
      x.fillStyle = "#33404F"; x.font = "700 22px " + F; x.fillText(String(i + 1), C[0] + 8, y + 28);
      x.fillStyle = "#172844"; x.font = "700 28px Georgia,serif"; wl.forEach(function (t, k) { x.fillText(t, C[1] + 8, y + 30 + k * 36); });
      x.font = "500 24px " + F; ml.forEach(function (t, k) { x.fillStyle = "#172844"; x.fillText(t, C[2] + 8, y + 29 + k * 34); });
      x.fillStyle = "#33404F"; x.font = "500 20px " + F; sl.forEach(function (t, k) { x.fillText(t, C[3] + 8, y + 27 + k * 28); });
      x.fillStyle = "#D5DCE6"; x.fillRect(M, y + h - 5, W - 2 * M, 1.5);
      y += h;
    });
    flush();
    pages.forEach(function (d, i) { if (i) doc.addPage(); doc.addImage(d, "JPEG", 0, 0, 595.28, 841.89); });
    var name = "메이크토익_내단어장_" + new Date().toISOString().slice(0, 10) + ".pdf";
    var blob = doc.output("blob"), file = null;
    try { file = new File([blob], name, { type: "application/pdf" }); } catch (e) { }
    if (share && file && navigator.canShare && navigator.canShare({ files: [file] })) {
      navigator.share({ files: [file], title: "메이크토익 내 단어장" }).catch(function () { });
    } else {
      doc.save(name);
      if (share) alert("이 기기에서는 바로 보내기가 안 돼서 PDF 파일로 저장했어요. 저장된 파일을 카톡이나 문자로 보내 주세요.");
    }
  }).catch(function () { alert("PDF를 만들지 못했어요. 인터넷 연결을 확인해 주세요."); }).then(function () { btn.disabled = false; btn.textContent = old; });
}
// 이 쪽 문제 풀기 → 제출하고 채점하기 → 정답·해설 + 오답 분석 + 유형별 강화 추가문제
// Printed LC examples have answers on the page but no machine-readable answer key.
function ebExampleStart(id,n,d) {
  if (!d.p34t || (d.q && d.q.length)) return 0;
  var starts = {b1:[33,37,41,45,49,53,58], b2:[32,37,42,47,52,57,62], b3:[27,31,35,39,43,47,51]}[id];
  if (!starts) return 0;
  return starts.includes(+n) ? 1 : starts.includes(n-1) ? 7 : 0;
}
function ebExampleAnswers(box,id,n,first) {
  var key="eb-example:"+id+":"+n, st={p:{}}, sheet=app.querySelector("#eb-sc");
  try { st.p=JSON.parse(ls(key)||"{}")||{}; } catch(e) {}
  var rows=Array.from({length:6},function(_,i){return {n:first+i,k:4};});
  function save(){ls(key,JSON.stringify(st.p));}
  box.innerHTML='<div class="card eb-qz"><h3>기출예문 · 답안 기록</h3><p class="eb-tip">선택한 답은 자동 저장됩니다. 정답은 교재에 표시된 보기와 비교해 보세요.</p>'+
    rows.map(function(q,i){
      return '<div class="eb-qr"><div class="hd"><span class="no">'+q.n+'번</span><span class="ch">'+
        "ABCD".split("").map(function(l,j){return '<button type="button" data-example="'+i+'" data-choice="'+j+'" aria-label="'+q.n+'번 '+l+'">'+l+'</button>';}).join("")+
        '</span></div></div>';
    }).join("")+'</div>';
  var buttons=box.querySelectorAll("[data-example]");
  function draw(){
    buttons.forEach(function(b){
      var on=st.p[b.dataset.example]===+b.dataset.choice;
      b.classList.toggle("on",on);
      b.setAttribute("aria-pressed",String(on));
    });
    if(sheet)window.MKSheetAnswers(sheet,rows,st,save,draw);
  }
  buttons.forEach(function(b){b.onclick=function(){
    var i=b.dataset.example,j=+b.dataset.choice;
    st.p[i]=st.p[i]===j?null:j;
    save();draw();
  };});
  draw();
}
function ebQuiz(id, n, d) {
  var first=ebExampleStart(id,n,d);
  if(first){var panel=app.querySelector("#eb-qbox");if(panel)return ebExampleAnswers(panel,id,n,first);}
  var box = app.querySelector("#eb-qbox"), Q = d.q || []; if (!box || !Q.length) return;
  var key = "ebq:" + id + ":" + n, st; try { st = JSON.parse(ls(key) || "{}"); } catch (e) { st = {}; } st.p = st.p || {};
  if(d.omrRev){
    key+=":sheet"+d.omrRev;
    var previous={};
    function readState(k){try{return JSON.parse(ls(k)||"null");}catch(e){return null;}}
    st=readState(key);
    if(!st){
      st={p:{},splitSets:1};
      Q.forEach(function(q,i){
        if(!q.prev)return;
        var k="ebq:"+id+":"+q.prev[0];
        var prior=previous[k]||(previous[k]=readState(k)||{});
        var pick=(prior.p||{})[q.prev[1]];
        if(pick!=null)st.p[i]=pick;
      });
    }
    st.p=st.p||{};
  }
  if (Q.some(function(q){return q.uid;}) && !st.splitSets) { st.g = 0; st.splitSets = 1; }
  var LT = "ABCD";
  function save() { st.splitSets=1; ls(key, JSON.stringify(st)); }
  function draw() {
    var ok = 0, done = 0;
    Q.forEach(function (q, i) { var p = st.p[i]; if (p != null) { done++; if (p === q.a) ok++; } });
    box.innerHTML = `<div class="card eb-qz"><h3>📝 이 쪽 문제 풀기 · ${Q.length}문항</h3><p class="eb-tip" style="margin:0 0 6px">${st.g ? "정답을 맞춰 봤어요. 해설 버튼을 누르면 정답 해설이 나와요." : "문제를 풀고 답을 고른 뒤 맨 아래 <b>제출하고 채점하기</b>를 누르세요. 틀린 문제를 바로 분석해서 유형별 강화 추가문제를 드려요."}</p>` +
      Q.map(function (q, i) {
        var p = st.p[i], g = st.g;
        return `<div class="eb-qr"><div class="hd"><span class="no">${esc(q.n)}</span><span class="ch">${LT.slice(0, q.k || 4).split("").map(function (L, j) {
          var c = g ? (j === q.a ? "ok" : (p === j ? "bad" : "")) : (p === j ? "on" : "");
          return `<button data-qi="${i}" data-qj="${j}" class="${c}">${L}</button>`; }).join("")}</span>` +
          (g ? `<span class="rs ${p === q.a ? "o" : "x"}">${p == null ? "안 풂 · 정답 " + LT[q.a] : p === q.a ? "✔ 정답" : "✘ 정답 " + LT[q.a]}</span>${q.ex || q.tr ? `<button class="exb" data-qx="${i}">해설</button>` : ""}` : "") +
          `</div><div class="ex" id="eb-x${i}" style="display:none">${esc(q.ex || "")}${q.tr ? "\n\n해석  " + esc(q.tr) : ""}</div></div>`;
      }).join("") +
      (st.g ? `<div class="eb-score">${Q.length}문항 중 ${ok}개 정답</div>${ebAnal(Q, st)}<div style="display:grid;gap:8px;margin-top:10px"><button class="btn ghost" id="eb-qre">다시 풀기</button></div>`
        : `<div style="display:grid;gap:8px;margin-top:12px"><button class="btn" id="eb-qgo" style="padding:15px;font-size:17px">✅ 제출하고 채점하기 (${done} / ${Q.length} 풂)</button></div>`) + `</div>`;
    box.querySelectorAll("[data-qi]").forEach(function (b) { b.onclick = function () { if (st.g) return; var i = +b.dataset.qi, j = +b.dataset.qj; st.p[i] = st.p[i] === j ? null : j; save(); draw(); }; });
    box.querySelectorAll("[data-qx]").forEach(function (b) { b.onclick = function () { var x = box.querySelector("#eb-x" + b.dataset.qx); x.style.display = x.style.display === "none" ? "block" : "none"; }; });
    var go2 = box.querySelector("#eb-qgo"); if (go2) go2.onclick = function () { if (done < Q.length && !confirm("아직 안 푼 문제가 " + (Q.length - done) + "개 있어요. 그대로 제출할까요? (안 푼 문제는 오답 처리)")) return; st.g = 1; save(); draw(); var an = box.querySelector(".eb-an"); if (an) setTimeout(function () { an.scrollIntoView({ behavior: "smooth", block: "start" }); }, 60); };
    box.querySelectorAll("[data-ebp]").forEach(function (b) { b.onclick = function () { ebPractice(id, n, +b.dataset.ebp, Q, st); }; });
    var re = box.querySelector("#eb-qre"); if (re) re.onclick = function () { st = { p: {} }; save(); draw(); };
    // 쪽 위 문제 옆 정답 칸 (같은 답과 연결)
    var sheet=app.querySelector("#eb-sc");
    if(sheet)window.MKSheetAnswers(sheet,Q,st,save,draw);
    var ov = app.querySelector("#eb-ov"), QP = d.qp || [];
    if (ov) {
      ov.querySelectorAll(".eb-qo,.eb-qc").forEach(function (x) { x.remove(); });
      Q.forEach(function (q, i) {
        var P = QP[i]; if (!P) return;
        var k = q.k || 4, p = st.p[i], g = st.g, el;
        if (P.c && !P.h) {
          P.c.forEach(function (c, j) {
            var b = document.createElement("button"), cls = g ? (j === q.a ? "ok" : (p === j ? "bad" : "")) : (p === j ? "on" : "");
            b.setAttribute("aria-label",(q.label||q.n)+"번 "+LT[j]); b.className = "eb-qc " + cls; b.textContent = LT[j];
            b.style.left = c[0] * 100 + "%"; b.style.top = c[1] * 100 + "%"; b.style.width = (P.s || 0.014) * 100 + "%";
            b.onclick = function (e) { e.stopPropagation(); if (st.g) return; st.p[i] = st.p[i] === j ? null : j; save(); draw(); };
            ov.appendChild(b);
          });
          return;
        }
        el = document.createElement("div"); el.className = "eb-qo"; el.setAttribute("role","group"); el.setAttribute("aria-label",(q.label || q.n)+"번");
        if (P.h) { // 기초 RC 입문: 글자 없는 자리에 가로 한 줄 (2026-12-24)
          el.classList.add("eb-hz"); el.style.left = P.h[0] * 100 + "%"; el.style.top = P.h[1] * 100 + "%"; el.style.width = (k * P.hs + (k - 1) * .003) * 100 + "%";
        } else { el.style.left = P[0] * 100 + "%"; el.style.top = P[1] * 100 + "%"; el.style.width = Math.min(k * 3.1 + (P[3] ? 7 : 0), (P[2] - P[0] - 0.006) * 100) + "%"; }
        if (P[3]) el.classList.add("lbd");
        else if(P[2]-P[0]<.102)el.classList.add("eb-tight");
        el.innerHTML = (P[3] ? `<span class="lb">${esc(q.n)}</span>` : "") + LT.slice(0, k).split("").map(function (L, j) {
          var c = g ? (j === q.a ? "ok" : (p === j ? "bad" : "")) : (p === j ? "on" : "");
          return `<button data-oi="${i}" data-oj="${j}" class="${c}">${L}</button>`; }).join("");
        el.onclick = function (e) {
          e.stopPropagation(); var b = e.target.closest("[data-oi]"); if (!b || st.g) return;
          var j = +b.dataset.oj; st.p[i] = st.p[i] === j ? null : j; save(); draw();
        };
        ov.appendChild(el);
      });
    }
  }
  draw();
}
// 제출 → 오답 분석 → 유형별 강화 추가문제 (2026-11-08, 수업 교재 RC · 전 시즌)
function ebPartOf(q) { var n = +String(q.n).replace(/\D/g, "") || 0; return n >= 147 ? 7 : n >= 131 ? 6 : n >= 101 ? 5 : 0; }
function ebWrong(Q, st) {
  var W = {}; Q.forEach(function (q, i) { var pt = ebPartOf(q); if (!pt || !q.y) return; var p = st.p[i]; if (p === q.a) return; var w = W[pt] = W[pt] || {}; (w[q.y] = w[q.y] || []).push(q.label || q.n); }); return W;
}
function ebAnal(Q, st) {
  var rc = Q.filter(function (q) { return ebPartOf(q) && q.y; }); if (!rc.length) return "";
  var W = ebWrong(Q, st), parts = Object.keys(W).sort(), byT = {};
  rc.forEach(function (q) { var i = Q.indexOf(q), t = byT[q.y] = byT[q.y] || { n: 0, ok: 0 }; t.n++; if (st.p[i] === q.a) t.ok++; });
  var rows = Object.keys(byT).sort(function (a, b) { return (byT[a].ok / byT[a].n) - (byT[b].ok / byT[b].n) || byT[b].n - byT[a].n; }).map(function (t) {
    var x = byT[t], pc = Math.round(x.ok / x.n * 100), bad = x.ok < x.n;
    return `<div style="display:flex;align-items:center;gap:8px;margin-top:6px"><span style="flex:0 0 46%;font-size:14px;font-weight:800;color:${bad ? "#C8202B" : "#1F2937"}">${esc(t.replace(/^PART \d · /, ""))}</span><span style="flex:1;height:10px;border-radius:99px;background:#EEF0F4;overflow:hidden"><span style="display:block;height:100%;width:${pc}%;background:${bad ? "#E95721" : "#1E8E5A"}"></span></span><b style="font-size:13.5px;white-space:nowrap">${x.ok}/${x.n}</b></div>`;
  }).join("");
  var wl = parts.map(function (pt) { return Object.keys(W[pt]).map(function (t) { return `<div style="font-size:14px;margin-top:4px"><b style="color:#C8202B">✘ ${esc(t.replace(/^PART \d · /, "PART " + pt + " "))}</b> · ${W[pt][t].map(function (x) { return x + "번"; }).join(", ")}</div>`; }).join(""); }).join("");
  var btns = parts.map(function (pt) {
    var w = W[pt], cnt = 0; for (var t in w) cnt += w[t].length;
    var N = Math.min(50, Math.max(10, cnt * 10));
    return `<button class="btn navy" data-ebp="${pt}" style="text-align:left;line-height:1.4">🎯 PART ${pt} 유형별 강화 추가문제 ${N}문제<br><small style="font-weight:600;opacity:.9">${Object.keys(w).map(function (t) { return esc(t.replace(/^PART \d · /, "")) + " " + w[t].length; }).join(" · ")}</small></button>`;
  }).join("");
  return `<div class="eb-an" style="border:2px solid #172844;border-radius:14px;padding:12px;margin-top:10px;background:#fff"><b style="font-size:16px">📊 오답 분석</b>
    <div style="margin-top:4px">${rows}</div>
    ${wl ? `<div style="margin-top:10px;padding-top:8px;border-top:1px solid #E7EAF0">${wl}<p style="font-size:13px;color:#33404F;margin:6px 0 0">문제 옆 <b>해설</b>을 눌러 틀린 이유를 확인하세요.</p></div><div style="display:grid;gap:8px;margin-top:10px">${btns}</div>` : `<p style="margin:10px 0 0;font-size:15px;font-weight:800;color:#1E8E5A">전부 맞혔어요! 👏</p>`}</div>`;
}
function ebPractice(id, n, part, Q, st) {
  var W = ebWrong(Q, st)[part]; if (!W) return;
  var wt = {}, cnt = 0, list = []; for (var t in W) { wt[t] = W[t].length; cnt += W[t].length; }
  Q.forEach(function (q, i) { if (ebPartOf(q) === part && q.y) list.push({ key: "eb:" + id + ":" + n + ":" + (q.uid || q.n), ok: st.p[i] === q.a, type: q.y }); });
  if (typeof onPractice !== "function") { alert("추가문제를 준비 중이에요."); return; }
  ON_N = Math.min(50, Math.max(10, cnt * 10)); ON_CTX = "eb" + id + "-" + n; ON_SID[part] = "eb" + id + "-" + n + "-" + Object.keys(wt).sort().join(",").replace(/[^가-힣A-Za-z0-9,]/g, "");
  ON_PL[part] = list;
  onPractice(part, wt, location.hash);
}
function lecturesOf(sec) {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
// 1) 기능 함수 (tblec.js가 같은 앵커를 다시 남겨 두므로 그 뒤에 붙는다)
["function lecturesOf(sec) {\n", FN + "\n"],
// 4) 학습실 고르는 첫 화면(LC·RC 선택)에 교재 전자책
["    ${recBox()}", "    ${ebFreePdf()}${ebRoomBox()}${recBox()}"],
// 5) 주소 연결
["  if (h[0] === \"pick\") return viewPick();\n", "  if (h[0] === \"pick\") return viewPick();\n  if (h[0] === \"eb\" && h[1] === \"all\") { if (h[2] && allowedSeries().indexOf(+h[2]) >= 0) ls(\"ser\", h[2]); return viewEb(true); }\n  if (h[0] === \"eb\" && h[1] === \"voc\") return viewEbVoc();\n  if (h[0] === \"eb\" && h[1] === \"note\") return viewEbNote();\n  if (h[0] === \"eb\" && h[1]) return viewEbPage(h[1], +h[2] || 1);\n  if (h[0] === \"eb\") return viewEb();\n"]
]);
})();

// 구형 아이패드 사파리(16.3 이하)는 전체화면 기능 이름이 달라서(webkit…) 같은 이름으로 쓸 수 있게 맞춘다
(function(){
  var E=Element.prototype,D=Document.prototype;
  if(E.requestFullscreen||!E.webkitRequestFullscreen)return;
  E.requestFullscreen=function(){this.webkitRequestFullscreen();return Promise.resolve();};
  D.exitFullscreen=function(){this.webkitExitFullscreen();return Promise.resolve();};
  if(!("fullscreenElement" in document))Object.defineProperty(D,"fullscreenElement",{configurable:true,get:function(){return this.webkitFullscreenElement||null;}});
  document.addEventListener("webkitfullscreenchange",function(){document.dispatchEvent(new Event("fullscreenchange"));});
})();
(function(){var EB={};
    // Fit the live page, including its answer and word layers, without changing the saved zoom.
window.MKFitSheet=function(sc,pg,n,m,goP,disableInk){
      if(!sc||!pg||!sc.isConnected)return;
      var root=document.documentElement,img=pg.querySelector("img");
      function tall(){sc.classList.toggle("eb-tall",img.naturalHeight>img.naturalWidth);}
      if(img.naturalWidth)tall();img.addEventListener("load",tall);
      var bar=sc.parentNode.querySelector(".eb-bar");
      var head=bar.previousElementSibling;
      if(!head||!head.classList.contains("eb-tip")){
        head=document.createElement("div");bar.before(head);
      }
      head.classList.add("eb-fit-head");
      var open=document.createElement("button");open.id="eb-fit";open.type="button";
      open.innerHTML='<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5"/></svg>전체화면';head.appendChild(open);
      var nav=document.createElement("div");
      nav.className="eb-fit-nav";
      nav.innerHTML='<button type="button" aria-label="이전 쪽" '+(n<=1?'disabled':'')+'>‹ 이전</button><span>'+n+' / '+m.n+'쪽</span><button type="button" aria-label="다음 쪽" '+(n>=m.n?'disabled':'')+'>다음 ›</button><button type="button" aria-label="전체화면 닫기">닫기</button>';
      sc.appendChild(nav);
      var buttons=nav.querySelectorAll("button"), ro, saved, native=false;
      // Scale the complete sheet as one layer. The bottom controls stay fixed.
      var scale=1,px=0,py=0,gesture=null,shield=false;
      var reset=document.createElement("button");
      reset.type="button";reset.className="eb-actual";reset.setAttribute("aria-label","한 쪽 맞춤");
      reset.title="한 쪽 맞춤";nav.insertBefore(reset,buttons[2]);
      function bound(v,m){return Math.max(-m,Math.min(m,v));}
      function paint(){
        var x=Math.max(0,(scale*pg.offsetWidth-sc.clientWidth)/2);
        var y=Math.max(0,(scale*pg.offsetHeight-nav.offsetTop)/2);
        px=bound(px,x);py=bound(py,y);
        pg.style.transform=scale>1?"translate3d("+px+"px,"+py+"px,0) scale("+scale+")":"";
        sc.classList.toggle("eb-magnified",scale>1);
        var label=scale>1?"맞춤":"2×";
        if(reset.textContent!==label)reset.textContent=label;
      }
      function normal(){scale=1;px=py=0;gesture=null;paint();}
      reset.onclick=function(){if(scale>1)normal();else{scale=2;paint();}};
      function point(t){
        var a=t[0],b=t[1]||a;
        return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,dist:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))};
      }
      function begin(e){
        if(!saved||e.target.closest(".eb-fit-nav"))return;
        if(e.touches.length===1)shield=false;
        if(e.touches.length>2){gesture=null;return;}
        if(e.touches.length<2&&scale===1)return;
        if(e.touches.length<2&&pg.querySelector(".eb-ink.on:not(.pan)")){gesture=null;return;} // 필기 중 한 손가락은 그리기만
        var p=point(e.touches),r=pg.getBoundingClientRect();
        gesture={p:p,count:e.touches.length,s:scale,x:px,y:py,dx:p.x-r.left-r.width/2,dy:p.y-r.top-r.height/2};
        if(e.touches.length===2){shield=true;if(e.cancelable)e.preventDefault();}
      }
      sc.addEventListener("touchstart",begin,{passive:false});
      sc.addEventListener("touchmove",function(e){
        var g=gesture;if(!saved||!g||e.touches.length!==g.count)return;
        var p=point(e.touches);
        if(g.count===1&&!shield&&Math.hypot(p.x-g.p.x,p.y-g.p.y)<5)return;
        if(e.cancelable)e.preventDefault();shield=true;
        scale=Math.max(1,Math.min(6,g.s*p.dist/g.p.dist));
        px=g.x+p.x-g.p.x+g.dx*(1-scale/g.s);
        py=g.y+p.y-g.p.y+g.dy*(1-scale/g.s);
        paint();
      },{passive:false});
      sc.addEventListener("touchend",function(e){
        if(!saved||!gesture)return;
        gesture=null;
        if(shield&&e.cancelable)e.preventDefault();
        if(scale<=1.025)normal();
        if(e.touches.length&&scale>1){begin(e);shield=true;}
      },{passive:false});
      sc.addEventListener("touchcancel",function(){gesture=null;shield=false;});
      sc.addEventListener("click",function(e){
        if(saved&&shield&&!nav.contains(e.target)&&e.detail){shield=false;e.preventDefault();e.stopImmediatePropagation();}
      },true);
      function fit(){
        if(!saved || !img.naturalWidth || !sc.isConnected)return;
        var css=getComputedStyle(sc), h=sc.clientHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom);
        var width=Math.floor(h*img.naturalWidth/img.naturalHeight);
        if(width>0)pg.style.setProperty("--fit-width",width+"px");
        paint();
      }
      function fs(){if(native&&!document.fullscreenElement)closeFit();}
      function key(e){
        if(e.key==="Escape"&&!document.querySelector(".eb-pop,dialog[open]"))closeFit();
      }
      function leave(){
        if(!saved)return;
        var state=saved; normal();shield=false;saved=null;
        if(ro)ro.disconnect();
        window.removeEventListener("resize",fit);
        document.removeEventListener("fullscreenchange",fs);
        document.removeEventListener("keydown",key);
        img.removeEventListener("load",fit);
        sc.classList.remove("eb-fitted");
        pg.style.removeProperty("--fit-width");
        sc.scrollLeft=state.x;sc.scrollTop=state.y;
        if(EB.leaveFit===leave)EB.leaveFit=null;
      }
      function closeFit(){
        if(!saved)return;
        var pos=saved;
        root.classList.remove("eb-full");
        leave();
        if(EB.fitNative&&document.fullscreenElement===root&&document.exitFullscreen)document.exitFullscreen().catch(function(){});
        EB.fitNative=false;
        if(open.isConnected){
          open.focus({preventScroll:true});
          window.scrollTo(pos.wx,pos.wy);
          requestAnimationFrame(function(){if(sc.isConnected&&!saved){sc.scrollLeft=pos.x;sc.scrollTop=pos.y;}});
        }
      }
      function show(request){
        if(saved)return;
        if(EB.leaveFit)EB.leaveFit();
        disableInk();
        saved={x:sc.scrollLeft,y:sc.scrollTop,wx:window.scrollX,wy:window.scrollY};
        EB.leaveFit=leave;
        root.classList.add("eb-full");sc.classList.add("eb-fitted");
        sc.scrollTop=sc.scrollLeft=0;
        native=!!(EB.fitNative&&document.fullscreenElement===root);
        document.addEventListener("fullscreenchange",fs);
        document.addEventListener("keydown",key);
        window.addEventListener("resize",fit);
        img.addEventListener("load",fit);
        if(window.ResizeObserver){ro=new ResizeObserver(fit);ro.observe(sc);}
        fit();buttons[2].focus({preventScroll:true});
        if(request&&root.requestFullscreen&&!document.fullscreenElement){
          try{root.requestFullscreen().then(function(){
            if(!root.classList.contains("eb-full")){if(document.fullscreenElement===root)document.exitFullscreen().catch(function(){});return;}
            native=EB.fitNative=true;fit();
          }).catch(fit);}catch(e){fit();}
        }
      }
      buttons[0].onclick=function(){goP(n-1);};
      buttons[1].onclick=function(){goP(n+1);};
      buttons[2].onclick=closeFit;
      open.onclick=function(){show(true);};
      if(root.classList.contains("eb-full"))show(false);
      if(!EB.fitWatch){
        EB.fitWatch=true;
        window.addEventListener("hashchange",function(){
          if(/^#\/eb\/[^/]+\/\d+$/.test(location.hash))return;
          if(EB.leaveFit)EB.leaveFit();
          root.classList.remove("eb-full");
          if(EB.fitNative&&document.fullscreenElement===root)document.exitFullscreen().catch(function(){});
          EB.fitNative=false;
        });
      }
};
})();


// One answer list for the normal and full-screen layouts. Use the same answer state as the printed sheet.
window.MKSheetAnswers=function(sc,questions,st,save,draw){
  var wrap=sc.parentElement,head=wrap.querySelector(".eb-fit-head"),nav=sc.querySelector(".eb-fit-nav");
  if(!head||!nav){requestAnimationFrame(function(){if(sc.isConnected&&sc.querySelector(".eb-fit-nav"))window.MKSheetAnswers(sc,questions,st,save,draw);});return;}
  var panel=wrap.querySelector(".eb-all-answers");
  if(!panel){
    panel=document.createElement("dialog");
    panel.className="eb-all-answers";
    panel.setAttribute("aria-label","이 쪽 답안");
    panel.innerHTML='<div class="eb-answer-head"><b>답안</b><button type="button">닫기</button></div><div class="eb-answer-list"></div>';
    wrap.appendChild(panel);
    panel.querySelector("button").onclick=function(){panel.close();};
    function trigger(container,before){
      var b=document.createElement("button");
      b.className="eb-answers-trigger";b.type="button";b.textContent="답안";
      b.setAttribute("aria-haspopup","dialog");
      b.onclick=function(){panel.showModal();};
      container.insertBefore(b,before);
    }
    trigger(head,head.querySelector("#eb-fit"));
    trigger(nav,nav.lastElementChild);
    var list=panel.querySelector(".eb-answer-list");
    questions.forEach(function(q,i){
      var row=document.createElement("div"),label=document.createElement("b");
      label.textContent=q.label||q.n;
      row.appendChild(label);
      "ABCD".slice(0,q.k||4).split("").forEach(function(letter,j){
        var btn=document.createElement("button");btn.type="button";btn.textContent=letter;
        btn.setAttribute("aria-label",label.textContent+"번 "+letter);
        btn.onclick=function(){if(!st.g){st.p[i]=st.p[i]===j?null:j;save();draw();}};
        row.appendChild(btn);
      });
      list.appendChild(row);
    });
  }
  var done=0;
  Array.from(panel.querySelector(".eb-answer-list").children).forEach(function(row,i){
    var p=st.p[i],q=questions[i];if(p!=null)done++;
    row.querySelectorAll("button").forEach(function(b,j){
      b.disabled=!!st.g;
      b.className=st.g?(j===q.a?"correct":p===j?"wrong":""):(p===j?"picked":"");
      b.setAttribute("aria-pressed",String(p===j));
    });
  });
  panel.querySelector(".eb-answer-head b").textContent="답안 · "+done+" / "+questions.length;
};

// 전체화면 도구 줄: 해설강의 · 음원 · 필기 · 캡처 — 누르면 아래에서 펼쳐짐
(function(){
  if(!document.getElementById("eb-fx-css")){var s=document.createElement("style");s.id="eb-fx-css";s.textContent=
  ".mkst .eb-fx,.mkst .eb-fxd{display:none}"+
  "html.eb-full .mkst #eb-sc.eb-fitted.eb-fxon{padding-bottom:calc(100px + env(safe-area-inset-bottom,0px))!important}"+
  "html.eb-full .mkst #eb-sc.eb-fitted .eb-fx{position:absolute;left:0;right:0;bottom:calc(50px + env(safe-area-inset-bottom,0px));height:50px;box-sizing:border-box;display:flex;gap:6px;justify-content:center;align-items:center;padding:0 8px;background:#0e1c33;border-top:1px solid rgba(255,255,255,.1);z-index:13;touch-action:manipulation}"+
  "html.eb-full .mkst .eb-fx button{flex:1 1 0;max-width:130px;min-width:0;min-height:40px;border:0;border-radius:10px;background:#243b60;color:#fff;font:inherit;font-size:13px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:4px;white-space:nowrap;padding:0 6px;cursor:pointer}"+
  "html.eb-full .mkst .eb-fx button i{font-style:normal;font-size:15px}"+
  "html.eb-full .mkst .eb-fx button.on{background:#ff996b;color:#14264a}"+
  "html.eb-full .mkst .eb-fx button[hidden]{display:none}"+
  "html.eb-full .mkst #eb-sc.eb-fitted .eb-fxd:not([hidden]){position:absolute;left:0;right:0;bottom:calc(100px + env(safe-area-inset-bottom,0px));z-index:14;display:flex;flex-direction:column;max-height:min(58dvh,520px);background:#fff;color:#14264a;border-radius:18px 18px 0 0;box-shadow:0 -10px 30px rgba(0,0,0,.35);animation:ebfxUp .2s ease-out;overflow:hidden}"+
  "@keyframes ebfxUp{from{transform:translateY(24px);opacity:0}to{transform:none;opacity:1}}"+
  ".mkst .eb-fxh{display:flex;align-items:center;gap:8px;padding:10px 12px 10px 16px;border-bottom:1px solid #e6ebf3;flex:none}"+
  ".mkst .eb-fxh b{flex:1;font-size:15px}"+
  ".mkst .eb-fxh button{border:0;border-radius:10px;background:#edf2fb;color:#14264a;font:inherit;font-size:13px;font-weight:800;min-height:34px;padding:0 12px;cursor:pointer}"+
  ".mkst .eb-fxb{overflow:auto;padding:10px;touch-action:pan-y;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;min-height:0}"+
  ".mkst .eb-fxb .ql-folder{margin:0!important;border:0!important;box-shadow:none!important}"+
  ".mkst .eb-fxb .ql-folder>.ql-toggle{display:none!important}"+
  ".mkst .eb-fxb .ql-folder .ql-panel-body{max-height:none!important;touch-action:pan-y}"+
  ".mkst .eb-fxb #eb-trk{margin:0!important;border:0!important;padding:0!important}"+
  "html.eb-full .ebv-md{z-index:2147483002!important}"+
  "html .mkst #eb-sc:not(.eb-fitted){overscroll-behavior-y:auto}"+
  "html.eb-full .mkst .eb-inkbar{z-index:2147482999}"+
  // 태블릿: 전자책 쪽 화면은 화면 폭을 다 쓰고, 가로 전체화면은 아래 버튼을 한 줄로 합쳐 교재를 크게
  "@media(min-width:700px){html body :is(#mk-host,.mkst) .wrap:has(#eb-sc){max-width:none!important}html:not(.eb-full) .mkst #eb-sc.eb-tall{max-width:920px!important;margin-left:auto;margin-right:auto}}"+
  "@media(min-width:900px) and (orientation:landscape){html.eb-full .mkst #eb-sc.eb-fitted.eb-fxon{padding-bottom:calc(50px + env(safe-area-inset-bottom,0px))!important}"+
  "html.eb-full .mkst #eb-sc.eb-fitted.eb-fxon .eb-fx{right:50%;bottom:env(safe-area-inset-bottom,0px);border-top:0}"+
  "html.eb-full .mkst #eb-sc.eb-fitted.eb-fxon .eb-fit-nav{left:50%}"+
  "html.eb-full .mkst #eb-sc.eb-fitted .eb-fxd:not([hidden]){bottom:calc(50px + env(safe-area-inset-bottom,0px))}}";
  document.head.appendChild(s);}
  var orig=window.MKFitSheet; if(!orig||orig._fx)return;
  window.MKFitSheet=function(sc){var r=orig.apply(this,arguments);try{ebFx(sc);}catch(e){}return r;};
  window.MKFitSheet._fx=true;
  function inkOn(){return typeof EBI!=="undefined"&&EBI.on;}
  function ebFx(sc){
    var nav=sc&&sc.querySelector(".eb-fit-nav"); if(!nav||sc.querySelector(".eb-fx"))return;
    var wrap=sc.parentNode, root=document.documentElement;
    var row=document.createElement("div"); row.className="eb-fx";
    row.innerHTML=[["lec","🎬","해설강의"],["aud","🎧","음원"],["ink","✏️","필기"],["cap","📸","캡처"],["ask",'<svg viewBox="0 0 24 24" width="17" height="17" style="display:block" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4a8.5 7.5 0 1 1-4.6 13.8L3.5 19l1.2-3.6A7.5 7.5 0 0 1 12 4z"/></svg>',"질문"]].map(function(b){return '<button type="button" data-fx="'+b[0]+'"><i>'+b[1]+'</i>'+b[2]+'</button>';}).join("");
    var dr=document.createElement("div"); dr.className="eb-fxd"; dr.hidden=true;
    dr.innerHTML='<div class="eb-fxh"><b></b><button type="button">접기 ▾</button></div><div class="eb-fxb"></div>';
    sc.appendChild(dr); sc.appendChild(row); sc.classList.add("eb-fxon");
    [dr,row].forEach(function(x){["touchstart","touchmove","touchend"].forEach(function(t){x.addEventListener(t,function(e){e.stopPropagation();},{passive:true});});});
    var body=dr.querySelector(".eb-fxb"), cur=null, moved=null, ph=null, opened=false;
    function src(k){
      if(k==="lec")return wrap.querySelector(".ql-folder");
      if(k==="aud"){var t=wrap.querySelector("#eb-trk");return t&&t.querySelector("button")?t:null;}
      return null;
    }
    function upd(){
      row.querySelectorAll("[data-fx]").forEach(function(b){var k=b.dataset.fx;
        if(k==="lec"||k==="aud")b.hidden=!src(k);
        b.classList.toggle("on",k===cur||(k==="ink"&&inkOn()));});
    }
    function restore(){
      if(moved&&opened){var t=moved.querySelector(".ql-toggle"),p=moved.querySelector(".ql-panel-body");if(t&&p&&!p.hidden)t.click();}
      if(moved&&ph&&ph.parentNode){ph.parentNode.insertBefore(moved,ph);ph.remove();}
      moved=ph=null;opened=false;
    }
    function close(){restore();cur=null;dr.hidden=true;upd();}
    function open(k){
      if(cur===k){close();return;}
      close(); var el=src(k); if(!el)return;
      if(inkOn())ebInkToggle(false);
      ph=document.createComment("eb-fx"); el.parentNode.insertBefore(ph,el); body.appendChild(el); moved=el;
      if(k==="lec"){var t=el.querySelector(".ql-toggle"),p=el.querySelector(".ql-panel-body");if(t&&p&&p.hidden){t.click();opened=true;}}
      cur=k; dr.querySelector(".eb-fxh b").textContent=k==="lec"?"🎬 이 쪽 해설강의":"🎧 이 쪽 음원";
      dr.hidden=false; body.scrollTop=0; upd();
    }
    dr.querySelector(".eb-fxh button").onclick=close;
    row.onclick=function(e){
      var b=e.target.closest("[data-fx]"); if(!b)return; var k=b.dataset.fx;
      if(k==="lec"||k==="aud")return open(k);
      close();
      if(k==="ink"){ebInkToggle();upd();return;}
      if(k==="cap"){var c=wrap.querySelector("#eb-cap");if(c)c.click();}
      if(k==="ask"&&window.MK_ASK)window.MK_ASK();
    };
    var mo=new MutationObserver(function(){
      if(!sc.isConnected){mo.disconnect();return;}
      if(!root.classList.contains("eb-full")&&cur)close(); else upd();
    });
    mo.observe(wrap,{childList:true});
    mo.observe(root,{attributes:true,attributeFilter:["class"]});
    var host=document.querySelector(".mkst"); if(host)mo.observe(host,{attributes:true,attributeFilter:["class"]});
    var tk=wrap.querySelector("#eb-trk"); if(tk)mo.observe(tk,{childList:true,attributes:true,attributeFilter:["style"]});
    upd();
  }
})();

window.mkBookArt=function(no){return "<svg aria-hidden=\"true\" viewBox=\"0 0 210 174\" preserveAspectRatio=\"xMidYMid meet\"><defs>\n<linearGradient id=\"mt-leather\" x2=\".85\" y2=\"1\"><stop stop-color=\"#64799a\"/><stop offset=\".33\" stop-color=\"#334c73\"/><stop offset=\".73\" stop-color=\"#233957\"/><stop offset=\"1\" stop-color=\"#0c1c37\"/></linearGradient>\n<linearGradient id=\"mt-paper\"><stop stop-color=\"#aa8562\"/><stop offset=\".08\" stop-color=\"#fff3d9\"/><stop offset=\".78\" stop-color=\"#edddc1\"/><stop offset=\".81\" stop-color=\"#fff8e3\"/><stop offset=\"1\" stop-color=\"#c3ac8d\"/></linearGradient>\n<pattern id=\"mt-grain\" width=\"2\" height=\"2\" patternUnits=\"userSpaceOnUse\"><path stroke=\"#cfdfff\" stroke-opacity=\".12\" stroke-width=\".45\" d=\"M0 2L2 0\"/></pattern>\n</defs>\n<path d=\"M9 118L140 163Q145 165 149 159L205 54V43L11 99Z\" fill=\"#091832\" stroke=\"#476184\"/>\n<path d=\"M10 101Q3 110 11 116L143 159L201 52L200 37Z\" fill=\"url(#mt-paper)\"/>\n<path d=\"M11 107L141 149L200 43M11 110L142 153L200 47M11 113L142 156L200 50\" fill=\"none\" stroke=\"#987952\" opacity=\".31\" stroke-width=\".7\"/>\n<path d=\"M40 112L55 117L41 151L36 142L26 145Z\" fill=\"#ff621c\"/>\n<path d=\"M11 117Q0 115 6 101L69 9Q73 4 80 6L201 35Q207 36 204 41L146 143L14 103Q6 101 11 117\" fill=\"url(#mt-leather)\" stroke=\"#536887\" stroke-width=\".8\"/>\n<path d=\"M17 101L79 6L204 37L145 140Z\" fill=\"url(#mt-grain)\"/>\n<path d=\"M23 103L84 8\" stroke=\"#0b1b39\" stroke-width=\"2\" opacity=\".4\"/>\n<g transform=\"matrix(1 .26 -.6 .93 88 24)\" fill=\"white\" font-family=\"Arial,sans-serif\" font-weight=\"900\"><text y=\"13\" font-size=\"15\">MAKE</text><text y=\"28\" font-size=\"15\">TOEIC</text><text x=\"33\" y=\"95\" opacity=\".2\" font-size=\"58\">0@</text></g></svg>".replace('0@',no);};
/* 기초 RC 입문: 맨 위 '전자책' 폴더 하나에 표지(이어 보기) + 교재 목차를 넣는다 (2026-12-23) */
window.mkBookFolder=function(app,bk,last,go){
 if(bk.id!=='bb')return;
 const hero=app.querySelector('.card.hero'),items=Array.from(app.querySelectorAll('.eb-grp'));
 if(!hero||!items.length||app.querySelector('#eb-bookfd'))return;
 const wrap=hero.parentElement,tabs=wrap.querySelector('.eb-tabs');
 const old=Array.from(wrap.children).find(b=>b.dataset.go==='#/eb/'+bk.id+'/'+last);
 const svg=(d,n)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
 const g=document.createElement('section');g.id='eb-bookfd';g.className='mt-bookfd';
 g.innerHTML=`<button type="button" class="mt-bookfd-hd" aria-controls="eb-bookfd-b"><span class="mt-symbol" aria-hidden="true">${svg('M2 7V5q0-1 1-1h6l3 3h9q1 0 1 1v10q0 2-2 2H4q-2 0-2-2V7M2 10h20',25)}</span><span class="mt-copy"><b>전자책</b><small>기초 RC 입문 교재 · 평생 무료</small></span><span class="mt-chevron">${svg('M5 9l7 7 7-7',20)}</span></button><div class="mt-bookfd-b" id="eb-bookfd-b"><div class="mt-cover">${window.mkBookArt('RC')}<span>${last?'마지막으로 본 페이지':'교재 첫 페이지'}</span><strong>${last||1}쪽</strong><button type="button">${last?'이어 보기':'시작하기'}${svg('M9 5l7 7-7 7',16)}</button></div></div>`;
 const hd=g.firstElementChild,body=g.lastElementChild,key='mkst:ebbook:'+bk.id;
 body.querySelector('.mt-cover button').onclick=()=>go('#/eb/'+bk.id+'/'+(last||1));
 // 목차: 기초편(묶음이 아닌 칸)까지 원래 순서대로 옮김
 Array.from(wrap.children).filter(c=>c.matches('.eb-grp,.eb-ch')).forEach(c=>body.appendChild(c));
 let open=true;try{open=localStorage.getItem(key)!=='0';}catch(_){}
 const set=v=>{open=v;body.style.display=v?'':'none';hd.setAttribute('aria-expanded',String(v));};
 hd.onclick=()=>{set(!open);try{localStorage.setItem(key,open?'1':'0');}catch(_){}};
 set(open);
 hero.after(g);
 if(old)old.remove();
 if(tabs)tabs.remove(); // 책이 폴더 안에 있어 '기초 RC 입문' 칸은 필요 없음
};

window.mkSeasonIndex=function(app,bk,ser,last,go){
 if(!/^b[123]$/.test(bk.id))return;
 const groups=Array.from(app.querySelectorAll('.eb-grp')),hero=app.querySelector('.hero');
 if(!groups.length||!hero)return;
 const wrap=groups[0].parentElement,top=wrap.querySelector(':scope>.top'),tabs=wrap.querySelector('.eb-tabs');
 const old=Array.from(wrap.children).find(b=>b.dataset.go==='#/eb/'+bk.id+'/'+last);
 const svg=(d,n=24)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
 const down='<span class="mt-chevron">'+svg('M5 9l7 7 7-7',20)+'</span>';
 const art=window.mkBookArt('0'+Number(ser));
 const box=document.createElement('section');
 box.className='mt-index';
 box.innerHTML=`<div class="mt-book-edition">SEASON ${Number(ser)}</div><div class="mt-title"><h1></h1><button type="button" aria-label="교재 사용 안내" aria-expanded="false">${svg('M12 22a10 10 0 1 0 0-20 10 10 0 1 0 0 20M12 11v6M12 7v.5')}</button></div><aside hidden></aside><div class="mt-cover">${art}<span>${last?'마지막으로 본 페이지':'교재 첫 페이지'}</span><strong>${last||1}쪽</strong><button type="button"><svg aria-hidden="true" width="14" height="18" viewBox="0 0 14 18"><path fill="#ff591e" d="M1 1H13V17L7 13L1 17Z"/></svg>${last?'이어 보기':'시작하기'}${svg('M9 5l7 7-7 7',16)}</button></div>`;
 box.querySelector('h1').textContent=bk.nm+' 전자책';
 const help=box.querySelector('aside');
 help.textContent=hero.querySelector('p')?.textContent||'원하는 파트를 펼쳐 학습할 쪽을 선택하세요.';
 box.querySelector('.mt-title button').onclick=function(){help.hidden=!help.hidden;this.setAttribute('aria-expanded',String(!help.hidden));};
 box.querySelector('.mt-cover button').onclick=()=>go('#/eb/'+bk.id+'/'+(last||1));
 const bar=document.createElement('div');bar.className='mt-toc';
 bar.innerHTML='교재 목차<button type="button"><span></span>'+down+'</button>';
 const toggle=bar.querySelector('button');
 const paths=['M3 15V11a9 9 0 0 1 18 0v4M3 13h4v8H5a2 2 0 0 1-2-2zM21 13h-4v8h2a2 2 0 0 0 2-2z','M15 12q2-1 2-4C17 0 2 0 2 9q0 3 3 5l-1 4 5-3h2M7 9h.1M11 9h.1M19 10q6 4 1 9l1 3-4-2q-5 1-7-3','M4 16L17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1zM14 6l4 4M4 16l4 4','','M12 6Q8 3 2 5v15q5-2 10 1 5-3 10-1V5q-6-2-10 1V21','M8 5H4v17h16V5h-4M8 3h8v4H8zM8 12h8M8 16h8'];
 function sync(){
   const all=groups.every(g=>g.classList.contains('on'));
   toggle.firstChild.textContent=all?'전체 접기':'전체 펼치기';
   toggle.setAttribute('aria-expanded',String(all));
   groups.forEach(g=>g.firstElementChild.setAttribute('aria-expanded',String(g.classList.contains('on'))));
 }
 groups.forEach(g=>{
   const b=g.querySelector('.eb-grp-hd'),name=b.querySelector('b').textContent,sub=b.querySelector('small')?.textContent||'',num=b.querySelector('.eb-grp-n').textContent;
   const i=name==='PART 2'?0:name==='PART 3·4'?1:name.includes('문법')?2:name.includes('어휘')?3:name.startsWith('A급')?5:4;
   b.innerHTML=`<span aria-hidden="true" class="mt-symbol">${i===3?'Aa':svg(paths[i],25)}</span><span class="mt-copy"><b></b><small></small></span>${down}`;
   b.querySelector('b').textContent=i===1?'PART 3·4 기출예문':i===0?'PART 2 질의응답':name;
   b.querySelector('small').textContent=i===5&&sub?sub:num;
   g.classList.add('mt-group');g.style.setProperty('--gc','#14243b');
   b.addEventListener('click',sync);
   g.querySelectorAll('.eb-fold-hd').forEach(h=>{
     const label=Array.from(h.childNodes).filter(x=>x.nodeType===3).map(x=>x.textContent).join('').trim();
     const title=document.createElement('span');
     title.textContent=label.replace(/^PART\s*(2|3·4|5|7)\s*·?\s*/,'')||label;
     Array.from(h.childNodes).filter(x=>x.nodeType===3).forEach(x=>x.remove());
     h.prepend(title);
     h.insertAdjacentHTML('afterbegin','<span class="mt-folder">'+svg('M2 7V5q0-1 1-1h6l3 3h9q1 0 1 1v10q0 2-2 2H4q-2 0-2-2V7M2 10h20',21)+'</span>');
     h.insertAdjacentHTML('beforeend',down);
     const reflect=()=>h.setAttribute('aria-expanded',String(!h.parentElement.classList.contains('eb-folded')));
     h.tabIndex=0;h.addEventListener('click',reflect);reflect();
     h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();h.click()}});
   });
 });
 toggle.onclick=()=>{let expand=groups.some(g=>!g.classList.contains('on'));groups.forEach(g=>{if(g.classList.contains('on')!==expand)g.firstElementChild.click()});sync()};
 sync();
 hero.replaceWith(box);if(old)old.remove();
 if(tabs&&tabs.children.length===1&&tabs.firstElementChild.classList.contains('on'))tabs.hidden=true;
 if(tabs&&tabs.hidden)tabs.style.display='none';
 if(top)wrap.append(top);
 groups[0].before(bar);
 groups[groups.length-1].style.setProperty('margin-bottom','18px','important');
};

/* All ebook families share the same folder controls, including the basic RC book. */
window.mkStudyFolders=function(app){
 const svg=(d,n=22)=>`<svg aria-hidden="true" width="${n}" height="${n}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${d}"/></svg>`;
 const folder='M2 7V5q0-1 1-1h6l3 3h9q1 0 1 1v10q0 2-2 2H4q-2 0-2-2V7M2 10h20';
 const down='<span class="mt-chevron">'+svg('M5 9l7 7 7-7',19)+'</span>';
 app.querySelectorAll('.eb-grp:not(.mt-group)').forEach(g=>{
   const b=g.querySelector('.eb-grp-hd'), title=b.querySelector('b').textContent;
   const sub=b.querySelector('small')?.textContent||'', count=b.querySelector('.eb-grp-n')?.textContent||'';
   b.innerHTML='<span class="mt-symbol" aria-hidden="true">'+svg(folder)+'</span><span class="mt-copy"><b></b><small></small></span>'+down;
   b.querySelector('b').textContent=title;
   b.querySelector('small').textContent=[sub,count].filter(Boolean).join(' · ');
   g.classList.add('mt-group');
   const reflect=()=>b.setAttribute('aria-expanded',String(g.classList.contains('on')));
   b.addEventListener('click',reflect); reflect();
   g.querySelectorAll('.eb-fold-hd').forEach(h=>{
     if(h.querySelector('.mt-folder'))return;
     const text=Array.from(h.childNodes).filter(x=>x.nodeType===3);
     const label=document.createElement('span');label.textContent=text.map(x=>x.textContent).join('').trim();
     text.forEach(x=>x.remove());h.prepend(label);
     h.insertAdjacentHTML('afterbegin','<span class="mt-folder">'+svg(folder,20)+'</span>');
     h.insertAdjacentHTML('beforeend',down);
     const sync=()=>h.setAttribute('aria-expanded',String(!h.parentElement.classList.contains('eb-folded')));
     h.tabIndex=0;h.addEventListener('click',sync);sync();
     h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();h.click()}});
   });
 });
};

(function(){let s=document.createElement("style");s.textContent="html:has(.mt-index),html:has(.mt-index) body,html body .mkst:has(.mt-index),html body :is(#mk-host,.mkst) .wrap:has(.mt-index){background:#fffdfa!important}\n:is(#mk-host,.mkst) .mt-index,:is(#mk-host,.mkst) .mt-toc{color:#0b1930;letter-spacing:-.035em}\n:is(#mk-host,.mkst) .mt-index{padding:6px 0 0;margin-bottom:16px}\n:is(#mk-host,.mkst) .mt-index .mt-book-edition{font-size:15px;color:#ed511a;letter-spacing:.025em;font-weight:850}\n:is(#mk-host,.mkst) .mt-title,:is(#mk-host,.mkst) .mt-toc{display:flex;align-items:center;justify-content:space-between;gap:6px}\n:is(#mk-host,.mkst) .mt-index h1{color:#0b1930;font-size:clamp(24px,7vw,32px);line-height:1.24;font-weight:850;margin:4px 0 6px;letter-spacing:-.045em}\n:is(#mk-host,.mkst) .mt-index button,:is(#mk-host,.mkst) .mt-toc button{background:none;color:inherit;display:inline-flex;align-items:center;justify-content:center;border:0;box-shadow:none;padding:0;min-height:40px;gap:8px;font-weight:700}\n:is(#mk-host,.mkst) .mt-title button{width:40px;flex-shrink:0}\n:is(#mk-host,.mkst) .mt-index aside{line-height:1.6;padding:12px 0;color:#495469;font-size:14px}\n:is(#mk-host,.mkst) .mt-cover{margin-top:12px;position:relative;overflow:hidden;border-radius:19px;padding:21px clamp(15px,5vw,32px);background:radial-gradient(ellipse at 68% 38%,#304562,#192a41 58%,#101d30);color:white;isolation:isolate}\n:is(#mk-host,.mkst) .mt-cover>svg{position:absolute;right:1%;height:100%;width:51%;top:0;z-index:-1;filter:drop-shadow(2px 7px 5px #030912aa)}\n:is(#mk-host,.mkst) .mt-cover>span{font-size:clamp(12px,3.5vw,16px);font-weight:550;color:#dbe2eb}\n:is(#mk-host,.mkst) .mt-cover strong{display:block;font-size:clamp(30px,9vw,42px);font-weight:850;line-height:1.25;margin:4px 0 13px;color:white}\n:is(#mk-host,.mkst) .mt-cover button{background:#fff!important;border-radius:12px!important;padding:0 13px!important;color:#101d32!important;font-size:16px;letter-spacing:-.035em}\n:is(#mk-host,.mkst) .mt-toc{font-size:24px;font-weight:850;margin:12px 0 4px}\n:is(#mk-host,.mkst) .mt-toc button{font-size:14px;color:#555b64}\n:is(#mk-host,.mkst) .mt-group.eb-grp{border:none!important;border-bottom:1px solid #dddfe3!important;border-radius:0!important;background:none!important;margin:0!important;box-shadow:none!important}\n:is(#mk-host,.mkst) .mt-group .eb-grp-hd{padding:11px 3px!important;background:transparent!important;box-shadow:none!important;display:flex;align-items:center;gap:15px;border:0;color:#101c31!important;min-height:70px}\n:is(#mk-host,.mkst) .mt-group .eb-grp-hd:active{background:#f2f4f7!important}\n:is(#mk-host,.mkst) .mt-symbol{width:46px;height:46px;border-radius:13px;display:grid;place-items:center;background:#ebeef2;flex:none;font-weight:500;font-size:23px}\n:is(#mk-host,.mkst) .mt-copy{display:grid;gap:4px;flex:1;text-align:left}\n:is(#mk-host,.mkst) .mt-copy b{font-size:clamp(16px,4.5vw,19px);font-weight:800;color:#0c192e;letter-spacing:-.03em}\n:is(#mk-host,.mkst) .mt-copy small{color:#626771;font-size:14px;font-weight:500}\n:is(#mk-host,.mkst) .mt-group .eb-grp-body{background:#f5f7fb!important;padding:8px!important}\n:is(#mk-host,.mkst) .mt-group .eb-ch{border:1px solid #e0e5ed!important;border-radius:12px!important;margin:4px 0!important}\n:is(#mk-host,.mkst) .mt-group .eb-ch>b{color:#162841!important;background:white!important}\n:is(#mk-host,.mkst) .mt-chevron{display:inline-flex;transition:transform .18s}\n#mk-host [aria-expanded=true]>.mt-chevron{transform:rotate(180deg)}\n:is(#mk-host,.mkst) .mt-tail{margin-bottom:18px!important}\n:is(#mk-host,.mkst) .wrap:has(.mt-index)>.top{position:static!important;margin-top:16px!important}\n@media(max-width:355px){:is(#mk-host,.mkst) .mt-group .eb-grp-hd{gap:9px}:is(#mk-host,.mkst) .mt-cover button{font-size:14px;padding:0 9px!important}}\n:is(#mk-host,.mkst) .mt-group .eb-grp-body{background:#f3f5f8!important;border-radius:15px;margin:0 0 12px;padding:4px 12px!important}\n:is(#mk-host,.mkst) .mt-group .eb-ch{box-shadow:none!important;background:none!important;border:0!important;border-radius:0!important;margin:0!important}\n:is(#mk-host,.mkst) .mt-group .eb-ch+.eb-ch{border-top:1px solid #dee4ec!important}\n:is(#mk-host,.mkst) .mt-group .eb-ch>b.eb-fold-hd{background:none!important;border:0!important;display:grid!important;grid-template-columns:25px minmax(0,1fr) auto 20px;align-items:center;gap:7px;padding:14px 1px!important;min-height:55px;line-height:1.4;font-size:15px;letter-spacing:-.025em}\n:is(#mk-host,.mkst) .mt-group .eb-fold-hd .pill,:is(#mk-host,.mkst) .mt-group .eb-fold-ar{display:none!important}\n:is(#mk-host,.mkst) .mt-group .eb-fold-hd .mt-folder{display:flex;color:#263d5a}\n:is(#mk-host,.mkst) .mt-group .eb-fold-hd[aria-expanded=true] .mt-folder{color:#ee541d}\n:is(#mk-host,.mkst) .mt-group .eb-fold-hd small{font-size:12px;white-space:nowrap;margin:0;color:#566375!important}\n:is(#mk-host,.mkst) .mt-group .eb-fold-hd:focus-visible{outline:2px solid #245d98;outline-offset:-3px}\n:is(#mk-host,.mkst) .mt-group .eb-ch .eb-sub{padding:0 0 12px;gap:7px;grid-template-columns:repeat(auto-fit,minmax(min(100%,245px),1fr))}\n:is(#mk-host,.mkst) .mt-group .eb-ch .eb-sub button[data-go]{background:white!important;border:1px solid #e4e9f1!important;border-radius:11px!important;display:flex;align-items:center;gap:8px;min-height:48px;padding:10px 12px;transition:background .14s,transform .14s}\n:is(#mk-host,.mkst) .mt-group .eb-ch .eb-sub button[data-go] small{margin-left:auto;background:#eef2f7;color:#344862;padding:3px 8px;border-radius:6px;font-size:12px;font-weight:650}\n:is(#mk-host,.mkst) .mt-group .eb-ch .eb-sub button[data-go]:after{content:\"\";width:6px;height:6px;flex:none;border-right:1.6px solid #64758a;border-top:1.6px solid #64758a;transform:rotate(45deg)}\n:is(#mk-host,.mkst) .mt-group .eb-ch .eb-sub button[data-go]:active{transform:scale(.98);background:#fff1e8!important}\n@media(max-width:365px){:is(#mk-host,.mkst) .mt-group .eb-ch>b.eb-fold-hd{grid-template-columns:23px minmax(0,1fr) 19px;gap:2px 6px}:is(#mk-host,.mkst) .mt-group .eb-fold-hd small{grid-column:2;grid-row:2}:is(#mk-host,.mkst) .mt-group .eb-fold-hd .mt-chevron{grid-column:3;grid-row:1/3}}";s.textContent+="\n.mkst .mt-group .eb-fold-hd .mt-folder svg,.mkst .mt-group .eb-fold-hd .mt-chevron svg{color:inherit!important}.mkst .mt-group .eb-fold-hd[aria-expanded=true] .mt-chevron{color:#ee541d}";document.head.appendChild(s)})();

(function(){var s=document.createElement("style");s.textContent=`
:is(#mk-host,.mkst) .mt-bookfd{border:2px solid #14243b;border-radius:19px;background:#fff;margin:0 0 14px;overflow:hidden}
:is(#mk-host,.mkst) .mt-bookfd-hd{display:flex;align-items:center;gap:14px;width:100%;border:0!important;border-radius:0!important;background:#fff!important;box-shadow:none!important;color:#101c31!important;padding:14px 15px!important;min-height:74px;text-align:left}
:is(#mk-host,.mkst) .mt-bookfd-hd .mt-symbol{color:#e95721;background:#fff0e8}
:is(#mk-host,.mkst) .mt-bookfd-hd[aria-expanded=true]>.mt-chevron{transform:rotate(180deg)!important}
:is(#mk-host,.mkst) .mt-bookfd-b{padding:0 12px 12px}
:is(#mk-host,.mkst) .mt-bookfd .mt-cover{margin:0 0 8px}
:is(#mk-host,.mkst) .mt-bookfd .mt-cover button{display:inline-flex;align-items:center;justify-content:center;gap:8px;border:0;min-height:40px;font-weight:700}
:is(#mk-host,.mkst) .mt-bookfd .eb-grp:last-child{border-bottom:0!important}
`;document.head.appendChild(s);})();
