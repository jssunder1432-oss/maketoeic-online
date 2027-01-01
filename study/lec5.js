/* 중급(정기토익 기출) PART 5 해설 위에 붙는 '수업 설명' (2027-01-01)
   - 문항의 세부 유형(sub)과 빈칸 앞뒤 낱말만 보고, 확실히 맞는 수업 법칙만 적는다. 애매하면 그 유형의 공통 설명만 적는다
   - 어휘 문제와 초급 문제(lv)는 문항마다 자세한 해설이 이미 있어서 붙이지 않는다 */
window.MKLEC = (function () {
  var ART = /^(a|an)$/, THE = /^the$/, POS = /^(my|your|his|her|its|our|their)$|['’]s$|s['’]$/, BE = /^(is|are|was|were|be|been|being|am)$/, MOD = /^(will|would|can|could|should|must|may|might|shall|cannot)$/, HAVE = /^(has|have|had)$/,
    PRE = /^(of|for|in|on|at|to|with|by|from|about|without|through|during|before|after|upon|into|over|under|between|among|despite|until|within|as|against|toward|towards|throughout|along|across|behind|near|beyond|regarding|concerning|like)$/;
  var EMO = /^(satisf|pleas|interest|amus|confus|amaz|excit|disappoint|surpris|impress|fascinat|delight|frustrat|encourag|overwhelm|embarrass|tir|bor|absorb|exhaust|depress|annoy|thrill|intrigu|inspir|motivat|refresh|worr|astonish|challeng)(ing|ed|ying|ied)$/;
  var INTR = /^(remain|expir|exist|last|ris|grow|surround|follow|occur|emerg|participat|increas|declin|lead|preced|outstand|continu|liv|work|act|recur|exit)ing$/;
  function parts(q) {
    var t = String(q.q || "").replace(/-{3,}/g, " ___ ").replace(/—/g, " , ").trim().split(/\s+/), i = t.findIndex(function (x) { return x.indexOf("___") >= 0; });
    function c(x) { return String(x || "").replace(/^["“(]+|[.,;:?!"”)]+$/g, ""); }
    var pr = t[i - 1] || "", nx = t[i + 1] || "";
    return { i: i, p: /[,;:]$/.test(pr) ? "," : c(pr).toLowerCase(), P: c(pr), n: c(nx).toLowerCase(), N: c(nx), end: !nx || /^[.,;?!]/.test(nx) || /___[.,;?!]/.test(t[i] || ""), t: t, s: t.join(" ") };
  }
  var F = {
    "명사 자리": function (q, a, x) {
      var r = ["선택지가 한 단어의 파생어(변형)다. 해석하지 말고 빈칸 앞뒤부터 본다. 명사 자리는 관사·소유격·형용사 뒤, 전치사 뒤, 타동사 뒤(목적어), 주어 자리, to부정사·동명사의 목적어 자리다."];
      if (ART.test(x.p)) r.push("빈칸 바로 앞에 관사(" + x.P + ")가 있다. 관사 뒤는 명사 자리다. a·an이 있으면 단수 명사를 쓴다.");
      else if (THE.test(x.p)) r.push("빈칸 바로 앞에 관사 the가 있다. 관사 뒤는 명사 자리다. the는 단수·복수와 상관없이 쓴다.");
      else if (POS.test(x.p)) r.push("빈칸 바로 앞에 소유격(" + x.P + ")이 있다. 소유격은 형용사 역할이라 뒤에는 명사가 온다.");
      else if (PRE.test(x.p) && x.p !== "to" && x.p !== "as") r.push("빈칸 바로 앞에 전치사(" + x.P + ")가 있다. 전치사 뒤는 명사 자리다.");
      if (!ART.test(x.p)) r.push("셀 수 있는 명사는 앞에 a·an이 없으면 끝에 -s를 붙인 복수로 쓴다(셀 수 없는 명사는 그대로 쓴다). 선택지에 단수와 복수가 같이 있으면 a·an부터 찾는다.");
      return r;
    },
    "형용사 자리": function (q, a, x) {
      var A = "명사 앞자리는 형용사 자리다. 형용사, 소유격, -ing, -ed가 올 수 있다.", B = "2형식 동사(be·become·get·grow·turn·remain)는 뒤에 형용사가 나오면 문장이 끝난다. 예: Mr. Kim is kind.";
      var r = ["선택지가 한 단어의 파생어(변형)다. 해석하지 말고 빈칸 앞뒤부터 본다."];
      if ((ART.test(x.p) || THE.test(x.p) || POS.test(x.p)) && !x.end && !PRE.test(x.n)) r.push(A);
      else if ((BE.test(x.p) || /^(become|becomes|became|remain|remains|remained|seem|seems|seemed|appear|appears)$/.test(x.p)) && (x.end || PRE.test(x.n))) r.push(B, "부사는 있어도 되고 없어도 되는 말이라 이 자리를 채울 수 없다.");
      else r.push(A, B, "5형식 동사(keep·find·call·leave·make·consider)는 동사 + 명사(목적어) + 형용사(보어)로 쓴다.");
      return r;
    },
    "부사 자리": function (q, a, x) {
      var r = [];
      if (BE.test(x.p) && /(ed|ing)$/.test(x.n)) r.push("be동사와 " + (/(ing)$/.test(x.n) ? "-ing" : "pp") + " 사이다. 이 사이에 끼어들 수 있는 것은 부사뿐이다.");
      else if (HAVE.test(x.p) && /(ed|won|been|begun|become|grown|made|seen|taken|given|shown|known)$/.test(x.n)) r.push("have와 pp 사이다. 이 사이에 끼어들 수 있는 것은 부사뿐이다.");
      else if (MOD.test(x.p)) r.push("조동사와 동사원형 사이다. 이 사이에 끼어들 수 있는 것은 부사뿐이다.");
      else if (x.i === 0 && /,/.test(x.t[0])) r.push("문장 맨 앞 빈칸이다. 콤마 뒤가 완벽한 문장이면 빈칸은 문장 전체에 붙는 부사다.");
      r.push("빈칸을 빼고 읽어 본다. 명사 + 동사 + 명사, be pp, be + 형용사처럼 이미 완벽한 문장이면 남는 자리는 있어도 되고 없어도 되는 부사 자리다.", "명사 앞이면 형용사, 완벽한 문장이면 부사다. 부사는 보통 형용사 + ly다.");
      return r;
    },
    "동사 자리": function (q, a, x) {
      var r = ["동사부터 센다. 접속사가 없으면 동사는 하나, 접속사가 하나 있으면 동사는 둘이다. 동사가 모자라면 빈칸은 동사 자리다."];
      if (MOD.test(x.p)) r.push("빈칸 앞에 조동사(" + x.P + ")가 있다. 조동사 뒤에는 동사원형이 온다.");
      else if (x.p === "please" || (x.i === 0 && /^[A-Z]/.test(a))) r.push("주어가 없으면 명령문이다. 명령문은 you must가 생략된 문장이라 동사원형으로 시작한다.");
      r.push("-ing와 to부정사는 동사에서 나온 말이지만 동사가 아니다. 그다음은 수일치 → 능동·수동 → 시제 순서로 확인한다.");
      return r;
    },
    "능동·수동": function (q, a) {
      var pas = /\b(be|been|being|is|are|was|were)\s+\w+(ed|en|wn|t|ne|ld|de|un)$/i.test(a);
      var r = ["동사 뒤를 본다. 명사(목적어)가 있으면 능동, 없으면 수동이다. 주어가 사람인지 사물인지는 보지 않는다. 명사절도 명사라서 목적어가 된다.", "원래 문장 I checked the list에서 목적어를 주어로 보내면 The list was checked가 된다. 목적어가 앞으로 갔으니 수동태는 동사 뒤가 비어 있다."];
      r.push(pas ? "수동태 모양은 be pp / be being pp / have been pp 세 가지다. 자동사는 목적어가 없어서 수동태로 쓸 수 없다." : "자동사는 목적어가 없어서 수동태로 쓸 수 없다. have pp의 pp는 동사라서 타동사면 뒤에 명사(목적어)가 있다.");
      return r;
    },
    "시제": function (q, a, x) {
      var s = " " + x.s.toLowerCase().replace(/[.,;]/g, "") + " ", r = ["수일치와 능동·수동을 먼저 보고, 그다음 시간을 나타내는 말을 찾는다."];
      if (/\b(has|have)\b/.test(a) && / (for|over|in|during|within) the (last|past) /.test(s)) r.push("for·over·in·during + the last/past + 기간이 보인다. 이 말은 현재완료 have pp와 짝이다.");
      else if (/\b(has|have)\b/.test(a) && / since (19|20)\d\d | since (last|january|february|march|april|may|june|july|august|september|october|november|december) /.test(s)) r.push("since + 과거 시점이 보인다. 그때부터 지금까지라는 뜻이라 현재완료 have pp와 짝이다.");
      else if (/\b(had|have)\b/.test(a) && / by the (time|end) /.test(s)) r.push("by the time, by the end of가 보인다. 그때까지 끝낸 일을 말하니 완료시제와 짝이다. 기준이 과거면 had pp, 미래면 will have pp다.");
      else if (!/\b(will|has|have|had|is|are)\b/.test(a) && / (yesterday|ago) | last (week|month|year|night|quarter|spring|summer|fall|winter|monday|tuesday|wednesday|thursday|friday) /.test(s) && !/\b(will|has|have|had|is|are)\b/.test(a) && !/ since /.test(s)) r.push("yesterday·ago·last ~처럼 지나간 때가 보인다. 과거시제와 짝이다.");
      else if (/\b(will|be|going)\b/.test(a) && / tomorrow | next (week|month|year|quarter|spring|summer|fall|winter|monday|tuesday|wednesday|thursday|friday) /.test(s)) r.push("tomorrow·next ~처럼 아직 오지 않은 때가 보인다. 미래시제와 짝이다.");
      r.push("짝을 정리하면 yesterday·last ~·ago = 과거, tomorrow·next ~ = 미래, since·for the past ~ = 현재완료, recently = 과거나 현재완료다. 시간·조건 부사절(when·before·until·if 등)에서는 미래 일도 현재시제로 쓴다.");
      return r;
    },
    "수일치": function () { return ["주어를 찾는다. 전치사 + 명사, 관계사절, 분사로 꾸미는 말은 지우고 본다. 동사 바로 앞 명사에 속으면 안 된다.", "동사는 명사와 반대다. 단수 주어면 동사 끝에 -s를 붙이고, 복수 주어면 붙이지 않는다. be동사는 단수 is·was, 복수 are·were다.", "each·every는 무조건 단수, the number of는 단수, a number of는 복수다."]; },
    "to부정사": function (q, a, x) {
      var r = ["문장에 동사가 이미 있는지 본다. 접속사 없이 동사가 또 올 수 없으니 동사를 to부정사로 바꿔서 넣는다."], s = x.t.slice(Math.max(0, x.i - 3), x.i).join(" ").toLowerCase();
      if (/(is|are|was|were|be|been) (\w+ly )?(asked|required|requested|invited|encouraged|advised|expected|allowed|urged|reminded|instructed|permitted|persuaded)$/.test(s)) r.push("원래 5형식(동사 + 명사 + to부정사)이던 문장에서 명사가 주어로 나가 수동(be pp)이 된 것이다. 뒤의 to부정사는 그대로 남는다.", "이 모양은 명령문으로 본다. ~해야만 한다는 말이다.");
      else if (/in order$/.test(s)) r.push("in order to + 동사원형은 ~하기 위해서라는 뜻이다.");
      else r.push("to부정사가 오는 자리는 정해져 있다. want·plan·decide·hope·agree 뒤, 5형식 동사(ask·require·allow·encourage·invite) + 명사 뒤, plan·decision·time·way·effort 같은 명사 뒤, 그리고 완벽한 문장 앞뒤에서 ~하기 위해서라는 뜻으로 온다.");
      r.push("to부정사에도 동사의 성질이 남는다. 타동사에서 왔으면 뒤에 명사(목적어)가 있고, 명사가 없으면 to be pp다.");
      return r;
    },
    "동명사": function (q, a, x) {
      var r = [];
      if (/^(after|before|while|when|since)$/.test(x.p)) r.push("after·before·while·when·since, 이 5개 접속사 뒤에 주어가 없으면 -ing가 온다. 두 문장의 주어가 같아서 덜 중요한 쪽 주어를 지우고, 주어가 있었다는 표시로 동사를 -ing로 바꾼 것이다.");
      else if (PRE.test(x.p)) r.push("빈칸 앞에 전치사(" + x.P + ")가 있다. 전치사 다음에는 동사가 못 온다. 전치사 + 빈칸 + a·an·the + 명사면 무조건 -ing다.");
      else if (x.i !== 0 && !/^(finish|enjoy|suggest|avoid|recommend|consider|postpone|keep|stop|start|begin|quit|discontinue|include|involve|delay|mind|appreciate|anticipate|risk|resume|facilitate)(e?s|e?d|ing|ped|ping)?$/.test(x.p)) return null;
      else r.push("-ing가 오는 자리는 전치사 뒤, 주어 자리, finish·enjoy·suggest·avoid·recommend·consider 같은 동사 뒤다.");
      r.push("-ing에도 동사의 성질이 남는다. 타동사에서 왔으면 뒤에 명사(목적어)가 있고, 명사가 없으면 being pp다.");
      return r;
    },
    "분사": function (q, a, x) {
      var w = a.toLowerCase(), ing = /ing$/.test(w);
      if (HAVE.test(x.p)) return ["have + pp는 현재완료다. 이때 pp는 형용사가 아니라 동사다.", "그래서 타동사면 뒤에 명사(목적어)가 있어야 한다. 뒤에 명사가 없으면 have been pp가 된다."];
      if (w === "expired") return ["명사 앞자리는 형용사 자리다.", "expire(만료되다)는 자동사지만, 이미 기한이 지난 것을 말할 때는 expired로 쓴다. 굳어진 형용사이니 따로 알아 둔다."];
      if (/^(engineering|accounting|marketing|advertising|housing|training|planning|seating|shipping)$/.test(w)) return null;
      if (EMO.test(w)) return ["사람의 기분을 말하는 감정동사다. 꾸며 주는 대상이 사물이면 -ing, 사람이면 -ed다.", "사람·사물로 나누는 것은 감정동사에서만 쓰는 기준이다. 다른 동사는 뒤에 목적어가 있는지로 나눈다."];
      if ((ART.test(x.p) || THE.test(x.p) || POS.test(x.p)) && !x.end) return ["명사 앞자리는 형용사 자리다. -ing와 pp도 형용사로 쓸 수 있다.", "기준은 하나다. 자동사면 -ing, 자동사가 아니면 pp다. 명사 앞에서 -ing로 쓰는 자동사는 remain, expire, exist, last, rise, grow, surround 등이다." + (ing && !INTR.test(w) ? " 이 밖에 leading, promising처럼 형용사로 굳어진 -ing도 있으니 따로 알아 둔다." : "")];
      if (/^(after|before|while|when|since|if|as|than|once|unless|although|though|until|whenever)$/.test(x.p)) return ["접속사 " + x.P + " 뒤에 주어와 동사가 안 보인다. 주절과 주어가 같아서 지운 것이다.", "과정은 이렇다. 같은 주어를 지운다 → 주어가 있었다는 표시로 동사를 -ing로 바꾼다 → be동사였다면 being이 되고, being은 뜻이 없는 2형식 동사라 생략되어 pp나 형용사만 남는다.", "뒤에 명사(목적어)가 있으면 -ing, 없으면 pp다."];
      var later = x.t.slice(x.i + 1).some(function (z) { return /,$/.test(z); });
      if ((x.i === 0 && later) || (x.p === "," && !later)) return ["콤마로 나뉜 쪽에 주어와 동사가 안 보이면 분사구문이다. 원래는 접속사 + 주어 + 동사가 있던 문장이다.", "과정은 이렇다. 접속사를 지운다 → 주절과 같은 주어를 지운다(주절이 중요한 문장이라 주절 주어는 지울 수 없다) → 주어가 있었다는 표시로 동사를 -ing로 바꾼다 → being pp라면 being은 뜻이 없어 생략되고 pp만 남는다.", "뒤에 명사(목적어)가 있으면 -ing, 없으면 pp다."];
      var bp = BE.test(x.p) || /^(come|comes|came|stay|stays|become|becomes|became|remain|remains|remained)$/.test(x.p) || (/^(now|also|not|already|currently|very|finally|recently)$/.test(x.p) && BE.test(String(x.t[x.i - 2] || "").toLowerCase()));
      var nn = !x.end && !PRE.test(x.n) && !/^(when|while|if|and|or|but|that|because)$|ly$/.test(x.n);
      if (bp && ing === nn) return ["be동사는 2형식 동사라 뒤에 형용사가 온다. -ing와 pp도 형용사다.", "뒤에 명사(목적어)가 있으면 -ing, 없으면 pp다."];
      return ["문장에 동사가 이미 있고 접속사가 안 보이면, 빈칸은 명사를 꾸미는 -ing나 pp 자리다.", "명사 앞이면 자동사는 -ing, 자동사가 아니면 pp다.", "명사 뒤라면 관계사가 생략된 것이다. 관계사는 앞 명사를 한 번 더 말한 것이라 지우고, 관계사가 있었다는 표시로 동사를 -ing로 바꾼다. be동사는 being이 되는데, 뜻이 없는 2형식 동사라 생략되고 형용사인 pp만 남는다.", "그래서 명사 뒤에서는 뒤에 명사(목적어)가 있으면 -ing, 없으면 pp다."];
    },
    "인칭대명사(격)": function () { return ["대명사는 자리로 고른다. 주어 자리 = 주격(he·she·they), 명사 앞 = 소유격(his·her·their), 동사·전치사 뒤 = 목적격(him·her·them)이다.", "뒤에 명사가 없고 ~의 것이라는 뜻이면 소유대명사(his·hers·theirs), 주어와 목적어가 같으면 재귀대명사(-self)다."]; },
    "재귀대명사": function () { return ["재귀대명사(-self, -selves)는 두 가지다. 첫째, 목적어가 주어와 같은 사람일 때. 예: I checked myself. 둘째, 완벽한 문장에 직접이라는 뜻을 더할 때.", "빈칸을 빼도 완벽한 문장이면 둘째다. by + 재귀대명사는 혼자서라는 뜻이다. 명령문은 you must가 생략된 문장이라 yourself를 쓴다."]; },
    "지시·부정대명사": function () { return ["빈칸이 주어 자리인지 목적어 자리인지 보고, 동사가 단수인지 복수인지 확인한다.", "those who·those + -ing/pp는 ~하는 사람들(복수), anyone who는 ~하는 사람은 누구나(단수)다. each·another·anyone은 단수, both·few·many·others는 복수다."]; },
    "관계사": function (q, a) {
      var w = a.toLowerCase(), r = ["동사를 센다. 동사가 2개면 접속사가 필요하고, 관계사도 접속사다. 관계사는 두 문장에서 겹치는 명사를 줄여 주는 말이다. 예: I have a friend and he is kind → I have a friend who is kind."];
      if (w === "whose") r.push("whose는 소유격이다. 바로 뒤에 관사 없이 명사가 오고, 그 자리에 '~의'를 넣으면 말이 된다.");
      else if (/^(where|when|why|how)$/.test(w) || /^(in|on|at|to|for|of|with|by|from) /.test(w)) r.push("where·when과 전치사 + which는 전치사 + 명사를 통째로 바꾼 말이다. 그래서 뒤에는 빠진 것이 없는 완벽한 문장이 온다.");
      else if (/^(who|which|that|whom)$/.test(w)) r.push("who·which·that 뒤에는 주어나 목적어가 빠진 문장이 온다. 앞 명사가 사람이면 who, 사물이면 which이고, that은 둘 다 쓴다.");
      r.push("관계사절 동사의 단수·복수는 앞 명사에 맞춘다.");
      return r;
    },
    "명사절 접속사": function (q, a, x) {
      var r = ["명사절은 명사 자리(주어, 동사의 목적어, 전치사 뒤, be동사 뒤)에 들어가는 문장이다. 명사절 접속사부터 다시 주어 + 동사가 시작된다.", "뒤가 완벽한 문장이면 that·whether·if·when·where·how·why, 주어나 목적어가 빠졌으면 what·who·which다."];
      if (PRE.test(x.p)) r.push("빈칸 앞에 전치사가 있다. 전치사 뒤에는 that과 if가 올 수 없다.");
      return r;
    },
    "전치사": function () { return ["빈칸 뒤가 명사면 전치사 자리다. 뒤의 명사와 앞말의 짝을 본다.", "시간은 at + 시각, on + 요일·날짜, in + 월·연도, for + 숫자 기간, during + 기간 명사다. ~까지는 한 번에 끝나는 일이면 by, 계속되는 일이면 until이다."]; },
    "부사절 접속사 vs 전치사": function () { return ["뒤를 보고 고른다. 접속사 + 주어 + 동사, 전치사 + 명사다. 접속부사(however·therefore 등)는 부사라서 두 문장을 이을 수 없다.", "동사가 2개면 접속사, 동사가 1개이고 뒤가 명사뿐이면 전치사다. 부사절은 「접속사 + 주어 + 동사, 주어 + 동사」 또는 「주어 + 동사 + 접속사 + 주어 + 동사」 모양이다.", "뜻이 같은 짝: because = because of·due to, although·even though = despite·in spite of, while = during. 접속사 뒤에 pp나 형용사만 있으면 「주어 + be동사」가 생략된 2형식이다."]; },
    "접속부사": function () { return ["접속부사는 부사라서 두 문장을 직접 잇지 못하고, 뜻으로 흐름만 보여 준다. 그래서 앞뒤 내용을 비교한다.", "반대면 however·nevertheless, 결과면 therefore·as a result, 추가면 in addition·moreover, 안 했을 때의 일이면 otherwise다."]; },
    "등위·상관접속사": function () { return ["상관접속사는 짝으로 쓴다. both A and B, either A or B, neither A nor B, not only A but also B, A as well as B.", "짝이 없으면 등위접속사 and·but·or·so 중에서 앞뒤 내용으로 고른다. 앞뒤에는 같은 모양이 온다."]; },
    "비교급·최상급": function () { return ["비교 단서부터 찾는다. than이 보이면 비교급, the나 소유격이 앞에 있고 여럿 중에서라는 범위가 있으면 최상급, as와 as 사이는 원래 모양이다.", "much·even·still·far·a lot은 비교급을 강조한다. 형용사인지 부사인지는 빈칸을 뺀 문장이 완벽한지로 정한다."]; },
    "수량·한정사": function () { return ["빈칸 뒤의 명사로 고른다. 단수 명사 앞 = each·every·another, 셀 수 있는 복수 명사 앞 = many·few·several·both, 셀 수 없는 명사 앞 = much·little이다.", "all·some·most·more·other는 복수 명사와 셀 수 없는 명사 앞에 모두 쓴다."]; }
  };
  function box(sub, r) {
    function e(t) { return String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
    return '<div class="mk-lec" style="border:1.5px solid #BFD3EE;background:#F3F8FF;border-radius:10px;padding:10px 12px;margin:8px 0"><p style="margin:0 0 4px"><b class="lb2">수업 설명</b> ' + e(sub || "") + "</p>" + r.map(function (t, i) { return '<p style="margin:4px 0">' + ("①②③④⑤⑥⑦⑧"[i] || "·") + " " + e(t) + "</p>"; }).join("") + "</div>";
  }
  return function (q) {
    try {
      // 자리 문제: 선택지 넷이 한 단어의 파생어일 때만 (유형이 어휘에 가까운 문제는 제외)
      // 문항마다 그 문장을 읽고 쓴 설명(lec)이 있으면 그것을 쓴다 (2027-01-01, 문법 1,521문항 전부)
      if (q && !q.lv && Array.isArray(q.lec) && q.lec.length) return box(q.sub, q.lec);
      if (!q || q.lv || !q.sub || !F[q.sub] || !/-{3,}/.test(q.q || "") || !q.options) return "";
      var a = String(q.options[q.answer] || ""), x = parts(q); if (x.i < 0) return "";
      if (/^(명사 자리|형용사 자리|부사 자리|동사 자리|능동·수동|시제|수일치|to부정사|동명사|분사)$/.test(q.sub)) {
        var st = q.options.map(function (o) { return String(o).toLowerCase().replace(/\b(to|be|been|being|is|are|was|were|has|have|had|will|would|could|should|must|may|might|can|not|more|most|by|having|going|shall)\b/g, " ").trim().split(/\s+/)[0].slice(0, 3); }), c = {}; st.forEach(function (z) { c[z] = (c[z] || 0) + 1; });
        if (Math.max.apply(null, Object.keys(c).map(function (k) { return c[k]; })) < 3) return "";
        if (q.sub === "명사 자리" && /ed$|ly$/.test(a)) return "";
        if (q.sub === "동사 자리" && /^please$|ly$|ies$|er$/i.test(a)) return "";
        if (/^(수일치|시제)$/.test(q.sub) && /^(according|having$|\w+ing$)/i.test(a)) return "";
      }
      var r = F[q.sub](q, a, x); if (!r) return "";
      return box(q.sub, r);
    } catch (err) { return ""; }
  };
})();
/* 기출 해설 한 문단을 줄로 나눠 보여 준다: 정답 근거 → 정답(뜻) → 오답 하나씩. 모양이 다른 해설은 그대로 둔다 */
window.MKEX = function (q) {
  var t = String(q && q.explain || "").replace(/^(유형: )(.+?) · \2$/m, "$1$2"); if (q && q.sub0 && !q.lv) t = t.replace(/^유형: .*$/m, "유형: " + q.sub);
  try {
    if (!q || q.lv || !q.options || /^(정답 근거|의식의 흐름|오답)/m.test(t)) return t;
    var L = "ABCD"[q.answer], w = String(q.options[q.answer] || ""), out = [], hit = false;
    t.split(/\n/).forEach(function (ln) {
      var m = !hit && ln.match(/^(.*?)\s*(?:따라서|그러므로)\s*(?:정답은\s*)?\(([A-D])\)[^.]{0,60}?정답[^.]{0,8}\.\s*(.*)$/);
      if (!m || m[2] !== L || !/[가-힣]/.test(m[1])) { out.push(ln); return; }
      hit = true;
      var v = t.match(/\n어휘\s+([^\n]+)/), mean = "";
      if (v) v[1].split(/\s*·\s*/).some(function (x) { var y = x.match(/^([A-Za-z][A-Za-z' -]*?)\s+([^A-Za-z]*[가-힣].*)$/); if (y && y[1].toLowerCase() === w.toLowerCase()) { mean = y[2]; return true; } return false; });
      out.push("정답 근거 " + m[1].trim(), "정답 (" + L + ") " + w + (mean ? " : " + mean : ""));
      var tail = m[3].trim(); if (!tail) return;
      var ps = tail.split(/[\s,·;]*(?=\([A-D]\)\s*['‘“"]?[A-Za-z])/).filter(Boolean).reduce(function (r, p) { if (r.length && /(와|과|및)$/.test(r[r.length - 1])) r[r.length - 1] += " " + p; else if (r.length && !/[가-힣]/.test(r[r.length - 1])) r[r.length - 1] += ", " + p; else r.push(p); return r; }, []);
      out.push("오답"); ps.forEach(function (p) { out.push(p); });
    });
    return out.join("\n");
  } catch (e) { return String(q && q.explain || ""); }
};

/* 문제은행 바로잡기 (2027-01-01) — 불러온 회차에서 정답이 잘못 저장된 12문항의 정답·해설과, 유형 이름이 잘못 붙은 문항의 유형만 고친다. DB는 그대로 둔다 */
window.MKFIX5 = (function () {
  var A = {
 "20240811:i123": [
  3,
  "빈칸은 while이 이끄는 절의 동사 자리다. 주어 cinematographers가 복수이고 시간 부사절에서는 미래 일도 현재시제로 쓴다. 따라서 (D) film이 정답이다. (A) films는 단수 주어와 쓰는 모양, (B) filmed는 과거라 이번 주말 일정과 맞지 않음, (C) filming은 -ing라서 혼자 동사가 될 수 없음.",
  ""
 ],
 "20240929:i111": [
  2,
  "전치사 with 뒤에 상 이름이 있다. be honored with는 '(상을) 받다'라는 뜻으로 5년 사이 두 번째로 상을 받았다는 상황에 맞는다. 따라서 (C) honored가 정답이다. (A) nominated는 '후보로 지명되다'로 for와 함께 쓴다, (B) evaluated는 '평가받다', (D) accepted는 '받아들여지다'로 상 이름과 어울리지 않는다.",
  "니시카와 씨는 5년 만에 두 번째로 협회의 최고 부동산 관리자상을 받았다."
 ],
 "20250615:i101": [
  1,
  "빈칸을 뺀 문장이 이미 완벽하니 부사 자리다. 따라서 (B) exactly가 정답이다. (A) exact는 형용사 '정확한', (C) exacting은 형용사 '까다로운', (D) exactness는 명사 '정확성'이다.",
  ""
 ],
 "20250615:i102": [
  0,
  "주어가 소프트웨어 최신 버전이고 목적어가 월 19.95달러 구독이다. 쓰려면 구독이 필요하다는 상황이니 '필요로 하다'라는 requires가 맞는다. 따라서 (A) requires가 정답이다. (B) confirms는 '확인하다', (C) consumes는 '소비하다', (D) associates는 '연관 짓다'로 구독과 어울리지 않는다.",
  "Belova Premium 소프트웨어의 최신 버전은 월 19.95달러의 구독이 필요하다."
 ],
 "20250615:i103": [
  0,
  "주어 Clipper Coast Living은 잡지·매체 이름 하나라서 단수다. 앞의 동사도 단수형 has added다. 따라서 (A) features가 정답이다. (B) feature는 복수 주어와 쓰는 모양, (C) featured는 과거라 now와 맞지 않음, (D) featuring은 -ing라서 혼자 동사가 될 수 없음.",
  ""
 ],
 "20250615:i106": [
  3,
  "관사 the 뒤는 명사 자리다. 이 문장의 동사는 lists다. 따라서 (D) specifications가 정답이다. (A) specify는 동사원형, (B) specified는 과거동사·pp, (C) specifying은 -ing라서 the와 전치사 for 사이에 혼자 들어갈 수 없다.",
  "첨부 파일에는 Northmont 산업 단지에 냉장 창고를 짓기 위한 사양이 나열되어 있다."
 ],
 "20250615:i108": [
  0,
  "추첨의 당첨자를 수천 건의 응모 중에서 뽑는 상황이니 '무작위로'라는 randomly가 맞는다. 따라서 (A) randomly가 정답이다. (B) generally는 '일반적으로', (C) commonly는 '흔히', (D) relatively는 '비교적'으로 추첨해서 뽑는 방식과 어울리지 않는다.",
  "Sneddon사 추첨의 당첨자는 수천 건의 응모 중에서 무작위로 선정되었다."
 ],
 "20250615:i110": [
  0,
  "빈칸 뒤에 pp인 told가 있다. unless (they are) told otherwise에서 주어와 be동사가 생략됐다. 따라서 (A) unless가 정답이다. (B) through는 전치사라 pp 앞에 올 수 없음, (C) and는 '그리고'로 뜻이 이어지지 않음, (D) because는 '~ 때문에'로 뜻이 맞지 않음.",
  "Renaud 씨는 달리 안내가 없으면 팀이 2번 방에서 모이라고 요청했다."
 ],
 "20250615:i111": [
  0,
  "소유격 their 뒤는 명사 자리이고, travel purchases는 복합명사 '출장 구매품'이다. 따라서 (A) purchases가 정답이다. (B) is purchased는 동사라서 이미 동사가 있는 문장에 또 올 수 없음, (C) purchasing과 (D) to purchase는 뒤에 명사(목적어)가 있어야 함.",
  "영업 사원들은 신속한 환급을 받으려면 6월 15일까지 출장 구매품의 영수증을 제출해야 한다."
 ],
 "20250615:i119": [
  1,
  "has been(현재완료)과 three years ago(과거 시점)가 있으니 '~한 이후로'라는 since가 맞는다. 따라서 (B) since가 정답이다. (A) so는 '그래서', (C) though는 '비록 ~이지만', (D) afterward는 부사 '그 후에'라서 뒤의 joining을 이을 수 없다.",
  ""
 ],
 "20250615:i127": [
  0,
  "소유격 its와 명사 menu options 사이는 형용사 자리다. 따라서 (A) diverse가 정답이다. (B) diversely는 부사, (C) diversifies는 동사, (D) diversifying은 '다양하게 만드는'이 되어 메뉴를 꾸미기에 맞지 않는다.",
  ""
 ],
 "20250615:i107": [3, "빈칸 뒤에 being asked가 있다. 전치사 다음에는 동사가 못 오고 -ing가 온다. without being asked는 '요청받지 않고도'라는 뜻으로, 시키지 않아도 어려운 일을 맡아 승진했다는 상황에 맞는다. 따라서 (D) without이 정답이다. (A) along은 '~을 따라', (B) inside는 '~ 안에', (C) under는 '~ 아래에'로 being asked와 어울리지 않는다.", "Andrews 씨는 요청받지 않고도 어려운 프로젝트들을 맡아 승진했다."],
 "20250615:i112": [1, "뒤의 명사 range(범위, 제품군)와 어울리는 형용사를 고른다. a wide range of는 '다양한 ~'이고 the widest range는 '가장 다양한 제품군'이다. 따라서 (B) widest가 정답이다. (A) fastest는 '가장 빠른', (C) hardest는 '가장 단단한, 가장 어려운', (D) brightest는 '가장 밝은'으로 range와 어울리지 않는다.", ""],
 "20250615:i115": [1, "빈칸부터 콤마 앞까지 주어 the region's economy와 동사 slowed가 있고, 콤마 뒤에 주어 sales와 동사 rose가 또 있다. 동사가 2개이니 접속사 역할이 필요하다. every time은 '~할 때마다'라는 뜻의 접속사로 쓰인다. 따라서 (B) every가 정답이다. (A) lots는 명사, (C) whole은 앞에 관사가 있어야 하고 접속사 역할을 못 함, (D) besides는 전치사·부사이다.", "Shim 씨의 보고서는 지역 경제가 둔화될 때마다 중고차 판매가 늘었다고 언급했다."],
 "20250615:i116": [2, "뒤에 명사 your stay(투숙 기간)가 있다. 기간을 나타내는 명사 앞에는 during(~ 동안)을 쓴다. 따라서 (C) during이 정답이다. (A) toward는 '~ 쪽으로', (B) between은 '둘 사이에', (D) on은 날짜·요일 앞에 쓴다.", "Lansonne 호텔 직원들은 투숙 기간 동안 필요하신 어떤 도움이든 기꺼이 제공한다."],
 "20250615:i124": [3, "콤마 앞뒤로 주어 + 동사가 하나씩 있으니 부사절 접속사 자리다. 비가 예보되어 있다는 말과 날이 갤 것이라는 말이 반대이니 '비록 ~이지만'이 맞는다. 따라서 (D) Although가 정답이다. (A) Instead는 부사, (B) Except는 전치사, (C) Until은 '~할 때까지'로 상황에 맞지 않는다.", "앞으로 며칠간 비가 예보되어 있지만, 일요일 오후면 하늘이 맑아질 것이다."],
 "20250615:i126": [1, "뒤의 to add at least 250 titles(최소 250종을 추가하는 것)가 이루려는 내용이다. near its goal은 '목표에 가까워지다'라는 뜻이다. 따라서 (B) goal이 정답이다. (A) destination은 '목적지', (C) series는 '연속, 시리즈', (D) limit은 '한계'로 to add와 어울리지 않는다.", "그 도서관은 연말 전에 청소년 코너에 공상과학 도서를 최소 250종 추가한다는 목표에 가까워지고 있다."],
 "20250615:i129": [3, "앞에 a가 있고 뒤에 단수 명사 description(설명)이 있다. 계약서에 들어갈 설명이니 '포괄적인, 빠짐없는'이 맞는다. 따라서 (D) comprehensive가 정답이다. (A) defective는 '결함이 있는', (B) numerous는 '수많은'으로 뒤에 복수 명사가 와야 함, (C) frequent는 '잦은'으로 설명과 어울리지 않는다.", "농기계 판매 계약서에는 각 품목에 대한 빠짐없는 설명이 포함되어야 한다."],
 "20250615:i130": [0, "온라인 예약부터 기내 서비스까지 이어지는 것은 여행 '경험'이다. a seamless travel experience는 '끊김 없이 매끄러운 여행 경험'이다. 따라서 (A) experience가 정답이다. (B) agency는 '대행사', (C) site는 '사이트, 장소', (D) exchange는 '교환'으로 뒤의 from A to B와 맞지 않는다.", "Getaway 항공은 온라인 예약부터 기내 서비스까지 매끄러운 여행 경험을 제공했다."],
 "20240929:i106": [1, "invite the public's ~ on the location는 '위치에 대한 사람들의 ~를 구하다'이다. 뒤에 on이 오고 사람들에게 구하는 것이니 '의견'이다. feedback on은 '~에 대한 의견'이다. 따라서 (B) feedback이 정답이다. (A) experience는 '경험', (C) funding은 '자금'으로 on the location이 아니라 for와 어울림, (D) access는 '접근, 이용'으로 뒤에 to가 온다.", "이 모임의 목적은 향후 풍력 발전 단지의 위치에 대한 대중의 의견을 구하는 것이다."],
 "20240929:i130": [2, "동사가 has caused와 have described로 2개이니 접속사가 필요하다. caused는 타동사라 뒤에 명사(목적어)가 와야 하는데 빈칸 앞에 명사가 없으니 명사절 접속사 자리다. have described 뒤에 목적어도 빠져 있다. 따라서 (C) what이 정답이다. (A) it은 대명사라 절을 이을 수 없음, (B) that은 뒤에 완벽한 문장이 와야 하는데 목적어가 빠져 있음, (D) which는 '어느 것'으로 상황에 맞지 않는다.", "고속도로 보수 작업은 지역 기자들이 통근자들에게 큰 골칫거리라고 묘사한 상황을 일으켰다."],
 "20250615:i117": [0, "congratulate는 타동사라 뒤에 명사(목적어)가 온다. 팀원들이 서로 축하한 것이니 '서로'라는 뜻의 one another가 맞는다. 따라서 (A) one another가 정답이다. (B) whoever는 접속사라 뒤에 동사가 더 와야 함, (C) other는 형용사라 혼자 쓸 수 없음, (D) ourselves는 주어가 we일 때 쓴다.", "회사 축구팀 선수들은 서로 축하해 주고 함께 저녁을 먹으러 가며 승리를 기념했다."],
 "20250615:i128": [
  2,
  "뒤에 who has가 있으니 단수다. anyone who는 '~하는 사람은 누구나'라는 뜻이다. 따라서 (C) anyone이 정답이다. (A) few와 (B) some은 복수라 who have가 되어야 함, (D) whichever는 접속사라 who 앞에 올 수 없음.",
  "온라인 패널 토론 중에 발표자에게 질문이 있는 사람은 누구나 채팅창에 질문을 입력해야 한다."
 ]
};
  var T = {"명사 자리": ["20220108:i121", "20220724:i114", "20220821:i123", "20220828:i111", "20221015:i103", "20230129:i125", "20231210:i126", "20240331:i101", "20240630:i114", "20241013:i108", "20241124:i106", "20250223:i112", "20250413:i109", "20250615:i106", "20250615:i111", "20250928:i118"], "부사절 접속사 vs 전치사": ["20220108:i122", "20220206:i122", "20220327:i113", "20220410:i126", "20220430:i116", "20220430:i127", "20220515:i107", "20220626:i126", "20220724:i110", "20220807:i110", "20220925:i101", "20220925:i125", "20221225:i109", "20230205:i102", "20230205:i113", "20230326:i114", "20230924:i105", "20231029:i128", "20240113:i107", "20240128:i108", "20240714:i117", "20240714:i123", "20240728:i113", "20240811:i116", "20240811:i126", "20240825:i105", "20241027:i126", "20241109:i118", "20241109:i121", "20241215:i111", "20250215:i102", "20250223:i113", "20250330:i103", "20250413:i125", "20250413:i126", "20250427:i109", "20250531:i111", "20250615:i110", "20250615:i119", "20250629:i104", "20250713:i125", "20250727:i117", "20250727:i124", "20250831:i103", "20251018:i114", "20251207:i104", "20251228:i110", "20260111:i121", "20260315:i113", "20260315:i118", "20260510:i118"], "관계사": ["20220206:i129", "20220724:i116", "20221015:i108", "20230226:i109", "20231029:i126", "20250112:i124", "20250215:i128", "20260111:i118", "20260510:i111"], "동사 자리": ["20220430:i107", "20230430:i117", "20231210:i103", "20240630:i103", "20260111:i104"], "명사절 접속사": ["20220529:i121", "20220821:i126", "20230528:i112", "20230528:i114", "20230730:i125", "20240128:i120", "20240526:i121", "20240811:i119", "20240929:i130", "20250112:i116", "20250215:i120", "20250810:i120", "20250914:i110", "20250928:i128", "20251026:i125", "20251109:i115", "20260201:i124"], "비교급·최상급": ["20220724:i105", "20230205:i110", "20251228:i113"], "분사": ["20220724:i123", "20220807:i102", "20220821:i127", "20231224:i129", "20250126:i110", "20250629:i130", "20260315:i111", "20260712:i106"], "부사 자리": ["20220828:i107", "20250615:i101"], "수일치": ["20220828:i123"], "동명사": ["20221225:i101", "20240526:i109", "20250112:i115"], "시제": ["20240331:i109"], "전치사": ["20251018:i103"], "지시·부정대명사": ["20260315:i128"]}, S = {};
  Object.keys(T).forEach(function (t) { T[t].forEach(function (k) { S[k] = t; }); });
  // 스캔 오타 바로잡기 (문장·선택지·해설)
  var Y = {"accomplises": "accomplishes", "betweed": "between", "comfortabie": "comfortable", "correctiy": "correctly", "imprssion": "impression", "instantiy": "instantly", "neatiy": "neatly", "populariy": "popularly", "recycie": "recycle", "rellably": "reliably", "scheuled": "scheduled", "simpiflying": "simplifying", "simplity": "simplicity", "stong": "strong", "multipler": "multiplier", "nore": "nor", "chients": "clients", "experiencinga": "experiencing a", "employeesto": "employees to", "transterring": "transferring", "fim": "film", "atparticipating": "at participating", "nut rintionist": "nutritionist", "let mt know": "let me know", "Compnay": "Company"}, YR = new RegExp("\\b(" + Object.keys(Y).join("|") + ")\\b", "g");
  var Z = {"kepp producing": "keep producing", "Refrish": "Refresh", "Amusement ark": "Amusement Park", "operates on a ------- hours": "operates on ------- hours", "especiallly": "especially", "Peformance": "Performance", "one of the years most": "one of the year's most", "this Fridays seminar": "this Friday's seminar", "A documents": "A document", "Bakefieid Foods-is": "Bakefield Foods is", "The planning committed met": "The planning committee met", "stores grewe a": "stores grew at a", "thewarehouse": "the warehouse", "villiage": "village", "Rver Bend": "River Bend", "during tomorrows meeting": "during tomorrow's meeting", "to pursue a ------- broadcasting": "to pursue a ------- in broadcasting", "Tomorrow negotiation regarding": "Tomorrow negotiations regarding", "Mr.Iwosu": "Mr. Iwosu", "scores,including": "scores, including", "some of india's": "some of India's", "business tasKs": "business tasks", "10 commercial Spaces": "10 commercial spaces", "Airines": "Airlines", "Medoza": "Mendoza", "intrinit's": "Intrinit's", "/conic": "Iconic", "Is seeking": "is seeking", "client base Is": "client base is", "to lecture, Including": "to lecture, including", "the lecture, Including": "the lecture, including", "tomato seeding": "tomato seedling", "for ink Innovators yearly": "for Ink Innovators' yearly", "In., the clothing": "Inc., the clothing"};
  function fy(t) { if (typeof t !== "string") return t; t = t.replace(YR, function (w) { return Y[w]; }); for (var z in Z) if (t.indexOf(z) >= 0) t = t.split(z).join(Z[z]); return t; }
  return function (d) {
    try {
      if (d && d.items && !d.fx5) {
        d.fx5 = 1; var src, id = String(d.id || "").replace(/^gx5-/, "");
        d.items.forEach(function (q) {
          var k = id + ":i" + (q.src || "") + q.no, f = A[k];
          q.q = fy(q.q); q.options = (q.options || []).map(fy); q.explain = fy(q.explain); if (q.lec) q.lec = q.lec.map(fy);
          if (S[k] && !q.sub0) q.sub = S[k];
          src = /^\d{8}$/.test(id) ? "출처: 정기토익 " + id.slice(0, 4) + "." + (+id.slice(4, 6)) + "." + (+id.slice(6)) : "";
          if (f && q.answer0 == null) { var v = String(q.explain || "").match(/\n어휘[^\n]*/); q.answer = f[0]; q.explain = f[1] + (v ? v[0] : ""); if (f[2]) q.translation = f[2]; }
          if (src && q.explain && !/출처\s*[:：]/.test(q.explain)) q.explain = src + "\n" + q.explain;
        });
      }
    } catch (e) {}
    return d;
  };
})();
