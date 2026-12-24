"""GenRank API로 이삿짐센터 지역 데이터를 수집해 app/data.js를 재생성한다.

키는 환경변수 GENRANK_API_KEY로만 받는다. 코드·파일·저장소에 키를 적지 않는다.
사용한 API 경로 (README에도 그대로 적을 것):
  GET /api/v2/categories/services-logistics-moving/questions?language=ko
  GET /api/v2/questions/{slug}/results?language=ko
응답을 저장해 두고 쓰는 구조이며, 새 주 측정이 나오면 이 스크립트를 다시 돌려 갱신한다.
원본 응답 번들은 저장소에 올리지 않는다 (data-raw.json, .gitignore 대상).
"""
import json, os, sys, urllib.parse, urllib.request
from collections import Counter, defaultdict

BASE = "https://www.genrank.com/api/v2"
CATEGORY = "services-logistics-moving"

def get(key, path):
    req = urllib.request.Request(BASE + path, headers={"Authorization": "Bearer " + key})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)

def tally(result):
    """질문 결과 응답에서 엔티티별 언급 횟수와 평균 등장 순위를 센다."""
    mentions, rank_sum = Counter(), defaultdict(float)
    for resp in result.get("responses", []):
        seen = set()
        for e in resp.get("entities", []):
            name = e.get("name")
            if not name or name in seen:
                continue
            seen.add(name)
            mentions[name] += 1
            rank_sum[name] += e.get("rank") or 99
    rows = [[name, n, round(rank_sum[name] / n, 1)] for name, n in mentions.items()]
    rows.sort(key=lambda r: (-r[1], r[2]))
    return rows[:30]

def build(questions, results):
    regions, national_acc, week = {}, {}, None
    for q in questions:
        slug = q.get("slug")
        if slug not in results:
            continue
        rows = tally(results[slug])
        week = week or results[slug].get("week_start")
        if q.get("region_id"):
            name = (q.get("text") or "").split(" 이삿짐센터")[0].strip() or slug
            regions[slug] = {
                "name": name, "slug": slug,
                "source": f"https://www.genrank.com/ko-kr/c/{CATEGORY}/r/{slug}",
                "list": rows,
            }
        else:  # 전국 질문 전체를 합산한다 (지역 질문과 섞지 않음)
            for name, n, mean_rank in rows:
                acc = national_acc.setdefault(name, [0, 0.0])
                acc[0] += n; acc[1] += mean_rank * n
    national = [[name, n, round(rs / n, 1)] for name, (n, rs) in national_acc.items()]
    national.sort(key=lambda r: (-r[1], r[2]))
    return regions, national[:5], week

def render(regions, national, week):
    nat = ",".join(
        json.dumps({"name": r[0], "rank": i + 1}, ensure_ascii=False)
        for i, r in enumerate(national))
    reg = json.dumps(regions, ensure_ascii=False)
    return (
        f"// GenRank.com API 응답으로 생성 (측정 주 {week}). 출처: GenRank.com\n"
        "// 수집: collect_moving.py — GET /api/v2/categories/services-logistics-moving/questions,\n"
        "// GET /api/v2/questions/{slug}/results. 새 주 측정이 나오면 다시 돌려 갱신한다.\n"
        "// list 행: [업체명, 지역 답변 언급 횟수, 평균 등장 순위]. 언급 횟수는 품질 순위가 아님.\n"
        f"const NATIONAL = [{nat}];\n"
        f"const REGIONS = {reg};\n"
    )

def main():
    key = os.environ.get("GENRANK_API_KEY", "").strip()
    if not key:
        sys.exit("GENRANK_API_KEY 환경변수가 없습니다. 보안 저장소 경유로 주입하세요.")
    q = get(key, f"/categories/{CATEGORY}/questions?language=ko")
    questions = q.get("questions") or []
    results = {}
    for item in questions:
        slug = item.get("slug")
        if slug:
            results[slug] = get(key, f"/questions/{urllib.parse.quote(slug)}/results?language=ko")
            print(slug, "ok")
    here = os.path.dirname(os.path.abspath(__file__))
    with open(os.path.join(here, "data-raw.json"), "w") as f:
        json.dump({"questions": questions, "results": results}, f, ensure_ascii=False)
    regions, national, week = build(questions, results)
    print(f"지역 {len(regions)}곳, 전국 상위 {len(national)}곳, 측정 주 {week}")
    if len(regions) < 5 or not national:
        sys.exit("지역/전국 데이터가 부족합니다. data.js를 덮지 않고 중단합니다.")
    with open(os.path.join(here, "data.js"), "w") as f:
        f.write(render(regions, national, week))
    print("data.js 재생성 완료 — NON_COMPANY·SPLIT_GROUPS는 기존 data.js에서 이어 붙일 것")

if __name__ == "__main__":
    main()
