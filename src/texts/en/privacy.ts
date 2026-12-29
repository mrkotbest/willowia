// A legal text, worded after the regulation it names. Words in square brackets are a link,
// and the name of its address follows them.
export const privacy = {
  heading: 'Privacy policy',
  lead: 'In force from 29 December 2026. Drawn up under Articles 13 and 14 of Regulation (EU) 2016/679 (GDPR).',
  controller: {
    heading: 'Controller',
    text: 'The controller of personal data is the operator of the site Willowia (the “Operator”). Contact: [mrkotbest@gmail.com](contact).',
  },
  data: {
    heading: 'Data processed',
    points: [
      'account data: identifier, email address, name, profile picture;',
      'sign-in data: date and time, IP address, browser, list of connected assistants;',
      'content of books, language of the site and of the browser;',
      'technical data of requests: IP address, address of the page, time, browser.',
    ],
    rest: 'Sources: the user; Google, when signing in with Google; the Operator, as regards the address for an invitation.',
  },
  purposes: {
    heading: 'Purposes and legal bases',
    points: [
      'access to the site, keeping of books, reading and changing of books by a connected assistant: performance of a contract, Art.\u00a06(1)(b) GDPR;',
      'security and the correction of faults: legitimate interests of the Operator, Art.\u00a06(1)(f) GDPR.',
    ],
    rest: 'Data is not sold and not used for advertising. No automated decisions are made, including profiling. Signing in is not possible without an email address.',
  },
  google: {
    heading: 'Google user data',
    text: 'The email address, name and profile picture received from Google are used for signing in. The name and address are also displayed in the account and passed on to the provider of a connected assistant (section\u00a05), and the address is used for notices (section\u00a011). Google user data is not used for any other purpose. Its use adheres to the [Google API Services User Data Policy](google), including the Limited Use requirements.',
  },
  recipients: {
    heading: 'Recipients',
    points: [
      'WorkOS, Inc. (USA): authentication;',
      'Vercel Inc. (USA): hosting;',
      'Neon, LLC and Databricks, Inc. (USA): database, located in Frankfurt;',
      'the provider of an assistant connected by the user (for example OpenAI or Anthropic): the content of books read by the assistant and, at its request, the name and email address. The provider acts as an independent controller.',
    ],
  },
  transfer: {
    heading: 'Transfer to the USA',
    text: 'Bases: the adequacy decision of the European Commission on the EU-US Data Privacy Framework, Art.\u00a045 GDPR (Vercel, Neon, Databricks); [standard contractual clauses](clauses), Art.\u00a046 GDPR (WorkOS).',
  },
  retention: {
    heading: 'Retention periods',
    points: [
      'account, books and sign-in records: until the account is deleted, no later than one month after receipt of the request;',
      'deleted books, sections, cards and texts: 30 days in the trash, then erased for good, as a rule within a day;',
      'backups of the database: 30 days after deletion;',
      'technical logs: up to one day with the Operator, thereafter under the [policy of Vercel](vercel).',
    ],
  },
  cookies: {
    heading: 'Cookies',
    text: 'Only cookies necessary for functions requested by the user are used, Art.\u00a05(3) of Directive 2002/58/EC:',
    points: [
      'session, up to 400 days: contains the email address, name and a link to the profile picture in encrypted form;',
      'sign-in, 10 minutes;',
      'settings, 400 days: language, appearance, width and visibility of the list of sections, width of the list of cards, the book last opened.',
    ],
    rest: 'No analytics or advertising cookies are used.',
  },
  rights: {
    heading: 'Rights of the user',
    text: 'Access, rectification, erasure, restriction of processing and data portability, Art.\u00a015 to 20 GDPR. Requests are sent to the address in section 1; the reply is given free of charge within one month. The user has the right to lodge a complaint with a supervisory authority at the place of residence, place of work or place of the alleged infringement, Art.\u00a077 GDPR.',
  },
  objection: {
    heading: 'Right to object',
    text: 'The user has the right to object at any time, on grounds relating to their particular situation, to processing based on legitimate interests, Art.\u00a021 GDPR.',
  },
  changes: {
    heading: 'Changes',
    text: 'The Operator gives notice of material changes by email before they take effect.',
  },
};
