const assert=require("assert");
const {NATIONAL,NON_COMPANY,SPLIT_GROUPS,REGIONS}=require("../data.js");
const {callOrder,nationalLocal,filteredOut,overlap,questions,icsEvents}=require("../engine.js");
let n=0;const t=(name,fn)=>{fn();n++;console.log("ok",name);};

// 전화 순서: 검증 문서와 일치
t("순천 전화 순서",()=>assert.deepStrictEqual(callOrder(REGIONS.suncheon,NON_COMPANY,3).map(e=>e.name),
 ["남도익스프레스","제일익스프레스","서경석 이사방"]));
t("창원 전화 순서(언급 기준, 삼성 2/24 제외)",()=>assert.deepStrictEqual(callOrder(REGIONS.changwon,NON_COMPANY,3).map(e=>e.name),
 ["영구이사(영구크린)","한마음익스프레스","대도익스프레스"]));
t("의정부 전화 순서",()=>assert.deepStrictEqual(callOrder(REGIONS.uijeongbu,NON_COMPANY,3).map(e=>e.name),
 ["호진익스프레스","대림익스프레스","제일익스프레스 의정부점"]));
t("여수 전화 순서",()=>assert.deepStrictEqual(callOrder(REGIONS.yeosu,NON_COMPANY,3).map(e=>e.name),
 ["대신익스프레스","한양익스프레스","여수프로이사"]));
t("포항 전화 순서",()=>assert.deepStrictEqual(callOrder(REGIONS.pohang,NON_COMPANY,3).map(e=>e.name),
 ["포항이사나라 익스프레스","삼성익스프레스","영일대익스프레스"]));

// 전국 1위 지역 언급 + 엔티티 분리 표시(합산 안 함)
t("순천 영구크린 1/24 22위",()=>{const r=nationalLocal(REGIONS.suncheon,"영구크린",SPLIT_GROUPS);
 assert.strictEqual(r.found.length,1);assert.strictEqual(r.found[0].mentions,1);assert.strictEqual(r.found[0].rank,22);});
t("창원 영구크린 분리 2건",()=>{const r=nationalLocal(REGIONS.changwon,"영구크린",SPLIT_GROUPS);
 assert.strictEqual(r.found.length,2);
 assert.deepStrictEqual(r.found.map(e=>e.mentions),[6,2]);});
t("여수 영구크린 상위30 밖",()=>assert.strictEqual(nationalLocal(REGIONS.yeosu,"영구크린",SPLIT_GROUPS).found.length,0));
t("포항 영구크린 분리 3건",()=>assert.strictEqual(nationalLocal(REGIONS.pohang,"영구크린",SPLIT_GROUPS).found.length,3));
t("의정부 영구크린+영구이사 분리",()=>assert.strictEqual(nationalLocal(REGIONS.uijeongbu,"영구크린",SPLIT_GROUPS).found.length,2));

// 업체 아닌 엔티티 필터
t("순천 필터 3건",()=>assert.deepStrictEqual(filteredOut(REGIONS.suncheon,NON_COMPANY).map(e=>e.name),
 ["네이버 지도","순천광양교차로","카카오맵"]));
t("창원 필터 1건",()=>assert.strictEqual(filteredOut(REGIONS.changwon,NON_COMPANY).length,1));
t("전화 순서에 비업체 없음",()=>{for(const r of Object.values(REGIONS))
 for(const e of callOrder(r,NON_COMPANY,10))assert.ok(!NON_COMPANY.includes(e.name));});

// 겹침
t("순천 겹침 0",()=>assert.strictEqual(overlap(REGIONS.suncheon,NATIONAL,NON_COMPANY).hits.length,0));
t("여수 겹침 0",()=>assert.strictEqual(overlap(REGIONS.yeosu,NATIONAL,NON_COMPANY).hits.length,0));

// 데이터 무결성
t("지역 5곳 각 30행",()=>{for(const r of Object.values(REGIONS))assert.strictEqual(r.list.length,30);});
t("언급 0~24 범위",()=>{for(const r of Object.values(REGIONS))for(const e of r.list)
 assert.ok(e[1]>=0&&e[1]<=24,e[0]);});

// 질문지·ICS
t("질문지 기본 7+조건",()=>{assert.ok(questions("원룸","포장이사").length>=9);
 assert.ok(questions("아파트","반포장").some(q=>q.includes("엘리베이터")));});
t("ICS 구조",()=>{const s=icsEvents("2027-01-15","순천",["남도익스프레스","제일익스프레스","서경석 이사방"]);
 assert.ok(s.startsWith("BEGIN:VCALENDAR"));assert.strictEqual((s.match(/BEGIN:VEVENT/g)||[]).length,4);
 assert.ok(s.includes("남도익스프레스"));assert.ok(s.endsWith("END:VCALENDAR"));});
t("ICS 날짜 간격",()=>{const s=icsEvents("2027-01-15","순천",["A"]);
 const starts=[...s.matchAll(/DTSTART:(\d{8})/g)].map(m=>m[1]);
 assert.deepStrictEqual(starts,["20270101","20270108","20270114","20270115"]);});

console.log(n+"/"+n+" 통과");
