export const NAV = {
  product: {
    label: "Product",
    items: [
      { title: "How it works", href: "#how-it-works", desc: "From raw data to audit-ready reports" },
      { title: "Emissions Calculator", href: "#platform", desc: "Scope 1, 2 & 3, done accurately" },
      { title: "AI-Powered Insights", href: "#platform", desc: "Actionable recommendations" },
      { title: "Professional Reports", href: "#platform", desc: "Investors & stakeholders ready" },
    ],
  },
  solutions: {
    label: "Solutions",
    items: [
      { title: "By industry", href: "#industries", desc: "Built for Egyptian businesses" },
      { title: "Egyptian regulations", href: "#compliance", desc: "Local compliance support" },
      { title: "Pricing", href: "#pricing", desc: "Plans for every stage" },
    ],
  },
  resources: {
    label: "Resources",
    items: [
      { title: "FAQ", href: "#faq", desc: "Common questions, answered" },
      { title: "Early access", href: "#cta", desc: "Get Carbona for your company" },
    ],
  },
} as const;

export const HERO_CHIPS = [
  {
    icon: "settings",
    title: "Accurate Calculations",
    desc: "Scope 1, 2 & 3",
  },
  {
    icon: "cpu",
    title: "AI-Powered Insights",
    desc: "Actionable recommendations",
  },
  {
    icon: "file-check",
    title: "Egyptian Regulations",
    desc: "Local compliance support",
  },
  {
    icon: "chart",
    title: "Professional Reports",
    desc: "Investors & stakeholders ready",
  },
] as const;

export const SECTORS = [
  "Manufacturing",
  "Energy & Utilities",
  "Agriculture & Food",
  "Transport & Logistics",
  "Cement & Building Materials",
  "Textiles & Apparel",
  "Chemicals & Fertilizers",
  "Retail & Consumer Goods",
] as const;

export const STEPS = [
  {
    num: "01",
    key: "Collect",
    title: "Bring your data together",
    desc: "Gather the records your operations already produce — energy bills, fuel usage, materials, freight — in one guided workspace.",
    mock: "collect",
  },
  {
    num: "02",
    key: "Calculate",
    title: "Measure Scope 1, 2 & 3",
    desc: "Emissions are calculated across all three scopes using recognized greenhouse-gas accounting methods, so the numbers stand up to review.",
    mock: "calc",
  },
  {
    num: "03",
    key: "Analyze",
    title: "Let AI find the signal",
    desc: "Carbona pinpoints where emissions concentrate in your operations and turns the data into actionable recommendations.",
    mock: "insight",
  },
  {
    num: "04",
    key: "Report",
    title: "Share results with confidence",
    desc: "Generate professional reports for investors, stakeholders and Egyptian regulators — clear methodology, audit-ready format.",
    mock: "report",
  },
] as const;

export const PILLARS = [
  {
    id: "calculations",
    icon: "settings",
    tag: "Scope 1 · 2 · 3",
    title: "Accurate Calculations",
    desc: "A structured workspace for every emission source, with recognized methods and transparent factors behind each number.",
    mock: "calc",
    wide: true,
  },
  {
    id: "insights",
    icon: "cpu",
    tag: "AI analysis",
    title: "AI-Powered Insights",
    desc: "Actionable recommendations that show where to reduce first — and what each change means for your footprint.",
    mock: "insight",
    wide: false,
  },
  {
    id: "regulations",
    icon: "file-check",
    tag: "Local compliance",
    title: "Egyptian Regulations",
    desc: "Local compliance support keeps reporting aligned with Egyptian requirements from day one.",
    mock: "compliance",
    wide: false,
  },
  {
    id: "reports",
    icon: "chart",
    tag: "Stakeholder-ready",
    title: "Professional Reports",
    desc: "Investors & stakeholders ready — export polished reports with methodology and results, not spreadsheets.",
    mock: "report",
    wide: true,
  },
] as const;

