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
  // NOTE: keep {year} templates wherever possible so future sync years (2027+)
  // resolve automatically; per-year hardcodes below are only used when a series
  // has no predictable URL pattern and no confirmed site for the new year yet.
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
    currentYearUrl: "https://{year}.naacl.org/", officialDomains: ["naacl.org", "aclweb.org"], parser: "acl",
  },
  {
    id: "eacl", name: "EACL", fullName: "European Chapter of the Association for Computational Linguistics",
    category: "NLP / LLM", tier: "core",
    currentYearUrl: "https://{year}.eacl.org/", officialDomains: ["eacl.org", "aclweb.org"], parser: "acl",
  },
  {
    id: "aacl", name: "AACL", fullName: "Asia-Pacific Chapter of the Association for Computational Linguistics",
    category: "NLP / LLM", tier: "core",
    currentYearUrl: "https://{year}.aacl.org/", officialDomains: ["aacl.org", "aclweb.org"], parser: "acl", activeYears: [],
  },
  {
    id: "colm", name: "COLM", fullName: "Conference on Language Modeling",
    category: "NLP / LLM", tier: "core",
    currentYearUrl: "https://colm.cc/", officialDomains: ["colm.cc", "colmweb.org"], parser: "generic",
  },
  {
    id: "interspeech", name: "Interspeech", fullName: "Conference of the International Speech Communication Association",
    category: "Speech / Audio AI", tier: "core",
    currentYearUrl: "https://interspeech{year}.org/", futureMeetingsUrl: "https://www.isca-speech.org/Interspeech-Conferences",
    officialDomains: ["interspeech2027.org", "interspeech2026.org", "isca-speech.org"], parser: "generic",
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
    currentYearUrl: "https://iccv.thecvf.com/Conferences/{year}", officialDomains: ["thecvf.com"], parser: "cvpr",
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
    currentYearUrl: "https://sigir{year}.org/", officialDomains: ["sigir2027.org", "sigir2026.org", "sigir.org", "acm.org"], parser: "acm",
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
    currentYearUrl: "https://www.cikm{year}.org/", officialDomains: ["cikm2027.org", "cikm2026.org", "cikmconference.org", "acm.org"], parser: "acm",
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
  ...makeAuditedCatalogSources(),
];

