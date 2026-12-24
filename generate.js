// 지역별 정적 페이지 생성기: node generate.js
const fs=require("fs"),path=require("path");
const {NATIONAL,NON_COMPANY,SPLIT_GROUPS,REGIONS}=require("./data.js");
const {callOrder,nationalLocal,overlap}=require("./engine.js");
for(const [key,r] of Object.entries(REGIONS)){
  const local=nationalLocal(r,NATIONAL[0].name,SPLIT_GROUPS);
  const calls=callOrder(r,NON_COMPANY,3);
  const ov=overlap(r,NATIONAL,NON_COMPANY);
  const localText=local.found.length?local.found.map(e=>`${e.name} ${e.mentions}/24번`).join(", "):"지역 목록 상위 30개 밖";
  const html=`<!doctype html><html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${r.name} 이삿짐센터, 견적 전화 전에 — 전국 1위 업체는 ${r.name}에서 몇 번 나왔을까?</title>
<meta name="description" content="${r.name} 이삿짐센터 AI 답변 언급 데이터. 전국 1위 영구크린은 ${r.name} 답변에서 ${localText}. 전화 순서 3곳과 견적 질문지.">
<style>body{margin:0;font-family:-apple-system,"Malgun Gothic",sans-serif;background:#fbfbf8;color:#1c2420;line-height:1.6}
main{max-width:720px;margin:0 auto;padding:24px 18px 56px}h1{font-size:clamp(24px,6vw,34px);line-height:1.3}
a{color:#14532d}.muted{color:#5b6a62}.note{border-left:4px solid #8a3324;padding:8px 12px;background:#fdf3f1}</style></head>
<body><main>
<p><a href="../?region=${key}">이사 견적 전화 전에</a></p>
<h1>${r.name} 이삿짐센터,<br>견적 전화 전에 확인할 것</h1>
<p>AI 여섯 곳에 “${r.name} 이삿짐센터 추천해 줘”라고 물은 답변(최대 24개)에서 업체 이름이 몇 번 나왔는지 셉니다.</p>
<p><strong>전국 1위 영구크린은 ${r.name} 답변에서 ${localText} 나왔습니다.</strong>
이름이 갈라져 집계된 경우는 합치지 않고 따로 적었습니다.</p>
<p>${r.name} 전화 후보 상위 5곳 중 전국 상위 5곳과 이름이 정확히 겹치는 곳은 ${ov.hits.length}곳입니다.</p>
<h2>${r.name} 전화 순서 3곳 (언급 횟수 기준 제안)</h2>
<ol>${calls.map(c=>`<li><strong>${c.name}</strong> — 언급 ${c.mentions}/24, 지역 목록 ${c.rank}번째</li>`).join("")}</ol>
<p class="note">언급 횟수는 품질 순위가 아닙니다. AI 답변이 이름을 말한 횟수일 뿐입니다. 세 곳 모두 같은 질문지로 견적을 받아 총액과 추가금 조건을 비교하세요.</p>
<p><a href="../?region=${key}">${r.name} 견적 질문지 카드와 이사 체크리스트 받기 →</a></p>
<p class="muted">출처: <a href="${r.source}">GenRank.com ${r.name} 이삿짐센터</a> · 2026-12-20 에디션 스냅샷 · 만든 사람 dalreani · AI 코딩 도구 Muse 개발 보조</p>
</main></body></html>`;
  const dir=path.join(__dirname,key);fs.mkdirSync(dir,{recursive:true});
  fs.writeFileSync(path.join(dir,"index.html"),html);
  console.log(key,"생성");
}
