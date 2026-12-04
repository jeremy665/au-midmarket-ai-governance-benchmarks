// Pure interactive logic for the four deep Australian consultancy guide tools.
// 100% browser-side, zero network calls, zero paid APIs.

// ---------- 1. Firm Evaluation Scorecard (/ai-consulting-firm/) ----------

export const FIRM_CRITERIA = [
  {
    id: 'named_builders',
    label: 'Names the actual engineers shipping your workflows',
    hint: 'Avoid pitches led by senior partners who hand delivery off to junior generalists after signing.',
    redFlagQuestion: 'Who specifically writes and deploys our integration code in Week 3, and can we speak with them before signing?',
  },
  {
    id: 'working_pilot',
    label: 'Commits to a working production workflow inside 6 weeks',
    hint: 'A 90-page strategy slide deck without a live system leaves your team with zero recovered hours.',
    redFlagQuestion: 'What exact live workflow will our staff use by Week 6, and how will we test it on real company data?',
  },
  {
    id: 'human_gates',
    label: 'Specifies human-approval and rollback rules upfront',
    hint: 'Production AI needs exception queues, audit logs, and clear failure fallback when inputs look unusual.',
    redFlagQuestion: 'Show us how your system quarantines low-confidence outputs and reverts cleanly if an integration breaks.',
  },
  {
    id: 'client_ownership',
    label: 'Deploys inside your cloud tenant with 100% IP transfer',
    hint: 'Never rent a black-box wrapper that locks your prompts, data pipelines, and logic behind a recurring agency licence.',
    redFlagQuestion: 'Do we own all source code, prompts, and infrastructure inside our own cloud account from day one?',
  },
  {
    id: 'baseline_metrics',
    label: 'Measures ROI against a locked Week 1 time baseline',
    hint: 'Without measuring actual hours spent before the build, any claimed productivity gain is guesswork.',
    redFlagQuestion: 'How will we measure baseline hours per transaction before launch and verify error rates 30 days after?',
  },
  {
    id: 'privacy_au',
    label: 'Documents Australian Privacy Act & zero-training API terms',
    hint: 'Commercial API agreements must forbid model training on your customer records, invoices, or client files.',
    redFlagQuestion: 'Where is our data processed, which endpoints have zero-data-retention enabled, and how are APPs satisfied?',
  },
];

// Each criterion scored 0 (Not confirmed / No), 1 (Partial / Vague), 2 (Confirmed in writing)
export function evaluateFirmScorecard(answers = {}) {
  let score = 0;
  const maxScore = FIRM_CRITERIA.length * 2;
  const gaps = [];
  for (const c of FIRM_CRITERIA) {
    const raw = Number(answers[c.id]);
    const val = raw === 2 ? 2 : raw === 1 ? 1 : 0;
    score += val;
    if (val < 2) gaps.push({ id: c.id, label: c.label, question: c.redFlagQuestion, val });
  }
  gaps.sort((a, b) => a.val - b.val);

  let tier = 'High slide-deck risk';
  let summary = 'Too many delivery and ownership terms are missing. Do not sign until the firm puts named builders, IP ownership, and a Week 6 live output in writing.';
  if (score >= 10) {
    tier = 'Strong technical partner';
    summary = 'The proposal covers real engineering delivery, ownership, and governance. Verify references on comparable Australian mid-market stacks.';
  } else if (score >= 6) {
    tier = 'Tighten scope before signing';
    summary = 'Promising fundamentals, but key commercial or governance terms remain vague. Close the open gaps below in the statement of work.';
  }

  return {
    score,
    maxScore,
    pct: Math.round((score / maxScore) * 100),
    tier,
    summary,
    topQuestions: gaps.slice(0, 3).map((g) => g.question),
    gapCount: gaps.length,
  };
}

// ---------- 2. Workflow Priority Scorer (/ai-implementation-australia/) ----------

export const DATA_STRUCTURES = {
  structured: { id: 'structured', label: 'Structured (ERP, CSV, API fields)', score: 30, pattern: 'Deterministic validation + API sync' },
  semi: { id: 'semi', label: 'Semi-structured (PDFs, quotes, emails)', score: 22, pattern: 'Schema extraction + confidence exception queue' },
  unstructured: { id: 'unstructured', label: 'Unstructured (calls, scattered notes)', score: 10, pattern: 'Standardise intake template before full automation' },
};

export const RISK_PROFILES = {
  low: { id: 'low', label: 'Low (internal summaries & routing)', score: 20, gate: 'Automated logging with weekly spot audit' },
  medium: { id: 'medium', label: 'Medium (draft quotes, ERP order drafts)', score: 15, gate: 'Mandatory human click-to-approve before dispatch' },
  high: { id: 'high', label: 'High (clinical, legal, payment release)', score: 8, gate: 'Strict read-only draft plus two-step compliance sign-off' },
};

