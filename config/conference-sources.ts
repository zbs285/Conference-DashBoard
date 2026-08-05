import catalogData from "@/data/conference-catalog.json";
import type { ConferenceCatalogEntry, ConferenceSourceConfig } from "@/lib/conference-types";

export const conferenceSources: ConferenceSourceConfig[] = [
  {
    id: "neurips", name: "NeurIPS", fullName: "Conference on Neural Information Processing Systems",
    category: "General AI / Machine Learning", tier: "core",
    currentYearUrl: "https://neurips.cc/Conferences/{year}", futureMeetingsUrl: "https://neurips.cc/Conferences/FutureMeetings",
    officialDomains: ["neurips.cc"], parser: "neurips",
  },
  {
    id: "iclr", name: "ICLR", fullName: "International Conference on Learning Representations",
    category: "General AI / Machine Learning", tier: "core",
    currentYearUrl: "https://iclr.cc/Conferences/{year}", officialDomains: ["iclr.cc"], parser: "iclr",
  },
  {
    id: "icml", name: "ICML", fullName: "International Conference on Machine Learning",
    category: "General AI / Machine Learning", tier: "core",
    currentYearUrl: "https://icml.cc/Conferences/{year}", futureMeetingsUrl: "https://icml.cc/Conferences/FutureMeetings",
    officialDomains: ["icml.cc"], parser: "icml",
  },
  {
    id: "aaai", name: "AAAI", fullName: "AAAI Conference on Artificial Intelligence",
    category: "General AI / Machine Learning", tier: "core",
    currentYearUrl: "https://aaai.org/conference/aaai/aaai-{yearShort}/", officialDomains: ["aaai.org"], parser: "aaai",
  },
  {
    id: "ijcai", name: "IJCAI", fullName: "International Joint Conference on Artificial Intelligence",
    category: "General AI / Machine Learning", tier: "core",
    currentYearUrl: "https://{year}.ijcai.org/", futureMeetingsUrl: "https://www.ijcai.org/",
    officialDomains: ["ijcai.org"], parser: "generic",
  },
  {
    id: "aistats", name: "AISTATS", fullName: "International Conference on Artificial Intelligence and Statistics",
    category: "General AI / Machine Learning", tier: "core",
    currentYearUrl: "https://virtual.aistats.org/Conferences/{year}", officialDomains: ["aistats.org", "virtual.aistats.org"], parser: "generic",
  },
  {
    id: "mlsys", name: "MLSys", fullName: "Conference on Machine Learning and Systems",
    category: "General AI / Machine Learning", tier: "core",
    currentYearUrl: "https://mlsys.org/Conferences/{year}", officialDomains: ["mlsys.org"], parser: "generic",
  },
  {
    id: "acl", name: "ACL", fullName: "Annual Meeting of the Association for Computational Linguistics",
    category: "NLP / LLM", tier: "core",
    currentYearUrl: "https://{year}.aclweb.org/", officialDomains: ["aclweb.org"], parser: "acl",
  },
  {
    id: "emnlp", name: "EMNLP", fullName: "Conference on Empirical Methods in Natural Language Processing",
    category: "NLP / LLM", tier: "core",
    currentYearUrl: "https://{year}.emnlp.org/", officialDomains: ["emnlp.org"], parser: "acl",
  },
  {
    id: "naacl", name: "NAACL", fullName: "North American Chapter of the Association for Computational Linguistics",
    category: "NLP / LLM", tier: "core",
    currentYearUrl: "https://{year}.naacl.org/", officialDomains: ["naacl.org", "aclweb.org"], parser: "acl", activeYears: [],
  },
  {
    id: "eacl", name: "EACL", fullName: "European Chapter of the Association for Computational Linguistics",
    category: "NLP / LLM", tier: "core",
    currentYearUrl: "https://{year}.eacl.org/", officialDomains: ["eacl.org", "aclweb.org"], parser: "acl", activeYears: [2026],
  },
  {
    id: "aacl", name: "AACL", fullName: "Asia-Pacific Chapter of the Association for Computational Linguistics",
    category: "NLP / LLM", tier: "core",
    currentYearUrl: "https://{year}.aacl.org/", officialDomains: ["aacl.org", "aclweb.org"], parser: "acl", activeYears: [],
  },
  {
    id: "colm", name: "COLM", fullName: "Conference on Language Modeling",
    category: "NLP / LLM", tier: "core",
    currentYearUrl: "https://colmweb.org/", officialDomains: ["colmweb.org"], parser: "generic",
  },
  {
    id: "interspeech", name: "Interspeech", fullName: "Conference of the International Speech Communication Association",
    category: "Speech / Audio AI", tier: "core",
    currentYearUrl: "https://interspeech{year}.org/", futureMeetingsUrl: "https://www.isca-speech.org/Interspeech-Conferences",
    officialDomains: ["interspeech2026.org", "isca-speech.org"], parser: "generic",
  },
  {
    id: "icassp", name: "ICASSP", fullName: "IEEE International Conference on Acoustics, Speech and Signal Processing",
    category: "Speech / Audio AI", tier: "core",
    currentYearUrl: "https://{year}.ieeeicassp.org/", officialDomains: ["ieeeicassp.org", "ieee.org"], parser: "ieee",
  },
  {
    id: "cvpr", name: "CVPR", fullName: "IEEE/CVF Conference on Computer Vision and Pattern Recognition",
    category: "Computer Vision / Graphics / Multimedia", tier: "core",
    currentYearUrl: "https://cvpr.thecvf.com/Conferences/{year}", officialDomains: ["thecvf.com", "cvpr.thecvf.com"], parser: "cvpr",
  },
  {
    id: "iccv", name: "ICCV", fullName: "IEEE/CVF International Conference on Computer Vision",
    category: "Computer Vision / Graphics / Multimedia", tier: "core",
    currentYearUrl: "https://iccv.thecvf.com/Conferences/{year}", officialDomains: ["thecvf.com"], parser: "cvpr", activeYears: [],
  },
  {
    id: "eccv", name: "ECCV", fullName: "European Conference on Computer Vision",
    category: "Computer Vision / Graphics / Multimedia", tier: "core",
    currentYearUrl: "https://eccv.ecva.net/Conferences/{year}", officialDomains: ["ecva.net", "eccv.ecva.net"], parser: "cvpr", activeYears: [2026],
  },
  {
    id: "siggraph", name: "SIGGRAPH", fullName: "ACM SIGGRAPH Conference on Computer Graphics and Interactive Techniques",
    category: "Computer Vision / Graphics / Multimedia", tier: "core",
    currentYearUrl: "https://s{year}.siggraph.org/", officialDomains: ["siggraph.org"], parser: "acm",
  },
  {
    id: "siggraph-asia", name: "SIGGRAPH Asia", fullName: "ACM SIGGRAPH Conference and Exhibition on Computer Graphics in Asia",
    category: "Computer Vision / Graphics / Multimedia", tier: "core",
    currentYearUrl: "https://asia.siggraph.org/{year}/", officialDomains: ["siggraph.org"], parser: "acm",
  },
  {
    id: "acm-mm", name: "ACM MM", fullName: "ACM International Conference on Multimedia",
    category: "Computer Vision / Graphics / Multimedia", tier: "core",
    currentYearUrl: "https://{year}.acmmm.org/", officialDomains: ["acmmm.org", "acm.org"], parser: "acm",
  },
  {
    id: "kdd", name: "KDD", fullName: "ACM SIGKDD Conference on Knowledge Discovery and Data Mining",
    category: "Search / Recommendation / Data Mining", tier: "core",
    currentYearUrl: "https://kdd{year}.kdd.org/", officialDomains: ["kdd.org", "acm.org"], parser: "kdd",
  },
  {
    id: "www", name: "The Web Conference", fullName: "ACM Web Conference (WWW)",
    category: "Search / Recommendation / Data Mining", tier: "core",
    currentYearUrl: "https://www{year}.thewebconf.org/", officialDomains: ["thewebconf.org", "acm.org"], parser: "acm",
  },
  {
    id: "sigir", name: "SIGIR", fullName: "ACM SIGIR Conference on Research and Development in Information Retrieval",
    category: "Search / Recommendation / Data Mining", tier: "core",
    currentYearUrl: "https://sigir{year}.org/", officialDomains: ["sigir.org", "acm.org"], parser: "acm",
  },
  {
    id: "wsdm", name: "WSDM", fullName: "ACM International Conference on Web Search and Data Mining",
    category: "Search / Recommendation / Data Mining", tier: "core",
    currentYearUrl: "https://wsdm-conference.org/{year}/", officialDomains: ["wsdm-conference.org", "acm.org"], parser: "acm",
  },
  {
    id: "recsys", name: "RecSys", fullName: "ACM Conference on Recommender Systems",
    category: "Search / Recommendation / Data Mining", tier: "core",
    currentYearUrl: "https://recsys.acm.org/recsys{yearShort}/", officialDomains: ["recsys.acm.org", "acm.org"], parser: "acm",
  },
  {
    id: "cikm", name: "CIKM", fullName: "ACM International Conference on Information and Knowledge Management",
    category: "Search / Recommendation / Data Mining", tier: "core",
    currentYearUrl: "https://www.cikm{year}.org/", officialDomains: ["cikmconference.org", "acm.org"], parser: "acm",
  },
  {
    id: "icra", name: "ICRA", fullName: "IEEE International Conference on Robotics and Automation",
    category: "Robotics / Embodied AI", tier: "core",
    currentYearUrl: "https://{year}.ieee-icra.org/", officialDomains: ["ieee-icra.org", "ieee.org"], parser: "ieee",
  },
  {
    id: "iros", name: "IROS", fullName: "IEEE/RSJ International Conference on Intelligent Robots and Systems",
    category: "Robotics / Embodied AI", tier: "core",
    currentYearUrl: "https://iros-pittsburgh.org/", futureMeetingsUrl: "https://www.ieee-ras.org/conferences-workshops/financially-co-sponsored/iros/",
    officialDomains: ["iros-pittsburgh.org", "ieee-ras.org", "ieee.org"], parser: "ieee",
  },
  {
    id: "rss", name: "RSS", fullName: "Robotics: Science and Systems",
    category: "Robotics / Embodied AI", tier: "core",
    currentYearUrl: "https://roboticsconference.org/", officialDomains: ["roboticsconference.org"], parser: "generic",
  },
  {
    id: "corl", name: "CoRL", fullName: "Conference on Robot Learning",
    category: "Robotics / Embodied AI", tier: "core",
    currentYearUrl: "https://{year}.corl.org/home", officialDomains: ["corl.org"], parser: "generic",
  },
  ...makeCatalogSourceAdditions(),
  ...makeAdditionalSources(),
];

