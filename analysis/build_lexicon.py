"""Build the searchable time-space lexicon used by the web atlas."""

from __future__ import annotations

import csv
import json
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / "data"


CONCEPTS = {
    "159_eggplant": "茄子",
    "63_tiger": "老虎",
    "151_sweetpotato": "番薯",
}


HISTORICAL_RECORDS = [
    {
        "concept": "老虎", "form": "李父", "era": "汉代", "place": "陈、魏、宋、楚之间",
        "region": "中原至荆楚", "dialectGroup": "历史区域词", "longitude": 113.5, "latitude": 33.5,
        "reading": "", "source": "扬雄《方言》第八", "sourceDetail": "虎，陈、魏、宋、楚之间或谓之李父。",
        "sourceUrl": "https://ctext.org/fang-yan/di-ba/zh", "confidence": "高", "recordType": "历史文献",
    },
    {
        "concept": "老虎", "form": "李耳", "era": "汉代", "place": "江淮南楚之间",
        "region": "江淮至南楚", "dialectGroup": "历史区域词", "longitude": 116.5, "latitude": 30.8,
        "reading": "", "source": "扬雄《方言》第八", "sourceDetail": "江、淮、南楚之间谓之李耳。",
        "sourceUrl": "https://ctext.org/fang-yan/di-ba/zh", "confidence": "高", "recordType": "历史文献",
    },
    {
        "concept": "老虎", "form": "於菟", "era": "汉代", "place": "江淮南楚之间",
        "region": "江淮至南楚", "dialectGroup": "历史区域词", "longitude": 112.5, "latitude": 29.5,
        "reading": "wūtú", "source": "扬雄《方言》第八", "sourceDetail": "江、淮、南楚之间或谓之於菟。",
        "sourceUrl": "https://ctext.org/fang-yan/di-ba/zh", "confidence": "高", "recordType": "历史文献",
    },
    {
        "concept": "老虎", "form": "伯都", "era": "汉代", "place": "关东西",
        "region": "关中及关东", "dialectGroup": "历史区域词", "longitude": 109.0, "latitude": 34.5,
        "reading": "", "source": "扬雄《方言》第八", "sourceDetail": "自关东西或谓之伯都。",
        "sourceUrl": "https://ctext.org/fang-yan/di-ba/zh", "confidence": "高", "recordType": "历史文献",
    },
    {
        "concept": "茄子", "form": "落苏", "era": "宋代", "place": "杭州一带",
        "region": "吴地", "dialectGroup": "吴语历史层", "longitude": 120.15, "latitude": 30.28,
        "reading": "", "source": "王辟之《渑水燕谈录》", "sourceDetail": "记载杭州一带称茄为落苏。",
        "sourceUrl": "https://sh.people.com.cn/BIG5/n2/2021/0817/c134819-34871208.html", "confidence": "中高", "recordType": "历史文献",
    },
    {
        "concept": "茄子", "form": "落苏", "era": "宋代", "place": "吴地",
        "region": "吴地", "dialectGroup": "吴语历史层", "longitude": 120.6, "latitude": 31.3,
        "reading": "", "source": "陆游《老学庵笔记》", "sourceDetail": "今吴人正谓之落苏。",
        "sourceUrl": "https://www.songjiang.gov.cn/sjsz/sjdfls/rnwysjh/files/basic-html/page471.html", "confidence": "高", "recordType": "历史文献",
    },
    {
        "concept": "茄子", "form": "矮瓜", "era": "明清", "place": "广州、东莞",
        "region": "岭南", "dialectGroup": "粤语历史层", "longitude": 113.4, "latitude": 23.1,
        "reading": "", "source": "屈大均《广东新语》卷二十七", "sourceDetail": "茄一名矮瓜，产东莞者特圆，名荷包茄。",
        "sourceUrl": "https://www.shidianguji.com/book/CADAL02086868/chapter/1lb0f1d6flana", "confidence": "高", "recordType": "历史文献",
    },
    {
        "concept": "番薯", "form": "甘薯", "era": "明清", "place": "江、湖、闽中",
        "region": "东南地区", "dialectGroup": "历史植物名", "longitude": 117.5, "latitude": 27.0,
        "reading": "", "source": "徐光启《农政全书》卷二十七", "sourceDetail": "《图经》云：江、湖、闽中出甘薯。",
        "sourceUrl": "https://zh.wikisource.org/zh-hans/%E6%AC%BD%E5%AE%9A%E5%8F%A4%E4%BB%8A%E5%9C%96%E6%9B%B8%E9%9B%86%E6%88%90/%E5%8D%9A%E7%89%A9%E5%BD%99%E7%B7%A8/%E8%8D%89%E6%9C%A8%E5%85%B8/%E7%AC%AC054%E5%8D%B7", "confidence": "高", "recordType": "历史文献",
    },
    {
        "concept": "番薯", "form": "番薯", "era": "明清", "place": "福建",
        "region": "闽地", "dialectGroup": "闽语历史层", "longitude": 118.5, "latitude": 26.0,
        "reading": "", "source": "徐光启《农政全书》卷二十七", "sourceDetail": "记述番薯由海外传入并在福建传播。",
        "sourceUrl": "https://zh.wikisource.org/zh-hans/%E6%AC%BD%E5%AE%9A%E5%8F%A4%E4%BB%8A%E5%9C%96%E6%9B%B8%E9%9B%86%E6%88%90/%E5%8D%9A%E7%89%A9%E5%BD%99%E7%B7%A8/%E8%8D%89%E6%9C%A8%E5%85%B8/%E7%AC%AC054%E5%8D%B7", "confidence": "中高", "recordType": "历史文献",
    },
]


def clean_form(value: str) -> str:
    return "".join(value.split())


def main() -> None:
    with (DATA / "languages.csv").open(encoding="utf-8-sig", newline="") as handle:
        languages = {row["ID"]: row for row in csv.DictReader(handle)}
    with (DATA / "forms_subset.csv").open(encoding="utf-8-sig", newline="") as handle:
        forms = list(csv.DictReader(handle))

    records = list(HISTORICAL_RECORDS)
    for row in forms:
        language = languages[row["Language_ID"]]
        concept = CONCEPTS.get(row["Parameter_ID"])
        if not concept:
            continue
        records.append(
            {
                "concept": concept,
                "form": clean_form(row["Benzi"]),
                "era": "近现代",
                "place": language["ChineseName"],
                "region": language["ChineseName"],
                "dialectGroup": language["DialectGroup"],
                "longitude": float(language["Longitude"]),
                "latitude": float(language["Latitude"]),
                "reading": row["Value"],
                "source": "北京大学《汉语方言词汇》",
                "sourceDetail": "1964年调查材料，CLDF整理版v5.0.1。",
                "sourceUrl": "https://doi.org/10.5281/zenodo.5119295",
                "confidence": "高",
                "recordType": "现代调查",
            }
        )

    payload = {
        "concepts": sorted({record["concept"] for record in records}),
        "eras": ["汉代", "魏晋南北朝", "宋代", "明清", "近现代"],
        "records": records,
    }
    (DATA / "lexicon-records.json").write_text(
        json.dumps(payload, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"Wrote {len(records)} searchable records")


if __name__ == "__main__":
    main()