export function scoreWorkflowPriority(raw = {}) {
  const runsPerWeek = Math.max(5, Math.min(2000, Math.round(Number(raw.runsPerWeek) || 80)));
  const minutesPerRun = Math.max(1, Math.min(180, Math.round(Number(raw.minutesPerRun) || 12)));
  const reworkPain = Math.max(1, Math.min(5, Math.round(Number(raw.reworkPain) || 3)));
  const data = DATA_STRUCTURES[raw.dataStructure] || DATA_STRUCTURES.semi;
  const risk = RISK_PROFILES[raw.riskProfile] || RISK_PROFILES.medium;

  const weeklyHours = Number(((runsPerWeek * minutesPerRun) / 60).toFixed(1));
  // Volume score up to 35 points (saturates smoothly around 40 hrs/week)
  const volumeScore = Math.min(35, Math.round((weeklyHours / 40) * 35));
  // Rework pain up to 15 points
  const painScore = reworkPain * 3;
  const total = Math.min(100, volumeScore + painScore + data.score + risk.score);

  let band = 'Hold: fix data or scope first';
  let recommendation = 'Weekly volume or data cleanliness does not yet justify a custom build. Standardise inputs or use a simple native integration first.';
  if (data.id === 'unstructured' && total < 70) {
    band = 'Stage 0: standardise inputs first';
    recommendation = 'Capture this workflow in a consistent form or structured template for two weeks before introducing model extraction.';
  } else if (total >= 72) {
    band = 'Ship first (Weeks 3 to 6 pilot)';
    recommendation = 'High repeat volume with tractable data structure. Ideal candidate for your first production workflow with measurable baseline savings.';
  } else if (total >= 50) {
    band = 'Phase 2 candidate (Weeks 7 to 12)';
    recommendation = 'Solid operational payoff once your primary bottleneck is live and team QA habits are running smoothly.';
  }

  return {
    weeklyHours,
    annualHours: Math.round(weeklyHours * 46),
    score: total,
    band,
    pattern: data.pattern,
    gate: risk.gate,
    recommendation,
  };
}

// ---------- 3. 6-Point AI Readiness Check (/ai-strategy-and-readiness/) ----------

export const READINESS_CHECKS = [
  {
    id: 'owner',
    label: 'Named operational owner',
    detail: 'One senior staff member owns the target workflow and can sign off edge cases weekly.',
    fix: 'Assign one commercial or ops lead (not just IT) as workflow owner before starting.',
  },
  {
    id: 'baseline',
    label: 'Current manual hours measured',
    detail: 'You know roughly how many hours per week the workflow consumes and where errors occur.',
    fix: 'Run a 5-day time and rework tally on 30 real transactions to lock your baseline.',
  },
  {
    id: 'apis',
    label: 'Core systems accessible',
    detail: 'Your ERP, CRM, or accounting platform (Xero, NetSuite, Cin7, HubSpot, Simpro) supports API or clean export.',
    fix: 'Confirm API keys or webhook access with your software vendor before scoping integrations.',
  },
  {
    id: 'privacy',
    label: 'Privacy Act & data policy set',
    detail: 'Staff know which customer, financial, or health records cannot be pasted into consumer chat tools.',
    fix: 'Publish a one-page internal AI acceptable-use policy and move staff onto commercial zero-training endpoints.',
  },
  {
    id: 'samples',
    label: '50+ real historical examples ready',
    detail: 'You can share anonymised real PDFs, emails, or tickets to test accuracy before go-live.',
    fix: 'Collect 50 real historical records including messy edge cases to build a pass/fail test set.',
  },
  {
    id: 'approval',
    label: 'Exception sign-off rule agreed',
    detail: 'Leadership agrees that automated outputs stay in draft or exception queues until accuracy is proven.',
    fix: 'Define exact confidence thresholds and human review sign-off before connecting live dispatch.',
  },
];

export function scoreReadiness(checkedIds = []) {
  const set = new Set(Array.isArray(checkedIds) ? checkedIds : []);
  const passed = READINESS_CHECKS.filter((c) => set.has(c.id));
  const missing = READINESS_CHECKS.filter((c) => !set.has(c.id));
  const count = passed.length;

  let tier = 'Governance & foundation required first';
  let summary = 'Jumping straight into tooling now creates shadow IT and brittle demos. Clear the missing foundations below during a 2-week diagnostic sprint.';
  if (count >= 5) {
    tier = 'Ready for 6-week pilot build';
    summary = 'Your commercial, technical, and governance prerequisites are in place. Move straight into a scoped workflow audit and first live build.';
  } else if (count >= 3) {
    tier = 'Short foundation sprint first';
    summary = 'You have enough structure to start, provided Weeks 1 to 2 close the remaining data, policy, or ownership gaps before build begins.';
  }

  return {
    count,
    total: READINESS_CHECKS.length,
    tier,
    summary,
    missingFixes: missing.map((m) => ({ id: m.id, label: m.label, fix: m.fix })),
  };
}

// ---------- 4. Australian Delivery Cadence Helper (/ai-consulting-sydney-melbourne-brisbane/) ----------