function makeCatalogSourceAdditions(): ConferenceSourceConfig[] {
  return [
    ["sigmod", "SIGMOD", "ACM SIGMOD International Conference on Management of Data", "https://2026.sigmod.org/", ["sigmod.org", "acm.org"], "acm", "Search / Recommendation / Data Mining"],
    ["icde", "ICDE", "IEEE International Conference on Data Engineering", "https://icde2026.github.io/", ["icde2026.github.io", "ieee.org"], "ieee", "Search / Recommendation / Data Mining"],
    ["vldb", "VLDB", "International Conference on Very Large Data Bases", "https://vldb.org/2026/", ["vldb.org"], "generic", "Search / Recommendation / Data Mining"],
    ["vr", "VR", "IEEE Virtual Reality", "https://ieeevr.org/2026/", ["ieeevr.org", "ieee.org"], "ieee", "Computer Vision / Graphics / Multimedia"],
    ["ieee-vis", "IEEE VIS", "IEEE Visualization Conference", "https://ieeevis.org/", ["ieeevis.org", "ieee.org"], "ieee", "Computer Vision / Graphics / Multimedia"],
    ["ecai", "ECAI", "European Conference on Artificial Intelligence", "https://2026.ijcai.org/", ["ijcai.org", "eurai.org"], "generic", "General AI / Machine Learning"],
    ["icaps", "ICAPS", "International Conference on Automated Planning and Scheduling", "https://icaps26.icaps-conference.org/", ["icaps-conference.org"], "generic", "General AI / Machine Learning"],
    ["iccbr", "ICCBR", "International Conference on Case-Based Reasoning", "https://2026.iccbr.org/", ["iccbr.org"], "generic", "General AI / Machine Learning"],
    ["kr", "KR", "International Conference on Principles of Knowledge Representation and Reasoning", "https://kr.org/KR2026/", ["kr.org"], "generic", "General AI / Machine Learning"],
    ["ppsn", "PPSN", "Parallel Problem Solving from Nature", "https://ppsn2026.disi.unitn.it/", ["unitn.it"], "generic", "General AI / Machine Learning"],
  ].map(([id, name, fullName, currentYearUrl, officialDomains, parser, category]) => ({
    id: id as string,
    name: name as string,
    fullName: fullName as string,
    currentYearUrl: currentYearUrl as string,
    officialDomains: officialDomains as string[],
    parser: parser as ConferenceSourceConfig["parser"],
    category: category as ConferenceSourceConfig["category"],
    tier: "core" as const,
  }));
}

