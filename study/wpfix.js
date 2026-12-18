/* 문제를 틀리면 → 무엇이 부족한지 + 해결책 (2026-12-19)
   - RC 문제를 채점했을 때 내가 고른 답이 틀렸으면 해설 아래에 '🩺 부족한 점 · 해결책' 상자
   - PART 5는 wpclass.js 세부 유형, PART 6·7은 문제 유형(qtype)으로 고른다 */
window.MKST_WPFIX_VER = "20261219a";
(function () {
var FIX = {
  "명사 자리": ["빈칸 앞뒤를 보고 명사 자리를 먼저 찾지 못했어요.", ["관사(a/an/the)·소유격·형용사 뒤, 전치사 뒤는 명사 자리 → 명사가 나오면 문장이 끝난다고 생각하기", "a/an이 있으면 단수 명사, 없으면 -s/-es 복수 명사 (the는 단수·복수와 상관없이 쓰임)", "-ing로 끝나는 명사도 외워 두기: planning · marketing · accounting · advertising · seating · training · shipping · housing"]],
  "형용사 자리": ["명사 앞이나 2형식 동사 뒤가 형용사 자리라는 걸 놓쳤어요.", ["관사·소유격 + 빈칸 + 명사 → 명사를 꾸미는 형용사", "be동사·become·remain·seem 뒤 보어 자리 → 형용사 (-tive·-ful·-ous·-able)", "2형식 동사 뒤 pp vs 일반 형용사: 뒤에 by·with·through가 있으면 pp"]],
  "부사 자리": ["문장이 이미 완벽한데 다른 품사를 골랐어요.", ["명사+동사+명사가 다 있으면 완벽한 문장 → 빈칸은 부사", "be동사와 pp·-ing 사이, 조동사와 동사원형 사이도 부사 자리", "-ly 부사처럼 보여도 형용사인 단어 주의: friendly · costly · timely · likely"]],
  "동사 자리": ["문장에 동사가 있는지 먼저 세지 않았어요.", ["주어 뒤에 동사가 없으면 빈칸은 동사 자리 → to부정사·-ing·명사는 탈락", "명령문은 you must가 생략된 문장이라 동사원형으로 시작", "조동사(will·can·must) 뒤는 동사원형"]],
  "능동·수동": ["동사 뒤에 목적어(명사)가 있는지 확인하지 않았어요.", ["타동사 뒤에 목적어(명사·명사절)가 있으면 능동, 없으면 be pp (be being pp / have been pp)", "주어가 사람인지 사물인지는 기준이 아니에요 — 오직 목적어 유무", "자동사(remain · occur · arrive · rise)는 수동태가 안 돼요"]],
  "시제": ["시간 단서를 보고 시제를 맞추지 않았어요.", ["yesterday·last·ago → 과거 / next·tomorrow·soon → 미래 / since·for + 기간 → 현재완료", "시간·조건 부사절(when·once·if) 안에서는 미래도 현재 시제", "수 → 태 → 시제 순서로 보기를 지워 나가기"]],
  "수일치": ["주어의 단수·복수를 보고 동사를 맞추지 않았어요.", ["주어 핵심 명사만 남기기 — 전치사구·관계절은 빼고 보기", "단수 주어 → is · has · 동사+s / 복수 주어 → are · have · 동사원형", "each·every·anyone 뒤는 단수 동사"]],
  "to부정사": ["동사가 이미 있는데 동사를 하나 더 넣으려 했어요.", ["완벽한 문장 뒤쪽 빈칸은 '~하기 위해' to부정사", "request·require·ask·allow·encourage·expect + 명사 + to부정사 = (명사)가 ~해야만 한다", "to부정사도 타동사에서 왔으면 뒤에 명사가 있어야 하고, 없으면 to be pp"]],
  "동명사": ["전치사 뒤에 동사를 쓸 수 없다는 걸 놓쳤어요.", ["전치사 + 빈칸 + a·an·the + 명사 → -ing, 전치사 다음엔 동사가 못 와요", "after·before·while·when·since 이 5개 접속사 뒤엔 -ing", "뒤에 명사가 없으면 being pp"]],
  "분사": ["명사를 꾸미는 -ing와 -ed를 구별하지 못했어요.", ["명사 뒤 -ing는 관계대명사가 생략되고 동사가 -ing로 바뀐 것 — 타동사면 뒤에 명사가 있어야 해요", "뒤에 목적어 명사가 없고 전치사·-ly·to부정사만 있으면 pp", "명사 바로 앞은 자동사면 -ing(remaining·existing), 아니면 pp(limited·qualified)", "감정동사는 꾸미는 대상이 사물이면 -ing, 사람이면 -ed"]],
  "인칭대명사(격)": ["빈칸이 주어·목적어·소유격 중 어디인지 보지 않았어요.", ["동사 앞 → 주격(he·they) / 동사·전치사 뒤 → 목적격(him·them) / 명사 앞 → 소유격(his·their)", "뒤에 명사가 없으면 소유대명사(hers·theirs)", "가리키는 명사의 단수·복수로 it/they를 고르기"]],
  "재귀대명사": ["주어와 목적어가 같은 사람인지 확인하지 않았어요.", ["목적어가 주어와 같은 대상이면 재귀대명사(herself·themselves)", "완벽한 문장 끝·주어 바로 뒤에서 '직접'을 강조할 때도 재귀대명사", "by oneself = 혼자서, on one's own = 스스로"]],
  "지시·부정대명사": ["those·anyone 같은 대명사의 쓰임을 몰랐어요.", ["those who + 복수 동사 = ~하는 사람들 / anyone who + 단수 동사 = ~하는 누구든", "those + pp는 who are가 생략된 형태(Those interested in)", "some·others·another·each other의 차이 정리하기"]],
  "관계사": ["앞 명사(선행사)와 빈칸 뒤 문장 모양을 같이 보지 않았어요.", ["동사가 2개면 접속사가 필요 — 앞에 명사가 있으면 관계사", "뒤에 주어가 없으면 who·which·that / 목적어가 없으면 whom·which / 뒤에 명사가 바로 오면 whose", "완벽한 문장이 오면 관계부사(where·when)"]],
  "명사절 접속사": ["빈칸이 동사·전치사의 목적어(명사) 자리라는 걸 놓쳤어요.", ["명사절 접속사도 명사 — 명사절부터 다시 주어+동사가 시작", "뒤에 완벽한 문장 → that·whether·if / 뒤가 불완전 → what·who", "전치사 뒤에는 that·if를 쓸 수 없어요"]],
  "부사절 접속사 vs 전치사": ["빈칸 뒤에 주어+동사가 오는지, 명사만 오는지 보지 않았어요.", ["동사를 세기: 주어 동사, 주어 동사 (동사 2개) → 부사절 접속사", "빈칸 뒤에 명사(구)만 → 전치사 (despite·because of·during)", "그다음 뜻으로 고르기: 이유 · 양보 · 조건 · 시간"]],
  "접속부사": ["문장과 문장을 잇는 접속부사를 접속사처럼 썼어요.", ["however·therefore·moreover는 부사 → 두 절을 직접 잇지 못함", "앞 문장과 뒤 문장의 관계(반대·결과·추가)를 먼저 정하기", "마침표·세미콜론 뒤 빈칸이면 접속부사"]],
  "등위·상관접속사": ["짝을 이루는 표현을 놓쳤어요.", ["both A and B · either A or B · neither A nor B · not only A but also B", "and·but·or는 같은 품사·같은 모양끼리 연결", "문장에 both·either·neither가 보이면 짝부터 찾기"]],
  "전치사": ["빈칸 뒤 명사와 짝이 되는 전치사를 몰랐어요.", ["시간: on + 날짜·요일 / in + 월·연도 / by(완료 마감) vs until(계속)", "기간: for + 숫자 / during + 사건 / within + 범위(~이내)", "자주 나오는 짝 외우기: be responsible for · in charge of · prior to · according to"]],
  "비교급·최상급": ["than·the·of 같은 비교 단서를 보지 않았어요.", ["than이 있으면 비교급, the·소유격 + 빈칸 + of/in이면 최상급", "much·even·far·still은 비교급을 강조", "비교급 단서가 없으면 원급(형용사·부사 자리)으로 판단"]],
  "수량·한정사": ["뒤에 오는 명사의 수(단수·복수·셀 수 없음)를 보지 않았어요.", ["each·every + 단수 명사 / many·few·several + 복수 명사 / much·little + 셀 수 없는 명사", "all·some·any는 단수·복수 모두 가능", "of the + 복수 명사 앞에는 each·one·most 등 대명사"]],
  "어휘 · 명사": ["빈칸 앞뒤 단어와 어울리는 명사를 몰랐어요.", ["빈칸 앞 동사·형용사와 뒤 전치사를 묶어 짝(연어)으로 외우기", "문장 전체를 해석해 상황(무엇에 대한 이야기인지)을 먼저 잡기", "틀린 단어는 예문과 함께 단어장에 정리"]],
  "어휘 · 동사": ["목적어·전치사와 어울리는 동사를 몰랐어요.", ["빈칸 뒤 목적어나 전치사(from·with·to)와 짝이 되는 동사 찾기", "자동사(목적어 X)와 타동사(목적어 O) 구별하기", "틀린 동사는 '동사 + 목적어' 덩어리로 외우기"]],
  "어휘 · 형용사": ["꾸밈받는 명사와 어울리는 형용사를 몰랐어요.", ["빈칸 뒤 명사와 형용사를 한 덩어리로 외우기 (extensive changes · considerable increase)", "be + 형용사 + 전치사 짝 외우기 (be eligible for · be responsible for)", "상황 해석으로 긍정·부정 방향 먼저 정하기"]],
  "어휘 · 부사": ["동사·형용사와 어울리는 부사를 몰랐어요.", ["빈칸이 꾸미는 단어(동사·형용사)를 먼저 찾기", "시간 부사(recently·currently·soon)는 시제와 맞추기", "자주 나오는 짝: promptly at · approximately + 숫자 · highly + 형용사"]],
  "PART 6 · 문장 고르기": ["빈칸 앞뒤 문장의 흐름을 연결하지 못했어요.", ["빈칸 바로 앞 문장과 뒤 문장을 먼저 읽기", "보기 속 this·they·also·however 같은 연결 단서가 앞 내용을 받는지 확인", "글 전체 주제에서 벗어나는 보기는 지우기"]],
  "PART 6 · 어휘": ["문장 하나만 보고 어휘를 골랐어요.", ["앞뒤 문장까지 읽어 문맥에 맞는 단어 고르기", "글의 시제·상황(공지·광고·이메일)을 먼저 파악", "같은 의미의 다른 표현(패러프레이즈)을 찾기"]],
  "PART 6 · 문법": ["PART 5 법칙을 지문에 적용하지 못했어요.", ["빈칸 문장에서 주어·동사를 먼저 찾기", "수 → 태 → 시제 순서로 점검, 시제는 앞뒤 문장 시제로 판단", "동사 2개면 접속사 종류 확인"]],
  "PART 6 · 접속부사": ["앞 문장과 뒤 문장의 관계를 정하지 못했어요.", ["반대(however) · 결과(therefore) · 추가(in addition) · 예시(for example)로 먼저 분류", "빈칸 앞 문장 끝과 뒤 문장 처음을 비교", "접속부사는 문장 맨 앞 + 콤마"]]
};
var DEF7 = ["지문에서 정답 포인트를 찾지 못했어요.", ["문제의 핵심 단어를 먼저 표시하고 지문에서 같은 말이나 바꿔 쓴 말 찾기", "선택지는 지문 표현을 다른 말로 바꿔 쓴 것(패러프레이즈)이 정답", "NOT·추론 문제는 보기 하나하나를 지문과 대조하기"]];
function T(f) { var s = f.toString(); return s.slice(s.indexOf("/*") + 2, s.lastIndexOf("*/")); }
window.MKWPFIX = FIX; window.MKWPFIX7 = DEF7;
var FN = T(function () {/*// 틀린 문제 → 부족한 점 · 해결책 — study/wpfix.js
function wpFixHtml(q, set) {
  try {
    var t = "", F = window.MKWPFIX || {};
    if (!set && q && q.options && window.MKWPC) t = q.sub || MKWPC.classify(q, q.qtype).s;
    else t = (q && q.qtype) || "";
    var f = F[t] || F[String(t).replace(/^PART \d · /, "PART 6 · ")] || (/PART 7/.test(t) || set ? window.MKWPFIX7 : null);
    if (!f) return "";
    return '<div style="margin-top:10px;border:2px solid #E95721;border-radius:12px;background:#FFF6EF;padding:10px 12px">' +
      '<div style="font-weight:900;color:#C2410C;font-size:15px">🩺 부족한 점 · 해결책' + (t ? ' <span style="font-size:12.5px;color:#172844;font-weight:800">' + esc(String(t).replace(/^PART \d · /, "")) + "</span>" : "") + "</div>" +
      '<p style="margin:6px 0 4px;font-weight:800;color:#172844;font-size:14px">' + esc(f[0]) + "</p>" +
      '<ol style="margin:4px 0 0 18px;padding:0;font-size:14px;line-height:1.55;color:#1F2937">' + f[1].map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></div>";
  } catch (e) { return ""; }
}
function page() {
*/});
window.MKST_PATCHES = (window.MKST_PATCHES || []).concat([
 ["function page() {\n", FN + "\n"],
 ['${fmtExplain(q.explain)}${q.vocab ? `<p><b class="lb2">어휘</b> ${esc(q.vocab)}</p>` : ""}</div>${q.script ? scriptHtml(q.script) : ""}',
  '${fmtExplain(q.explain)}${q.vocab ? `<p><b class="lb2">어휘</b> ${esc(q.vocab)}</p>` : ""}</div>${Q.sec.area !== "LC" && st.sel[j] != null && st.sel[j] !== q.answer ? wpFixHtml(q, set) : ""}${q.script ? scriptHtml(q.script) : ""}']
]);
})();