export const AU_CITIES = {
  sydney: {
    id: 'sydney',
    label: 'Sydney & NSW',
    tz: 'AEST / AEDT',
    onsiteNote: 'Onsite discovery workshops across Sydney CBD, North Sydney, Parramatta, and Macquarie Park.',
    sectorFit: 'Strong concentration in financial services, B2B SaaS, wholesale importers, and national corporate HQs.',
  },
  melbourne: {
    id: 'melbourne',
    label: 'Melbourne & VIC',
    tz: 'AEST / AEDT',
    onsiteNote: 'Onsite discovery across Melbourne CBD, Southbank, Cremorne, and outer-east industrial corridors.',
    sectorFit: 'Deep demand across manufacturing, distribution, multi-site retail, and professional advisory firms.',
  },
  brisbane: {
    id: 'brisbane',
    label: 'Brisbane, Gold Coast & QLD',
    tz: 'AEST (no daylight saving)',
    onsiteNote: 'Direct local onsite sessions across the Gold Coast, Brisbane CBD, TradeCoast, and South East Queensland.',
    sectorFit: 'High-growth construction, trade distribution, property groups, health networks, and e-commerce operators.',
  },
  national: {
    id: 'national',
    label: 'Multi-state / Perth / Adelaide / Regional AU',
    tz: 'AEST / AWST / ACST aligned',
    onsiteNote: 'Structured remote engineering cadence with optional 2-day fly-in discovery for multi-site rollouts.',
    sectorFit: 'Multi-branch distributors, engineering contractors, logistics operators, and regional service groups.',
  },
};

export function planCityDelivery(raw = {}) {
  const city = AU_CITIES[raw.city] || AU_CITIES.sydney;
  const mode = raw.mode === 'remote' ? 'remote' : 'hybrid';
  const multiSite = raw.multiSite === true;

  return {
    cityLabel: city.label,
    timezone: city.tz,
    onsiteNote: mode === 'hybrid'
      ? city.onsiteNote
      : `100% remote Australian engineering in ${city.tz} with screen-recorded walkthroughs and live Slack/Teams triage.`,
    sectorFit: city.sectorFit,
    cadence: [
      {
        step: 'Week 1',
        format: mode === 'hybrid' ? 'Onsite shadowing + architecture workshop' : 'Recorded workflow shadowing + system audit',
        detail: multiSite
          ? 'Map process differences across branches so the pilot handles regional exceptions cleanly.'
          : 'Shadow actual operators on live tickets, orders, or quotes to establish hard baseline numbers.',
      },
      {
        step: 'Weeks 2 to 6',
        format: 'Weekly Australian business-hours engineering demos',
        detail: `Live staging deployments reviewed every week in ${city.tz} against your 50-record accuracy test set.`,
      },
      {
        step: 'Weeks 7 to 12',
        format: mode === 'hybrid' ? 'Team handover workshop + 30-day QA tuning' : 'Live team handover + 30-day QA tuning',
        detail: 'Train internal workflow owners, verify live error queues, and transfer full code and documentation.',
      },
    ],
  };
}

// ---------- 5. Sydney & NSW Scope Estimator (/ai-consulting-sydney/) ----------

export const SYDNEY_PRECINCTS = {
  cbd: {
    id: 'cbd',
    label: 'Sydney CBD, Barangaroo & Surry Hills',
    onsite: 'Half-day onsite discovery in Sydney CBD with commercial sponsors and ops leads in one room.',
  },
  north: {
    id: 'north',
    label: 'North Sydney, St Leonards & Macquarie Park',
    onsite: 'Onsite shadowing across North Shore B2B tech, health, and corporate sales/ops desks.',
  },
  west: {
    id: 'west',
    label: 'Parramatta, Blacktown & Western Sydney Industrial',
    onsite: 'Floor-walk discovery with estimators, warehouse coordinators, and branch admin staff.',
  },
  south: {
    id: 'south',
    label: 'Alexandria, Mascot & Port Botany Corridor',
    onsite: 'Direct shadowing across import logistics, customs documentation, and wholesale order desks.',
  },
};

export const SYDNEY_SECTORS = {
  finance: {
    id: 'finance',
    label: 'Financial Services, AFSL & Advisory',
    pilot: 'Compliance-cited file note review, client onboarding KYC extraction, and committee pack assembly.',
    compliance: 'Strict zero-data-retention commercial APIs, ASIC audit logging, and named human sign-off.',
  },
  saas: {
    id: 'saas',
    label: 'B2B Software, Tech & Scale-ups',
    pilot: 'Buyer-intent search architecture, RFP response lookup, and grounded tier-1 ticket triage.',
    compliance: 'Role-scoped repository indexing, SOC 2 aligned secret boundaries, and source-line citations.',
  },
  wholesale: {
    id: 'wholesale',
    label: 'Wholesale Importers & Trade Distribution',
    pilot: 'Automated PDF purchase-order ingestion, Port Botany freight docket matching, and SKU verification.',
    compliance: 'Deterministic price-book and GST validation with anomaly quarantine before ERP posting.',
  },
  property: {
    id: 'property',
    label: 'Commercial Property, Construction & Strata',
    pilot: 'Tender specification checklists, subcontractor insurance verification, and lease clause extraction.',
    compliance: 'Read-only draft outputs paired with project-manager approval before external issue.',
  },
};

