// All copy for the site. Pages are generated from this file by scripts/build-pages.mjs.
// Facts come from the client's template export (_legacy-export/) and its research notes only.
// Legal procedures are written as proper nouns (Bail, Divorce, Arbitration…).
// Contact details are still awaited from the client: leave a field empty and the site hides it.

export const site = {
  firm: 'Chambers of Anmol Kheta & Tanya Srivastava',
  short: 'Kheta & Srivastava',
  name: 'Anmol Kheta & Tanya Srivastava',
  descriptor: 'Advocates, Solicitors & Legal Consultants',
  tagline: 'Scholarship in the service of the law.',
  city: 'New Delhi',
  phone: '', // e.g. '+91 98xxx xxxxx'
  email: '', // e.g. 'chambers@example.in'
  whatsapp: '', // digits only, with country code, e.g. '9198xxxxxxxx'
  address: '', // office address
  url: 'https://kheta-srivastava.vercel.app',
};

export const courts = [
  {
    tier: 'I',
    name: 'District Courts',
    note: 'Trials, Bail, Cheque Bounce complaints and Recovery Suits before the courts of Delhi, including Saket Court.',
  },
  {
    tier: 'II',
    name: 'Delhi High Court',
    note: 'Writ Petitions, Criminal Revisions, Appeals and Commercial matters on the original and appellate side.',
  },
  {
    tier: 'III',
    name: 'Supreme Court of India',
    note: 'Special Leave Petitions, Civil and Criminal Appeals, Transfer Petitions and constitutional challenges.',
  },
];

export const values = [
  { k: 'Integrity', t: 'We hold every brief to the highest ethical standard, whoever sits across the table.' },
  { k: 'Accountability', t: 'We own the work. Deadlines, filings and hearings are kept, not explained away.' },
  { k: 'Transparency', t: 'Plain, honest advice on where a matter stands and what it will take.' },
  { k: 'Excellence', t: 'Research first, drafting second, argument last: nothing is left to chance.' },
];

// The three logo directions, used as chapters of the scroll story on the home page.
export const chapters = [
  {
    mark: 'column',
    kicker: 'The column',
    title: 'Built on first principles.',
    text: 'An Ionic column holds up the roof without fuss. So should advice: grounded in statute and precedent, carefully researched, and strong enough to bear the weight of your matter.',
  },
  {
    mark: 'seal',
    kicker: 'The seal',
    title: 'Confidence, kept.',
    text: 'What you tell us stays with us. Every consultation is privileged, every file is handled discreetly, and you hear about your case from us first.',
  },
  {
    mark: 'arc',
    kicker: 'The arc',
    title: 'From the trial court to the top.',
    text: 'A matter rarely ends where it begins. We follow it through the District Courts, the Delhi High Court and the Supreme Court of India, so the strategy never changes hands.',
  },
];

export const process = [
  { t: 'Confidential Consultation', d: 'We hear you out, read every paper you bring, and explain the law that applies, in confidence.' },
  { t: 'Case Evaluation & Strategy', d: 'We test the facts from every side and settle on a strategy, with the risks and timelines set out plainly.' },
  { t: 'Time-bound Representation', d: 'Pleadings are filed on time and hearings are attended in person. We press for dates, not adjournments.' },
  { t: 'Resolution & After-care', d: 'Orders are followed through to Execution or compliance, and we stay on hand after the matter closes.' },
];

export const groups = [
  ['all', 'All'],
  ['litigation', 'Litigation'],
  ['commercial', 'Commercial'],
  ['family', 'Family'],
];

