const captions: Record<string, string> = {
  "CCGG 2023 · Wuhan": "2023 年 CCGG · 武汉",
  "Celebrating Hanbing’s National Scholarship": "庆祝寒冰获得国家奖学金",
  "Lab Gathering 2024": "2024 年课题组聚会",
  "Prof. Simon Klemperer Visits WHU": "Simon Klemperer 教授访问武汉大学",
  "CGU 2023 · Zhuhai": "2023 年 CGU · 珠海",
  "CGU 2024 · Xiamen": "2024 年 CGU · 厦门",
  "CGU 2025 · Chengdu": "2025 年 CGU · 成都",
  "CGU 2026 · Hangzhou": "2026 年 CGU · 杭州",
  "CGU 2024 · Xiamen — a walk through the city": "2024 年 CGU · 厦门街头漫步",
  "CGU 2024 · Xiamen — group photo": "2024 年 CGU · 厦门合影",
  "CGU 2025 · Chengdu — group photo at Du Fu Thatched Cottage": "2025 年 CGU · 成都杜甫草堂合影",
  "CGU 2026 · Hangzhou — group photo": "2026 年 CGU · 杭州合影",
  "Graduation 2024 — Prof. Li's first cohort of graduate students": "2024 年毕业季 · 李江涛老师与首届毕业研究生",
  "Graduation Gathering 2025": "2025 年毕业聚会",
  "Graduation Gathering 2026": "2026 年毕业聚会",
  "Graduation Gathering 2026 — shared meal, photo 1": "2026 年毕业聚餐（一）",
  "Graduation Gathering 2026 — shared meal, photo 2": "2026 年毕业聚餐（二）",
  "Graduation Gathering 2026 — shared meal, photo 3": "2026 年毕业聚餐（三）",
  "Seismology Field Trip · Dali": "地震学野外实习 · 大理",
  "Seismology Field Trip · Dali — a break by the lake": "大理野外实习 · 湖边小憩",
  "Seismology Field Trip · Dali — lakeside group photo": "大理野外实习 · 湖畔合影",
  "Seismology Field Trip · Dali — shared meal": "大理野外实习 · 聚餐",
  "Seismology Field Trip · Dali — Weishan railway station": "大理野外实习 · 巍山站",
  "Teachers' Day 2025": "2025 年教师节",
  "Teachers' Day 2026": "2026 年教师节",
  "With Our First Graduates 2024": "与 2024 届首批毕业生合影",
  "With Our Graduates 2025": "与 2025 届毕业生合影",
  "With Our Graduates 2026": "与 2026 届毕业生合影",
};

export function galleryCaption(value: string, zh: boolean) {
  if (value === "地震学专委会2026年会合影") {
    return zh ? value : "2026 Annual Meeting of the Seismology Committee · Group photo";
  }
  return zh ? captions[value] ?? value : value;
}