export function scoreSydneyScope(raw = {}) {
  const precinct = SYDNEY_PRECINCTS[raw.precinct] || SYDNEY_PRECINCTS.cbd;
  const sector = SYDNEY_SECTORS[raw.sector] || SYDNEY_SECTORS.wholesale;
  const stack = ['xero', 'netsuite', 'm365', 'simpro'].includes(raw.stack) ? raw.stack : 'xero';

  const stackMap = {
    xero: 'Xero + HubSpot/CRM APIs: clean REST webhooks allow sandbox testing during Week 2.',
    netsuite: 'NetSuite / Cin7 ERP: map SKU master tables and branch pricing rules before writing extraction code.',
    m365: 'Microsoft 365 + SharePoint: enforce Entra ID role boundaries so staff only query permitted folders.',
    simpro: 'Simpro / Procore: structure job cost centres and variation templates prior to automated draft quoting.',
  };

  return {
    precinctLabel: precinct.label,
    onsitePlan: precinct.onsite,
    pilotCandidate: sector.pilot,
    complianceGuard: sector.compliance,
    stackCheck: stackMap[stack],
    cadence: 'AEST / AEDT live demos every Thursday; first live Sydney pilot in Weeks 3 to 6.',
  };
}

// ---------- 6. Melbourne & VIC Ops Diagnostic (/ai-consulting-melbourne/) ----------

export const MELBOURNE_ZONES = {
  cbd: {
    id: 'cbd',
    label: 'Melbourne CBD, Docklands & Southbank',
    discovery: 'Onsite executive and operations discovery along Collins Street and Southbank.',
  },
  cremorne: {
    id: 'cremorne',
    label: 'Cremorne, Richmond & Collingwood',
    discovery: 'Hands-on technical workshops with digital, product, and multi-site retail operators.',
  },
  southeast: {
    id: 'southeast',
    label: 'Dandenong South, Braeside & Bayswater',
    discovery: 'Factory-floor and customer-service shadowing across Victorian manufacturing and distribution desks.',
  },
  west: {
    id: 'west',
    label: 'Laverton North, Tullamarine & Truganina',
    discovery: 'Warehouse and freight-desk shadowing focused on consignment dockets, 3PL feeds, and AP matching.',
  },
};

export const MELBOURNE_PROFILES = {
  manufacturing: {
    id: 'manufacturing',
    label: 'Manufacturing & Industrial Supply',
    workflow: 'Bill-of-materials quote drafting, trade PDF order entry, and supplier invoice three-way matching.',
  },
  retail: {
    id: 'retail',
    label: 'Multi-Site Retail & E-Commerce',
    workflow: 'Product catalogue enrichment, 3PL dispatch exception triage, and commercial search visibility pages.',
  },
  advisory: {
    id: 'advisory',
    label: 'Accounting, Legal & Commercial Advisory',
    workflow: 'Client document classification, workpaper checklist validation, and cited internal precedent search.',
  },
  food: {
    id: 'food',
    label: 'Wholesale Food, Beverage & Cold Chain',
    workflow: 'High-frequency cut-off order parsing, batch/expiry compliance checks, and credit-claim triage.',
  },
};

export function scoreMelbourneOps(raw = {}) {
  const zone = MELBOURNE_ZONES[raw.zone] || MELBOURNE_ZONES.southeast;
  const profile = MELBOURNE_PROFILES[raw.profile] || MELBOURNE_PROFILES.manufacturing;
  const volume = ['low', 'mid', 'high'].includes(raw.volume) ? raw.volume : 'mid';

  const volumeGuide = {
    low: {
      tier: 'Check native integrations first (< 400 docs/month)',
      action: 'Validate whether built-in Xero, Shopify, or Pronto add-ons cover 80% of the gap before custom engineering.',
    },
    mid: {
      tier: 'Prime 6-week pilot candidate (400 to 1,500 docs/month)',
      action: 'Lock a 50-record Victorian historical benchmark in Week 1 and deploy human-gated extraction by Week 5.',
    },
    high: {
      tier: 'High-payoff production queue (1,500+ docs/month)',
      action: 'Engineer a dedicated validation queue with confidence routing, dead-letter retries, and daily exception reporting.',
    },
  }[volume];

  return {
    zoneLabel: zone.label,
    discoveryNote: zone.discovery,
    workflowFocus: profile.workflow,
    volumeTier: volumeGuide.tier,
    recommendedAction: volumeGuide.action,
  };
}

// ---------- 7. Brisbane & Gold Coast Sprint Planner (/ai-consulting-brisbane/) ----------

export const SEQ_CORRIDORS = {
  brisbane_cbd: {
    id: 'brisbane_cbd',
    label: 'Brisbane CBD, Milton & Fortitude Valley',
    travel: 'Direct local onsite sessions with zero interstate flight cost or travel delay.',
  },
  tradecoast: {
    id: 'tradecoast',
    label: 'TradeCoast, Eagle Farm, Acacia Ridge & Yatala',
    travel: 'Direct warehouse, yard, and admin-desk shadowing across Brisbane industrial estates.',
  },
  gold_coast: {
    id: 'gold_coast',
    label: 'Gold Coast (Southport, Bundall, Burleigh & Robina)',
    travel: 'Same-day local onsite workshops and live handover sessions across the Gold Coast.',
  },
  regional_qld: {
    id: 'regional_qld',
    label: 'Sunshine Coast, Toowoomba, Townsville & Regional QLD',
    travel: 'AEST year-round remote engineering with optional single-day regional kickoff onsite.',
  },
};

