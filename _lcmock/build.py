# -*- coding: utf-8 -*-
import random, json, html
from data import P2,P3,P4
rnd=random.Random(20261220)
L="ABCD"
def shuf(opts):
    o=list(opts); correct=o[0]; rnd.shuffle(o); return o, L[o.index(correct)]
ans={}; sheet={}   # sheet[q]=(stem,opts)
P2s=[]
for n,spk,q,opts in P2:
    o,a=shuf(opts); ans[n]=a; sheet[n]=(None,o); P2s.append((n,spk,q,o,a))
P3s=[]; 
for st,conv,g,qs in P3:
    items=[]
    for i,(q,opts) in enumerate(qs):
        n=st+i
        if q.startswith("Look at the graphic"):
            o=list(opts); a=L[0]; 
            o,a=shuf(opts)
        else: o,a=shuf(opts)
        ans[n]=a; sheet[n]=(q,o); items.append(n)
    P3s.append((st,conv,g,items))
P4s=[]
for st,spk,tx,g,qs in P4:
    items=[]
    for i,(q,opts) in enumerate(qs):
        n=st+i; o,a=shuf(opts); ans[n]=a; sheet[n]=(q,o); items.append(n)
    P4s.append((st,spk,tx,g,items))
e=html.escape
def qhtml(n):
    q,o=sheet[n]
    s=f'<div class="q"><p class="st"><b>{n}.</b> {e(q)}</p>' if q else f'<div class="q"><p class="st"><b>{n}.</b> Mark your answer on your answer sheet.</p>'
    s+=''.join(f'<p class="op">({L[i]}) {e(t)}</p>' for i,t in enumerate(o)) if q else ''
    return s+'</div>'
css="""
@page{size:A4;margin:16mm 14mm}
body{font-family:"Frutiger","Univers","Helvetica Neue","Arimo","Liberation Sans",Arial,sans-serif;color:#111;font-size:10.5pt;line-height:1.38;margin:0}
.page{max-width:186mm;margin:0 auto;padding:6mm 0}
h1{font-size:22pt;letter-spacing:.5px;margin:14px 0 4px}
h2{font-size:15pt;margin:16px 0 2px}
.title{border-bottom:3px solid #111;padding-bottom:4px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:flex-end}
.title small{font-size:9pt}
.dir{border:1px solid #333;padding:7px 10px;font-size:9.5pt;margin:6px 0 12px}
.cols{column-count:2;column-gap:12mm;column-rule:1px solid #999}
.q{break-inside:avoid;margin:0 0 11px}
.st{margin:0 0 3px}
.op{margin:0 0 1px 16px}
.sep{height:1px;background:#999;margin:2px 0 10px;break-inside:avoid}
table.g{border-collapse:collapse;font-size:9.5pt;margin:3px 0 9px;break-inside:avoid}
table.g caption{font-weight:700;text-align:left;margin-bottom:2px}
table.g td,table.g th{border:1.2px solid #111;padding:2px 9px}
.pb{break-before:page}
.note{font-size:9pt;color:#444}
"""
def page(title,body): return f'<!doctype html><html lang="en"><meta charset="utf-8"><title>{title}</title><style>{css}</style><body><div class="page">{body}</div></body></html>'
b='<div class="title"><h1>LISTENING TEST</h1><small>MakeTOEIC Original · LC 모의고사 1회 (창작 문항)</small></div>'
b+='<div class="dir"><b>Directions:</b> In this test, you will be tested on how well you understand spoken English. The test is divided into four parts. Directions are given before each part. The audio is played only one time. Mark your answers on your answer sheet.</div>'
b+='<h2>PART 1 · Photographs (Q1–6)</h2><p class="note">※ 사진 6장이 필요한 파트입니다. 사진이 준비되면 추가됩니다.</p>'
b+='<div class="pb"><h2>PART 2 · Question-Response (Q7–31)</h2><div class="dir">Directions: You will hear a question or statement and three responses, all spoken in English. They will not be printed in your test book. Select the best response and mark the letter (A), (B), or (C) on your answer sheet.</div>'
b+='<div class="cols">'+''.join(f'<div class="q"><p class="st"><b>{n}.</b> Mark your answer on your answer sheet.</p><p class="op">(A) &nbsp; (B) &nbsp; (C)</p></div>' for n,_,_,_,_ in P2s)+'</div></div>'
def gq(g,items):
    return (g or '')
b+='<div class="pb"><h2>PART 3 · Conversations (Q32–70)</h2><div class="dir">Directions: You will hear some conversations between two or more people. You will be asked to answer three questions about what the speakers say in each conversation. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet. The conversations will not be printed in your test book and will be spoken only one time.</div><div class="cols">'
for st,conv,g,items in P3s:
    if g: b+=f'<div class="q">{g}</div>'
    for n in items: b+=qhtml(n)
    b+='<div class="sep"></div>'
b+='</div></div>'
b+='<div class="pb"><h2>PART 4 · Talks (Q71–100)</h2><div class="dir">Directions: You will hear some talks given by a single speaker. You will be asked to answer three questions about what the speaker says in each talk. Select the best response to each question and mark the letter (A), (B), (C), or (D) on your answer sheet. The talks will not be printed in your test book and will be spoken only one time.</div><div class="cols">'
for st,spk,tx,g,items in P4s:
    if g: b+=f'<div class="q">{g}</div>'
    for n in items: b+=qhtml(n)
    b+='<div class="sep"></div>'
b+='</div></div>'
open('LC_모의고사1회_문제지.html','w',encoding='utf-8').write(page('LC 모의고사 1회 문제지',b))
# 스크립트 + 정답
s='LC 모의고사 1회 — 음원 스크립트 (창작)\n\n[PART 2]\n'
for n,spk,q,o,a in P2s:
    s+=f'\n{n}. {spk}: {q}\n'+''.join(f'   ({L[i]}) {t}\n' for i,t in enumerate(o))+f'   정답 {a}\n'
s+='\n[PART 3]\n'
for st,conv,g,items in P3s:
    s+=f'\n== Questions {st}-{st+2} ==\n'+''.join(f'{sp}: {t}\n' for sp,t in conv)
s+='\n[PART 4]\n'
for st,spk,tx,g,items in P4s:
    s+=f'\n== Questions {st}-{st+2} ==\n{spk}: {tx}\n'
s+='\n[정답]\n'+' '.join(f'{n}{ans[n]}' for n in sorted(ans))+'\n'
open('LC_모의고사1회_스크립트_정답.txt','w',encoding='utf-8').write(s)
json.dump({'p2':[(n,spk,q,o) for n,spk,q,o,a in P2s],'p3':[(st,conv) for st,conv,g,i in P3s],'p4':[(st,spk,tx) for st,spk,tx,g,i in P4s]},open('audio_plan.json','w'),ensure_ascii=False)
from collections import Counter
print(len(ans),Counter(ans.values()))
