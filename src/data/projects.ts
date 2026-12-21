import type images from "./images.generated.json";

export type ImageName = keyof typeof images;
export type Screenshot = { image: ImageName; alt: string; caption: string };

export type Project = {
  slug: string;
  name: string;
  /** Longer title for the project page. */
  title?: string;
  role: string;
  company?: string;
  period?: string;
  pitch: string;
  /** One line of evidence shown on the home page card. */
  proof: string;
  /** Leave empty for internal systems. */
  links: { label: string; href: string }[];
  internal?: boolean;
  /** Shows the "rebuilt with sample data" note beside the screenshots. */
  sampleData?: boolean;
  stack: string[];
  cover: { image: ImageName; alt: string };
  /** A small working version on the home page, in place of the cover. */
  demo?: "till" | "replay" | "compose" | "board";
  problem: string;
  built: { title: string; text: string }[];
  /** Leave out when there is no measured result. Never invent one. */
  results?: { value: string; label: string }[];
  gallery: Screenshot[];
};

export const projects: Project[] = [
  {
    slug: "rawtape",
    name: "Rawtape",
    role: "Founder and Lead Engineer",
    period: "Aug 2026 to present",
    pitch: "A live charting platform that shows order flow and liquidations for crypto futures traders.",
    proof: "Empty repository to public beta in three months, built on my own.",
    links: [
      { label: "rawtape.io", href: "https://rawtape.io" },
      { label: "Open the charting app", href: "https://chart.rawtape.io" },
    ],
    stack: ["Next.js", "TypeScript", "React", "Docker", "Caddy", "Cloudflare"],
    cover: {
      image: "rawtape-cover",
      alt: "Rawtape cover: the logo and the line Order flow and liquidation charts for crypto futures traders, beside a dark price chart",
    },
    demo: "replay",
    problem:
      "A normal price chart shows where the market went, but not the orders and liquidations behind the move. I wanted crypto futures traders to see both on one live chart.",
    built: [
      {
        title: "The charting app",
        text: "chart.rawtape.io has 40 indicators, including order flow tools such as footprint, volume profile, liquidity walls, a liquidation heatmap and whale orders. Each account keeps its own saved layouts.",
      },
      {
        title: "Paper trading",
        text: "Traders can practise without real money. The paper account follows each exchange's margin and fee rules.",
      },
      {
        title: "Market replay",
        text: "A replay mode plays back recorded market history, so a trader can study a past move as it happened.",
      },
      {
        title: "The marketing website",
        text: "rawtape.io is built with Next.js, with search optimisation and weekly reports on large orders.",
      },
      {
        title: "Everything around the code",
        text: "I also handled the product scope, the design, the launch and the feedback loop with early users.",
      },
    ],
    results: [
      { value: "3 months", label: "from an empty repository to a public beta" },
      { value: "40", label: "indicators in the charting app" },
      { value: "1", label: "person on product, design, engineering and launch" },
    ],
    gallery: [
      {
        image: "rawtape-chart",
        alt: "Rawtape chart of ETHUSDT on five-minute candles, with large buys and sells labelled in dollars and liquidity walls drawn as horizontal bands",
        caption: "The main chart, with large orders and liquidity walls drawn over price.",
      },
      {
        image: "rawtape-indicators",
        alt: "Rawtape indicator picker listing order flow tools such as Delta, CVD, Liq Heatmap, Volume Profile and Walls, each with a preview and a switch",
        caption: "The indicator picker, open on the order flow group.",
      },
      {
        image: "rawtape-widgets",
        alt: "Rawtape chart with a side panel showing an order block scanner and a live order book heatmap",
        caption: "Side widgets: an order block scanner and the live order book.",
      },
    ],
  },
  {
    slug: "kataria-pos",
    name: "Kataria POS",
    title: "Kataria POS: counter app and admin panel",
    role: "Lead Software Engineer",
    company: "Kataria Associates (Punjab Cash & Carry)",
    period: "Sep 2026 to present",
    pitch: "A new point-of-sale system for a supermarket chain with 30+ branches and 200+ counters.",
    proof: "Load-tested with 200 simulated counters: 99% of requests finished within 100 ms, with no missing sales.",
    links: [],
    internal: true,
    sampleData: true,
    stack: ["C#", ".NET 10", "WPF", "ASP.NET Core", "SQL Server", "React", "TypeScript", "Kubernetes", "Docker"],
    cover: {
      image: "pos-cover",
      alt: "Kataria POS cover: Point of sale for a supermarket chain, above the Windows counter app and the web admin panel",
    },
    demo: "till",
    problem:
      "A supermarket counter cannot stop selling because the internet is down. Head office also needs every sale from every branch to arrive once, and only once. The new system had to do both, and bring years of data across from the old one.",
    built: [
      {
        title: "Four parts, one system",
        text: "A Windows counter app that keeps selling when the internet is down, a cloud API, background services, and a web admin panel of about 30 pages.",
      },
      {
        title: "Sync that never doubles a sale",
        text: "Sales are saved in an encrypted local database and sent with a unique key, so retries never create duplicates. Sending the same sale 20 times at once stored one record. Shutting the app down mid-sale lost nothing.",
      },
      {
        title: "Data migration",
        text: "I moved seven years of one branch's data from the old system: 394,000 bills, over a million line items and 65,000 products. Thirteen automated checks confirmed that the bill totals matched exactly.",
      },
      {
        title: "Hosting and tests",
        text: "It runs on Kubernetes (k3s) and Docker, with about 500 xUnit tests plus Vitest and Playwright tests.",
      },
    ],
    results: [
      { value: "18 ms", label: "or less for half of all requests, with 200 simulated counters at peak rate" },
      { value: "100 ms", label: "or less for 99% of requests, at about 7 sales a second" },
      { value: "0", label: "missing sales in the load test" },
      { value: "About 7 min", label: "to move seven years of one branch's data" },
    ],
    gallery: [
      {
        image: "pos-counter",
        alt: "Kataria POS counter screen with eight scanned items, the subtotal, payment and change in large figures, and shortcut keys along the bottom and right",
        caption: "The counter app. Every action has a keyboard shortcut.",
      },
      {
        image: "pos-overview",
        alt: "Kataria POS admin overview with total sales for the day, a table ranking six branches, a sales chart and a live feed of sales",
        caption: "The admin overview: sales by branch, updating live.",
      },
    ],
  },
  {
    slug: "abev",
    name: "abev.ai",
    role: "Project Lead",
    company: "Inteliwaretech",
    period: "Nov 2022 to Aug 2026",
    pitch: "A social media management product for agencies and teams, with AI built in.",
    proof: "I led development for almost four years, with more than 2,300 commits.",
    links: [{ label: "abev.ai", href: "https://abev.ai" }],
    sampleData: true,
    stack: ["NestJS", "React", "PostgreSQL", "Socket.IO", "Stripe", "OpenAI API", "ELK Stack"],
    cover: {
      image: "abev-cover",
      alt: "abev cover: Social media management for agencies and teams, above the post board and the page analytics screen",
    },
    demo: "compose",
    problem:
      "Agencies and teams run many pages on many networks, each with its own tools. abev.ai lets them plan, write, publish and measure posts in one place.",
    built: [
      {
        title: "Publishing for six networks",
        text: "Post creation, scheduling, publishing and analytics for Facebook, Instagram, LinkedIn, TikTok, Pinterest and Threads.",
      },
      { title: "A shared inbox", text: "Comments and direct messages arrive in one inbox that the whole team can work from." },
      {
        title: "Billing and permissions",
        text: "Subscription billing with Stripe, and role-based permissions for each team.",
      },
      {
        title: "AI features",
        text: "AI caption writing with the OpenAI API, and an MCP server so AI assistants can work with the product.",
      },
      { title: "Central logging", text: "Logs from the whole product go to one place, using the ELK stack." },
    ],
    results: [
      { value: "Almost 4 years", label: "leading development" },
      { value: "2,300+", label: "commits" },
      { value: "6", label: "social networks supported" },
    ],
    gallery: [
      {
        image: "abev-board",
        alt: "abev post board with columns for Draft, Assigned for Review, Approved, Rework and Scheduled, filled with sample bakery posts",
        caption: "The post board, from first draft to scheduled.",
      },
      {
        image: "abev-analytics",
        alt: "abev page analysis for a sample bakery page, with tiles for views, profile visits, follows, reactions and post clicks",
        caption: "Page analytics for one connected account.",
      },
    ],
  },
  {
    slug: "kataria-crm",
    name: "Kataria CRM",
    role: "Lead Software Engineer",
    company: "Kataria Associates",
    period: "Sep 2026 to present",
    pitch: "The task and project manager used across the company.",
    proof: "Projects, boards, time tracking and work reports by email, in one place.",
    links: [],
    internal: true,
    sampleData: true,
    stack: ["React 19", "Vite", "Tailwind CSS", "NestJS", "Sequelize", "PostgreSQL"],
    cover: {
      image: "crm-cover",
      alt: "Kataria CRM cover: Every project, one clear picture, above the ticket board and the department dashboard",
    },
    demo: "board",
    problem:
      "Work in a company this size is spread across departments and projects. Kataria CRM gives everyone one place to see what is open, who has it and what was finished.",
    built: [
      { title: "Projects and tickets", text: "Every project has a board view and a list view of its tickets." },
      { title: "Time tracking", text: "People track their time on the ticket they are working on." },
      {
        title: "Notifications and reports",
        text: "The system sends notifications, plus weekly and monthly work reports by email.",
      },
      {
        title: "Access by permission",
        text: "Access is set by permissions rather than fixed roles.",
      },
    ],
    gallery: [
      {
        image: "crm-board",
        alt: "Kataria CRM board for a sample Mobile Ordering project, with tickets in Backlog, Draft, Open, In Progress and Done columns",
        caption: "A project board.",
      },
      {
        image: "crm-dashboard",
        alt: "Kataria CRM dashboard for a sample IT department, with tickets finished, in progress and not started, split by project",
        caption: "The department dashboard for one week.",
      },
    ],
  },
  {
    slug: "inteliwaretech",
    name: "Inteliwaretech website",
    role: "Project Lead",
    company: "Inteliwaretech",
    pitch: "The company website for Inteliwaretech, a software house in Islamabad.",
    proof: "Services, portfolio work, blog posts and contact details, built with Next.js.",
    links: [{ label: "inteliwaretech.com", href: "https://inteliwaretech.com" }],
    stack: ["Next.js", "React", "TypeScript"],
    cover: {
      image: "inteliwaretech-cover",
      alt: "Inteliwaretech cover: Web, mobile and AI products for growing businesses, on white with blue circles",
    },
    problem:
      "A software house needs a site that shows what it does, what it has built and how to get in touch.",
    built: [
      { title: "Services", text: "Pages that present what the company offers." },
      { title: "Portfolio", text: "The company's work, including abev.ai." },
      { title: "Blog and contact", text: "Blog posts, and contact details for new clients." },
    ],
    gallery: [
      {
        image: "inteliwaretech-home",
        alt: "Inteliwaretech home page with the heading Mobile App Development, two buttons and a laptop on a blue background",
        caption: "The home page.",
      },
      {
        image: "inteliwaretech-portfolio",
        alt: "Inteliwaretech portfolio page with the heading Our Work above a collage of mobile app screens",
        caption: "The portfolio page.",
      },
    ],
  },
];
