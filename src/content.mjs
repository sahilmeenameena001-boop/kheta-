// All copy for the site. Pages are generated from this file by scripts/build-pages.mjs.
// Source: CONTENT/inex-chambers-of-anmol-kheta-tanya-srivastava-v2.json (INEX research, verified court records,
// as of 2026-12-07). Only blocks marked "verified" (and the inferred procedural stages) are used; empty INEX
// blocks (working philosophy, vision, contact details…) are left out rather than invented.
// Bar Council Rule 36: no claims of expertise, specialisation, experience or track record. Describe what the
// work involves instead. Legal procedures are written as proper nouns (Bail, Writ Petitions, Arbitration…).
// Contact details are still awaited from the client: leave a field empty and the site hides it.

export const site = {
  firm: 'Chambers of Anmol Kheta & Tanya Srivastava',
  short: 'Kheta & Srivastava',
  name: 'Anmol Kheta & Tanya Srivastava',
  descriptor: 'Advocates',
  tagline: 'Litigation. Arbitration. Family Courts.',
  city: 'New Delhi',
  phone: '+91 90962 34666',
  email: '', // e.g. 'chambers@example.in'
  whatsapp: '919096234666', // same number; the contact form opens WhatsApp with the enquiry
  address: '', // office address
  linkedin: 'https://www.linkedin.com/in/anmol-kheta-33533843',
  url: 'https://kheta-srivastava.vercel.app',
};

// INEX overview.personal_introduction / overview.professional_identity
export const intro =
  'Chambers of Anmol Kheta & Tanya Srivastava represents clients across multiple forums in Delhi, including the Supreme Court of India and the Family Courts at Saket, Tis Hazari, Karkardooma, Rohini and Dwarka.';

export const statement =
  'We appear in Criminal Litigation, Supreme Court Appeals and Special Leave Petitions, Commercial Recovery, Cheque Bounce cases under the Negotiable Instruments Act, Writ Petitions, Insolvency and Arbitration: from the Magistrate’s court to the Supreme Court of India.';

// The forums strip under the hero
export const forumStrip = ['Supreme Court of India', 'High Court', 'Family Courts, Delhi', 'Central Administrative Tribunal'];

// INEX practice.courts_jurisdiction, grouped into three tiers for the colonnade
export const courts = [
  {
    tier: 'I',
    name: 'District, Family & Magistrate Courts',
    note: 'Family Courts at Saket, Tis Hazari, Karkardooma and Dwarka; Chief Metropolitan Magistrates at Tis Hazari and Saket; District & Sessions Courts at Rohini and Dwarka.',
  },
  {
    tier: 'II',
    name: 'High Court & Tribunals',
    note: 'Bail Applications, Criminal Petitions, Writ Petitions and Arbitration Petitions before the High Court, and service matters before the Central Administrative Tribunal, Delhi.',
  },
  {
    tier: 'III',
    name: 'Supreme Court of India',
    note: 'Special Leave Petitions (Civil and Criminal), Civil and Criminal Appeals, Transfer Petitions and Writ Petitions under the Constitution of India.',
  },
];

// INEX practice.courts_jurisdiction, in full, for the contact and about pages
export const forums = [
  ['Supreme Court of India', 'New Delhi'],
  ['Family Courts, Delhi', 'Saket (South), Tis Hazari (West), Karkardooma (Shahdara and North East), Dwarka (South West)'],
  ['Chief Metropolitan Magistrates, Delhi', 'Tis Hazari (West), Saket (South), Karkardooma (Shahdara)'],
  ['District & Sessions Courts, Delhi', 'Rohini (North West), Dwarka (South West)'],
  ['Central Administrative Tribunal', 'Delhi'],
];

// INEX advantage.personal_values ("expertise" dropped: flagged under Rule 36)
export const values = [
  { k: 'Integrity', t: 'Every application, petition and reply is filed on the record as it stands, and argued on the law as it is.' },
  { k: 'Trust', t: 'You are told where your matter stands at each stage: notice, reply, status report, hearing and order.' },
  { k: 'Discretion', t: 'Family, criminal and commercial disputes are personal. What you share with the chambers stays with the chambers.' },
];