export const practice = [
  {
    slug: 'criminal-litigation-bail',
    group: 'litigation',
    title: 'Criminal Litigation & Bail',
    short: 'Regular, Anticipatory and Interim Bail, trials and criminal defence, from the Magistrate to the Supreme Court.',
    intro: [
      'When liberty is at stake, the first hours matter. We move quickly on Regular, Anticipatory and Interim Bail, and prepare the defence for the trial that follows.',
      'An accusation is stressful for the person and the family alike. We give clear advice, act promptly and keep you informed at every hearing, from the Magistrate\'s court to the Delhi High Court and the Supreme Court.',
    ],
    services: [
      ['Regular Bail', 'For those already in custody, with a focused application for release.'],
      ['Anticipatory Bail', 'Protection from arrest, sought before it happens.'],
      ['Interim Bail', 'Temporary relief while the main application is decided.'],
      ['Bail under Special Acts', 'Matters under the NDPS Act, POCSO, the NI Act and dowry-related offences.'],
      ['Bail in the higher courts', 'Challenging rejections before the Delhi High Court and the Supreme Court.'],
      ['Modification & Extension of Bail', 'Varying conditions or extending relief as circumstances change.'],
      ['Parole', 'Applications on grounds of conduct or special circumstances.'],
      ['Criminal Trials & Quashing', 'Defence at trial and petitions to quash proceedings without merit.'],
    ],
    steps: ['Urgent consultation and review of the FIR', 'Bail Application drafted and filed', 'Arguments before the court', 'Compliance with conditions and trial strategy'],
  },
  {
    slug: 'supreme-court-appeals-slp',
    group: 'litigation',
    title: 'Supreme Court Appeals & SLPs',
    short: 'Special Leave Petitions, Civil and Criminal Appeals and Transfer Petitions before the Supreme Court of India.',
    intro: [
      'Practice before the Supreme Court of India asks for precise drafting and a sharp point of law. We prepare Special Leave Petitions and Appeals that put the strongest question first.',
      'We also advise on whether a challenge is worth bringing at all: a frank view at the outset saves time, money and anxiety.',
    ],
    services: [
      ['Special Leave Petitions', 'Civil and criminal SLPs against High Court judgments and orders.'],
      ['Civil & Criminal Appeals', 'Statutory and regular appeals, through to final hearing.'],
      ['Transfer Petitions', 'Moving a case between states where justice requires it.'],
      ['Review & Curative Petitions', 'Where an error apparent on the face of the record must be corrected.'],
      ['Article 32 Writ Petitions', 'Enforcement of fundamental rights before the Supreme Court.'],
      ['Interim Relief', 'Stay and protection applications pending the main matter.'],
    ],
    steps: ['Merits review of the impugned order', 'Drafting the SLP and synopsis', 'Admission hearing', 'Final hearing and orders'],
  },
  {
    slug: 'writ-high-court',
    group: 'litigation',
    title: 'Writ Petitions & High Court Matters',
    short: 'Writ Petitions, Criminal Revisions and appeals before the Delhi High Court, on the original and appellate side.',
    intro: [
      'Writ Petitions are a core part of our work. When a public authority acts without jurisdiction, unfairly or not at all, a writ is often the quickest route to a remedy.',
      'We act on service matters, regulatory action, admissions, licensing and the full range of civil and criminal proceedings before the Delhi High Court.',
    ],
    services: [
      ['Writ Petitions', 'Certiorari, mandamus, prohibition and habeas corpus under Article 226.'],
      ['Service Matters', 'Disputes of government employees, including CAT Service matters.'],
      ['Criminal Revisions & Petitions', 'Revisions, quashing and Section 482 / 528 BNSS petitions.'],
      ['Civil Appeals', 'First and second appeals from the trial courts.'],
      ['Contempt Petitions', 'Securing compliance with the court\'s own orders.'],
    ],
    steps: ['Cause of action and limitation reviewed', 'Petition drafted with documents', 'Notice and interim relief', 'Arguments and final judgment'],
  },
  {
    slug: 'cheque-bounce-ni-act',
    group: 'commercial',
    title: 'Cheque Bounce (NI Act)',
    short: 'Complaints and defence under Section 138 of the Negotiable Instruments Act, from Legal Notice to Appeal.',
    intro: [
      'Cheque Bounce cases are time-bound: a missed deadline can cost the claim. We act for complainants and for the accused, with the same care for the statutory timeline.',
      'From the first Legal Notice to Compounding, Settlement or Appeal, you get a clear strategy and steady representation in the criminal courts of Delhi.',
    ],
    services: [
      ['Legal Notice', 'Drafting the statutory demand, or a firm reply if you have received one.'],
      ['Section 138 Complaints', 'Filing the complaint in the right court within limitation.'],
      ['Defence of the Accused', 'Testing the debt, the notice and the presumption at trial.'],
      ['Compounding & Settlement', 'Closing the matter on agreed terms at any stage.'],
      ['Recovery Suits', 'Parallel civil recovery of the amount due.'],
      ['Appeals & Revisions', 'Challenging convictions, acquittals and interim orders.'],
    ],
    steps: ['Cheque dishonoured, memo received', 'Legal Notice within 30 days', 'Complaint filed after 15 days of non-payment', 'Trial, Compounding or Appeal'],
  },
  {
    slug: 'commercial-civil-recovery',
    group: 'commercial',
    title: 'Commercial & Civil Recovery',
    short: 'Recovery Suits, Summary Suits, Injunctions, Property Disputes and contract claims.',
    intro: [
      'Commercial and civil recovery is a particular focus of the chambers. We help businesses and individuals recover what they are owed, and defend claims that should not succeed.',
      'Our civil work also covers Property Disputes, Injunctions, contract claims and the drafting that keeps disputes from arising in the first place.',
    ],
    services: [
      ['Recovery & Summary Suits', 'Order XXXVII suits and regular Recovery Suits for money due.'],
      ['Commercial Suits', 'Claims before the Commercial Courts, with pre-institution Mediation.'],
      ['Injunctions', 'Temporary and permanent Injunctions to protect property and rights.'],
      ['Property Disputes', 'Partition, possession, declaration and tenancy matters.'],
      ['Contract Drafting & Disputes', 'Agreements, deeds, MOUs and the disputes that arise from them.'],
      ['Wills & Probate', 'Drafting Wills, Probate and challenges to Wills.'],
      ['Debt Recovery Tribunal', 'Proceedings before the DRT and appeals.'],
    ],
    steps: ['Claim and documents reviewed', 'Legal Notice and Mediation', 'Suit filed and evidence led', 'Decree and Execution'],
  },
  {
    slug: 'arbitration-execution',
    group: 'commercial',
    title: 'Arbitration & Execution',
    short: 'Arbitral proceedings, Section 9 and 34 petitions, and the Execution of Decrees and awards.',
    intro: [
      'A decree or an award is only worth what you can enforce. We take Arbitration from the notice of invocation to the award, and follow it through to Execution.',
      'We also act in court on interim measures, challenges to awards and the Execution of Decrees, so that a win on paper becomes a recovery in fact.',
    ],
    services: [
      ['Arbitral Proceedings', 'Pleadings, evidence and arguments before arbitral tribunals.'],
      ['Section 9 Petitions', 'Interim measures before, during or after Arbitration.'],
      ['Section 11 Petitions', 'Appointment of arbitrators where the other side will not agree.'],
      ['Section 34 Challenges', 'Setting aside, or defending, an arbitral award.'],
      ['Execution of Decrees & Awards', 'Attachment, sale and recovery under Order XXI CPC.'],
    ],
    steps: ['Agreement and dispute reviewed', 'Invocation and tribunal constituted', 'Hearing and award', 'Execution and recovery'],
  },
  {
    slug: 'insolvency-ibc',
    group: 'commercial',
    title: 'Insolvency (IBC)',
    short: 'Applications by operational and financial creditors, and defence of corporate debtors, under the Insolvency and Bankruptcy Code.',
    intro: [
      'The Insolvency and Bankruptcy Code has changed how debts are recovered and how companies are rescued. We advise creditors and corporate debtors on where they stand, and act for them before the adjudicating authority.',
      'We look first at whether Insolvency is the right tool for the dispute. Sometimes a Recovery Suit or Arbitration serves the client better.',
    ],
    services: [
      ['Section 9 Applications', 'Operational creditors, starting with the demand notice.'],
      ['Section 7 Applications', 'Financial creditors seeking to initiate the CIRP.'],
      ['Defence of Corporate Debtors', 'Pre-existing disputes, settlement and withdrawal.'],
      ['Claims in the CIRP', 'Filing and pursuing claims before the resolution professional.'],
    ],
    steps: ['Debt and default assessed', 'Demand notice or application', 'Admission hearing', 'Resolution or settlement'],
  },
  {
    slug: 'matrimonial-family',
    group: 'family',
    title: 'Matrimonial & Family Disputes',
    short: 'Divorce, Child Custody, Maintenance, Domestic Violence and family property, handled with discretion.',
    intro: [
      'Family disputes are among the hardest things a person goes through. We bring calm, confidential advice, and firm representation when it is needed.',
      'We act in Contested and Mutual Divorce, Child Custody, Maintenance and Domestic Violence matters before the Family Courts of Delhi, and encourage Mediation wherever it can work.',
    ],
    services: [
      ['Contested Divorce', 'Under the Hindu Marriage Act, 1955, the Special Marriage Act, 1954 and other personal laws.'],
      ['Mutual Divorce', 'Joint petition, settlement terms and both motions, including for NRI clients.'],
      ['Child Custody & Visitation', 'Arrangements built around the welfare of the child.'],
      ['Maintenance & Alimony', 'Interim and permanent Maintenance, including under Section 144 BNSS.'],
      ['Domestic Violence', 'Protection, residence and monetary orders under the 2005 Act, and their enforcement.'],
      ['Restitution of Conjugal Rights', 'Petitions under Section 9 of the Hindu Marriage Act.'],
      ['Annulment & Judicial Separation', 'Where a marriage is void, voidable or needs a formal pause.'],
      ['Marriage Registration & Adoption', 'Registration of Marriages and legal adoption procedures.'],
    ],
    steps: ['Confidential consultation', 'Petition or reply filed', 'Mediation and counselling', 'Hearings, orders and enforcement'],
  },
];

