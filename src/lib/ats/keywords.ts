/**
 * Keyword extraction from job descriptions.
 * Combines three signals: a curated skill dictionary (weighted highest),
 * frequent bigrams, and frequent unigrams — minus stopwords.
 */

export interface Keyword {
  term: string;
  weight: number;
  source: "skill" | "bigram" | "unigram";
}

const STOPWORDS = new Set(
  `a an and are as at be been being but by can could did do does doing done for from had has have having he her here hers him his how i if in into is it its just like me more most my no nor not of on or our ours out over own she should so some such than that the their theirs them then there these they this those through to too under until up very was we were what when where which while who whom why will with would you your yours able about above across after against all also among any because before below between both during each either else ever every few first get given however least less made make many may might must need needs often once other others per rather same since still take taken well within without work working works role roles job jobs company companies team teams experience experiences years year strong excellent good great plus etc using use used ensure ensuring help helping helps new across based including include includes require required requires requirement responsibilities responsibility looking join must nice familiar proficiency proficient`
    .split(/\s+/)
);

/** Curated skill/technology dictionary — matched as phrases in the JD. */
const SKILL_DICTIONARY = [
  "typescript", "javascript", "node.js", "nodejs", "react", "react native", "next.js", "nextjs",
  "vue.js", "vue", "angular", "svelte", "tailwind css", "tailwind", "css", "scss", "html",
  "python", "java", "kotlin", "swift", "go", "golang", "rust", "php", "ruby", "c++", "c#",
  ".net", "spring boot", "django", "flask", "fastapi", "laravel", "rails", "express",
  "graphql", "rest api", "grpc", "microservices", "docker", "kubernetes", "terraform",
  "aws", "azure", "google cloud", "gcp", "ci/cd", "devops", "github actions", "jenkins",
  "postgresql", "mysql", "mongodb", "redis", "elasticsearch", "kafka", "rabbitmq",
  "machine learning", "deep learning", "nlp", "computer vision", "pytorch", "tensorflow",
  "pandas", "numpy", "scikit-learn", "data analysis", "data engineering", "etl",
  "figma", "ui/ux", "user experience", "design system", "accessibility", "wcag",
  "agile", "scrum", "kanban", "jira", "tdd", "unit testing", "e2e testing", "jest",
  "cypress", "playwright", "storybook", "webpack", "vite", "git", "linux", "bash",
  "excel", "power bi", "tableau", "sql", "nosql", "firebase", "supabase", "selenium",
  "accounting", "financial modeling", "budgeting", "forecasting", "audit", "tax",
  "digital marketing", "seo", "sem", "content marketing", "copywriting", "crm",
  "salesforce", "hubspot", "google analytics", "a/b testing", "canva", "photoshop",
  "customer success", "customer service", "stakeholder management", "product management",
  "project management", "product roadmap", "user research", "wireframing", "prototyping",
  "leadership", "communication", "collaboration", "problem solving", "mentoring",
  "public speaking", "negotiation", "time management", "critical thinking",
];

function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9+#./&\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function extractKeywords(jobDescription: string, limit = 25): Keyword[] {
  const jd = normalize(jobDescription);
  if (!jd) return [];
  const words = jd.split(" ").filter((w) => w.length >= 2 && !STOPWORDS.has(w));

  const found = new Map<string, Keyword>();

  // 1. Skill dictionary — strongest signal.
  for (const skill of SKILL_DICTIONARY) {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const re = new RegExp(`(^|\\s)${escaped}(\\s|$)`);
    if (re.test(jd)) {
      found.set(skill, { term: skill, weight: 3, source: "skill" });
    }
  }

  // 2. Frequent bigrams.
  const bigrams = new Map<string, number>();
  for (let i = 0; i < words.length - 1; i++) {
    const bg = `${words[i]} ${words[i + 1]}`;
    bigrams.set(bg, (bigrams.get(bg) ?? 0) + 1);
  }
  for (const [bg, count] of bigrams) {
    if (count >= 2 && !found.has(bg)) {
      found.set(bg, { term: bg, weight: 2, source: "bigram" });
    }
  }

  // 3. Frequent unigrams.
  const unigrams = new Map<string, number>();
  for (const w of words) unigrams.set(w, (unigrams.get(w) ?? 0) + 1);
  const topUnigrams = [...unigrams.entries()]
    .filter(([w]) => w.length >= 3 && !found.has(w))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15);
  for (const [w] of topUnigrams) {
    // skip unigrams fully contained in an already-found multiword term
    const contained = [...found.keys()].some(
      (k) => k.includes(" ") && k.split(" ").includes(w)
    );
    if (!contained) found.set(w, { term: w, weight: 1, source: "unigram" });
  }

  return [...found.values()]
    .sort((a, b) => b.weight - a.weight || a.term.localeCompare(b.term))
    .slice(0, limit);
}