// The three logo directions, used as chapters of the scroll story on the home page.
export const chapters = [
  {
    mark: 'column',
    kicker: 'The column',
    title: 'Grounded in statute.',
    text: 'The work rests on the law that governs it: the Bharatiya Nyaya Sanhita and Nagarik Suraksha Sanhita, the Negotiable Instruments Act, the Constitution of India, the Arbitration and Conciliation Act, the Insolvency and Bankruptcy Code and the Code of Civil Procedure.',
  },
  {
    mark: 'seal',
    kicker: 'The seal',
    title: 'Integrity, trust, discretion.',
    text: 'The three values the chambers works by. A matter is handled on its record, the client is kept informed at every stage, and what is shared in confidence stays in confidence.',
  },
  {
    mark: 'arc',
    kicker: 'The arc',
    title: 'From the Magistrate to the Supreme Court.',
    text: 'The advocates appear before the Magistrate, Family and Sessions courts of Delhi, the High Court, the Central Administrative Tribunal and the Supreme Court of India, so a matter can be followed through every forum it reaches.',
  },
];

// INEX litigation.roles_responsibilities: the stages every proceeding passes through
export const process = [
  { t: 'Filing', d: 'The application, petition or appeal is drafted and filed before the roster or subject bench.' },
  { t: 'Notice', d: 'Notice is secured to the State, the Additional Public Prosecutor, the complainant or the respondents.' },
  { t: 'Replies & Status Reports', d: 'Counter-affidavits, replies and investigation status reports are received and answered.' },
  { t: 'Arguments', d: 'The matter is argued at the hearing, within the statutory timelines where they apply.' },
  { t: 'Orders', d: 'The order or judgment is obtained: granting or refusing relief, quashing, allowing, dismissing or disposing with directions.' },
];

export const groups = [
  ['all', 'All'],
  ['litigation', 'Litigation & Appeals'],
  ['commercial', 'Commercial & Arbitration'],
];

// INEX practice.areas_of_practice, with practice.matters_proceedings, practice.procedural_work and
// practice.statutory_framework distributed to the areas they belong to.
const STAGES = {
  general: ['Filing of the application or petition', 'Notice to the other side', 'Replies and status reports', 'Arguments at the hearing', 'Order or judgment'],
  bail: ['Bail Application filed', 'Notice to the State or Additional Public Prosecutor', 'Status report from the investigation', 'Oral arguments', 'Order granting or refusing Bail'],
  writ: ['Writ Petition filed before the roster or subject bench', 'Notice to the respondents', 'Counter-affidavits and rejoinders', 'Final hearing on legality', 'Judgment allowing, dismissing or disposing with directions'],
  arbitration: ['Petition filed before the arbitration roster', 'Notice to the respondents', 'Replies received', 'Arguments within statutory timelines', 'Orders on appointment, interim relief or the award'],
  quash: ['Criminal Petition filed before the roster bench', 'Notice to the State and the complainant', 'Investigation status report', 'Arguments on abuse of process', 'Order quashing the proceedings or dismissing the petition'],
};

