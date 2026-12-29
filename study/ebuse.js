/* 전자책 단어 팝업의 '용법' 한 줄 (2026-12-29)
   - 쪽 데이터 d.u = { 단어순번: "코드" 또는 "코드|참조단어순번" } — 문장 분석으로 미리 넣어 둠
   - 문구는 메이크토익 수업 문법 법칙 기준. {x} = 참조 단어 */
window.EBU = {
  hv: "have pp (현재완료) — have 뒤에 오는 pp는 동사", hv_had: "had pp (과거완료) — had 뒤에 오는 pp는 동사", hv_having: "having pp — 앞의 일이 먼저 일어남, pp는 동사",
  pp_hv_t: "have pp의 pp = 동사 · 타동사 → 뒤에 목적어(명사) {x}", pp_hv_i: "have pp의 pp = 동사 · 뒤에 목적어(명사) 없음",
  have_v: "have + 명사 = 가지다 (타동사) → 목적어 {x}", have_to: "have to + 동사원형 = ~해야 한다", have_caus: "사역동사 have + 명사 + 동사원형 / pp — 뒤에 명사 있으면 동사원형, 없으면 pp", caus: "사역동사 + 명사 + 동사원형 (목적어 없으면 pp)",
  be_pp: "be pp (수동태) — 동사 뒤에 목적어(명사) 없음", be_been: "been — have 뒤에 오는 be동사의 pp", be_being: "being — be being pp / being pp (수동)", be_ing: "be -ing (진행형)",
  be_adj: "2형식 be동사 + 형용사", be_n: "2형식 be동사 + 명사 (주어 = 명사, 동격)", be_2: "2형식 be동사 (~이다, 있다)", be_there: "There + be동사 + 명사 = ~이 있다 (주어는 뒤에 나오는 명사)",
  md: "조동사 + 동사원형", "do": "조동사 do — 의문문·부정문, 뒤에 동사원형",
  v5p: "5형식 수동태 be pp + to부정사 (명령문) = 주어가 ~해야만 한다", v5: "5형식 동사 + 목적어(명사) + to부정사 = (명사)가 ~해야만 한다",
  pp_be: "be pp의 pp = 형용사 · 뒤에 목적어(명사) 없음 → 수동", ing_be_t: "be -ing (진행형) · 타동사 → 뒤에 목적어(명사) {x}", ing_be_i: "be -ing (진행형)",
  v2: "2형식 동사 + 형용사 — be동사로 바꿔 보기", inf_t: "to + 동사원형 · 타동사 → 뒤에 목적어(명사) {x}", inf_i: "to + 동사원형",
  ger_prep_t: "전치사 + -ing (동명사) · 전치사 다음엔 동사가 못 온다 → 목적어 {x}", ger_prep_i: "전치사 + -ing (동명사) · 전치사 다음엔 동사가 못 온다", ger_subj: "-ing (동명사) — 주어 자리", ger_obj: "동사 뒤 -ing (동명사)",
  ing_post: "명사 뒤 -ing — 관계대명사 생략", ing_pre: "명사 앞 -ing (형용사) → 명사 {x}", ing_conj: "접속사 + -ing — 주절과 같은 주어 생략 (분사구문)", ing_adv: "분사구문 — 접속사와 같은 주어를 지우고 동사를 -ing로",
  pp_post: "명사 뒤 pp — 관계대명사 + be동사 생략", pp_pre: "명사 앞 -ed / pp (형용사) → 명사 {x}", pp_adv: "분사구문 pp — being 생략", pp_caus: "have·get + 명사 + pp — 뒤에 목적어(명사) 없음",
  v_md_t: "조동사 뒤 동사원형 · 타동사 → 목적어 {x}", v_md_i: "조동사 뒤 동사원형", imp: "명령문 — you must가 생략된 문장, 동사원형으로 시작",
  past_t: "과거동사 · 타동사 → 목적어 {x}", past_i: "과거동사", pres_t: "문장의 동사 · 타동사 → 목적어 {x}", pres_i: "문장의 동사",
  to_adj: "to부정사 — 앞 명사 {x} 꾸밈 (~할)", to_adv: "to부정사 — ~하기 위해", to_5: "5형식 + 명사 + to부정사 = (명사)가 ~해야만 한다", to_obj: "to부정사 — 동사 {x} 뒤 목적어 (~하는 것)", to_jj: "형용사 {x} + to부정사", to_subj: "to부정사 — 주어 (~하는 것)", to_x: "to부정사 = to + 동사원형",
  to_prep: "전치사 to + 명사 {x} (to부정사 아님)", prep: "전치사 + 명사 → 전치사의 목적어 {x}", prep_ing: "전치사 + -ing (동명사) → {x}", as_prep: "전치사 as (~로서) + 명사 {x}", by_agent: "by + 행위자 {x} (~에 의해)", than: "비교급 + than (~보다)",
  that_rel: "관계대명사 that — 앞 명사를 꾸밈, 뒤는 불완전한 문장", that_n: "명사절 접속사 that — 뒤에 완벽한 문장 (주어 + 동사)", that_app: "동격의 that — 앞 명사 = that절 (뒤는 완벽한 문장)", that_so: "so (~) that 주어 + 동사", that_det: "that + 단수 명사 (저, 그)", that_pro: "대명사 that (저것, 그것)",
  rel_s: "주격 관계대명사 — 뒤에 바로 동사", rel_o: "목적격 관계대명사 — 뒤에 주어 + 동사, 목적어 없음", rel_own: "소유격 관계대명사 whose + 명사", rel_adv: "관계부사 — 뒤에 완벽한 문장", wh_q: "의문사 — 묻는 문장", wh_n: "명사절 접속사 — 명사절부터 다시 주어 + 동사",
  conj_adv: "부사절 접속사 → 주어 + 동사, 주어 + 동사 (동사 2개)", conj_ing: "접속사 + -ing ({x}) — 같은 주어 생략", conj_pp: "접속사 + (주어 + be동사 생략) + {x} — 2형식 생략",
  cc: "등위접속사 — 앞뒤가 같은 모양", cc_and: "등위접속사 A and B — 앞뒤가 같은 모양", cc_or: "등위접속사 A or B — 앞뒤가 같은 모양", cc_but: "등위접속사 but — 앞뒤가 반대 내용", cc_nor: "neither A nor B",
  it_fake: "가주어 it — 진짜 주어는 뒤의 to부정사 / that절", it: "대명사 it — 앞에 나온 단수 명사", there: "There + be동사 + 명사 (~이 있다)", poss: "소유격 + 명사 {x}", refl: "재귀대명사 — 주어와 같은 대상 / 강조",
  art_a: "a / an + 단수 명사 {x}", art_the: "the + 명사 {x} (단수·복수 상관없음)", jj_pre: "명사 앞 형용사 → 명사 {x}", jj_cmp: "비교급 → 명사 {x}", jj_sup: "최상급 (the·소유격 + 최상급) → 명사 {x}", jj_be: "2형식 be동사 + 형용사", jj_v2: "2형식 동사 {x} + 형용사", jj_5: "5형식 동사 + 목적어 + 형용사", jj_post: "앞 명사 {x} 뒤에서 꾸미는 형용사",
  n_subj: "주어 → 동사 {x}", n_obj: "동사의 목적어 ← 동사 {x}", n_prep: "전치사의 목적어 ← 전치사 {x}", n_comp: "2형식 보어 (주어와 동격)", n_mod: "뒤 명사 {x}와 붙은 복합명사", n_app: "동격 — 앞 명사 {x}를 다시 설명", n_time: "시간 표현 (부사처럼 쓰인 명사)",
  rb_hv: "부사 자리 — have와 pp 사이", rb_bepp: "부사 자리 — be동사와 pp 사이", rb_being: "부사 자리 — be동사와 -ing 사이", rb_bejj: "부사 자리 — be동사와 형용사 사이", rb_md: "부사 자리 — 조동사와 동사원형 사이", rb_jj: "부사 + 형용사 {x}", rb_num: "숫자 앞 부사", rb_cmp: "비교급", rb_sup: "최상급"
};
// 이 단어가 든 다른 묶음 (첫 묶음 말고)
window.ebMore = function (d, i, ck) {
  var L = (d && d.c) || []; if (!ck) return [];
  return L.filter(function (c) { return c[0].indexOf(i) >= 0 && c[0] !== ck.ix && !(c[1] === ck.lab) && !c[0].every(function (j) { return ck.ix.indexOf(j) >= 0; }); }).slice(0, 2);
};
window.ebUse = function (d, i) {
  var u = d && d.u && d.u[i]; if (!u) return "";
  var p = String(u).split("|"), t = window.EBU[p[0]]; if (!t) return "";
  var r = p[1] !== undefined && d.w[+p[1]] ? String(d.w[+p[1]][6] || "").replace(/^[^A-Za-z0-9']+|[^A-Za-z0-9']+$/g, "") : "";
  t = t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return r ? t.replace("{x}", "<b>" + r.replace(/&/g, "&amp;").replace(/</g, "&lt;") + "</b>") : t.replace(/ ?(→ (목적어|명사|전치사의 목적어) \{x\})/, "").replace(/ ?\(?\{x\}\)?/, "").replace(/ →\s*$/, "");
};
