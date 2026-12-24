// 전화 순서 규칙(공개): 업체 아닌 엔티티 제외 → 지역 답변 언급 횟수 많은 순 → 동점이면 GenRank 점수 순.
// 언급 횟수는 AI 답변이 이름을 말한 횟수일 뿐 품질·가격·만족도 순위가 아니다.
function isCompany(name,nonCompany){return !nonCompany.includes(name);}
function callOrder(region,nonCompany,n){
  return region.list.map((r,i)=>({name:r[0],mentions:r[1],score:r[2],rank:i+1}))
    .filter(e=>isCompany(e.name,nonCompany))
    .sort((a,b)=>b.mentions-a.mentions||b.score-a.score).slice(0,n||3);
}
function nationalLocal(region,nationalName,splitGroups){
  const group=splitGroups.find(g=>g.names.includes(nationalName));
  const names=group?group.names:[nationalName];
  const found=region.list.map((r,i)=>({name:r[0],mentions:r[1],score:r[2],rank:i+1})).filter(e=>names.includes(e.name));
  return {label:group?group.label:nationalName,found,totalMentions:found.reduce((s,e)=>s+e.mentions,0)};
}
function filteredOut(region,nonCompany){
  return region.list.filter(r=>nonCompany.includes(r[0])).map(r=>({name:r[0],mentions:r[1]}));
}
function overlap(region,national,nonCompany){
  const top5=callOrder(region,nonCompany,5).map(e=>e.name);
  const natNames=new Set(national.map(n=>n.name));
  // 분리 엔티티는 전국 이름과 정확히 같을 때만 겹침으로 센다(합산·추정 금지)
  return {top5,hits:top5.filter(n=>natNames.has(n))};
}
function questions(home,packing){
  const base=[
   "방문 견적은 언제 가능한가요? 견적서로 총액을 받을 수 있나요?",
   "추가금이 붙는 경우는 무엇인가요? (사다리차, 층수, 엘리베이터 사용료, 주차 거리)",
   "에어컨·세탁기·침대 탈부착과 설치는 포함인가요, 별도인가요?",
   "손없는날·주말·월말 할증이 있나요? 날짜를 옮기면 얼마 차이인가요?",
   "파손·분실 시 보상 기준과 보험 가입 여부를 알려 주세요.",
   "계약금과 잔금 시점, 취소·날짜 변경 조건은 어떻게 되나요?",
   "작업 인원은 몇 명이고, 포장 자재와 박스는 누가 준비하나요?"];
  if(home==="원룸")base.push("원룸은 용달·반포장과 포장이사 중 어느 쪽이 맞나요? 톤수는요?");
  if(home==="아파트")base.push("관리사무소 엘리베이터 예약과 보양 작업은 누가 하나요?");
  if(packing==="포장이사")base.push("포장부터 정리까지 포함 범위를 항목별로 적어 주세요.");
  if(packing==="반포장")base.push("제가 포장할 것과 업체가 할 것을 나눠 적어 주세요.");
  return base;
}
function icsEvents(moveDateStr,regionName,callNames){
  const d=new Date(moveDateStr+"T09:00:00+09:00");
  const fmt=x=>x.toISOString().replace(/[-:]/g,"").replace(/\.\d{3}/,"");
  const add=(days,title,desc)=>{const s=new Date(d);s.setDate(s.getDate()+days);const e=new Date(s);e.setHours(e.getHours()+1);
    return ["BEGIN:VEVENT","UID:"+fmt(s)+"-"+Math.abs(title.split("").reduce((a,c)=>a+c.charCodeAt(0),0))+"@dalreani",
    "DTSTAMP:"+fmt(new Date()),"DTSTART:"+fmt(s),"DTEND:"+fmt(e),"SUMMARY:"+title,"DESCRIPTION:"+desc,"END:VEVENT"].join("\r\n");};
  const ev=[
   add(-14,"이사 견적 전화 3곳 ("+regionName+")","전화 순서: "+callNames.join(" → ")+"\\n질문지 카드로 추가금·사다리차·탈부착·할증·보상을 확인하세요."),
   add(-7,"이사 업체 확정·계약서 확인","총액·추가금 조건·취소 조건이 계약서에 적혔는지 확인하세요."),
   add(-1,"이사 전날 준비","귀중품·서류 따로 챙기기, 냉장고 비우기, 관리사무소 엘리베이터 예약 확인."),
   add(0,"이사 당일","작업 전 가구 상태 사진, 작업 후 파손 확인, 잔금은 확인 뒤에.")];
  return ["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//dalreani//moving-checklist//KO",...ev,"END:VCALENDAR"].join("\r\n");
}
if(typeof module!=="undefined")module.exports={isCompany,callOrder,nationalLocal,filteredOut,overlap,questions,icsEvents};