export const QLD_SECTORS = {
  construction: {
    id: 'construction',
    label: 'Construction, Civil & Trade Contractors',
    pilot: 'Scope & tender schedule extraction, Simpro job-sheet checks, and QBCC / subcontractor licence verification.',
  },
  distribution: {
    id: 'distribution',
    label: 'Trade Distribution, Hardware & Equipment',
    pilot: 'Automated trade counter and email PO keying into Cin7/NetSuite plus supplier price-list drift alerts.',
  },
  health: {
    id: 'health',
    label: 'Allied Health, Clinics & NDIS Networks',
    pilot: 'APP-compliant referral inbox triage, NDIS plan-budget claim verification, and structured intake packets.',
  },
  property: {
    id: 'property',
    label: 'Property, Strata & Tourism Groups',
    pilot: 'Maintenance ticket triage, body-corporate minute lookup, and supplier quote comparison ledgers.',
  },
};

export function scoreBrisbaneSprint(raw = {}) {
  const corridor = SEQ_CORRIDORS[raw.corridor] || SEQ_CORRIDORS.gold_coast;
  const sector = QLD_SECTORS[raw.sector] || QLD_SECTORS.construction;
  const stack = ['simpro', 'xero', 'cin7', 'cliniko'].includes(raw.stack) ? raw.stack : 'simpro';

  const stackNote = {
    simpro: 'Simpro / ServiceM8 / Procore: align quote templates and cost centres before wiring draft automation.',
    xero: 'Xero / MYOB + spreadsheets: consolidate master price lists into one clean table during Week 1.',
    cin7: 'Cin7 / NetSuite / Pronto: test live SKU and GST rules in staging against 50 historical orders.',
    cliniko: 'Cliniko / Halaxy / PropertyMe: isolate sensitive health/tenant PII via zero-retention endpoints.',
  }[stack];

  return {
    corridorLabel: corridor.label,
    localAccess: corridor.travel,
    firstPilot: sector.pilot,
    stackNote,
    tzNote: 'Year-round AEST (UTC+10, no daylight saving shift) with same-day live troubleshooting.',
  };
}

// ---------- 8. Perth & WA Multi-Site / Resources Planner (/ai-consulting-perth/) ----------

export const WA_SECTORS = {
  mining: {
    id: 'mining',
    label: 'Mining Services & METS Contractors',
    pilot: 'Mine-spec tender compliance matrices, maintenance work-order classification, and supplier docket reconciliation.',
    guardrail: 'Strict safety-document traceability: every automated summary links straight back to exact source clauses.',
  },
  engineering: {
    id: 'engineering',
    label: 'Industrial Engineering, Fabrication & Marine',
    pilot: 'Drawing-pack BOM extraction, material certificate verification, and repeatable RFQ estimating drafts.',
    guardrail: 'Mandatory engineer approval before any quote or QA dossier is issued to a tier-1 principal.',
  },
  logistics: {
    id: 'logistics',
    label: 'WA Freight, Heavy Haulage & Logistics',
    pilot: 'Proof-of-delivery parsing, fuel/rate variance matching, and regional WA consignment exception triage.',
    guardrail: 'Offline-tolerant queueing so Pilbara or regional road-train dockets process reliably once synced.',
  },
  commercial: {
    id: 'commercial',
    label: 'Perth Commercial, Energy & Advisory Groups',
    pilot: 'Board reporting packs, AP invoice three-way matching, and cited internal policy search.',
    guardrail: 'Australian-region storage with commercial zero-training API contracts and full IP ownership.',
  },
};

export function scorePerthRollout(raw = {}) {
  const sector = WA_SECTORS[raw.sector] || WA_SECTORS.mining;
  const footprint = ['metro', 'regional', 'interstate'].includes(raw.footprint) ? raw.footprint : 'metro';
  const shift = raw.shift === 'fifo' ? 'fifo' : 'standard';

  const footprintNote = {
    metro: 'Perth metro footprint (St Georges Tce, Welshpool, Kewdale, Henderson): remote AWST cadence plus optional 2-day fly-in discovery.',
    regional: 'Regional WA footprint (Pilbara, Goldfields, Bunbury, Karratha): capture real site forms and low-bandwidth edge cases in Week 1.',
    interstate: 'WA + East Coast multi-branch group: unify branch pricing and freight rules inside one shared validation layer.',
  }[footprint];

  const shiftNote = shift === 'fifo'
    ? 'FIFO / 24-7 handover design: automated anomaly alerts route cleanly across back-to-back swing rosters with full audit context.'
    : 'AWST business-hours cadence: live weekly engineering demos scheduled cleanly inside Perth working hours (09:00 to 16:00 AWST).';

  return {
    sectorLabel: sector.label,
    pilotBlueprint: sector.pilot,
    guardrail: sector.guardrail,
    footprintNote,
    shiftNote,
  };
}

