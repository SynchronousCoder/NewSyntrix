const unsplash = (id) =>
  `https://images.unsplash.com/${id}?q=80&w=1472&auto=format&fit=crop&ixlib=rb-4.1.0`;

export const services = [
  {
    index: "01",
    eyebrow: "Digital Experiences",
    title: "Web Design & Development",
    direction: "Your digital direction",
    summary:
      "We design and develop websites that create clarity, build credibility and help the right people take action.",
    timeline: "2–4 weeks",
    investment: "Starting at $1200",
    listTitle: "Website Services",
    items: [
      "Website Strategy",
      "UI/UX Design",
      "Website Development",
      "CMS Implementation",
      "Responsive Optimization",
    ],
    images: [
      { src: unsplash("photo-1498050108023-c5249f4df085"), alt: "Laptop with website code" },
      { src: unsplash("photo-1461749280684-dccba630e2f6"), alt: "Developer monitor with code" },
      { src: unsplash("photo-1517694712202-14dd9538aa97"), alt: "Laptop on desk during development" },
    ],
    cta: "Build a website that performs",
    color: "orange",
  },
  {
    index: "02",
    eyebrow: "Branding",
    title: "Brand Strategy & Identity",
    direction: "Your brand direction",
    summary:
      "We create strategic brand systems that help businesses communicate clearly, build trust and stand apart in competitive markets.",
    timeline: "4–8 weeks",
    investment: "Starting at $2000",
    listTitle: "Brand Services",
    items: [
      "Brand strategy",
      "Logo & identity design",
      "Visual systems",
      "Positioning & messaging",
      "Brand guidelines",
    ],
    images: [
      { src: unsplash("photo-1561070791-2526d30994b8"), alt: "Graphic design workspace" },
      { src: unsplash("photo-1626785774573-4b799315345d"), alt: "Brand color palette" },
      { src: unsplash("photo-1572044162444-ad60f128bdea"), alt: "Brand identity stationery" },
    ],
    cta: "Build a brand with direction",
    color: "yellow",
  },
  {
    index: "03",
    eyebrow: "Software & Automation",
    title: "Software & Automation",
    direction: "Your operational direction",
    summary:
      "We build custom software and automation systems that help organizations work smarter, move faster and scale with confidence.",
    timeline: "8–10+ weeks",
    investment: "Starting at $2000",
    listTitle: "Software Services",
    items: [
      "Custom applications",
      "Client portals",
      "Mobile applications",
      "Integrations",
      "Workflow automation",
    ],
    images: [
      { src: unsplash("photo-1555066931-4365d14bab8c"), alt: "Source code on screen" },
      { src: unsplash("photo-1551650975-87deedd944c3"), alt: "Mobile app on phone" },
      { src: unsplash("photo-1518770660439-4636190af475"), alt: "Circuit board close-up" },
    ],
    cta: "Build systems that scale",
    color: "purple",
  },
  {
    index: "04",
    eyebrow: "Growth",
    title: "Growth & Visibility",
    direction: "Your growth direction",
    summary:
      "We help businesses increase visibility, attract qualified opportunities and create sustainable growth through strategic marketing initiatives.",
    timeline: "Monthly engagements",
    investment: "Starting at $500 / Month",
    listTitle: "Growth Services",
    items: ["Search Engine Optimization", "Paid advertising (Meta Ads)"],
    images: [
      { src: unsplash("photo-1551288049-bebda4e38f71"), alt: "Analytics dashboard" },
      { src: unsplash("photo-1460925895917-afdab827c52f"), alt: "Analytics on laptop" },
      { src: unsplash("photo-1611162617213-7d7a39e9b1d7"), alt: "Social media marketing" },
    ],
    cta: "Build systems that scale",
    color: "green",
  },
];

export const whySyntrix = [
  { title: "Focused partnership", color: "blue" },
  { title: "Strategy with purpose", color: "yellow" },
  { title: "Craft at every scale", color: "orange" },
  { title: "Built for what's next", color: "green" },
];