function makeCatalogSourceAdditions(): ConferenceSourceConfig[] {
  return [
    ["sigmod", "SIGMOD", "ACM SIGMOD International Conference on Management of Data", "https://{year}.sigmod.org/", ["sigmod.org", "acm.org"], "acm", "Search / Recommendation / Data Mining"],
    ["icde", "ICDE", "IEEE International Conference on Data Engineering", "https://icde{year}.github.io/", ["icde2027.github.io", "icde2026.github.io", "ieee.org"], "ieee", "Search / Recommendation / Data Mining"],
    ["vldb", "VLDB", "International Conference on Very Large Data Bases", "https://vldb.org/{year}/", ["vldb.org"], "generic", "Search / Recommendation / Data Mining"],
    ["vr", "VR", "IEEE Virtual Reality", "https://ieeevr.org/{year}/", ["ieeevr.org", "ieee.org"], "ieee", "Computer Vision / Graphics / Multimedia"],
    ["ieee-vis", "IEEE VIS", "IEEE Visualization Conference", "https://ieeevis.org/", ["ieeevis.org", "ieee.org"], "ieee", "Computer Vision / Graphics / Multimedia"],
    ["ecai", "ECAI", "European Conference on Artificial Intelligence", "https://{year}.ecai.org/", ["ecai.org", "eurai.org", "ijcai.org"], "generic", "General AI / Machine Learning"],
    ["icaps", "ICAPS", "International Conference on Automated Planning and Scheduling", "https://icaps{yearShort}.icaps-conference.org/", ["icaps-conference.org"], "generic", "General AI / Machine Learning"],
    ["iccbr", "ICCBR", "International Conference on Case-Based Reasoning", "https://{year}.iccbr.org/", ["iccbr.org"], "generic", "General AI / Machine Learning"],
    ["kr", "KR", "International Conference on Principles of Knowledge Representation and Reasoning", "https://kr.org/KR{yearShort}/", ["kr.org"], "generic", "General AI / Machine Learning"],
    ["ppsn", "PPSN", "Parallel Problem Solving from Nature", "https://ppsn{year}.disi.unitn.it/", ["unitn.it"], "generic", "General AI / Machine Learning"],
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
  ["coling", "COLING", "International Conference on Computational Linguistics", "https://coling{year}.org/", ["coling2027.org", "coling2025.org", "coling.org", "aclweb.org"], "acl"],
  ["wacv", "WACV", "IEEE/CVF Winter Conference on Applications of Computer Vision", "https://wacv.thecvf.com/Conferences/{year}", ["thecvf.com"], "cvpr"],
  ["bmvc", "BMVC", "British Machine Vision Conference", "https://bmvc{year}.org/", ["bmvc2027.org", "bmvc2026.org", "bmvc.org", "bmva.org"], "generic"],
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

type AuditedSourceSpec = readonly [
  id: string,
  currentYearUrl: string,
  officialDomains: readonly string[],
  parser: ConferenceSourceConfig["parser"],
];

function makeAuditedCatalogSources(): ConferenceSourceConfig[] {
  // Sites verified during official-source audits. URLs use {year}/{yearShort}
  // templates whenever the series has a stable pattern, so later sync years
  // (2027+) resolve automatically. Remaining hardcodes are per-year exceptions.
  const specs: AuditedSourceSpec[] = [
    ["aamas", "https://www.ifaamas.org/previousaamas.html", ["ifaamas.org"], "generic"],
    ["accv", "https://accv{year}.org/", ["accv2026.org"], "generic"],
    ["usenix-atc", "https://atc.sigops.org/{year}/", ["sigops.org", "acm.org"], "acm"],
    ["ase", "https://conf.researchr.org/home/ase-{year}", ["researchr.org", "acm.org"], "acm"],
    ["asplos", "https://www.asplos-conference.org/asplos{year}/", ["asplos-conference.org", "acm.org"], "acm"],
    ["cav", "https://conferences.i-cav.org/{year}/", ["i-cav.org"], "generic"],
    ["ccs", "https://www.sigsac.org/ccs/CCS{year}/", ["sigsac.org", "acm.org"], "acm"],
    ["chi", "https://chi{year}.acm.org/", ["chi2027.acm.org", "chi2026.acm.org", "acm.org"], "acm"],
    ["conll", "https://www.conll.org/{year}", ["conll.org", "aclweb.org"], "acl"],
    ["crypto", "https://www.iacr.org/cryptodb/data/conf.php?venue=crypto&year={year}", ["iacr.org"], "generic"],
    ["cscw", "https://cscw.acm.org/{year}/", ["cscw.acm.org", "acm.org"], "acm"],
    ["dac", "https://dac.com/{year}", ["dac.com", "acm.org", "ieee.org"], "generic"],
    ["dai", "https://www.adai.ai/dai/{year}/", ["adai.ai"], "generic"],
    ["eurocrypt", "https://www.iacr.org/cryptodb/data/conf.php?venue=eurocrypt&year={year}", ["iacr.org"], "generic"],
    ["eurosys", "https://{year}.eurosys.org/", ["eurosys.org", "acm.org"], "acm"],
    ["fast", "https://www.usenix.org/conference/fast{yearShort}", ["usenix.org"], "generic"],
    ["fg", "https://fg{year}.ieee-biometrics.org/", ["ieee-biometrics.org", "ieee.org"], "ieee"],
    ["focs", "https://focs.computer.org/{year}/", ["computer.org", "ieee.org"], "ieee"],
    ["fse", "https://conf.researchr.org/home/fse-{year}", ["researchr.org", "acm.org"], "acm"],
    ["fm", "https://conf.researchr.org/home/fm-{year}", ["researchr.org", "fmeurope.org"], "generic"],
    ["gecco", "https://gecco-{year}.sigevo.org/HomePage", ["sigevo.org", "acm.org"], "acm"],
    ["hpca", "https://{year}.hpca-conf.org/", ["hpca-conf.org", "ieee.org"], "ieee"],
    ["hpdc", "https://hpdc.sci.utah.edu/{year}/", ["utah.edu", "acm.org"], "acm"],
    ["icann", "https://e-nns.org/icann{year}/", ["e-nns.org"], "generic"],
    ["icdar", "https://icdar{year}.org/", ["icdar2027.org", "icdar2026.org", "ieee.org"], "ieee"],
    ["iconip", "https://www.iconip{year}.org/", ["iconip2026.org"], "generic"],
    ["icpr", "https://icpr{year}.org/", ["icpr2026.org", "ieee.org"], "ieee"],
    ["icse", "https://conf.researchr.org/home/icse-{year}", ["researchr.org", "acm.org", "ieee.org"], "acm"],
    ["ictai", "https://ictai.computer.org/{year}/", ["computer.org", "ieee.org"], "ieee"],
    ["ieee-cec", "https://attend.ieee.org/cec-{year}/", ["ieee.org"], "ieee"],
    ["ijcb", "https://ieee-biometrics.org/conferences/flagship/ijcb/", ["ieee-biometrics.org", "ieee.org"], "ieee"],
    ["ijcnn", "https://www.inns.org/ijcnn-home", ["inns.org", "ieee.org"], "ieee"],
    ["infocom", "https://infocom{year}.ieee-infocom.org/", ["ieee-infocom.org", "ieee.org"], "ieee"],
    ["isca", "https://www.iscaconf.org/isca{year}/", ["iscaconf.org", "acm.org", "ieee.org"], "acm"],
    ["issta", "https://conf.researchr.org/home/issta-{year}", ["researchr.org", "acm.org"], "acm"],
    ["ksem", "https://ksem{year}.rosc.org.cn/", ["rosc.org.cn"], "generic"],
    ["lics", "https://lics.siglog.org/lics{yearShort}/", ["siglog.org", "acm.org", "ieee.org"], "acm"],
    ["micro", "https://microarch.org/micro60/", ["microarch.org", "acm.org", "ieee.org"], "acm"],
    ["mobicom", "https://sigmobile.org/mobicom/{year}/", ["sigmobile.org", "acm.org"], "acm"],
    ["ndss", "https://www.ndss-symposium.org/ndss{year}/", ["ndss-symposium.org", "internet-society.org"], "generic"],
    ["nlpcc", "https://tcci.ccf.org.cn/conference/{year}/", ["ccf.org.cn"], "generic"],
    ["nsdi", "https://www.usenix.org/conference/nsdi{yearShort}", ["usenix.org"], "generic"],
    ["oopsla", "https://conf.researchr.org/home/splash-{year}", ["researchr.org", "acm.org"], "acm"],
    ["osdi", "https://www.usenix.org/conference/osdi{yearShort}", ["usenix.org"], "generic"],
    ["pldi", "https://pldi{yearShort}.sigplan.org/", ["sigplan.org", "acm.org"], "acm"],
    ["popl", "https://popl{yearShort}.sigplan.org/", ["sigplan.org", "acm.org"], "acm"],
    ["ppopp", "https://ppopp{yearShort}.sigplan.org/", ["sigplan.org", "acm.org"], "acm"],
    ["pricai", "https://{year}.pricai.org/", ["pricai.org"], "generic"],
    ["rtss", "https://{year}.rtss.org/", ["rtss.org", "ieee.org"], "ieee"],
    ["ieee-sp", "https://sp{year}.ieee-security.org/", ["ieee-security.org", "ieee.org"], "ieee"],
    ["sc", "https://sc{yearShort}.supercomputing.org/", ["supercomputing.org", "acm.org", "ieee.org"], "generic"],
    ["sigcomm", "https://conferences.sigcomm.org/sigcomm/{year}/", ["conferences.sigcomm.org", "sigcomm.org", "acm.org"], "acm"],
    ["soda", "https://www.siam.org/conferences-events/siam-conferences/soda{yearShort}/", ["siam.org"], "generic"],
    ["sosp", "https://sigops.org/s/conferences/sosp/{year}/", ["sigops.org", "acm.org"], "acm"],
    ["stoc", "https://acm-stoc.org/stoc{year}/", ["acm-stoc.org", "acm.org"], "acm"],
    ["ubicomp", "https://www.ubicomp.org/ubicomp-iswc-{year}/", ["ubicomp.org", "acm.org"], "acm"],
    ["uist", "https://uist.acm.org/{year}/", ["uist.acm.org", "acm.org"], "acm"],
    ["usenix-security", "https://www.usenix.org/conference/usenixsecurity{yearShort}", ["usenix.org"], "generic"],
  ];
  const catalog = catalogData as ConferenceCatalogEntry[];
  const byId = new Map(catalog.map((entry) => [entry.id, entry]));
  return specs.flatMap(([id, currentYearUrl, domains, parser]) => {
    const entry = byId.get(id);
    if (!entry) return [];
    return [{
      id,
      name: entry.name,
      fullName: entry.fullName,
      category: entry.category,
      tier: entry.priority === "甲" || entry.priority === "乙" ? "core" : "additional",
      currentYearUrl,
      officialDomains: [...domains],
      parser,
    }];
  });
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
