import { site as english } from "../data/site";
import type { AreaSlug } from "../lib/content";

const navZh: Record<string, string> = {
  "/": "首页", "/people/": "团队成员", "/research/": "研究方向",
  "/publications/": "论文发表", "/lab-life/": "组内动态",
  "/resources/": "学习资源", "/contact/": "联系我们",
};
const roles: Record<string, string> = {
  Faculty: "教师", "PhD Students": "博士研究生", "Master's Students": "硕士研究生",
  Alumni: "历届成员", "Principal Investigator": "课题组负责人",
  "PhD Student": "博士研究生", "Master's Student": "硕士研究生",
  "Former Lab Member": "往届成员", "Associate Professor": "副教授",
  "PhD Student, Stanford University": "斯坦福大学博士研究生",
  "PhD Student, University of Texas at Austin": "得克萨斯大学奥斯汀分校博士研究生",
};

export const areasZh: Record<AreaSlug, string> = {
  "structure-tectonics": "地壳地幔结构与构造",
  "temporal-changes": "地下介质时变与形变",
  "ambient-noise": "背景噪声干涉",
  "gravity-magnetics": "重力与磁法",
  earthquakes: "地震与断层系统",
  "polar-planetary": "极地与行星地球物理",
  "joint-inversion": "层析成像与反演",
  "receiver-functions": "接收函数",
  "machine-learning": "机器学习",
  review: "综述", letter: "短文与评论",
};

const chinese = {
  // The full name and wordmark stay in English in every edition.
  ...english,
  pi: "李江涛",
  institution: "地球与空间科学技术学院",
  university: "武汉大学",
  description: "我们利用地震波探测地球内部结构，研究构造运动、地震活动和地下介质的时变特征。主要方法包括地震层析成像、联合反演、背景噪声干涉和机器学习。",
  address: ["湖北省武汉市武昌区八一路 299 号", "武汉大学于刚宋晓楼", "地球与空间科学技术学院", "邮编 430072"],
  nav: english.nav.map(({ label, href }) => ({ href, label: navZh[href] ?? label })),
};

// Only page routes are prefixed. Both editions share media and downloads.
export function locale(url: URL) {
  const zh = /^\/zh(?:\/|$)/.test(url.pathname);
  const path = url.pathname.replace(/^\/zh(?=\/|$)/, "").replace(/\/?$/, "/");
  const enPath = path === "/404/" ? "/404.html" : path;
  const zhPath = "/zh" + path;
  return {
    zh, path, enPath, zhPath,
    lang: zh ? "zh-CN" : "en",
    site: zh ? chinese : english,
    t: (en: string, cn: string) => zh ? cn : en,
    link: (href: string) => zh ? "/zh" + href : href,
    roleLabel: (value: string) => zh ? roles[value] ?? value : value,
  };
}