function makeAdditionalSources(): ConferenceSourceConfig[] {
  return [
  ["colt", "COLT", "Conference on Learning Theory", "https://learningtheory.org/colt{year}/", ["learningtheory.org"], "generic"],
  ["uai", "UAI", "Conference on Uncertainty in Artificial Intelligence", "https://www.auai.org/uai{year}/", ["auai.org"], "generic"],
  ["coling", "COLING", "International Conference on Computational Linguistics", "https://coling{year}.org/", ["coling.org", "aclweb.org"], "acl"],
  ["wacv", "WACV", "IEEE/CVF Winter Conference on Applications of Computer Vision", "https://wacv.thecvf.com/Conferences/{year}", ["thecvf.com"], "cvpr"],
  ["bmvc", "BMVC", "British Machine Vision Conference", "https://bmvc{year}.org/", ["bmvc.org"], "generic"],
  ["3dv", "3DV", "International Conference on 3D Vision", "https://3dvconf.github.io/{year}/", ["3dvconf.github.io", "ieee.org"], "ieee"],
  ["icdm", "ICDM", "IEEE International Conference on Data Mining", "https://www.cloud-conf.net/icdm{year}/", ["cloud-conf.net", "ieee.org"], "ieee"],
  ["facct", "FAccT", "ACM Conference on Fairness, Accountability, and Transparency", "https://facctconference.org/{year}/", ["facctconference.org", "acm.org"], "acm"],
  ["aies", "AIES", "AAAI/ACM Conference on AI, Ethics, and Society", "https://www.aies-conference.com/{year}/", ["aies-conference.com", "aaai.org", "acm.org"], "aaai"],
  ["acml", "ACML", "Asian Conference on Machine Learning", "https://www.acml-conf.org/{year}/", ["acml-conf.org"], "generic"],
  ["automl", "AutoML", "International Conference on Automated Machine Learning", "https://{year}.automl.cc/", ["automl.cc"], "generic"],
  ["alt", "ALT", "International Conference on Algorithmic Learning Theory", "https://algorithmiclearningtheory.org/alt{year}/", ["algorithmiclearningtheory.org"], "generic"],
  ].map(([id, name, fullName, currentYearUrl, officialDomains, parser]) => ({
  id: id as string,
  name: name as string,
  fullName: fullName as string,
  category: id === "coling" ? "NLP / LLM" : id === "wacv" || id === "bmvc" || id === "3dv" ? "Computer Vision / Graphics / Multimedia" : id === "icdm" ? "Search / Recommendation / Data Mining" : id === "facct" || id === "aies" ? "Other" : "General AI / Machine Learning",
  tier: "additional" as const,
  currentYearUrl: currentYearUrl as string,
  officialDomains: officialDomains as string[],
  parser: parser as ConferenceSourceConfig["parser"],
  }));
}

export function sourceUrlForYear(source: ConferenceSourceConfig, year: number): string {
  return source.currentYearUrl
    .replaceAll("{year}", String(year))
    .replaceAll("{yearShort}", String(year).slice(-2));
}

export function sourcesForYear(year: number): ConferenceSourceConfig[] {
  const catalog = catalogData as ConferenceCatalogEntry[];
  const activeCatalogIds = new Set(
    catalog.filter((entry) => !entry.inactiveYears.includes(year)).map((entry) => entry.id),
  );
  return conferenceSources.filter((source) =>
    activeCatalogIds.has(source.id) && (!source.activeYears || source.activeYears.includes(year)),
  );
}