export const COMPLIANCE_POINTS = [
  {
    title: "Local compliance support",
    desc: "Reporting structure aligned with Egyptian regulatory expectations — not a generic foreign template.",
  },
  {
    title: "Transparent methodology",
    desc: "Every figure can be traced back to its activity data and emission factor, so reviews go smoothly.",
  },
  {
    title: "Investors & stakeholders ready",
    desc: "Professional reports your board, banks and partners can read and trust.",
  },
] as const;

export const INDUSTRIES = [
  {
    name: "Manufacturing",
    desc: "Factory energy, process emissions and materials across Scope 1, 2 & 3.",
  },
  {
    name: "Energy & Utilities",
    desc: "Fuel combustion, purchased power and grid factors handled precisely.",
  },
  {
    name: "Agriculture & Food",
    desc: "From farm operations to processing and distribution footprints.",
  },
  {
    name: "Transport & Logistics",
    desc: "Fleet fuel, freight movement and third-party haulage in one view.",
  },
  {
    name: "Retail & Consumer Goods",
    desc: "Purchased goods, packaging and store operations, measured together.",
  },
] as const;

export const PRICING = [
  {
    name: "Starter",
    for: "For teams getting started with carbon accounting",
    price: "Free",
    note: "Start measuring today",
    features: [
      "1 facility",
      "Scope 1 & 2 calculations",
      "Emissions dashboard",
      "Summary export",
    ],
    cta: "Start free",
    featured: false,
  },
  {
    name: "Business",
    for: "For companies measuring across their operations",
    price: "Get a quote",
    note: "Tailored to your footprint",
    features: [
      "Scope 1, 2 & 3 calculations",
      "AI-powered insights",
      "Egyptian regulations support",
      "Professional reports",
    ],
    cta: "Request access",
    featured: true,
  },
  {
    name: "Enterprise",
    for: "For groups with multiple entities and sites",
    price: "Get in touch",
    note: "We scope it together",
    features: [
      "Everything in Business",
      "Multi-entity consolidation",
      "Onboarding & data migration help",
      "Dedicated support",
    ],
    cta: "Contact us",
    featured: false,
  },
] as const;

export const FAQ = [
  {
    q: "What is carbon accounting?",
    a: "Carbon accounting is the practice of measuring the greenhouse-gas emissions a company produces — directly through its operations and indirectly through purchased energy and its value chain — so it can manage and reduce them.",
  },
  {
    q: "What are Scope 1, 2 and 3?",
    a: "Scope 1 covers emissions you create directly, like fuel burned in your own equipment. Scope 2 covers purchased energy, such as electricity. Scope 3 covers the rest of your value chain — suppliers, logistics, and how your products are used.",
  },
  {
    q: "How does Carbona calculate my footprint?",
    a: "You enter the activity data your company already produces — energy bills, fuel usage, freight, purchases. Carbona applies recognized greenhouse-gas accounting methods and emission factors, and shows the methodology behind every number.",
  },
  {
    q: "Do I need a sustainability expert on my team?",
    a: "No. Carbona guides you through the workflow step by step, and AI-powered insights translate the results into plain-language recommendations your team can act on.",
  },
  {
    q: "Are the reports ready for investors and regulators?",
    a: "Yes. Reports are professional, structured and methodology-transparent — designed to be read by investors, stakeholders and Egyptian regulators without extra formatting work.",
  },
  {
    q: "What do I need to get started?",
    a: "Start with the records you already have. Most teams begin with energy bills and fuel purchases, then expand coverage as they go.",
  },
] as const;

export const FOOTER_LINKS = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "#how-it-works" },
      { label: "Platform", href: "#platform" },
      { label: "Compliance", href: "#compliance" },
      { label: "Pricing", href: "#pricing" },
    ],
  },
  {
    title: "Solutions",
    links: [
      { label: "By industry", href: "#industries" },
      { label: "Egyptian regulations", href: "#compliance" },
      { label: "Early access", href: "#cta" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "FAQ", href: "#faq" },
      { label: "Explore platform", href: "#platform" },
      { label: "Get started", href: "#cta" },
    ],
  },
] as const;
