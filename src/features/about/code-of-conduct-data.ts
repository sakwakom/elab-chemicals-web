export interface ConductPrinciple {
  number: number;
  groupId: string;
  groupTitle: string;
  title: string;
  summary: string;
  bullets?: string[];
}

export const CONDUCT_PREAMBLE = {
  versionLabel: "Version 1: 30th July 2022",
  introduction: [
    "Each day we work to build a stronger Elab, we are focused on what we do — winning new customers, expanding existing business, being innovative and providing exceptional customer service.",
    "What we do and how we work is very important. Our actions must align with Elab's values and adhere to our Code of Conduct and company policies. We act with integrity and we continuously behave in ways that earn the trust of associates, customers and communities. Much is at stake in how we work: our relationships, our reputation and even our ability to continue to do business.",
    "Elab is committed to upholding the highest legal and ethical standards, regardless of when and where we conduct our business. Our Code of Conduct provides basic guidelines to assist in making good decisions on behalf of the Company, in doing our jobs ethically and in compliance with Elab policies and the country laws.",
  ],
  failureToComply:
    "Any failure to comply with the standards contained in the Code will result in appropriate discipline, up to and including termination of employment, criminal prosecution and repayment for any losses or damages resulting from the violation.",
  responsibilities:
    "All Elab employees are responsible for understanding and complying with the Code, applying it daily and being aware of the ethical standard of your business behavior. Ensure that you have read and abide by the Code.",
  guidingPrinciples:
    "This Code of Conduct sets out the basic standard of conduct expected of all employees and the Company's policy on matters like acceptance of advantages and conflict of interest of employees in connection with their official duties. This Code also applies to contractors and temporary employees employed by the Company.",
  closingCommitment: "Our commitment to our code of conduct is vital to all we do",
};

export const CONDUCT_GROUPS = [
  { id: "intro", label: "Introduction & Guiding Principles" },
  { id: "integrity-hse", label: "Principles 1–5: Integrity, HSE & Anti-Corruption" },
  { id: "financial-gifts", label: "Principles 6–10: Finance, Gifts & Conflict" },
  { id: "assets-compliance", label: "Principles 11–15: Assets, IP & Compliance" },
  { id: "sanctions-reporting", label: "Principles 16–17: Sanctions & Reporting" },
] as const;

