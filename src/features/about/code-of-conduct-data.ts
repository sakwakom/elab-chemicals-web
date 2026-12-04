export interface ConductPrinciple {
  number: number;
  groupId: string;
  groupTitle: string;
  title: string;
  summary: string;
}

export const CONDUCT_GROUPS = [
  { id: "intro", label: "Introduction & Guiding Rules" },
  { id: "integrity-hse", label: "Principles 1–4: Integrity & HSE" },
  { id: "anti-corruption", label: "Principles 5–9: Anti-Corruption" },
  { id: "assets-ip", label: "Principles 10–14: Assets & Quality" },
  { id: "reporting", label: "Principles 15–17: Reporting" },
] as const;

export const CONDUCT_PRINCIPLES: ConductPrinciple[] = [
  {
    number: 1,
    groupId: "integrity-hse",
    groupTitle: "Principles 1–4: Integrity & HSE",
    title: "Compliance with Laws & Chemical Regulations",
    summary:
      "We comply strictly with Kenyan and international chemical manufacturing, KEBS, NEMA, OSHA, and GHS hazard labeling standards across every batch.",
  },
  {
    number: 2,
    groupId: "integrity-hse",
    groupTitle: "Principles 1–4: Integrity & HSE",
    title: "Workplace Health, Safety & Environment (HSE)",
    summary:
      "Every employee, contractor, and visiting plant engineer has the authority and obligation to halt unsafe chemical handling or unverified dosing.",
  },
  {
    number: 3,
    groupId: "integrity-hse",
    groupTitle: "Principles 1–4: Integrity & HSE",
    title: "Respect, Fair Treatment & Non-Discrimination",
    summary:
      "We maintain an inclusive, harassment-free workplace where hiring, training, and advancement are based strictly on merit and capability.",
  },
  {
    number: 4,
    groupId: "integrity-hse",
    groupTitle: "Principles 1–4: Integrity & HSE",
    title: "Environmental Stewardship & Effluent Responsibility",
    summary:
      "We formulate toward the 3Es—minimizing aquatic toxicity, supporting biodegradable surfactants, and advising clients on safe effluent practices.",
  },
  {
    number: 5,
    groupId: "anti-corruption",
    groupTitle: "Principles 5–9: Anti-Corruption",
    title: "Zero Tolerance for Bribery & Facilitation Payments",
    summary:
      "Elab strictly prohibits offering, paying, soliciting, or accepting bribes, kickbacks, or improper advantages in private or public procurement.",
  },
  {
    number: 6,
    groupId: "anti-corruption",
    groupTitle: "Principles 5–9: Anti-Corruption",
    title: "Gifts, Hospitality & Customer Entertainment",
    summary:
      "Business courtesies must be modest, transparent, infrequent, and never timed to influence tender awards, audit outcomes, or pricing decisions.",
  },
  {
    number: 7,
    groupId: "anti-corruption",
    groupTitle: "Principles 5–9: Anti-Corruption",
    title: "Avoiding Conflicts of Interest",
    summary:
      "Employees must disclose any personal, family, or financial relationship with suppliers, distributors, or customers that could bias judgment.",
  },
  {
    number: 8,
    groupId: "anti-corruption",
    groupTitle: "Principles 5–9: Anti-Corruption",
    title: "Fair Competition & Antitrust Compliance",
    summary:
      "We win business through scientific performance and service—never through price-fixing, market allocation, or bid rigging.",
  },
  {
    number: 9,
    groupId: "anti-corruption",
    groupTitle: "Principles 5–9: Anti-Corruption",
    title: "Accurate Financial & Operational Records",
    summary:
      "All batch logs, titration sheets, quotes, invoices, and sample allocations must be recorded accurately, honestly, and without alteration.",
  },
  {
    number: 10,
    groupId: "assets-ip",
    groupTitle: "Principles 10–14: Assets & Quality",
    title: "Product Quality, Traceability & Honest Claims",
    summary:
      "Every container label, Safety Data Sheet (SDS), and technical specification reflects verified laboratory data without exaggerated claims.",
  },
  {
    number: 11,
    groupId: "assets-ip",
    groupTitle: "Principles 10–14: Assets & Quality",
    title: "Protection of Company & Client Assets",
    summary:
      "Raw materials, lab instruments, dosing equipment, and vehicles entrusted to our teams are used responsibly for legitimate operations.",
  },
  {
    number: 12,
    groupId: "assets-ip",
    groupTitle: "Principles 10–14: Assets & Quality",
    title: "Proprietary Formulations & Intellectual Property",
    summary:
      "Elab formulations, manufacturing SOPs, and client plant audit blueprints are protected as confidential intellectual property.",
  },
  {
    number: 13,
    groupId: "assets-ip",
    groupTitle: "Principles 10–14: Assets & Quality",
    title: "Customer Data Privacy & Security",
    summary:
      "Procurement contacts, plant water test reports, and commercial terms shared with Elab are kept strictly confidential and secure.",
  },
  {
    number: 14,
    groupId: "assets-ip",
    groupTitle: "Principles 10–14: Assets & Quality",
    title: "Responsible Sourcing & Supplier Standards",
    summary:
      "We partner with chemical raw-material suppliers and logistics carriers who uphold human rights, workplace safety, and lawful trade.",
  },
  {
    number: 15,
    groupId: "reporting",
    groupTitle: "Principles 15–17: Reporting",
    title: "Community & Stakeholder Engagement",
    summary:
      "As a Thika-based Kenyan manufacturer, we engage neighbors, regulators, and industry bodies constructively and transparently.",
  },
  {
    number: 16,
    groupId: "reporting",
    groupTitle: "Principles 15–17: Reporting",
    title: "Speaking Up & Non-Retaliation",
    summary:
      "Anyone who raises a safety, quality, or ethics concern in good faith is strictly protected from retaliation or discrimination.",
  },
  {
    number: 17,
    groupId: "reporting",
    groupTitle: "Principles 15–17: Reporting",
    title: "Governance, Accountability & Continuous Review",
    summary:
      "Leadership reviews compliance metrics regularly, investigates every reported breach promptly, and applies consistent corrective action.",
  },
];