// ---------- 9. Automation vs Agentic AI Picker (/ai-automation-agency-australia/) ----------

export function pickAutomationArchitecture(raw = {}) {
  const variance = ['fixed', 'mixed', 'open'].includes(raw.variance) ? raw.variance : 'mixed';
  const tolerance = ['strict', 'draft', 'internal'].includes(raw.tolerance) ? raw.tolerance : 'draft';
  const steps = ['single', 'multi', 'branching'].includes(raw.steps) ? raw.steps : 'multi';

  if (variance === 'fixed' && steps !== 'branching') {
    return {
      architecture: 'Pure Deterministic Code (Zero AI Models Needed)',
      verdict: 'Do not pay for an AI agent here. Standard API webhooks and typed validation rules are faster, cheaper, and 100% predictable.',
      riskControl: 'Idempotency keys, schema checks, and dead-letter retry alerts inside your own cloud account.',
      watchOut: 'Agencies often insert LLM calls into fixed-format syncs purely to justify recurring margins. Reject unnecessary model layers.',
    };
  }

  if (tolerance === 'strict' || variance === 'mixed') {
    return {
      architecture: 'Structured AI Extraction + Deterministic Business Rules',
      verdict: 'Use a commercial model strictly to parse unstructured PDFs or emails into strict JSON, then run deterministic code for SKUs, pricing, and GST.',
      riskControl: 'Confidence threshold routing: any unrecognised SKU, total mismatch, or new supplier pauses in a human exception queue.',
      watchOut: 'Never let a free-roaming agent post directly into Xero, NetSuite, or customer email without deterministic validation in between.',
    };
  }

  return {
    architecture: 'Bounded Agentic Workflow with Tool Guards',
    verdict: 'Appropriate for multi-step internal research, triage, or cross-system synthesis where branching paths cannot be pre-coded statically.',
    riskControl: 'Hard step limits, read-only tool scopes by default, explicit cost caps per run, and mandatory human sign-off on external actions.',
    watchOut: 'Test bounded agents against 50 real historical cases first; unguarded agent loops fail silently and burn compute without clear errors.',
  };
}

// ---------- 10. Australian AI Governance & Privacy Act Checker (/ai-governance-australia/) ----------

export function assessAuGovernance(raw = {}) {
  const dataClass = ['public', 'commercial_pii', 'sensitive_health', 'privileged'].includes(raw.dataClass)
    ? raw.dataClass
    : 'commercial_pii';
  const impact = ['internal', 'human_draft', 'automated_decision'].includes(raw.impact)
    ? raw.impact
    : 'human_draft';
  const vendor = ['consumer', 'commercial_zdr', 'au_region'].includes(raw.vendor)
    ? raw.vendor
    : 'commercial_zdr';

  let score = 0;
  if (dataClass === 'commercial_pii') score += 2;
  if (dataClass === 'sensitive_health' || dataClass === 'privileged') score += 4;
  if (impact === 'human_draft') score += 1;
  if (impact === 'automated_decision') score += 3;
  if (vendor === 'consumer') score += 4;
  if (vendor === 'commercial_zdr') score += 1;

  let tier = 'Low operational risk (Standard Guardrails)';
  let summary = 'Safe to proceed with a one-page internal AI usage policy, logging, and basic accuracy checks.';
  if (score >= 7 || vendor === 'consumer') {
    tier = 'High governance risk (Mandatory Controls Before Launch)';
    summary = vendor === 'consumer'
      ? 'Stop consumer chat pasting immediately. Moving customer, health, or privileged files into consumer accounts breaches basic APP 11 security expectations.'
      : 'This workflow touches sensitive Australian data or high-impact decisions. Run a concise Privacy Impact Assessment and lock strict technical boundaries first.';
  } else if (score >= 4) {
    tier = 'Elevated risk (APP & Human-Gate Controls Required)';
    summary = 'Proceed with commercial zero-data-retention APIs, field redaction, documented APP 8 overseas-transfer checks, and mandatory human sign-off.';
  }

  const apps = ['APP 1 (Open and transparent AI use policy)', 'APP 11 (Reasonable technical security and access controls)'];
  if (dataClass === 'sensitive_health') {
    apps.push('APP 3 (Strict consent and collection limits for health and NDIS records)');
  }
  if (dataClass !== 'public') {
    apps.push('APP 6 (Use personal information strictly for the primary business purpose)');
  }
  if (vendor !== 'au_region' && dataClass !== 'public') {
    apps.push('APP 8 (Cross-border disclosure check on non-Australian inference endpoints)');
  }
  if (impact === 'automated_decision') {
    apps.push('OAIC Transparency & Contestation (Explainable criteria and human review path for affected individuals)');
  }

  const controls = [
    vendor === 'consumer'
      ? 'Replace individual consumer chat logins with commercial zero-data-retention API endpoints immediately.'
      : 'Confirm written zero-training and zero-retention contractual clauses from every model vendor.',
    dataClass === 'sensitive_health' || dataClass === 'privileged'
      ? 'Strip or tokenise names, Medicare numbers, TFNs, and dates of birth before model inference wherever possible.'
      : 'Log every input reference, output version, and human approval timestamp inside your own cloud tenant.',
    impact === 'automated_decision'
      ? 'Keep a named human reviewer in the approval loop and document rollback steps before external rollout.'
      : 'Review exception rates weekly against your 50-record historical accuracy benchmark.',
  ];

  return { tier, summary, apps, controls, riskScore: score };
}