export const CONDUCT_PRINCIPLES: ConductPrinciple[] = [
  {
    number: 1,
    groupId: "integrity-hse",
    groupTitle: "Principles 1–5: Integrity, HSE & Anti-Corruption",
    title: "Honesty, Integrity and Fair Play",
    summary:
      "The Company and its employees are fully committed to the principle of honesty, integrity and fair play in the delivery of services and goods to our customers. All employees should ensure that business operations, applications for services, procurement or employee recruitment are dealt with in an open, fair and impartial manner.",
  },
  {
    number: 2,
    groupId: "integrity-hse",
    groupTitle: "Principles 1–5: Integrity, HSE & Anti-Corruption",
    title: "Equal Opportunity for All Employees",
    summary:
      "The Company is an equal employment opportunity employer. Employment opportunities are available regardless of race, color, sex, religion, national origin, age, disability or other legally protected status. This Principle applies to all aspects of the employment relationship, including recruiting, hiring, training, work assignment, promotion, transfer, termination, and wage and salary administration.",
  },
  {
    number: 3,
    groupId: "integrity-hse",
    groupTitle: "Principles 1–5: Integrity, HSE & Anti-Corruption",
    title: "Safety, and Health Practices",
    summary:
      "The Company is committed to an accident-free and illness-free workplace that is operated in an environmentally safe manner in compliance with all relevant laws and regulations that protect worker safety and the environment.",
  },
  {
    number: 4,
    groupId: "integrity-hse",
    groupTitle: "Principles 1–5: Integrity, HSE & Anti-Corruption",
    title: "Fair Competition (Antitrust and Competition)",
    summary:
      "The Company's policy prohibits any anticompetitive practices which could affect in bounding, restraining or distorting competition, as well as any practices of unfair competition. Employees cannot agree formally or informally with competitors to fix prices, limit production/investment, manipulate or divide markets, participate with fake offers in tenders, or apply unequal conditions for equivalent performance.",
  },
  {
    number: 5,
    groupId: "integrity-hse",
    groupTitle: "Principles 1–5: Integrity, HSE & Anti-Corruption",
    title: "Governance and Anti-Corruption",
    summary:
      "The Company has zero tolerance for corruption. All employees must never offer to provide anything of value directly or indirectly to government officials and business partners to secure an undue advantage. Third parties will only be contracted to perform tasks which aid business interests provided fees are reasonable, all arrangements are clearly documented, and arrangements comply with company policies.",
  },
  {
    number: 6,
    groupId: "financial-gifts",
    groupTitle: "Principles 6–10: Finance, Gifts & Conflict",
    title: "Financial Reporting",
    summary:
      "All transactions of the Company must be duly recorded so as to permit preparation of clear financial statements in conformity with generally accepted accounting principles. No false or misleading entries may be made, no undisclosed or unrecorded fund or asset may be established, and no payment may be made without adequate supporting documentation.",
  },
  {
    number: 7,
    groupId: "financial-gifts",
    groupTitle: "Principles 6–10: Finance, Gifts & Conflict",
    title: "Restrictive Agreements with Third Parties",
    summary:
      "The Company does not condone activities that seek to gain an unfair competitive advantage. No individual may engage in any activity which violates any valid restrictive agreements entered into for the benefit of a third party, nor use or disclose any confidential information or trade secrets of a third party obtained while employed by or associated with such third party.",
  },
  {
    number: 8,
    groupId: "financial-gifts",
    groupTitle: "Principles 6–10: Finance, Gifts & Conflict",
    title: "Government Contracts and Services",
    summary:
      "The Company is committed to complying with all applicable laws and regulations relating to government/public procurement contracts and services and to ensuring that its reports, certifications and declarations to government officials are accurate and complete and that any deviations from contract requirements are properly approved.",
  },
  {
    number: 9,
    groupId: "financial-gifts",
    groupTitle: "Principles 6–10: Finance, Gifts & Conflict",
    title: "Acceptance of Advantages",
    summary:
      "It is the policy of this Company to prohibit all employees from soliciting or accepting any advantage from any persons having business dealings with the Company (e.g. clients, suppliers, contractors). Gifts offered voluntarily in an official capacity are regarded as gifts to the Company and should be declined by default—except low nominal gifts (below Ksh 5,000) where refusal would be seen as unsociable or impolite.",
  },
  {
    number: 10,
    groupId: "financial-gifts",
    groupTitle: "Principles 6–10: Finance, Gifts & Conflict",
    title: "Conflict of Interest",
    summary:
      "A conflict of interest arises when private interests (financial or personal, including family, affiliates, personal friends, or obligations) compete with the interests of the Company. Employees—especially in procurement—must declare actual or perceived conflicts of interest in writing to the relevant authorities and abstain from dealing with the matter.",
  },
  {
    number: 11,
    groupId: "assets-compliance",
    groupTitle: "Principles 11–15: Assets, IP & Compliance",
    title: "Misuse of Official Position",
    summary:
      "Employees who misuse their official position for personal gains or to favor their relatives or friends are liable to disciplinary action or even prosecution—for example, giving undue favor or leaking supplier selection information to a relative's company.",
  },
  {
    number: 12,
    groupId: "assets-compliance",
    groupTitle: "Principles 11–15: Assets, IP & Compliance",
    title: "Handling of Classified or Proprietary Information",
    summary:
      "Employees are not allowed to disclose any classified or exclusive information to anybody without authorization and must provide adequate safeguards against abuse or misuse. Unauthorized disclosure of personal data may also result in a breach of applicable privacy legislation.",
  },
  {
    number: 13,
    groupId: "assets-compliance",
    groupTitle: "Principles 11–15: Assets, IP & Compliance",
    title: "Property of the Company",
    summary:
      "Employees given access to any property of the Company should ensure that it is properly used for the purpose of conducting the Company's business. Misappropriation of the property for personal use or resale is strictly prohibited.",
  },
  {
    number: 14,
    groupId: "assets-compliance",
    groupTitle: "Principles 11–15: Assets, IP & Compliance",
    title: "Outside Employment",
    summary:
      "Employees who wish to take up part-time work outside Elab work must seek written permission and guidance from the Company Director before accepting the job. Approval will not be given if the outside work conflicts with the interests and values of Elab.",
  },
  {
    number: 15,
    groupId: "assets-compliance",
    groupTitle: "Principles 11–15: Assets, IP & Compliance",
    title: "Compliance with the Code",
    summary:
      "It is the personal responsibility of every employee to understand, comply with, and sign a declaration of Principle for the Code of Conduct. Higher ranked employees must ensure subordinates understand and comply. Violations result in disciplinary action and suspected corruption or criminal offences will be reported to authorities.",
  },
  {
    number: 16,
    groupId: "sanctions-reporting",
    groupTitle: "Principles 16–17: Sanctions & Reporting",
    title: "Sanctions",
    summary:
      "The Company can take prompt and appropriate remedial action in response to violations of the Code. Serious violations will be reported to appropriate government authorities.",
    bullets: [
      "Warning",
      "Private or public letter of reprimand",
      "Transfer to other tasks or unit",
      "Suspension from duties",
      "Termination or removal",
    ],
  },
  {
    number: 17,
    groupId: "sanctions-reporting",
    groupTitle: "Principles 16–17: Sanctions & Reporting",
    title: "Reporting",
    summary:
      "Employees have a responsibility to promptly report any violation of the Code through Company reporting mechanisms (complaints/suggestion boxes, telephone, emails) handled with strict trust and confidentiality. Retaliation against any employee for reporting policy violations in good faith or participating in inspections is strictly prohibited.",
  },
];