export const practice = [
  {
    slug: 'criminal-litigation',
    group: 'litigation',
    title: 'Criminal Litigation',
    tagline: 'Criminal Appeals. Bail Applications.',
    short: 'Criminal Appeals, Special Leave Petitions (Criminal), Bail Applications and Quashing Petitions.',
    intro: [
      'Tanya Srivastava and Anmol Kheta represent clients in Criminal Appeals, Special Leave Petitions (Criminal) and Bail Applications before the Supreme Court and the District & Sessions Judges of Delhi.',
      'Before the High Court, the advocates appear in Bail Applications, criminal miscellaneous cases and petitions for Quashing of proceedings, including those that arise from Cheque Bounce allegations.',
    ],
    services: [
      ['Bail Applications', 'Filing the application, securing notice to the State or the Additional Public Prosecutor, obtaining the status report and arguing for Bail.'],
      ['Quashing Petitions', 'Petitions before the High Court to quash proceedings that amount to an abuse of process.'],
      ['Criminal Miscellaneous Petitions', 'Miscellaneous applications and petitions in pending criminal proceedings.'],
      ['Criminal Appeals', 'Appeals before the District & Sessions Judges and the Supreme Court.'],
      ['Special Leave Petitions (Criminal)', 'Petitions before the Supreme Court against judgments and orders in criminal matters.'],
      ['Magistrate & Sessions Proceedings', 'Appearances before the Chief Metropolitan Magistrates at Tis Hazari and Saket, and the Sessions Courts at Rohini and Dwarka.'],
    ],
    law: ['Bharatiya Nyaya Sanhita, 2023', 'Bharatiya Nagarik Suraksha Sanhita, 2023', 'Bharatiya Sakshya Adhiniyam, 2023'],
    forums: ['Supreme Court of India', 'High Court', 'District & Sessions Courts, Rohini and Dwarka', 'Chief Metropolitan Magistrates, Tis Hazari and Saket'],
    steps: STAGES.bail,
  },
  {
    slug: 'supreme-court-appeals-slp',
    group: 'litigation',
    title: 'Supreme Court Appeals & SLPs',
    tagline: 'Civil Appeals. Transfer Petitions.',
    short: 'Special Leave Petitions (Civil), Civil Appeals and Transfer Petitions before the Supreme Court of India.',
    intro: [
      'The advocates appear in Special Leave Petitions (Civil), Civil Appeals and Transfer Petitions before the Supreme Court of India.',
      'These are civil disputes that call for appellate intervention at the highest judicial level, carried up from the District & Sessions Judges and the courts below.',
    ],
    services: [
      ['Special Leave Petitions (Civil)', 'Petitions seeking leave to appeal against judgments and orders in civil matters.'],
      ['Civil Appeals', 'Appeals before the Supreme Court, through to final hearing.'],
      ['Transfer Petitions', 'Petitions to transfer proceedings from one court to another.'],
    ],
    law: ['Constitution of India', 'Code of Civil Procedure, 1908'],
    forums: ['Supreme Court of India', 'District & Sessions Courts, Delhi'],
    steps: STAGES.general,
  },
  {
    slug: 'writ-high-court',
    group: 'litigation',
    title: 'Writ & High Court Matters',
    tagline: 'Writ Petitions. Constitutional Law.',
    short: 'Writ Petitions under the Constitution of India, before the High Court and the Supreme Court.',
    intro: [
      'The advocates appear in Writ Petitions (Civil) before the Supreme Court, in matters arising under the Constitution of India, including fundamental rights and constitutional challenges.',
      'Before the High Court, Writ Petitions cover constitutional and administrative law issues that need intervention through the writ jurisdiction.',
    ],
    services: [
      ['Writ Petitions (Civil)', 'Petitions before the Supreme Court on fundamental rights and constitutional challenges.'],
      ['High Court Writ Petitions', 'Constitutional and administrative law matters before the High Court.'],
      ['Counter-affidavits & Hearings', 'Answering counter-affidavits and arguing the final hearing on legality.'],
    ],
    law: ['Constitution of India'],
    forums: ['Supreme Court of India', 'High Court'],
    steps: STAGES.writ,
  },
  {
    slug: 'civil-miscellaneous-litigation',
    group: 'litigation',
    title: 'Civil & Miscellaneous Litigation',
    tagline: 'Original Applications. Administrative Tribunal.',
    short: 'Original Applications and Review Petitions, including before the Central Administrative Tribunal, Delhi.',
    intro: [
      'The advocates appear in Original Applications and Review Petitions before the Principal Judge and the Central Administrative Tribunal, Delhi.',
      'Before the Tribunal, the work concerns administrative and service law disputes of government employees. The civil matters are governed by the Code of Civil Procedure, the Limitation Act and the Indian Contract Act.',
    ],
    services: [
      ['Original Applications', 'Service and administrative disputes before the Central Administrative Tribunal, Delhi.'],
      ['Review Petitions', 'Seeking review of orders by the court or tribunal that passed them.'],
      ['Civil Proceedings', 'Civil disputes before the Principal Judge.'],
    ],
    law: ['Code of Civil Procedure, 1908', 'Limitation Act, 1963', 'Indian Contract Act, 1872'],
    forums: ['Central Administrative Tribunal, Delhi', 'Principal Judge, Delhi'],
    steps: STAGES.general,
  },
  {
    slug: 'commercial-recovery',
    group: 'commercial',
    title: 'Commercial Recovery',
    tagline: 'Execution Applications. Contract Disputes.',
    short: 'Execution Applications and Special Leave Petitions for the recovery of commercial debts and enforcement of contracts.',
    intro: [
      'The chambers handles Execution Applications and Special Leave Petitions (Civil) before the Supreme Court and the Chief Metropolitan Magistrate, South, Saket Court.',
      'These matters arise under the Indian Contract Act, the Specific Relief Act and the Companies Act, and concern the recovery of commercial debts and the enforcement of contractual obligations.',
    ],
    services: [
      ['Execution Applications', 'Enforcing decrees and awards so that a judgment becomes a recovery.'],
      ['Recovery of Commercial Debts', 'Proceedings to recover sums due under commercial dealings.'],
      ['Enforcement of Contracts', 'Specific performance and other relief for contractual obligations.'],
      ['Special Leave Petitions (Civil)', 'Carrying recovery disputes to the Supreme Court where required.'],
    ],
    law: ['Indian Contract Act, 1872', 'Specific Relief Act, 1963', 'Companies Act, 2013'],
    forums: ['Supreme Court of India', 'Chief Metropolitan Magistrate, South, Saket Court'],
    steps: STAGES.general,
  },
  {
    slug: 'cheque-bounce-ni-act',
    group: 'commercial',
    title: 'Cheque Bounce / NI Act',
    tagline: 'Negotiable Instruments. Criminal Appeals.',
    short: 'Cheque Bounce cases under the Negotiable Instruments Act, from Bail and Quashing to appeals in the Supreme Court.',
    intro: [
      'Representation includes Special Leave Petitions (Criminal) and Criminal Appeals before the Supreme Court in Cheque Bounce cases under the Negotiable Instruments Act.',
      'Before the High Court, the advocates appear in Bail Applications and Quashing Petitions arising from Cheque Bounce allegations.',
    ],
    services: [
      ['Special Leave Petitions (Criminal)', 'Challenges before the Supreme Court in Cheque Bounce matters.'],
      ['Criminal Appeals', 'Appeals against convictions and acquittals under the NI Act.'],
      ['Bail Applications', 'Bail in Cheque Bounce cases before the High Court.'],
      ['Quashing Petitions', 'Petitions to quash Cheque Bounce proceedings before the High Court.'],
    ],
    law: ['Negotiable Instruments Act, 1881', 'Bharatiya Nagarik Suraksha Sanhita, 2023', 'Code of Criminal Procedure, 1973'],
    forums: ['Supreme Court of India', 'High Court'],
    steps: STAGES.quash,
  },
  {
    slug: 'insolvency-company-law',
    group: 'commercial',
    title: 'Insolvency & Company Law',
    tagline: 'Insolvency Appeals. Company Law.',
    short: 'Civil Appeals before the Supreme Court in insolvency and company law matters.',
    intro: [
      'The chambers handles Civil Appeals before the Supreme Court involving insolvency and company law matters.',
      'These arise under the Insolvency and Bankruptcy Code, 2016, the Companies Act and the Code of Civil Procedure.',
    ],
    services: [
      ['Insolvency Appeals', 'Civil Appeals before the Supreme Court under the Insolvency and Bankruptcy Code.'],
      ['Company Law Matters', 'Disputes under the Companies Act, 2013.'],
    ],
    law: ['Insolvency and Bankruptcy Code, 2016', 'Companies Act, 2013', 'Code of Civil Procedure, 1908'],
    forums: ['Supreme Court of India'],
    steps: STAGES.general,
  },
  {
    slug: 'arbitration',
    group: 'commercial',
    title: 'Arbitration',
    tagline: 'Arbitration Appeals. Civil Proceedings.',
    short: 'Arbitration Petitions before the High Court and appeals in the Supreme Court on the enforcement and challenge of awards.',
    intro: [
      'Representation in Civil Appeals before the Supreme Court on matters under the Arbitration and Conciliation Act, involving the enforcement and challenge of arbitral awards.',
      'Before the High Court, the advocates handle Arbitration Petitions and related applications: appointments, interim relief and awards.',
    ],
    services: [
      ['Arbitration Petitions', 'Petitions filed before the arbitration roster of the High Court.'],
      ['Appointment of Arbitrators', 'Applications for the appointment of the tribunal.'],
      ['Interim Relief', 'Applications for interim measures in aid of Arbitration.'],
      ['Enforcement & Challenge of Awards', 'Civil Appeals before the Supreme Court on arbitral awards.'],
    ],
    law: ['Arbitration and Conciliation Act, 1996', 'Code of Civil Procedure, 1908'],
    forums: ['Supreme Court of India', 'High Court'],
    steps: STAGES.arbitration,
  },
];