// ---------- 11. Australian SME Build-vs-Buy Fit Check (/ai-consulting-small-business-australia/) ----------

export function scoreSmeFit(raw = {}) {
  const size = ['under10', '10to25', '26to60'].includes(raw.size) ? raw.size : '10to25';
  const hours = ['under15', '15to35', 'over35'].includes(raw.hours) ? raw.hours : '15to35';
  const stack = ['native', 'cloud_api', 'spreadsheets'].includes(raw.stack) ? raw.stack : 'cloud_api';
  const goal = ['admin', 'leads', 'scale'].includes(raw.goal) ? raw.goal : 'admin';

  if (size === 'under10' && hours === 'under15') {
    return {
      verdict: 'Buy Off-the-Shelf Software First (Skip Custom Consulting)',
      summary: 'At under 10 staff and under 15 manual hours per week, a custom engineering engagement rarely pays back faster than native Xero, Shopify, or ServiceM8 add-ons.',
      firstMove: 'Turn on native invoice OCR, CRM templates, and structured web pages yourself; revisit custom workflows once repeatable volume passes 20 hours per week.',
      pitfall: 'Avoid paying an agency monthly retainers for simple Zapier links you can maintain natively.',
    };
  }

  if (stack === 'spreadsheets') {
    return {
      verdict: 'Run a 2-Week Cleanup & Diagnostic Sprint First',
      summary: 'You have enough manual volume to care about ROI, but automating directly on top of conflicting spreadsheets locks in manual errors.',
      firstMove: 'Standardise one intake form and master price/SKU sheet over two weeks, collect 50 real historical records, then decide build vs buy with hard numbers.',
      pitfall: 'Do not fund a multi-month build before locking one single source of truth for pricing and job status.',
    };
  }

  const goalMove = {
    admin: 'Target your highest-frequency PDF order, invoice, or quote bottleneck for a single 6-week pilot inside your cloud account.',
    leads: 'Ship structured commercial service pages, local AU schema, and fast draft-quote triage so inbound buyers hear back in minutes.',
    scale: 'Automate your core order-to-invoice handoff first so revenue can grow 30% without adding another full-time admin seat.',
  }[goal];

  return {
    verdict: 'Ready for a Focused 6-Week Pilot Build',
    summary: 'Your team size, repeatable weekly hours, and cloud APIs support a tight single-workflow build with measurable AUD capacity payback.',
    firstMove: goalMove,
    pitfall: 'Insist on 100% code ownership, human approval gates, and a fixed Week 6 live output rather than an open-ended strategy retainer.',
  };
}

// ---------- 12. Accounting, Finance & Legal Confidentiality Estimator (/ai-for-accounting-and-legal-australia/) ----------

export function scoreProfServWorkflow(raw = {}) {
  const practice = ['accounting', 'legal', 'advisory', 'bookkeeping'].includes(raw.practice)
    ? raw.practice
    : 'accounting';
  const workflow = ['workpapers', 'contracts', 'reconciliation', 'filenotes'].includes(raw.workflow)
    ? raw.workflow
    : 'workpapers';
  const feeEarners = Math.max(2, Math.min(120, Math.round(Number(raw.feeEarners) || 12)));

  const practiceRules = {
    accounting: {
      label: 'Chartered / Public Accounting & Tax',
      boundary: 'APES 110 confidentiality, TPB client-data obligations, and strict TFN/ATO redaction before model processing.',
      stack: 'Xero Practice Manager, BGL CAS 360, FYI Docs, and ATO portal schedules.',
    },
    legal: {
      label: 'Commercial & Litigation Law Firm',
      boundary: 'Protect legal professional privilege: zero consumer tools, zero-data-retention APIs, and strict matter-level access walls.',
      stack: 'LEAP, Actionstep, Smokeball, iManage, and Microsoft 365 matter vaults.',
    },
    advisory: {
      label: 'Financial Planning & AFSL Advisory',
      boundary: 'ASIC Corporations Act audit trail, licensee compliance sign-off, and verifiable source links on every client fact-find.',
      stack: 'Xplan, AdviserLogic, client discovery transcripts, and licensee templates.',
    },
    bookkeeping: {
      label: 'Bookkeeping & Virtual CFO Practice',
      boundary: 'Privacy Act APP 11 security and read-only draft bill posting so payment release stays strictly with the client controller.',
      stack: 'Xero, MYOB, Dext/Hubdoc exceptions, and multi-entity management packs.',
    },
  }[practice];

  const hrsPerEarnerMap = {
    workpapers: [2.2, 3.8],
    contracts: [1.8, 3.2],
    reconciliation: [2.5, 4.2],
    filenotes: [1.6, 3.0],
  }[workflow];

  const weeklyLow = Math.round(feeEarners * hrsPerEarnerMap[0]);
  const weeklyHigh = Math.round(feeEarners * hrsPerEarnerMap[1]);

  return {
    practiceLabel: practiceRules.label,
    regulatoryBoundary: practiceRules.boundary,
    stackAlignment: practiceRules.stack,
    weeklyRange: `${weeklyLow} to ${weeklyHigh} hrs/week across ${feeEarners} fee-earners`,
    annualRange: `${(weeklyLow * 46).toLocaleString('en-AU')} to ${(weeklyHigh * 46).toLocaleString('en-AU')} hrs/year`,
    reviewGate: 'Every draft output cites exact source pages or ledger lines and stays locked until partner or manager approval.',
  };
}

