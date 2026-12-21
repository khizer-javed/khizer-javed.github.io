export const profile = {
  name: "Khizer Javed Iqbal",
  initials: "KJ",
  headline: "Full Stack Engineer, Tech Lead and Founder of Rawtape",
  intro:
    "I have built web platforms for more than six years, with React, Next.js, Node.js, PostgreSQL and now .NET. I usually take them from database design to support after launch.",
  /** Used for the search result description. */
  summary:
    "I have more than six years of experience building web platforms in React, Next.js, TypeScript, Node.js and PostgreSQL, and more recently C# and .NET. I usually take a project from database design and APIs through to deployment, testing and support after launch.",
  location: "Islamabad, Pakistan",
  currently: "building Kataria POS and Rawtape",
  contact: "Email is the best way to reach me. You can also find me on LinkedIn and GitHub.",
  email: "khizerjaved25@gmail.com",
  linkedin: "https://www.linkedin.com/in/khizer-javed-iqbal-04411a188",
  github: "https://github.com/khizer-javed",
  rawtape: "https://rawtape.io",
  cvFile: "Khizer-Javed-Iqbal-CV.pdf",
  languages: "English (professional), Urdu (native)",
  about: [
    "I am a full stack engineer based in Islamabad. For almost four years I led development of abev.ai, a social media management product covering six social networks.",
    "I am now building a new point-of-sale system for a supermarket chain with more than 30 branches and 200 counters. I also run Rawtape, a live market-data product I started.",
    "I usually handle the whole job: the database, the APIs, the screens people use, the release, and the support that comes after it.",
    "When I lead a project, I plan and scope the work, keep everyone involved informed, and review the code. Because I also build, I can judge estimates and risks from the inside.",
  ],
  education: {
    degree: "BS Computer Science",
    school: "International Islamic University, Islamabad",
    period: "Sep 2015 to Sep 2019",
  },
};

export type Job = {
  role: string;
  company: string;
  period: string;
  location?: string;
  summary: string;
  logo: string;
};

export const experience: Job[] = [
  {
    role: "Lead Software Engineer",
    company: "Kataria Associates (Punjab Cash & Carry)",
    period: "Sep 2026 to present",
    location: "Pakistan",
    summary: "I lead the build of Kataria POS and Kataria CRM.",
    logo: "kataria",
  },
  {
    role: "Founder and Lead Engineer",
    company: "Rawtape",
    period: "Aug 2026 to present",
    summary: "A live charting platform for crypto futures traders that I started and built on my own.",
    logo: "rawtape-logo",
  },
  {
    role: "Project Lead",
    company: "Inteliwaretech",
    period: "Nov 2022 to Aug 2026",
    location: "Islamabad",
    summary:
      "I led delivery of the company's products and client projects: planning, code review, releases and support after launch. The work covered abev.ai, the PCC Price Compare Engine and client projects.",
    logo: "inteliwaretech",
  },
  {
    role: "Full Stack Developer",
    company: "CodeX Squared",
    period: "Mar 2021 to Oct 2022",
    location: "Islamabad",
    summary: "I worked on cargo and grains management systems.",
    logo: "codex",
  },
  {
    role: "Senior Frontend Developer",
    company: "Bellmedex Pakistan",
    period: "Feb 2020 to Feb 2021",
    summary: "I built the front end of a medical billing web application in React.",
    logo: "bellmedex",
  },
];

export const skills: { group: string; items: string[] }[] = [
  { group: "Languages", items: ["TypeScript", "JavaScript", "C#", "SQL", "Python"] },
  {
    group: "Frontend",
    items: ["React", "Next.js", "Vite", "Redux Toolkit", "TanStack Query", "Tailwind CSS", "Ant Design", "WPF (MVVM)"],
  },
  {
    group: "Backend",
    items: [
      "Node.js", "NestJS", "ASP.NET Core", ".NET", "Entity Framework Core", "Sequelize", "Prisma", "REST APIs",
      "WebSockets", "Socket.IO", "SignalR",
    ],
  },
  {
    group: "Databases and search",
    items: ["PostgreSQL", "Microsoft SQL Server", "SQLite", "Redis", "Typesense", "pgvector"],
  },
  {
    group: "DevOps and cloud",
    items: ["Docker", "Docker Compose", "Kubernetes (k3s)", "Caddy", "Cloudflare", "AWS S3", "Vercel", "ELK Stack"],
  },
  { group: "Testing", items: ["xUnit", "Testcontainers", "Vitest", "Jest", "Playwright"] },
  {
    group: "Integrations",
    items: [
      "Stripe", "Meta Graph API (Facebook, Instagram, Threads)", "LinkedIn API", "TikTok API", "Pinterest API",
      "OpenAI API", "Model Context Protocol (MCP)",
    ],
  },
  {
    group: "Practices",
    items: [
      "System design", "Offline data sync", "Data migration", "Role-based access control", "Code review",
      "Technical leadership", "Agile delivery",
    ],
  },
];

export const moreWork: { title: string; context: string; text: string; stack?: string[] }[] = [
  {
    title: "PCC Price Compare Engine",
    context: "Inteliwaretech, for Punjab Cash & Carry",
    text: "Tracks prices at 17 competing retailers (164,000 products) and shows buyers, item by item, where they are cheaper or more expensive.",
    stack: ["Python", "NestJS", "Prisma", "Typesense", "Redis", "Next.js"],
  },
  {
    title: "Client and in-house delivery",
    context: "Inteliwaretech",
    text: "I also led delivery of Marasim and Service Pro (booking marketplace), Cellar (jobs, complaints and registrations), PCC Admin Dashboard (delivery, fleet and orders), RoadAngel (insurance and workshop cases), a real estate marketplace, and websites for abev.ai, Inteliwaretech and Power Providers.",
  },
  {
    title: "Cargo and Grains Management Systems",
    context: "CodeX Squared",
    text: "Two management systems, one for cargo and one for grains.",
    stack: ["React", "Node.js", "NestJS", "PostgreSQL", "Redis"],
  },
  {
    title: "Medical billing web application",
    context: "Bellmedex",
    text: "The front end of a medical billing product.",
    stack: ["React", "JavaScript"],
  },
];