// INEX identity.firm_advocates, approach.academic_journey, overview.background, contact.linkedin_profile
export const counsel = [
  {
    name: 'Tanya Srivastava',
    initials: 'TS',
    role: 'Advocate',
    photo: 'ts-court',
    office: 'ts-office',
    notes: ['Enrolled 2017, Bar Council of Delhi (D/5404/2017)', 'Diploma in Corporate Law, ILS Law College (2015)', 'Diploma in Intellectual Property Law, Symbiosis Law School, Pune (2014)'],
  },
  {
    name: 'Anmol Anil Kheta',
    initials: 'AK',
    role: 'Advocate',
    photo: 'ak-court',
    office: 'ak-office',
    notes: ['Appears before the Supreme Court of India and the courts of Delhi'],
    link: ['LinkedIn', 'https://www.linkedin.com/in/anmol-kheta-33533843'],
  },
];

export const about = [
  'Chambers of Anmol Kheta & Tanya Srivastava was founded by Ms. Tanya Srivastava and Anmol Anil Kheta, who earlier worked as associates in several law chambers on criminal, civil and arbitration matters.',
  'The practice covers Criminal Litigation, Supreme Court Appeals and Special Leave Petitions, Commercial Recovery, civil and miscellaneous litigation, Cheque Bounce cases under the Negotiable Instruments Act, Writ Petitions, Insolvency and company law, and Arbitration.',
  'The advocates appear before the Supreme Court of India, the High Court, the Family Courts and Chief Metropolitan Magistrates at Saket, Tis Hazari and Karkardooma, the District & Sessions Courts at Rohini and Dwarka, and the Central Administrative Tribunal, Delhi.',
];