// ---------- 13. AU Operations Vertical Picker (/ai-for-healthcare-supply-chain-hr-australia/) ----------

export const OPS_VERTICALS = {
  healthcare: {
    id: 'healthcare',
    label: 'Healthcare, Allied Health & NDIS',
    stacks: 'Cliniko, Halaxy, Best Practice, PRODA / NDIS portals, and referral inboxes.',
    compliance: 'Privacy Act APP 3 sensitive health data rules: zero-training APIs, PII redaction, and strictly non-clinical admin automation.',
    pilots: {
      intake: 'Referral PDF parsing, missing-document follow-up drafts, and structured intake routing into Cliniko or Halaxy.',
      compliance: 'NDIS service-agreement budget checks, clinician AHPRA/WWCC expiry alerts, and claiming anomaly flags.',
      planning: 'Cancellation waitlist triage and shift-roster coverage drafts reviewed by clinic coordinators.',
    },
  },
  hr: {
    id: 'hr',
    label: 'HR, Recruitment & Workforce Operations',
    stacks: 'Employment Hero, JobAdder, Bullhorn, Seek integrations, and payroll platforms.',
    compliance: 'Fair Work alignment and Australian anti-discrimination safeguards: AI drafts shortlists with explicit criteria; humans own every hiring decision.',
    pilots: {
      intake: 'High-volume CV and licence extraction against transparent role checklists with full audit trails.',
      compliance: 'Right-to-work, white-card, police-check, and induction document verification queues.',
      planning: 'Structured candidate interview briefs, onboarding pack assembly, and policy Q&A grounded in your employee handbook.',
    },
  },
  supply_chain: {
    id: 'supply_chain',
    label: 'Supply Chain, Freight & Warehousing',
    stacks: 'Cin7, NetSuite, Pronto, CargoWise, and multi-warehouse 3PL portals.',
    compliance: 'Deterministic SKU, batch, and GST checks with exception quarantine before any dispatch or purchase order fires.',
    pilots: {
      intake: 'Customer purchase-order PDF extraction and freight consignment-note reconciliation.',
      compliance: 'Chain-of-responsibility carrier checks, dangerous-goods declaration flags, and supplier DIFOT scorecards.',
      planning: 'Reorder-point anomaly alerts, slow-moving stock briefs, and branch-transfer recommendations.',
    },
  },
  mining: {
    id: 'mining',
    label: 'Mining, METS & Resources Operations',
    stacks: 'SAP, Pronto, MEX maintenance systems, SharePoint, and site safety registers.',
    compliance: 'Site safety and audit traceability: read-only summaries with direct citations back to engineering specs and SOPs.',
    pilots: {
      intake: 'Mine-spec RFP compliance extraction and maintenance work-order defect classification.',
      compliance: 'Subcontractor VOC, site-induction, and equipment calibration verification queues.',
      planning: 'Shift handover digest generation and spare-parts lead-time exception flagging.',
    },
  },
  agriculture: {
    id: 'agriculture',
    label: 'Agriculture, Agribusiness & Regional Supply',
    stacks: 'Agworld, Xero, weighbridge software, export compliance templates, and freight sheets.',
    compliance: 'Offline-resilient capture for regional sites and verifiable QA export documentation.',
    pilots: {
      intake: 'Weighbridge ticket, chemical docket, and grain/produce delivery-note extraction into accounting.',
      compliance: 'QA accreditation checklists, biosecurity log assembly, and seasonal worker onboarding packs.',
      planning: 'Regional freight dispatch reconciliation and weekly paddock-to-margin summary briefs.',
    },
  },
};

export function pickOperationsVertical(raw = {}) {
  const vertical = OPS_VERTICALS[raw.vertical] || OPS_VERTICALS.healthcare;
  const focus = ['intake', 'compliance', 'planning'].includes(raw.focus) ? raw.focus : 'intake';
  const sensitivity = raw.sensitivity === 'high' ? 'high' : 'commercial';

  const gate = sensitivity === 'high'
    ? 'Mandatory two-step human approval, strict PII redaction, and zero unsupervised external writes.'
    : 'Automated schema validation plus named supervisor review on any flagged exception.';

  return {
    verticalLabel: vertical.label,
    typicalStack: vertical.stacks,
    complianceRule: vertical.compliance,
    recommendedPilot: vertical.pilots[focus],
    approvalGate: gate,
  };
}