export const counsel = [
  {
    name: 'Anmol Kheta',
    initials: 'AK',
    role: 'Advocate',
    focus: 'Litigation before the courts of Delhi',
  },
  {
    name: 'Tanya Srivastava',
    initials: 'TS',
    role: 'Advocate',
    focus: 'Writ Petitions and Commercial Recovery',
  },
];

export const faqs = [
  ['Where do you appear?', 'We appear before the District Courts of Delhi, including Saket Court, the Delhi High Court and the Supreme Court of India.'],
  ['Is my first conversation confidential?', 'Yes. Everything you share in a consultation is privileged and stays within the chambers, whether or not you go on to instruct us.'],
  ['What should I bring to a consultation?', 'Any notice, FIR, order, agreement or correspondence connected with the matter. If you are unsure, bring everything: we will sort it.'],
  ['Do you take urgent matters?', 'Yes. Bail, Injunctions and interim relief often cannot wait, and we arrange urgent hearings where the law allows.'],
];

export const disclaimer = [
  'The Bar Council of India does not permit advocates to solicit work or advertise. By clicking “I agree” you acknowledge that:',
  'there has been no advertisement, personal communication, solicitation, invitation or inducement of any sort from us or any of our members to solicit work through this website;',
  'you wish to learn more about us for your own information and use;',
  'any information you obtain or download from this website is at your own volition, and its transmission, receipt or use does not create an advocate–client relationship;',
  'the information on this website is not legal advice. We are not responsible for any consequence of action taken on the basis of it, and you should seek independent legal advice on any legal issue.',
];