export const faqs = [
  ['Where do the advocates appear?', 'Before the Supreme Court of India, the High Court, the Family Courts and Chief Metropolitan Magistrates at Saket, Tis Hazari and Karkardooma, the District & Sessions Courts at Rohini and Dwarka, and the Central Administrative Tribunal, Delhi.'],
  ['What kinds of matters does the chambers take?', 'Criminal Litigation and Bail, Supreme Court Appeals and Special Leave Petitions, Writ Petitions, civil and service matters, Commercial Recovery, Cheque Bounce cases, Insolvency and company law, and Arbitration.'],
  ['Which laws does the work involve?', 'Among others, the Bharatiya Nyaya Sanhita, the Bharatiya Nagarik Suraksha Sanhita, the Negotiable Instruments Act, the Constitution of India, the Arbitration and Conciliation Act, the Insolvency and Bankruptcy Code, the Indian Contract Act and the Code of Civil Procedure.'],
  ['Is a first conversation confidential?', 'Yes. Discretion is one of the values the chambers works by. What you share stays within the chambers, whether or not you go on to instruct the advocates.'],
];

export const disclaimer = [
  'The Bar Council of India does not permit advocates to solicit work or advertise. By clicking “I agree” you acknowledge that:',
  'there has been no advertisement, personal communication, solicitation, invitation or inducement of any sort from us or any of our members to solicit work through this website;',
  'you wish to learn more about us for your own information and use;',
  'any information you obtain or download from this website is at your own volition, and its transmission, receipt or use does not create an advocate–client relationship;',
  'the information on this website is not legal advice. We are not responsible for any consequence of action taken on the basis of it, and you should seek independent legal advice on any legal issue.',
];
