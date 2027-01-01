/* 어휘 뜻 옆에 품사 (2027-01-01)
   - 해설의 '어휘' 줄(영어 뜻 · 영어 뜻 …)과 문항의 vocab 칸을 낱말마다 한 줄씩 「영어 [품사] 뜻」으로 보여 준다
   - 품사는 뜻의 끝말과 영어 모양으로 정하고, 헷갈리는 것은 아래 목록(X)으로 바로잡는다
   - 해설의 '출처: 정기토익 …' 줄은 화면과 PDF에서 모두 숨긴다
   - window.MKVP = { pos(영어, 뜻), list(글), html(글), clean(해설) } */
(function (W) {
var S = function (s) { var o = {}; s.split(/[|]/).forEach(function (x) { o[x] = 1; }); return o; };
var PREP = S("about|above|across|after|against|along|among|around|as|at|before|behind|below|beneath|beside|besides|between|beyond|by|despite|during|except|following|for|from|in|inside|into|like|near|notwithstanding|of|on|onto|opposite|outside|over|past|per|regarding|concerning|considering|since|than|through|throughout|to|toward|towards|under|underneath|unlike|until|up|upon|via|versus|with|within|without|amid|amidst|amongst|given|including|excluding|barring|pending|alongside|minus|plus|off|next to|because of|due to|owing to|thanks to|instead of|according to|in addition to|prior to|in front of|on behalf of|in spite of|regardless of|ahead of|along with|apart from|aside from|as of|as for|as to|except for|in case of|in terms of|in favor of|in light of|in response to|in accordance with|in compliance with|in charge of|in celebration of|in honor of|in place of|in lieu of|in exchange for|in the event of|in the middle of|in search of|in need of|in regard to|in regards to|with regard to|with respect to|by means of|by way of|as a result of|as part of|as well as|up to|out of|outside of|inside of|close to|contrary to|pertaining to|rather than|such as|together with|on top of|at the end of|at the beginning of|throughout|for the purpose of|for the sake of|on account of|subsequent to|depending on|starting from|through the use of|in advance of|in conjunction with|in cooperation with|in collaboration with|in comparison to|in comparison with|in contrast to|in keeping with|in line with|in preparation for|in recognition of|in support of|in the process of|in the vicinity of|in proximity to|under the direction of|under the supervision of|with the exception of|with the help of|at the request of");
var ADVC = S("although|though|even though|because|while|if|unless|once|as soon as|as long as|so that|in order that|provided that|provided|providing that|given that|now that|even if|whereas|when|whenever|wherever|in case|in the event that|in case that|by the time|assuming that|as if|as though|until|since|before|after|except that|considering that|only if|no matter how|no matter what|so long as|as far as|insofar as|every time|the moment");
var CONJ = S("and|or|but|nor|yet"), COR = S("both a and b|either a or b|neither a nor b|not only a but also b|not only a but b|whether a or b|both|either|neither|both ~ and|either or|neither nor|not a but b|a as well as b|both a and b both");
var CADV = S("however|therefore|moreover|furthermore|nevertheless|nonetheless|otherwise|meanwhile|consequently|accordingly|thus|hence|likewise|in addition|as a result|for example|for instance|on the other hand|in contrast|additionally|besides|afterward|afterwards|in fact|in other words|in the meantime|instead");
var PRON = S("anyone|someone|everyone|no one|nobody|everybody|somebody|anything|something|everything|nothing|none|others|another|one another|each other|the other|the others|those|these|this|that|it|they|them|he|she|we|us|him|i|me|himself|herself|itself|themselves|yourself|yourselves|ourselves|myself|oneself|mine|yours|hers|ours|theirs|anyone who|those who");
var REL = S("who|whom|whose|which|that"), NC = S("whether|what|whoever|whatever|whichever|whomever|how|why|where|whether to|what|who|which");
var AUX = S("will|would|can|could|may|might|must|should|shall|cannot|would like to|used to|had better|ought to|be going to|have to|has to|had to|need not");
var POSS = S("my|your|his|her|its|our|their|whose|one's");
// 명사인데 끝말이 형용사·부사처럼 보이는 뜻
var NEND_REAL = /((?:^|[\s\/])(?:회의|강의|문의|합의|주의|협의|논의|동의|결의|토의|정의|편의|예의|항의|건의|호의|성의|창의|상의|기한|시한|제출 기한)|권한|제한|무제한|상한|하한|할인|승인|확인|개인|주인|요인|원인|노인|본인|신인|연예인|상인|대리인|관리인|직장인|디자인|라인|와인|사인|도메인|체인|캠페인|법인|증인|장인|시인|사진|승진|추진|경영진|임원진|촉진|의료진|교수진|연구진|제작진|증진|직원진|출연진|재난|비난|도난|행운|도로|통로|경로|진로|산책로|활주로|선로|회로|등산로|프로|유로|항로|난로|미로|무게|가게|차이|높이|길이|깊이|넓이|종이|아이|놀이|파이|추이|어린이|손잡이|관광 안내인|안내인|중개인|발신인|수취인|후보인|수령인|소매상인|외국인|현지인|일반인|성인|매은|연인|변호인|보증인|세입자|총회의|워크인|로그인|메인|통신판매인|음향 디자인|백인|흑인|달인|공헌인|진행 요인|서한|유한|기운|매진|행진|전진|부진|동반 직원진|노선|화물선|유람선|국내선|국제선|배선|차선|자외선|개선|전선|공간|시간|기간|주간지|순간|기온|재단|화단|집단|계단|판단|임차인|임대인|기준|표준|수준|엔진|스크린|역할|분할|관할|할)$/;
// 바로잡기 (영어 → 품사)
var X = {};
(function (t) { t.split("\n").forEach(function (l) { var a = l.split("="); if (a.length < 2) return; a[1].split("|").forEach(function (w) { X[w.trim()] = a[0].trim(); }); }); })(
`형용사=handy|daily|weekly|monthly|yearly|quarterly|friendly|timely|costly|orderly|likely|lively|elderly|lovely|cowardly|each|every|all|both|most|many|much|few|a few|little|a little|several|some|any|no|other|various|numerous|a number of|a variety of|a wide variety of|a wide range of|a range of|a series of|a couple of|a lot of|lots of|plenty of|a dozen|a selection of|an array of|a great deal of|such|another|multiple|hundreds of|dozens of|thousands of|own|next|last|entire|whole|same|certain|overall|first|second|third|final|main|only|upcoming|online|on-site|nearby
부사=so|less|almost|always|never|often|also|too|very|quite|rather|just|already|still|yet|soon|ever|even|once|twice|well|here|there|now|then|today|tomorrow|yesterday|tonight|ahead|away|together|abroad|overseas|online|upstairs|downstairs|somewhat|sometimes|seldom|instead|else|perhaps|maybe|altogether|apart|aside|forward|back|later|ago|enough|indoors|outdoors|everywhere|anywhere|somewhere|nowhere|nearby|no longer|at least|at most|at once|at first|at last|in advance|in person|on time|in time|right away|so far|as usual|of course|in general|in particular|on average|in full|in detail|by hand|by mistake|for free|for now|ahead of time|at all times|all day|every day|each day|overnight|thereafter|thereby|regardless|no later than|more than|less than|up to|over|nearly|only|not|as`);
function core(k) { return k.replace(/\([^)]*\)|\[[^\]]*\]/g, "").trim() || k.replace(/[()\[\]]/g, "").trim(); }
var ADJ = /(한|의|는|된|인|은|던|난|진|친|운|큰|긴|른|쁜|픈|픔의|있을|없을|할|될|만한|만든|린|야심 찬|희망찬|벅찬|싼|센|먼|짠|힌|낀|빈|쓴|갖춘|맞춘|킨|깬|딴|란|어든|둔|첫|려온|새로 온|들어간)$/;
var ADV = /(히|게|으로|로|이|며|여|서|도록|대로|면서|마다|동안|내내|안에|밖에|전에|후에|뒤에|앞에|옆에|위에|아래에|중에|만에|때에|까지|부터|없이|같이|함께|미리|먼저|이미|아직|항상|늘|자주|가끔|거의|매우|아주|꽤|너무|더|덜|다시|또한|역시|결국|마침내|곧|즉시|바로|방금|오직|단지|정말|약|대략|적어도|늦어도|최대한|가능한 한|특히|매년|매달|매주|매일|매월|당장|지금|현재|따로|각각|서로|점차|점점|계속|대개|보통|주로|아마|아마도|비교적|상당히|다소|약간|조금|많이|잘|제때|제시간에|에서|에|해|하여|상에서|당|씩)$/;
var LY = /^(?!(?:ally|family|supply|assembly|reply|monopoly|anomaly|rally|belly|bully|jelly|fly|rely|apply|imply|multiply|comply|july)$)[a-z-]+ly$/;
function pos(e, k) {
  var w = e.toLowerCase().replace(/[~…]/g, "").replace(/\([^)]*\)/g, " ").replace(/\s+/g, " ").trim(), ws = w.split(" "), multi = ws.length > 1;
  var P = core(k).split(/\s*[,;\/]\s*/).filter(Boolean), k1 = (P[0] || k).replace(/[.\s]+$/, ""), til = /^~/.test(k1);
  if (/^\(?명사절 접속사\)?$/.test(k)) return "명사절 접속사";
  if (/관계대명사|관계사|관계부사|관계형용사|계속용법/.test(e + k)) return "관계사";
  if (/^(최소한|가능한 한.*|현재로서는|또한|더 중요하게는|더 이상 ~?\s?(않는|아닌)|한 번)$/.test(k1)) return multi && !X[w] ? "부사구" : "부사";
  if (/^(he|she|they|we|i)$/.test(w)) return "대명사(주격)";
  if (/^(using|starting|beginning)$/.test(w) && til) return "전치사";
  if (w === "not only") return "상관접속사";
  if (w === "whether or not") return "명사절 접속사";
  if (w === "so as not to") return "to부정사";
  if (w === "even so") return "접속부사";
  if (LY.test(w) && /않다$/.test(k1)) return "부사";
  if (/\//.test(k) && P.length > 1 && !/다$/.test(k1) && /다$/.test(P[1]) && /^~/.test(k1)) return multi ? "동사구" : "동사";
  if (/다$/.test(k1) && !/(바다|마다|보다)$/.test(k1)) { if (AUX[w]) return "조동사"; return multi ? "동사구" : "동사"; }
  if (/보다$/.test(k1) && /^(than|over)$/.test(w)) return "전치사";
  if (AUX[w]) return "조동사";
  if (POSS[w] && /의$/.test(k1)) return "형용사(소유격)";
  if (COR[w]) { if (/^(both|either|neither)$/.test(w)) { if (/(의|는|한)$/.test(k1)) return "형용사"; if (!/[AaBb]/.test(k)) return "명사"; } return "상관접속사"; }
  if (!multi && !til && /(된|의|는|은|른|난|한)$/.test(k1) && !NEND_REAL.test(k1) && (PREP[w] || ADVC[w] && /된$/.test(k1))) return "형용사";
  if (/^거의$/.test(k1)) return "부사";
  if (/^훨씬/.test(k1) || /ly$/.test(w) && !multi && /(에는|바로는)$/.test(k1)) return "부사";
  if (/^(another|some|any|each|all|many|most|few)$/.test(w) && /(것|하나|사람|들|부분)$/.test(k1)) return "명사";
  if (X[w] === "형용사" && !multi && /(별로|히|게|마다|매일|매주|매달|매년)$/.test(k1)) return "부사";
  if (w === "following" && !til) return "명사";
  if (w === "besides" && !til) return "접속부사";
  if (w === "none of" || w === "most of") return "명사구";
  if (CONJ[w] && !(w === "yet" && /아직|이미/.test(k))) return "등위접속사";
  if (ADVC[w] && (!PREP[w] || /(면|지만|때|때문에|므로|니까|한|하기 전에|한 후에|할 때까지|이래로|하는 동안|는데|하자마자|에도|으나|라도)$/.test(k1) && !/^~\s?(후에|전에|까지|이후|이래로)$/.test(k1))) return "부사절 접속사";
  if (w === "that" && /것|라고|라는/.test(k)) return "명사절 접속사";
  if (w === "that" && /저|그/.test(k1)) return "형용사";
  if (NC[w] && !(w === "who" && /하는/.test(k1)) && !(w === "which" && /하는/.test(k1)) && !(w === "where" && /하는/.test(k1))) return "명사절 접속사";
  if (REL[w] || w === "where" || w === "in which" || w === "for which") return "관계사";
  if (X[w] === "형용사" && !ADV.test(k1) || X[w] === "형용사" && /(의|는|한|은|인)$/.test(k1)) return "형용사";
  if (PREP[w] && (til || /^(about|around|over|up to|near)$/.test(w) === false && !X[w])) { if (/^(약|대략|거의)$/.test(k1)) return "부사"; if (w === "like" && /좋/.test(k)) return "동사"; return NEND_REAL.test(k1) ? "명사" : "전치사"; }
  if (CADV[w] && !(w === "instead" && /~/.test(k))) return w === "besides" && til ? "전치사" : "접속부사";
  if (/^(about|around|over|nearly|approximately|roughly)$/.test(w) && /^(약|대략|거의)/.test(k1)) return "부사";
  if (X[w] === "부사" && !/(의|는|한|은|된|인)$/.test(k1)) return "부사";
  if (PRON[w]) { if (/(의|는|한|은)$/.test(k1) && /^(those|these|this|another|the other)$/.test(w)) return "형용사"; return "명사"; }
  var noun = NEND_REAL.test(k1);
  if (!multi) {
    if (LY.test(w) && !X[w]) { if (!/(의|는|한|은|된|인)$/.test(k1)) return "부사"; if (ADV.test(k1)) return "부사"; return /(한|의|는|은|된|인)$/.test(k1) && !/거의$/.test(k1) ? "형용사" : "부사"; }
    if (noun) return "명사";
    if (/(에서|적으로|중간쯤)$/.test(k1)) return "부사";
    if (/(tion|sion|ment|ness|ance|ence|ship|ity|ist|ism|ure|ology|dom|hood)s?$/.test(w) && !/(의|는|한|된|은)$/.test(k1)) return "명사";
    if (ADJ.test(k1)) return "형용사";
    if (/(wards?|wise|where)$/.test(w) && ADV.test(k1)) return "부사";
    return "명사";
  }
  // 두 낱말 이상
  var f = ws[0], L = ws[ws.length - 1];
  if (!til && !noun && (/[a-z]{3}ly$/.test(w) && LY.test(L) && /(게|히|로)$/.test(k1) || /(으로|무료로|거꾸로|에서|날에|후에|달에|매일 \S+)$/.test(k1))) return "부사구";
  if (/^(in order to|so as to)$/.test(w)) return "to부정사";
  if (f === "to" && ws.length >= 2 && /(기 위해|기 위해서|도록|것)$/.test(k1)) return "to부정사구";
  if (til && PREP[L] && !noun && /(에|로|의|을|를|에서|부터|까지|해|하여|와|과|서|함께|따라|대해|위해|때문에|대로|맞춰|맞게|전에|후에|이후|이내에|이내|관하여|관해|관한|대한|관련하여|관련된|있는|된|는|한|인|도|고|이|며|외에|제외하고|불구하고|상관없이|대신에|대신|덕분에|덕택에|근처에|앞에|옆에)$/.test(k1)) { if (/(된|는|한|인|있는|할|은)$/.test(k1) && !PREP[f]) return "형용사구"; return PREP[f] || /^(next|because|due|thanks|according|prior|regardless|ahead|along|apart|aside|contrary|close|similar|immediately|shortly|right|just|well|together|instead|compared|based)$/.test(f) ? "전치사" : ADV.test(k1) && !/의$/.test(k1) ? "전치사" : "명사구"; }
  if (PREP[f] && f !== "past" && f !== "near" && f !== "given" && !(f === "following" || f === "plus" || f === "off")) return (ADJ.test(k1) && !noun && !/가능한 한$/.test(k1)) ? "형용사구" : /(보고서|비용|기간|것)$/.test(k1) ? "명사구" : "부사구";
  if (noun) return "명사구";
  if (/^[a-z]+ly /.test(w) && ADJ.test(k1) || /^(well|newly|highly|very|too|more|most|less|least|so|quite) /.test(w) && ADJ.test(k1)) return "형용사구";
  if (ADJ.test(k1) && !/(에 대한|의)$/.test(k1) && !/(rs|tion|ment|ness|ing room)$/.test(L)) return "형용사구";
  if (/의$/.test(k1)) return "형용사구";
  if (/(^|\s)(히|게)$/.test(k1) || /(하게|히|적으로|마다|까지|동안|대로|자마자|일찍|미리|늦게|많이|번)$/.test(k1)) return "부사구";
  if (/^(every|each|all|once|twice|as|later|earlier|sooner|this|next|last|one|two|three|no|any|much|even|well|right|just|immediately|shortly|soon) /.test(w) && ADV.test(k1)) return "부사구";
  return "명사구";
}
var AB = { "명": "명사", "동": "동사", "형": "형용사", "소유격": "형용사(소유격)", "부": "부사", "전": "전치사", "접": "접속사", "대": "대명사", "구": "구" };
function one(s, ab) {
  s = s.trim(); if (!s) return null;
  if (ab) { var c = /^(.+?)\s+(소유격|명|동|형|부|전|대)\s+(.+)$/.exec(s); if (c && /[A-Za-z]/.test(c[1])) return { w: c[1], p: c[2] === "대" ? "명사" : AB[c[2]], m: c[3] }; }
  var b = /^(.+?)\s*\[([가-힣()· ]+)\]\s*(.+)$/.exec(s); if (b) return { w: b[1], p: b[2], m: b[3] };
  var d = /^([A-Za-z][^가-힣\[\]]*?(?:-ing|\+\s*[가-힣]+))\s+(?:구\s+)?(.*[가-힣].*)$/.exec(s); if (d) return { w: d[1], p: pos(d[1].replace(/\s*-ing$|\s*\+.*$/, ""), d[2]), m: d[2] };
  var m = /^([A-Za-z0-9($'’"“][^가-힣~…]*?(?:\((?:관계대명사|관계사)\))?(?:\s*~\s*[A-Za-z]+)*)\s*[:=]?\s+((?:[~(…\[\-‘'"“가-힣]|\d+[가-힣%]|[A-Z]{2,}\s[가-힣]|[A-Z](?=[가-힣,]|\s?와|\s?과|부터)).*)$/.exec(s); if (!m) return null;
  var w = m[1].trim(), k = m[2].trim(), a = ab ? /^(소유격|명|동|형|부|전|접|대|구)\s+(.+)$/.exec(k) : null;
  if (a && a[1] !== "구") return { w: w, p: a[1] === "대" ? "명사" : a[1] === "접" ? (/접/.test(pos(w, a[2]).replace("접속부사", "")) ? pos(w, a[2]) : "접속사") : AB[a[1]], m: a[2] };
  if (a) { k = a[2]; var pk = pos(w, k); return { w: w, p: pk, m: k }; }
  if (!/[가-힣]/.test(k)) return null;
  return { w: w, p: pos(w, k), m: k };
}
function list(t) {
  t = String(t || "").replace(/^\s*어휘\s*[:：]?\s*/, "").trim(); if (!t) return null;
  var A = t.split(/\s+[·\/]\s+|\s*[·]\s{2,}|\n+/), ab = A.filter(function (x) { return /[A-Za-z)’'.]\s+(명|동|형|부|전|접|대|구)\s+\S/.test(x); }).length >= A.length * 0.6, R = A.map(function (x) { return one(x, ab); }), ok = R.filter(Boolean).length;
  if (!ok || ok < A.length * 0.6) return null;
  return R.map(function (r, i) { return r || { w: A[i].trim(), p: "", m: "" }; });
}
function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;"); }
function html(t) {
  var L = list(t); if (!L) return "";
  return '<div class="vp"><b class="lb2">어휘</b>' + L.map(function (x) { return '<div style="margin-top:3px"><b>' + esc(x.w) + "</b>" + (x.p ? ' <span style="color:#1F4E8C;font-weight:800">[' + esc(x.p) + "]</span>" : "") + " " + esc(x.m) + "</div>"; }).join("") + "</div>";
}
function clean(t) { return String(t || "").replace(/(^|\n)[ \t]*출처\s*[:：][^\n]*/g, "$1").replace(/([.!?])\s*어휘\s{2,}(?=[A-Za-z(])/g, "$1\n어휘  "); }
var M = { pos: pos, one: one, list: list, html: html, clean: clean };
if (typeof module !== "undefined" && module.exports) module.exports = M; else W.MKVP = M;
if (W) W.MKVP = M;
})(typeof window !== "undefined" ? window : globalThis);
