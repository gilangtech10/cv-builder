import type { Resume, Section, SectionKind } from "./types";

function section<K extends SectionKind>(
  kind: K,
  title: string,
  items: Extract<Section, { kind: K }>["items"]
): Extract<Section, { kind: K }> {
  // The correlation between `kind` and `items` is guaranteed by the caller.
  return { id: crypto.randomUUID(), kind, title, visible: true, items } as Extract<
    Section,
    { kind: K }
  >;
}

/** A demo resume so users can explore the app without typing anything. */
export function sampleResume(): Resume {
  const experience = section("experience", "Work Experience", [
    {
      id: crypto.randomUUID(),
      role: "Senior Frontend Engineer",
      company: "Nusantara Tech",
      location: "Jakarta, Indonesia",
      startDate: "Mar 2022",
      endDate: "",
      current: true,
      bullets: [
        "Led the migration of the customer dashboard from Angular to React, cutting bundle size by 38% and improving Lighthouse performance from 62 to 94.",
        "Built a design system of 45+ reusable components with TypeScript and Storybook, adopted by 4 product teams.",
        "Mentored 3 junior engineers and introduced weekly code review sessions, reducing production bugs by 25%.",
      ],
    },
    {
      id: crypto.randomUUID(),
      role: "Frontend Engineer",
      company: "PixelWorks Studio",
      location: "Bandung, Indonesia",
      startDate: "Jul 2019",
      endDate: "Feb 2022",
      current: false,
      bullets: [
        "Developed e-commerce storefronts for 12 clients using Next.js and Shopify, averaging 20% uplift in conversion rate.",
        "Implemented automated accessibility testing with axe-core, raising WCAG 2.1 AA compliance across all projects.",
        "Optimized CI pipelines with GitHub Actions, reducing deploy time from 18 to 6 minutes.",
      ],
    },
  ]);

  const education = section("education", "Education", [
    {
      id: crypto.randomUUID(),
      degree: "B.Sc. in Computer Science",
      school: "Institut Teknologi Bandung",
      location: "Bandung, Indonesia",
      startDate: "2015",
      endDate: "2019",
      detail: "GPA 3.7/4.0 — Thesis: real-time collaborative editing algorithms",
    },
  ]);

  const skills = section("skills", "Skills", [
    {
      id: crypto.randomUUID(),
      name: "Languages",
      skills: ["TypeScript", "JavaScript", "HTML5", "CSS3", "SQL"],
    },
    {
      id: crypto.randomUUID(),
      name: "Frameworks & Tools",
      skills: [
        "React",
        "Next.js",
        "Tailwind CSS",
        "Node.js",
        "Jest",
        "Playwright",
        "Figma",
        "Git",
      ],
    },
  ]);

  const projects = section("projects", "Projects", [
    {
      id: crypto.randomUUID(),
      name: "OpenKlas",
      link: "github.com/example/openklas",
      date: "2023",
      description:
        "Open-source LMS used by 40+ local schools, built with Next.js and Supabase.",
      highlights: ["Designed offline-first sync engine handling 10k+ students."],
    },
  ]);

  const certifications = section("certifications", "Certifications", [
    {
      id: crypto.randomUUID(),
      name: "AWS Certified Cloud Practitioner",
      issuer: "Amazon Web Services",
      date: "2023",
    },
  ]);

  const languages = section("languages", "Languages", [
    { id: crypto.randomUUID(), name: "Indonesian", level: "Native" },
    { id: crypto.randomUUID(), name: "English", level: "Professional (C1)" },
  ]);

  return {
    schemaVersion: 1,
    id: crypto.randomUUID(),
    name: "Sample CV — Frontend Engineer",
    targetRole: "Senior Frontend Engineer",
    basics: {
      fullName: "Andi Pratama",
      headline: "Senior Frontend Engineer",
      email: "andi.pratama@email.com",
      phone: "+62 812-3456-7890",
      location: "Jakarta, Indonesia",
      website: "andipratama.dev",
      linkedin: "linkedin.com/in/andipratama",
      github: "github.com/andipratama",
      summary:
        "Frontend engineer with 6+ years of experience building performant web applications in React and TypeScript. Led design-system and platform-migration initiatives across product teams, with a strong focus on accessibility, testing, and developer experience.",
    },
    sections: [experience, education, skills, projects, certifications, languages],
    settings: { template: "modern", accentColor: "#2563eb", fontScale: 1 },
    jobDescription: "",
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function sampleMaster(): Resume {
  const master = sampleResume();
  master.id = "master";
  master.name = "Master Career Profile";
  master.targetRole = "";
  master.jobDescription = "";
  return master;
}
