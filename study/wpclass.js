/* PART 5 세부 유형 분류기 — 틀린 문제와 추가문제를 같은 기준으로 나눈다 (2026-12-19)
   classify(q) → { t: 큰 유형(기존 13개), s: 세부 유형 }
   - 보기(options)가 있으면 보기 모양 + 해설로, 없으면(교재 전자책) 해설 문장과 기존 유형(y)으로 판단
   - node에서도 그대로 써서(문제은행 미리 분류) 학생 쪽과 기준이 어긋나지 않게 한다 */
(function (root) {
var SUB2T = {
  "명사 자리": "품사 자리", "형용사 자리": "품사 자리", "부사 자리": "품사 자리", "동사 자리": "품사 자리",
  "능동·수동": "동사 태", "시제": "동사 시제·수일치", "수일치": "동사 시제·수일치",
  "to부정사": "준동사", "동명사": "준동사", "분사": "준동사",
  "인칭대명사(격)": "대명사", "재귀대명사": "대명사", "지시·부정대명사": "대명사",
  "관계사": "관계사 · 명사절", "명사절 접속사": "관계사 · 명사절",
  "전치사": "전치사 선택",
  "부사절 접속사 vs 전치사": "전치사 vs 접속사 vs 접속부사", "접속부사": "전치사 vs 접속사 vs 접속부사", "등위·상관접속사": "전치사 vs 접속사 vs 접속부사",
  "비교급·최상급": "비교 · 수량 · 한정사", "수량·한정사": "비교 · 수량 · 한정사",
  "어휘 · 명사": "어휘 · 명사", "어휘 · 동사": "어휘 · 동사", "어휘 · 형용사": "어휘 · 형용사", "어휘 · 부사": "어휘 · 부사"
};
function set(s) { var o = {}; s.split("|").forEach(function (w) { o[w] = 1; }); return o; }
var PRON = set("i|me|my|mine|myself|you|your|yours|yourself|yourselves|he|him|his|himself|she|her|hers|herself|it|its|itself|we|us|our|ours|ourselves|they|them|their|theirs|themselves|one|oneself|each other|one another|on his own|on her own|on their own|by himself|by herself|by themselves|by itself|by yourself|by ourselves");
var DEMO = set("this|that|these|those|someone|anyone|everyone|no one|somebody|anybody|everybody|nobody|something|anything|everything|nothing|others|the other|the others|another|other|each|either|neither|none|all|both|some|any|one|ones|whoever|such|most|many|much|few|little|several");
var QUANT = set("each|every|all|many|much|few|little|several|most|both|either|neither|any|some|another|other|others|a few|a little|fewer|less|least|more|enough|no|plenty|various|numerous|every other|whole|entire|almost|nearly");
var REL = set("who|whom|whose|which|that|what|whoever|whomever|whatever|whichever|where|when|why|how|whether|if|wherever|whenever|however|whereby");
var PREP = set("in|on|at|by|for|with|from|to|of|about|among|amongst|between|during|despite|throughout|within|without|toward|towards|across|along|through|until|till|since|before|after|above|below|under|over|beyond|besides|except|except for|regarding|concerning|including|following|prior to|due to|because of|in spite of|instead of|according to|in addition to|as of|owing to|thanks to|aside from|apart from|ahead of|in case of|on behalf of|such as|like|unlike|upon|via|per|amid|against|around|behind|beside|near|past|inside|outside|into|onto|as|as for|out of|up to|in terms of|in light of|regardless of|in front of|next to|along with|together with|on account of|in charge of|by means of|with regard to|in response to|as to|excluding|barring|pending|plus|versus|off|beneath|aboard|alongside|underneath|opposite|atop|considering|given");
var CONJ = set("because|although|though|while|whereas|unless|if|once|since|until|till|before|after|when|whenever|as soon as|so that|in order that|even though|even if|provided that|providing that|now that|as long as|in case|whether|as if|as though|given that|assuming that|so long as|as|wherever|only if|in the event that|except that|rather than|than|considering that|seeing that|inasmuch as|lest|whereby|by the time|just as|if only|if so|so as to|in order to|as many as|as much as|even as|whenever|no sooner|not until|as a result of|so long as|except when|unless otherwise");
var ADV = set("however|therefore|moreover|furthermore|nevertheless|consequently|otherwise|thus|besides|instead|meanwhile|also|accordingly|hence|still|then|likewise|nonetheless|in addition|as a result|for example|for instance|in fact|afterward|afterwards|even so|in contrast|on the other hand|similarly|additionally|subsequently|in other words|that is|as well|indeed|after all|in the meantime|thereafter|rather|yet|even|too|so|later|finally|alternatively|by comparison|by contrast|of course|in short|in summary|ultimately|regardless|nonetheless|instead of|on the contrary|as such|otherwise|in turn|at least|for this reason|in particular|namely|still");
var COORD = set("and|but|or|nor|yet|so|both|either|neither|not only|as well as|whether|but also|and also|rather than");
var AUX = /^(is|are|was|were|be|been|being|has|have|had|will|would|can|could|shall|should|may|might|must|do|does|did|to|not|having)$/;
function norm(o) { return String(o || "").toLowerCase().replace(/[.,;:!?"'’]+$/g, "").replace(/\s+/g, " ").trim(); }
function head(o) { var w = norm(o).split(" ").filter(function (x) { return !AUX.test(x) && !/^(more|most|less|least|very|so|too)$/.test(x); }); return w.length ? w[0] : norm(o); }
function stem(w) {
  w = w.replace(/[^a-z]/g, "");
  var r = w.replace(/(ically|ingly|edly|ations?|itions?|ments?|nesses|ness|ities|ity|ively|ive|ously|ous|ably|able|ibly|ible|fully|ful|ally|ly|ings?|ers?|ors?|ed|es|s|al|ance|ence|ant|ent|ic|ize|ise|ify|ion|e|y)$/, "");
  return r.length >= 3 ? r : w;
}
function sameRoot(op) {
  var h = op.map(head).map(stem), best = 0;
  h.forEach(function (a) {
    var k = Math.min(4, a.length), n = h.filter(function (b) { return b.slice(0, k) === a.slice(0, k) || b.indexOf(a) === 0 || a.indexOf(b) === 0; }).length;
    if (n > best) best = n;
  });
  return best >= 3;
}
function isPassive(o) { return /\b(is|are|was|were|be|been|being|am)\s+(\w+ly\s+)?\w+(ed|en|wn|ung|ught|lt|nt|ne|de|ld|id)\b/.test(norm(o)) && !/\b(is|are|was|were|be|been|being|am)\s+\w+ing\b/.test(norm(o)); }
function isFinite(o) { o = norm(o); return / /.test(o) && /^(is|are|was|were|be|been|has|have|had|will|would|can|could|should|may|might|must|do|does|did|am)\b/.test(o) || /^(has|have|had|will|would) /.test(o); }
function numKey(o) { return o.replace(/\b(is|are|am)\b/, "BE").replace(/\b(was|were)\b/, "BEP").replace(/\b(has|have)\b/, "HAVE").replace(/\b(does|do)\b/, "DO").replace(/^(\w+?)(es|s)$/, "$1"); }
function numPair(N, ans) { var k = numKey(ans); return N.some(function (o) { return o !== ans && numKey(o) === k; }); }
function all(op, S) { return op.every(function (o) { return S[norm(o)]; }); }
function cnt(op, S) { return op.filter(function (o) { return S[norm(o)]; }).length; }
function hasEx(ex, re) { return re.test(ex || ""); }
function posOfWord(w, ex) { return strongPos(w) || posLoose(w, ex); }
function strongPos(w) {
  w = norm(w); var L = w.split(" ").pop();
  if (!/ /.test(w)) {
    if (/ly$/.test(L) && !/(friendly|timely|costly|likely|orderly|lively|lovely|elderly|weekly|monthly|daily|yearly|quarterly|early|only|supply|apply|reply|rely|ally|fly|comply|multiply|assembly|family|italy|july|anomaly|monopoly)$/.test(L)) return "부사";
    if (/(tions?|sions?|ments?|ness|ity|ities|ances?|ences?|ship|ism|ists?|hood|dom|ees?|ers|ors|cies)$/.test(L) && !/(ment)$/.test(L) || /ment(s)?$/.test(L) && !/(implement|supplement|complement|document|comment|experiment)$/.test(L)) return "명사";
    if (/(ive|ous|able|ible|ful|ical|less|ary|ory|ish|ant|ent)$/.test(L) && !/(represent|present|prevent|invent|consent|rent|resent|relent|lament|want|plant|grant|implant|document|implement|segment|augment|ferment|torment|vent|dissent|comment|supplement|complement|experiment)$/.test(L)) return "형용사";
    if (/(ize|ise|ify)$/.test(L) && !/(expertise|premise|enterprise|exercise|franchise|merchandise|promise|surprise|otherwise|precise|concise|wise)$/.test(L)) return "동사";
  }
  return null;
}
var CTX = "";
function ctxPos() {
  var m = String(CTX || "").toLowerCase().match(/(\S+)?\s*-{3,}\s*(\S+)?/); if (!m) return null;
  var pv = (m[1] || "").replace(/[^a-z']/g, ""), nx = (m[2] || "").replace(/[^a-z]/g, "");
  if (/^(to|will|would|can|could|should|must|may|might|please|not|did|does|do|shall)$/.test(pv)) return "동사";
  if (/^(a|an|the|its|their|his|her|our|your|my|this|these|those|that|every|each|any|some|no)$/.test(pv)) {
    if (!nx || /^(of|in|on|at|for|to|with|by|from|is|are|was|were|has|have|will|that|which|who|and|or|as)$/.test(nx)) return "명사";
    return "형용사";
  }
  if (/^(is|are|was|were|be|been|become|becomes|became|remain|remains|seem|seems|very|too|so|quite|extremely|more|most)$/.test(pv) && (!nx || /^(to|for|of|in|with|about|than|and|at|that|on|by)$/.test(nx))) return "형용사";
  return null;
}
function posLoose(w, ex) {
  w = norm(w); ex = ex || ""; var cp = ctxPos(); if (cp) return cp;
  if (/(명사 자리|명사가 (와야|필요)|명사가 들어|목적어 자리|주어 자리)/.test(ex)) return "명사";
  if (/(형용사 자리|형용사가 (와야|필요)|형용사가 들어|보어 자리)/.test(ex)) return "형용사";
  if (/(부사 자리|부사가 (와야|필요)|부사가 들어)/.test(ex)) return "부사";
  if (/(동사 자리|동사가 (와야|필요)|동사가 없)/.test(ex)) return "동사";
  var last = w.split(" ").pop();
  if (/(friendly|timely|costly|likely|orderly|lively|lovely|elderly|weekly|monthly|daily|yearly|quarterly|early|only)$/.test(last)) return /ly$/.test(last) && /(weekly|monthly|daily|yearly|quarterly|early|only)$/.test(last) ? "부사" : "형용사";
  if (/ly$/.test(last)) return "부사";
  if (/(tion|sion|ment|ness|ity|ance|ence|ship|ism|ist|ure|age|ery|cy|ee|hood|dom|th|ics|ant s|er|or|ers|ors|ions|ments|ies|ages)$/.test(last) && !/(over|under|ever|never|after|other|whether|either|neither|rather|together|further|former|latter|proper|clever|eager|bitter|tender|sincere|secure|mature|obscure|pure|sure|severe)$/.test(last)) return "명사";
  if (/(ive|ful|ous|able|ible|al|ic|ical|ant|ent|less|ary|ory|ish|ile|ate|y|ing|ed)$/.test(last) && !/(ize|ise|ify)$/.test(last)) return "형용사";
  if (/(ize|ise|ify|en)$/.test(last) || / /.test(w)) return "동사";
  return "명사";
}
function vocabSub(ans, ex, y, op) {
  if (/^어휘 · /.test(y || "")) return y;
  var v = {}, p = null;
  (op || []).forEach(function (o) { var k = strongPos(o); if (k) v[k] = (v[k] || 0) + 1; });
  var ks = Object.keys(v).sort(function (a, b) { return v[b] - v[a]; });
  if (ks.length && v[ks[0]] >= 2) p = ks[0];
  else if (op && op.every(function (o) { return /(ed|en|wn|ing)$/.test(norm(o)); })) p = "동사";
  else p = posOfWord(ans, ex || "");
  return "어휘 · " + p;
}
function byAnswer(w, ex, y) {
  // 정답 단어 하나로 확실히 정해지는 경우
  w = norm(w); if (!w) return null;
  var isVoc = /^어휘 · /.test(y || "");
  if (/^to be \w+(ed|en)$|^(is|are|was|were|be|been|being|has been|have been|had been|will be) \w+(ed|en)$/.test(w)) return "능동·수동";
  if (/^to \w+$/.test(w) && !PREP[w]) return "to부정사";
  if (PRON[w]) return /sel(f|ves)$/.test(w) ? "재귀대명사" : "인칭대명사(격)";
  if (/^(those|these|anyone|everyone|someone|whoever)$/.test(w) && !isVoc) return "지시·부정대명사";
  if (/^(who|whom|whose|which)$/.test(w)) return /명사절/.test(ex) && !/관계(대명사|부사|사)/.test(ex) ? "명사절 접속사" : "관계사";
  if (/^(what|whether|whoever|whatever|whichever|whomever)$/.test(w)) return "명사절 접속사";
  if (ADV[w] && !PREP[w] && !CONJ[w] && !/^(even|so|too|still|then|later|finally|also|rather|yet|indeed|as well)$/.test(w)) return "접속부사";
  if (CONJ[w] && !PREP[w] && !COORD[w] && !REL[w] || / /.test(w) && CONJ[w]) return "부사절 접속사 vs 전치사";
  if (COORD[w] && !PREP[w] && !/^(so|yet)$/.test(w)) return "등위·상관접속사";
  if (PREP[w] && / /.test(w)) return /접속사/.test(ex) ? "부사절 접속사 vs 전치사" : "전치사";
  if (isVoc) return null;
  if (/^(more|most) \w+|\w+est$/.test(w) && /비교|최상/.test(ex)) return "비교급·최상급";
  if (/ /.test(w) && isFinite(w) && y === "동사 시제·수일치") return /(수 일치|수일치|단수 주어|복수 주어)/.test(ex) && !/(시제|미래|과거|완료)/.test(ex) ? "수일치" : "시제";
  if (/ /.test(w) && isFinite(w) && y === "동사 태") return "능동·수동";
  if (/ /.test(w) && isFinite(w)) return /(수 일치|수일치|단수 주어|복수 주어)/.test(ex) && !/(시제|미래|과거|완료)/.test(ex) ? "수일치" : /(수동|능동)/.test(ex) ? "능동·수동" : "시제";
  var sp = strongPos(w); if (sp && sp !== "동사" && (!y || y === "품사 자리")) return sp + " 자리";
  return null;
}
function fromText(ex, y) {
  // 보기가 없는 문제(교재 전자책): 정답 단어 → 해설 첫 줄 · 전체에서 단서를 찾는다
  ex = cutWrong(String(ex || "")); var f = ex.split("\n").slice(0, 3).join(" ");
  var am = ex.match(/정답\s*\(?([A-D])\)?\s*[:：]?\s*([A-Za-z][A-Za-z'’\- ]*[A-Za-z])/);
  if (am) { var bs = byAnswer(am[2], ex, y); if (bs) return bs; }
  var R = [
    [/재귀대명사/, "재귀대명사"], [/(소유격|목적격|주격) (대명사|인칭)|인칭대명사|소유대명사/, "인칭대명사(격)"], [/(지시|부정)대명사|those who|anyone who/, "지시·부정대명사"],
    [/명사절/, "명사절 접속사"], [/관계(대명사|부사|사)/, "관계사"],
    [/접속부사/, "접속부사"], [/등위접속사|상관접속사|both A and B|either A or B|neither A nor B|not only/, "등위·상관접속사"],
    [/부사절 접속사|접속사 vs 전치사|전치사 vs 접속사|전치사는 명사|접속사는 (주어|절)/, "부사절 접속사 vs 전치사"],
    [/비교급|최상급|원급/, "비교급·최상급"], [/한정사|수량|each|every|several/, "수량·한정사"],
    [/수동태|능동태|be pp|목적어가 없(으니|어|다)|수동|능동/, "능동·수동"], [/수일치|수 일치|단수 주어|복수 주어|단수 동사|복수 동사/, "수일치"], [/시제|현재완료|과거완료|미래|과거 시점/, "시제"],
    [/to부정사|to 부정사|to \+ 동사원형/, "to부정사"], [/동명사/, "동명사"], [/분사|ing\/ed|-ing|-ed/, "분사"],
    [/명사 자리/, "명사 자리"], [/형용사 자리/, "형용사 자리"], [/부사 자리/, "부사 자리"], [/동사 자리/, "동사 자리"],
    [/전치사/, "전치사"]
  ];
  var byY = { "품사 자리": /명사 자리|형용사 자리|부사 자리|동사 자리/, "준동사": /to부정사|동명사|분사/, "대명사": /대명사/, "관계사 · 명사절": /관계|명사절/, "동사 시제·수일치": /시제|수일치/, "동사 태": /수동|능동/, "비교 · 수량 · 한정사": /비교|최상|한정|수량/, "전치사 vs 접속사 vs 접속부사": /접속|전치사/ };
  if (/^어휘 · /.test(y || "")) return y;
  if (y === "전치사 선택") return "전치사";
  var cands = [f, ex];
  for (var c = 0; c < 2; c++) for (var i = 0; i < R.length; i++) if (R[i][0].test(cands[c])) {
    var s = R[i][1]; if (!y || !SUB2T[y] && !byY[y] || SUB2T[s] === y || !byY[y]) return s;
  }
  var D = { "품사 자리": "명사 자리", "동사 태": "능동·수동", "동사 시제·수일치": "시제", "준동사": "분사", "대명사": "인칭대명사(격)", "관계사 · 명사절": "관계사", "전치사 vs 접속사 vs 접속부사": "부사절 접속사 vs 전치사", "비교 · 수량 · 한정사": "수량·한정사" };
  return D[y] || "명사 자리";
}
function cutWrong(ex) { var i = String(ex || "").search(/\n?\s*(오답( 분석)?\s*[:：\n]|오답 분석)/); return i > 40 ? ex.slice(0, i) : ex; }
function classify(q, y) {
  q = q || {}; y = y || q.qtype || q.y || "";
  var op = q.options || q.o || null, ex = String(q.explain || q.ex || "").replace(/^\s*유형\s*:[^\n]*\n/, ""), s;   // 맨 앞 "유형: 관계사 · 명사절" 같은 이름표는 판정에서 뺀다
  // "오답 분석"에 나오는 용어(오답 보기 설명)는 정답 유형이 아니므로 뺀다 (2026-12-29)
  ex = cutWrong(ex);
  if (!op || op.length < 4) { s = fromText(ex, y); return { t: SUB2T[s] || y || "품사 자리", s: s }; }
  var a = q.answer != null ? q.answer : q.a, ans = norm(op[a] || ""); CTX = q.q || "";
  var N = op.map(norm);
  // 1) 대명사
  if (cnt(op, PRON) >= 3) s = /sel(f|ves)$/.test(ans) || /^by /.test(ans) || /own$/.test(ans) ? "재귀대명사" : PRON[ans] ? "인칭대명사(격)" : "지시·부정대명사";
  else if (cnt(op, PRON) + cnt(op, DEMO) >= 3 && (PRON[ans] || DEMO[ans]) && !all(op, QUANT)) s = PRON[ans] ? (/sel(f|ves)$/.test(ans) ? "재귀대명사" : "인칭대명사(격)") : "지시·부정대명사";
  // 2) 관계사 · 명사절
  else if (cnt(op, REL) >= 3 && REL[ans]) {
    if (/명사절/.test(ex) && !/관계(대명사|부사|사)/.test(ex) || /^(what|whether|whoever|whomever|whatever|whichever|how|why)$/.test(ans) || (ans === "if" && !/조건/.test(ex))) s = "명사절 접속사";
    else if (/관계/.test(ex) || /^(who|whom|whose|which)$/.test(ans)) s = "관계사";
    else s = /^(where|when|why|how|that)$/.test(ans) && /(know|ask|decide|determine|explain|show|wonder|sure|learn|find out|discuss|tell)\b[^-]*-------/.test(norm(q.q || "")) ? "명사절 접속사" : (ans === "that" ? "명사절 접속사" : "관계사");
  }
  // 3) 전치사 · 접속사 · 접속부사
  else if (op.filter(function (o) { var n = norm(o); return PREP[n] || CONJ[n] || ADV[n] || COORD[n] || REL[n]; }).length >= 3 && (PREP[ans] || CONJ[ans] || ADV[ans] || COORD[ans] || REL[ans])) {
    var allPrep = op.every(function (o) { return PREP[norm(o)]; });
    if (COORD[ans] && !PREP[ans] && !CONJ[ans] || /등위|상관/.test(ex)) s = "등위·상관접속사";
    else if (ADV[ans] && !PREP[ans] && !CONJ[ans] || /접속부사/.test(ex)) s = "접속부사";
    else if (allPrep && !/접속사/.test(ex)) s = "전치사";
    else s = "부사절 접속사 vs 전치사";
  }
  // 4) 비교
  else if (sameRoot(op) && (/^(more|most|less|least) /.test(ans) || /(est)$/.test(ans) || /(er)$/.test(ans) && N.some(function (o) { return /est$/.test(o) || /^(more|most) /.test(o); }))) s = "비교급·최상급";
  else if (cnt(op, QUANT) >= 3 && QUANT[ans]) s = "수량·한정사";
  // 5) be동사·조동사만 다른 보기
  else if (N.every(function (o) { return o.split(" ").every(function (x) { return AUX.test(x); }); })) s = /(수일치|수 일치|단수|복수)/.test(ex) ? "수일치" : /(수동|능동)/.test(ex) ? "능동·수동" : "시제";
  // 6) 같은 단어의 변형(문법)
  else if (sameRoot(op)) {
    var verby = N.filter(function (o) { return / /.test(o) || /(ing|ed|s)$/.test(o); }).length >= 2 && N.some(function (o) { return isFinite(o) || /^to /.test(o) || / /.test(o); });
    if (/^to /.test(ans) && !/^to be /.test(ans)) s = "to부정사";
    else if (/^to be \w+(ed|en)$/.test(ans) || /^being \w+(ed|en)$/.test(ans)) s = "능동·수동";
    else if (isFinite(ans) || verby && / /.test(ans)) {
      var vd = N.some(isPassive) && N.some(function (o) { return (isFinite(o) || /s$|ed$/.test(o)) && !isPassive(o); });
      if (isPassive(ans) || vd && /(수동|능동|목적어)/.test(ex)) s = "능동·수동";
      else if (numPair(N, ans) || /(수 일치|수일치|단수 주어|복수 주어)/.test(ex) && !/(시제|미래|과거|완료)/.test(ex)) s = "수일치";
      else if (vd && !/(시제|미래|과거|현재|완료)/.test(ex)) s = "능동·수동";
      else s = "시제";
    }
    else if (strongPos(ans) && strongPos(ans) !== "동사") s = strongPos(ans) + " 자리";
    else if (/(본동사|정동사|동사가 (필요|와야|없)|동사 자리|수 일치|수일치)/.test(ex) && !/(명사|형용사|부사) 자리/.test(ex) && !/(분사|동명사|to부정사)/.test(ex.split(/따라서/)[0])) {
      var vd2 = N.some(isPassive);
      if (vd2 && /(능동|수동|목적어)/.test(ex)) s = "능동·수동";
      else if (/(수 일치|수일치|단수 주어|복수 주어|단수 동사|복수 동사|3인칭)/.test(ex)) s = "수일치";
      else if (/(시제|과거|미래|현재|완료)/.test(ex)) s = "시제";
      else s = "동사 자리";
    }
    else if (/ing$/.test(ans) && /(동명사|전치사 뒤|전치사의 목적어|전치사 다음)/.test(ex)) s = "동명사";
    else if (/ing$/.test(ans) && /(분사|수식|생략|분사구문)/.test(ex) && !/명사 자리/.test(ex)) s = "분사";
    else if (/ed$/.test(ans) && /(분사|생략|분사구문)/.test(ex)) s = "분사";
    else if (/ed$/.test(ans) && /(수동|be동사 뒤)/.test(ex) && verby) s = "능동·수동";
    else if (/(동사원형|동사 자리|조동사 뒤|명령문)/.test(ex) && !/(명사|형용사|부사) 자리/.test(ex)) s = "동사 자리";
    else s = posOfWord(ans, ex) + " 자리";
    if (s === "동사 자리" && /(시제|수일치)/.test(ex)) s = /수일치/.test(ex) ? "수일치" : "시제";
  }
  // 6) 어휘
  else s = /^어휘 · /.test(y) ? y : (PREP[ans] && op.every(function (o) { return PREP[norm(o)]; }) ? "전치사" : vocabSub(ans, ex, "", op));
  if (y && (MAIN[y] || /^어휘 · /.test(y)) && SUB2T[s] !== y) { var ba = byAnswer(ans, ex, y); s = ba || (MAIN[y] ? fromText(ex, y) : y); }
  return { t: SUB2T[s] || y || "품사 자리", s: s };
}
var MAIN = {}; Object.keys(SUB2T).forEach(function (k) { MAIN[SUB2T[k]] = 1; });
var API = { classify: classify, SUB2T: SUB2T, fromText: fromText };
if (typeof module !== "undefined" && module.exports) module.exports = API; else root.MKWPC = API;
})(typeof window !== "undefined" ? window : this);
