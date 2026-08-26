// The 128 civics questions of the 2025 USCIS naturalization civics test
// (applications filed on or after Oct 20, 2025: 20 questions asked, 12 correct to pass).
//
// `answers` holds every USCIS-acceptable answer. The quiz picks ONE of them as the
// correct option each time a test starts, rotating so that over repeated tests you
// are exposed to all acceptable answers.
//
// `distractors` are plausible but wrong options; three are drawn per question.
//
// Officeholder answers (`variable: true`) are current as of mid-2026 — always verify
// at uscis.gov/citizenship/testupdates before your interview.
// State-specific questions (`stateSpecific: true`) depend on where you live and are
// configured in Settings.

export type Section =
  | "Principles of American Government"
  | "System of Government"
  | "Rights and Responsibilities"
  | "Colonial Period and Independence"
  | "1800s"
  | "Recent American History"
  | "Symbols"
  | "Holidays";

export interface Question {
  id: number;
  section: Section;
  question: string;
  answers: string[];
  distractors: string[];
  /** Answer may change due to elections or appointments */
  variable?: boolean;
  /** Answer depends on the user's state; configured in Settings */
  stateSpecific?: boolean;
  note?: string;
  /**
   * "Name five of the 13 original states" style questions: the multiple-choice
   * `answers` are only sample groupings, so typed mode grades against the full
   * pool and requires `count` distinct items from it.
   */
  listAnswer?: { count: number; pool: string[] };
}

const VERIFY_NOTE =
  "This answer can change with elections or appointments. Verify at uscis.gov/citizenship/testupdates.";

export const QUESTIONS: Question[] = [
  // ============ AMERICAN GOVERNMENT — A: Principles of American Government ============
  {
    id: 1,
    section: "Principles of American Government",
    question: "What is the form of government of the United States?",
    answers: [
      "Republic",
      "Constitution-based federal republic",
      "Representative democracy",
    ],
    distractors: [
      "Direct democracy",
      "Parliamentary monarchy",
      "Confederation of independent states",
      "Unitary state",
    ],
  },
  {
    id: 2,
    section: "Principles of American Government",
    question: "What is the supreme law of the land?",
    answers: ["(U.S.) Constitution"],
    distractors: [
      "The Declaration of Independence",
      "The Bill of Rights",
      "Federal law",
      "The Articles of Confederation",
    ],
  },
  {
    id: 3,
    section: "Principles of American Government",
    question: "Name one thing the U.S. Constitution does.",
    answers: [
      "Forms the government",
      "Defines powers of government",
      "Defines the parts of government",
      "Protects the rights of the people",
    ],
    distractors: [
      "Declares independence from Britain",
      "Establishes the national anthem",
      "Sets the number of states",
      "Creates political parties",
    ],
  },
  {
    id: 4,
    section: "Principles of American Government",
    question:
      "The U.S. Constitution starts with the words “We the People.” What does “We the People” mean?",
    answers: [
      "Self-government",
      "Popular sovereignty",
      "Consent of the governed",
      "People should govern themselves",
      "(Example of) social contract",
    ],
    distractors: [
      "Rule by the states",
      "Government by the wealthy",
      "Rule by a single leader",
      "Only citizens born in the U.S. can vote",
    ],
  },
  {
    id: 5,
    section: "Principles of American Government",
    question: "How are changes made to the U.S. Constitution?",
    answers: ["Amendments", "The amendment process"],
    distractors: [
      "A presidential executive order",
      "A Supreme Court ruling",
      "A national referendum",
      "A new Constitutional Convention every 10 years",
    ],
  },
  {
    id: 6,
    section: "Principles of American Government",
    question: "What does the Bill of Rights protect?",
    answers: [
      "(The basic) rights of Americans",
      "(The basic) rights of people living in the United States",
    ],
    distractors: [
      "The powers of the federal government",
      "The rights of the states only",
      "The rights of elected officials",
      "The borders of the United States",
    ],
  },
  {
    id: 7,
    section: "Principles of American Government",
    question: "How many amendments does the U.S. Constitution have?",
    answers: ["Twenty-seven (27)"],
    distractors: ["Ten (10)", "Twenty-one (21)", "Thirty-three (33)", "Fifty (50)"],
  },
  {
    id: 8,
    section: "Principles of American Government",
    question: "Why is the Declaration of Independence important?",
    answers: [
      "It says America is free from British control",
      "It says all people are created equal",
      "It identifies inherent rights",
      "It identifies individual freedoms",
    ],
    distractors: [
      "It created the three branches of government",
      "It ended the Civil War",
      "It established the Supreme Court",
      "It gave women the right to vote",
    ],
  },
  {
    id: 9,
    section: "Principles of American Government",
    question:
      "What founding document said the American colonies were free from Britain?",
    answers: ["Declaration of Independence"],
    distractors: [
      "The U.S. Constitution",
      "The Bill of Rights",
      "The Mayflower Compact",
      "The Federalist Papers",
    ],
  },
  {
    id: 10,
    section: "Principles of American Government",
    question:
      "Name two important ideas from the Declaration of Independence and the U.S. Constitution.",
    answers: [
      "Equality and liberty",
      "Liberty and natural rights",
      "Social contract and limited government",
      "Natural rights and self-government",
      "Limited government and equality",
      "Self-government and liberty",
    ],
    distractors: [
      "Monarchy and empire",
      "Colonialism and taxation",
      "Central planning and state religion",
      "Hereditary rule and censorship",
    ],
    note: "Acceptable ideas: equality, liberty, social contract, natural rights, limited government, self-government (any two).",
  },
  {
    id: 11,
    section: "Principles of American Government",
    question:
      "The words “Life, Liberty, and the pursuit of Happiness” are in what founding document?",
    answers: ["Declaration of Independence"],
    distractors: [
      "The U.S. Constitution",
      "The Bill of Rights",
      "The Emancipation Proclamation",
      "The Gettysburg Address",
    ],
  },
  {
    id: 12,
    section: "Principles of American Government",
    question: "What is the economic system of the United States?",
    answers: ["Capitalism", "Free market economy"],
    distractors: [
      "Socialism",
      "Communism",
      "Feudalism",
      "A centrally planned economy",
    ],
  },
  {
    id: 13,
    section: "Principles of American Government",
    question: "What is the rule of law?",
    answers: [
      "Everyone must follow the law",
      "Leaders must obey the law",
      "Government must obey the law",
      "No one is above the law",
    ],
    distractors: [
      "The president makes the laws",
      "Judges are above the law",
      "Laws only apply to citizens",
      "The military enforces all laws",
    ],
  },
  {
    id: 14,
    section: "Principles of American Government",
    question: "Many documents influenced the U.S. Constitution. Name one.",
    answers: [
      "Declaration of Independence",
      "Articles of Confederation",
      "Federalist Papers",
      "Anti-Federalist Papers",
      "Virginia Declaration of Rights",
      "Fundamental Orders of Connecticut",
      "Mayflower Compact",
      "Iroquois Great Law of Peace",
    ],
    distractors: [
      "The Emancipation Proclamation",
      "The Monroe Doctrine",
      "The Treaty of Versailles",
      "The Gettysburg Address",
    ],
  },
  {
    id: 15,
    section: "Principles of American Government",
    question: "There are three branches of government. Why?",
    answers: [
      "So one part does not become too powerful",
      "Checks and balances",
      "Separation of powers",
    ],
    distractors: [
      "To create more government jobs",
      "So each state has its own branch",
      "Because Britain had three branches",
      "To make passing laws faster",
    ],
  },

  // ============ AMERICAN GOVERNMENT — B: System of Government ============
  {
    id: 16,
    section: "System of Government",
    question: "Name the three branches of government.",
    answers: [
      "Legislative, executive, and judicial",
      "Congress, president, the courts",
    ],
    distractors: [
      "Federal, state, and local",
      "Senate, House, and president",
      "Military, police, and courts",
      "President, vice president, and Cabinet",
    ],
  },
  {
    id: 17,
    section: "System of Government",
    question:
      "The President of the United States is in charge of which branch of government?",
    answers: ["Executive branch"],
    distractors: [
      "Legislative branch",
      "Judicial branch",
      "All three branches",
      "The state governments",
    ],
  },
  {
    id: 18,
    section: "System of Government",
    question: "What part of the federal government writes laws?",
    answers: [
      "(U.S.) Congress",
      "(U.S. or national) legislature",
      "Legislative branch",
    ],
    distractors: [
      "The president",
      "The Supreme Court",
      "The Cabinet",
      "The state governors",
    ],
  },
  {
    id: 19,
    section: "System of Government",
    question: "What are the two parts of the U.S. Congress?",
    answers: ["Senate and House (of Representatives)"],
    distractors: [
      "Senate and Supreme Court",
      "House of Lords and House of Commons",
      "Congress and Parliament",
      "Executive and legislative",
    ],
  },
  {
    id: 20,
    section: "System of Government",
    question: "Name one power of the U.S. Congress.",
    answers: ["Writes laws", "Declares war", "Makes the federal budget"],
    distractors: [
      "Signs bills into law",
      "Commands the military",
      "Interprets laws",
      "Appoints federal judges",
    ],
  },
  {
    id: 21,
    section: "System of Government",
    question: "How many U.S. senators are there?",
    answers: ["One hundred (100)"],
    distractors: ["Fifty (50)", "Four hundred thirty-five (435)", "Two hundred (200)", "Ninety (90)"],
  },
  {
    id: 22,
    section: "System of Government",
    question: "How long is a term for a U.S. senator?",
    answers: ["Six (6) years"],
    distractors: ["Two (2) years", "Four (4) years", "Eight (8) years", "For life"],
  },
  {
    id: 23,
    section: "System of Government",
    question: "Who is one of your state’s U.S. senators now?",
    answers: [],
    distractors: [],
    stateSpecific: true,
    note: "Answers will vary by state. Residents of U.S. territories should say the territory has no U.S. senators.",
  },
  {
    id: 24,
    section: "System of Government",
    question: "How many voting members are in the House of Representatives?",
    answers: ["Four hundred thirty-five (435)"],
    distractors: ["One hundred (100)", "Two hundred seventy (270)", "Five hundred thirty-eight (538)", "Fifty (50)"],
  },
  {
    id: 25,
    section: "System of Government",
    question:
      "How long is a term for a member of the House of Representatives?",
    answers: ["Two (2) years"],
    distractors: ["Four (4) years", "Six (6) years", "One (1) year", "For life"],
  },
  {
    id: 26,
    section: "System of Government",
    question:
      "Why do U.S. representatives serve shorter terms than U.S. senators?",
    answers: ["To more closely follow public opinion"],
    distractors: [
      "Because there are more of them",
      "To save taxpayer money",
      "Because the Constitution limits their age",
      "So they can run for Senate sooner",
    ],
  },
  {
    id: 27,
    section: "System of Government",
    question: "How many senators does each state have?",
    answers: ["Two (2)"],
    distractors: ["One (1)", "Four (4)", "It depends on the state’s population", "Ten (10)"],
  },
  {
    id: 28,
    section: "System of Government",
    question: "Why does each state have two senators?",
    answers: [
      "Equal representation (for small states)",
      "The Great Compromise (Connecticut Compromise)",
    ],
    distractors: [
      "Because of the state’s population",
      "So there are 100 senators in total",
      "The Missouri Compromise",
      "It was decided by the Supreme Court",
    ],
  },
  {
    id: 29,
    section: "System of Government",
    question: "Name your U.S. representative.",
    answers: [],
    distractors: [],
    stateSpecific: true,
    note: "Answers will vary by congressional district. Residents of territories with nonvoting Delegates or Resident Commissioners may name that official.",
  },
  {
    id: 30,
    section: "System of Government",
    question:
      "What is the name of the Speaker of the House of Representatives now?",
    answers: ["Mike Johnson"],
    distractors: ["Kevin McCarthy", "Nancy Pelosi", "Chuck Schumer", "Hakeem Jeffries"],
    variable: true,
    note: VERIFY_NOTE,
  },
  {
    id: 31,
    section: "System of Government",
    question: "Who does a U.S. senator represent?",
    answers: ["Citizens of their state"],
    distractors: [
      "Citizens of their congressional district",
      "The state legislature",
      "The federal government",
      "Only the people who voted for them",
    ],
  },
  {
    id: 32,
    section: "System of Government",
    question: "Who elects U.S. senators?",
    answers: ["Citizens from their state"],
    distractors: [
      "The state legislature",
      "The House of Representatives",
      "The Electoral College",
      "The governor of the state",
    ],
  },
  {
    id: 33,
    section: "System of Government",
    question: "Who does a member of the House of Representatives represent?",
    answers: ["Citizens in their (congressional) district"],
    distractors: [
      "Citizens of their entire state",
      "All Americans",
      "The president",
      "Their political party",
    ],
  },
  {
    id: 34,
    section: "System of Government",
    question: "Who elects members of the House of Representatives?",
    answers: ["Citizens from their (congressional) district"],
    distractors: [
      "Citizens from their entire state",
      "The Senate",
      "The Electoral College",
      "The state governor",
    ],
  },
  {
    id: 35,
    section: "System of Government",
    question: "Some states have more representatives than other states. Why?",
    answers: [
      "(Because of) the state’s population",
      "(Because) they have more people",
      "(Because) some states have more people",
    ],
    distractors: [
      "Because they are larger in area",
      "Because they joined the Union earlier",
      "Because they pay more taxes",
      "Because of the Great Compromise",
    ],
  },
  {
    id: 36,
    section: "System of Government",
    question: "The President of the United States is elected for how many years?",
    answers: ["Four (4) years"],
    distractors: ["Two (2) years", "Six (6) years", "Eight (8) years", "For life"],
  },
  {
    id: 37,
    section: "System of Government",
    question: "The President of the United States can serve only two terms. Why?",
    answers: [
      "(Because of) the 22nd Amendment",
      "To keep the president from becoming too powerful",
    ],
    distractors: [
      "Because of the 19th Amendment",
      "It is a tradition started by Lincoln",
      "Because of a Supreme Court ruling",
      "To save money on elections",
    ],
  },
  {
    id: 38,
    section: "System of Government",
    question: "What is the name of the President of the United States now?",
    answers: ["Donald Trump", "Donald J. Trump"],
    distractors: ["Joe Biden", "Barack Obama", "George W. Bush", "Kamala Harris"],
    variable: true,
    note: VERIFY_NOTE,
  },
  {
    id: 39,
    section: "System of Government",
    question: "What is the name of the Vice President of the United States now?",
    answers: ["JD Vance", "J.D. Vance", "James David Vance"],
    distractors: ["Kamala Harris", "Mike Pence", "Marco Rubio", "Tim Walz"],
    variable: true,
    note: VERIFY_NOTE,
  },
  {
    id: 40,
    section: "System of Government",
    question: "If the president can no longer serve, who becomes president?",
    answers: ["The Vice President (of the United States)"],
    distractors: [
      "The Speaker of the House",
      "The Secretary of State",
      "The Chief Justice",
      "The president’s spouse",
    ],
  },
  {
    id: 41,
    section: "System of Government",
    question:
      "If both the president and the vice president can no longer serve, who becomes president?",
    answers: ["The Speaker of the House (of Representatives)"],
    distractors: [
      "The Secretary of State",
      "The Chief Justice of the United States",
      "The Senate Majority Leader",
      "The Secretary of Defense",
    ],
  },
  {
    id: 42,
    section: "System of Government",
    question: "Who is the Commander in Chief of the U.S. military?",
    answers: ["The President (of the United States)"],
    distractors: [
      "The Secretary of Defense",
      "The Chairman of the Joint Chiefs of Staff",
      "The Vice President",
      "Congress",
    ],
  },
  {
    id: 43,
    section: "System of Government",
    question: "Who signs bills to become laws?",
    answers: ["The President (of the United States)"],
    distractors: [
      "The Vice President",
      "The Speaker of the House",
      "The Chief Justice",
      "The Senate Majority Leader",
    ],
  },
  {
    id: 44,
    section: "System of Government",
    question: "Who vetoes bills?",
    answers: ["The President (of the United States)"],
    distractors: [
      "The Supreme Court",
      "The Senate",
      "The Vice President",
      "The Speaker of the House",
    ],
  },
  {
    id: 45,
    section: "System of Government",
    question: "Who appoints federal judges?",
    answers: ["The President (of the United States)"],
    distractors: [
      "The Senate",
      "The Supreme Court",
      "The American people, by election",
      "The Attorney General",
    ],
  },
  {
    id: 46,
    section: "System of Government",
    question: "The executive branch has many parts. Name one.",
    answers: [
      "President (of the United States)",
      "Cabinet",
      "Federal departments and agencies",
    ],
    distractors: [
      "Congress",
      "The Supreme Court",
      "The Senate",
      "State legislatures",
    ],
  },
  {
    id: 47,
    section: "System of Government",
    question: "What does the President’s Cabinet do?",
    answers: ["Advises the President (of the United States)"],
    distractors: [
      "Writes laws",
      "Approves the federal budget",
      "Confirms Supreme Court justices",
      "Commands the military",
    ],
  },
  {
    id: 48,
    section: "System of Government",
    question: "What are two Cabinet-level positions?",
    answers: [
      "Secretary of State and Secretary of the Treasury",
      "Attorney General and Secretary of Defense",
      "Secretary of Labor and Secretary of Education",
      "Secretary of Agriculture and Secretary of Commerce",
      "Secretary of Energy and Secretary of Transportation",
      "Secretary of the Interior and Secretary of Homeland Security",
      "Secretary of Health and Human Services and Secretary of Veterans Affairs",
      "Secretary of Housing and Urban Development and Vice President",
    ],
    distractors: [
      "Speaker of the House and Chief Justice",
      "Senate Majority Leader and Attorney General",
      "Secretary General and Prime Minister",
      "Governor and Mayor",
    ],
    note: "Any two of: Attorney General, Vice President, or the Secretaries of Agriculture, Commerce, Defense, Education, Energy, Health and Human Services, Homeland Security, Housing and Urban Development, Interior, Labor, State, Transportation, Treasury, Veterans Affairs.",
  },
  {
    id: 49,
    section: "System of Government",
    question: "Why is the Electoral College important?",
    answers: [
      "It decides who is elected president",
      "It provides a compromise between the popular election of the president and congressional selection",
    ],
    distractors: [
      "It elects members of Congress",
      "It trains future politicians",
      "It counts the national popular vote",
      "It confirms Supreme Court justices",
    ],
  },
  {
    id: 50,
    section: "System of Government",
    question: "What is one part of the judicial branch?",
    answers: ["Supreme Court", "Federal courts"],
    distractors: [
      "Congress",
      "The Cabinet",
      "The Department of Justice",
      "State governors",
    ],
  },
  {
    id: 51,
    section: "System of Government",
    question: "What does the judicial branch do?",
    answers: [
      "Reviews laws",
      "Explains laws",
      "Resolves disputes (disagreements) about the law",
      "Decides if a law goes against the (U.S.) Constitution",
    ],
    distractors: [
      "Writes laws",
      "Signs bills into law",
      "Declares war",
      "Collects taxes",
    ],
  },
  {
    id: 52,
    section: "System of Government",
    question: "What is the highest court in the United States?",
    answers: ["Supreme Court (of the United States)"],
    distractors: [
      "Federal Court of Appeals",
      "District Court",
      "International Court of Justice",
      "Congress",
    ],
  },
  {
    id: 53,
    section: "System of Government",
    question: "How many seats are on the Supreme Court?",
    answers: ["Nine (9)"],
    distractors: ["Seven (7)", "Eleven (11)", "Twelve (12)", "Thirteen (13)"],
  },
  {
    id: 54,
    section: "System of Government",
    question:
      "How many Supreme Court justices are usually needed to decide a case?",
    answers: ["Five (5)"],
    distractors: ["Nine (9)", "Six (6)", "Seven (7)", "All of them"],
  },
  {
    id: 55,
    section: "System of Government",
    question: "How long do Supreme Court justices serve?",
    answers: ["(For) life", "Lifetime appointment", "(Until) retirement"],
    distractors: ["Ten (10) years", "Four (4) years", "Six (6) years", "Until age 70"],
  },
  {
    id: 56,
    section: "System of Government",
    question: "Supreme Court justices serve for life. Why?",
    answers: [
      "To be independent (of politics)",
      "To limit outside (political) influence",
    ],
    distractors: [
      "Because they are difficult to replace",
      "To reward long careers in law",
      "Because the president cannot fire them",
      "To save money on judicial elections",
    ],
  },
  {
    id: 57,
    section: "System of Government",
    question: "Who is the Chief Justice of the United States now?",
    answers: ["John Roberts", "John G. Roberts, Jr."],
    distractors: [
      "Clarence Thomas",
      "Ruth Bader Ginsburg",
      "Brett Kavanaugh",
      "Sonia Sotomayor",
    ],
    variable: true,
    note: VERIFY_NOTE,
  },
  {
    id: 58,
    section: "System of Government",
    question: "Name one power that is only for the federal government.",
    answers: [
      "Print paper money",
      "Mint coins",
      "Declare war",
      "Create an army",
      "Make treaties",
      "Set foreign policy",
    ],
    distractors: [
      "Give a driver’s license",
      "Provide schooling and education",
      "Approve zoning and land use",
      "Provide police protection",
    ],
  },
  {
    id: 59,
    section: "System of Government",
    question: "Name one power that is only for the states.",
    answers: [
      "Provide schooling and education",
      "Provide protection (police)",
      "Provide safety (fire departments)",
      "Give a driver’s license",
      "Approve zoning and land use",
    ],
    distractors: [
      "Print paper money",
      "Declare war",
      "Make treaties",
      "Create an army",
    ],
  },
  {
    id: 60,
    section: "System of Government",
    question: "What is the purpose of the 10th Amendment?",
    answers: [
      "(It states that the) powers not given to the federal government belong to the states or to the people",
    ],
    distractors: [
      "It guarantees freedom of speech",
      "It gives citizens the right to bear arms",
      "It abolishes slavery",
      "It gives women the right to vote",
    ],
  },
  {
    id: 61,
    section: "System of Government",
    question: "Who is the governor of your state now?",
    answers: [],
    distractors: [],
    stateSpecific: true,
    note: "Answers will vary by state. Residents of the District of Columbia should say D.C. does not have a governor.",
  },
  {
    id: 62,
    section: "System of Government",
    question: "What is the capital of your state?",
    answers: [],
    distractors: [],
    stateSpecific: true,
    note: "Answers will vary by state. D.C. residents should say D.C. is not a state and does not have a capital.",
  },

  // ============ AMERICAN GOVERNMENT — C: Rights and Responsibilities ============
  {
    id: 63,
    section: "Rights and Responsibilities",
    question:
      "There are four amendments to the U.S. Constitution about who can vote. Describe one of them.",
    answers: [
      "Citizens eighteen (18) and older (can vote)",
      "You don’t have to pay (a poll tax) to vote",
      "Any citizen can vote (women and men can vote)",
      "A male citizen of any race (can vote)",
    ],
    distractors: [
      "Only property owners can vote",
      "Citizens must pass a test to vote",
      "Only citizens over 21 can vote",
      "Voting is required by law",
    ],
  },
  {
    id: 64,
    section: "Rights and Responsibilities",
    question:
      "Who can vote in federal elections, run for federal office, and serve on a jury in the United States?",
    answers: ["Citizens", "Citizens of the United States", "U.S. citizens"],
    distractors: [
      "Anyone living in the United States",
      "Permanent residents (green card holders)",
      "Anyone who pays taxes",
      "Anyone over 18",
    ],
  },
  {
    id: 65,
    section: "Rights and Responsibilities",
    question:
      "What are three rights of everyone living in the United States?",
    answers: [
      "Freedom of speech, freedom of religion, and freedom of assembly",
      "Freedom of expression, freedom of speech, and the right to petition the government",
      "Freedom of religion, the right to bear arms, and freedom of assembly",
      "Freedom of speech, the right to petition the government, and the right to bear arms",
    ],
    distractors: [
      "The right to vote, run for office, and serve on a jury",
      "Free housing, free healthcare, and free education",
      "The right to a passport, to vote, and to work for the government",
      "Freedom from taxes, freedom of travel, and free legal counsel",
    ],
    note: "Acceptable rights: freedom of expression, speech, assembly, petitioning the government, religion, and the right to bear arms (any three).",
  },
  {
    id: 66,
    section: "Rights and Responsibilities",
    question:
      "What do we show loyalty to when we say the Pledge of Allegiance?",
    answers: ["The United States", "The flag"],
    distractors: ["The president", "Congress", "The military", "Our state"],
  },
  {
    id: 67,
    section: "Rights and Responsibilities",
    question:
      "Name two promises that new citizens make in the Oath of Allegiance.",
    answers: [
      "Give up loyalty to other countries and defend the (U.S.) Constitution",
      "Obey the laws of the United States and serve in the military (if needed)",
      "Be loyal to the United States and serve (help do important work for) the nation (if needed)",
      "Defend the (U.S.) Constitution and obey the laws of the United States",
    ],
    distractors: [
      "Vote in every election and pay extra taxes",
      "Learn English and buy property",
      "Join a political party and salute the flag daily",
      "Renounce religion and serve in Congress",
    ],
    note: "Acceptable promises: give up loyalty to other countries; defend the Constitution; obey U.S. laws; serve in the military (if needed); serve the nation (if needed); be loyal to the United States (any two).",
  },
  {
    id: 68,
    section: "Rights and Responsibilities",
    question: "How can people become United States citizens?",
    answers: [
      "Naturalize",
      "Derive citizenship",
      "Be born in the United States",
    ],
    distractors: [
      "Buy citizenship",
      "Live in the U.S. for 5 years",
      "Marry any U.S. resident",
      "Get a work visa",
    ],
  },
  {
    id: 69,
    section: "Rights and Responsibilities",
    question:
      "What are two examples of civic participation in the United States?",
    answers: [
      "Vote and run for office",
      "Join a political party and help with a campaign",
      "Join a civic group and join a community group",
      "Give an elected official your opinion (on an issue) and contact elected officials",
      "Support or oppose an issue or policy and write to a newspaper",
    ],
    distractors: [
      "Watch the news and pay rent",
      "Get a driver’s license and open a bank account",
      "Travel abroad and learn history",
      "Start a business and buy a home",
    ],
    note: "Acceptable examples: vote; run for office; join a political party; help with a campaign; join a civic or community group; give an elected official your opinion; contact elected officials; support or oppose an issue or policy; write to a newspaper (any two).",
  },
  {
    id: 70,
    section: "Rights and Responsibilities",
    question: "What is one way Americans can serve their country?",
    answers: [
      "Vote",
      "Pay taxes",
      "Obey the law",
      "Serve in the military",
      "Run for office",
      "Work for local, state, or federal government",
    ],
    distractors: [
      "Own property",
      "Watch the news",
      "Travel to other countries",
      "Start a private business",
    ],
  },
  {
    id: 71,
    section: "Rights and Responsibilities",
    question: "Why is it important to pay federal taxes?",
    answers: [
      "Required by law",
      "All people pay to fund the federal government",
      "Required by the (16th) Amendment (to the U.S. Constitution)",
      "Civic duty",
    ],
    distractors: [
      "To be allowed to vote",
      "To keep your citizenship",
      "To receive a passport",
      "Only business owners must pay taxes",
    ],
  },
  {
    id: 72,
    section: "Rights and Responsibilities",
    question:
      "It is important for all men age 18 through 25 to register for the Selective Service. Name one reason why.",
    answers: [
      "Required by law",
      "Civic duty",
      "Makes the draft fair, if needed",
    ],
    distractors: [
      "It is required to get a job",
      "It is needed to vote",
      "It guarantees a place in the military",
      "It is required to travel abroad",
    ],
  },

  // ============ AMERICAN HISTORY — A: Colonial Period and Independence ============
  {
    id: 73,
    section: "Colonial Period and Independence",
    question: "The colonists came to America for many reasons. Name one.",
    answers: [
      "Freedom",
      "Political liberty",
      "Religious freedom",
      "Economic opportunity",
      "Escape persecution",
    ],
    distractors: [
      "To find gold for the U.S. government",
      "To join the American army",
      "To escape the Civil War",
      "To attend American universities",
    ],
  },
  {
    id: 74,
    section: "Colonial Period and Independence",
    question: "Who lived in America before the Europeans arrived?",
    answers: ["American Indians", "Native Americans"],
    distractors: ["Pilgrims", "Africans", "Vikings", "Spanish colonists"],
  },
  {
    id: 75,
    section: "Colonial Period and Independence",
    question: "What group of people was taken and sold as slaves?",
    answers: ["Africans", "People from Africa"],
    distractors: [
      "American Indians",
      "Irish immigrants",
      "British prisoners",
      "Chinese workers",
    ],
  },
  {
    id: 76,
    section: "Colonial Period and Independence",
    question: "What war did the American colonists fight against the British?",
    answers: [
      "American Revolution",
      "The (American) Revolutionary War",
      "War for (American) Independence",
    ],
    distractors: [
      "The Civil War",
      "The War of 1812",
      "The French and Indian War",
      "World War I",
    ],
  },
  {
    id: 77,
    section: "Colonial Period and Independence",
    question:
      "Name one reason why the Americans declared independence from Britain.",
    answers: [
      "High taxes",
      "Taxation without representation",
      "British soldiers stayed in Americans’ houses (boarding, quartering)",
      "They did not have self-government",
      "Boston Massacre",
      "Boston Tea Party (Tea Act)",
      "Stamp Act",
      "Sugar Act",
      "Townshend Acts",
      "Intolerable (Coercive) Acts",
    ],
    distractors: [
      "Britain abolished slavery",
      "Britain refused to trade with the colonies",
      "The colonists wanted a king of their own",
      "France ordered the colonies to revolt",
    ],
  },
  {
    id: 78,
    section: "Colonial Period and Independence",
    question: "Who wrote the Declaration of Independence?",
    answers: ["(Thomas) Jefferson"],
    distractors: [
      "George Washington",
      "Benjamin Franklin",
      "James Madison",
      "Alexander Hamilton",
    ],
  },
  {
    id: 79,
    section: "Colonial Period and Independence",
    question: "When was the Declaration of Independence adopted?",
    answers: ["July 4, 1776"],
    distractors: ["July 4, 1774", "January 1, 1776", "September 17, 1787", "July 4, 1783"],
  },
  {
    id: 80,
    section: "Colonial Period and Independence",
    question: "The American Revolution had many important events. Name one.",
    answers: [
      "(Battle of) Bunker Hill",
      "Declaration of Independence",
      "Washington crossing the Delaware River (Battle of Trenton)",
      "(Battle of) Saratoga",
      "Valley Forge (encampment)",
      "(Battle of) Yorktown (British surrender at Yorktown)",
    ],
    distractors: [
      "(Battle of) Gettysburg",
      "The Louisiana Purchase",
      "The attack on Pearl Harbor",
      "The Emancipation Proclamation",
    ],
  },
  {
    id: 81,
    section: "Colonial Period and Independence",
    question: "There were 13 original states. Name five.",
    answers: [
      "New Hampshire, Massachusetts, Rhode Island, Connecticut, and New York",
      "New Jersey, Pennsylvania, Delaware, Maryland, and Virginia",
      "Virginia, North Carolina, South Carolina, Georgia, and Maryland",
      "Massachusetts, New York, Pennsylvania, Virginia, and Georgia",
    ],
    distractors: [
      "Vermont, Maine, Ohio, Kentucky, and Tennessee",
      "Florida, Texas, California, Oregon, and Nevada",
      "New York, New Jersey, Florida, Ohio, and Michigan",
      "Virginia, West Virginia, Alabama, Missouri, and Illinois",
    ],
    note: "The 13 original states: New Hampshire, Massachusetts, Rhode Island, Connecticut, New York, New Jersey, Pennsylvania, Delaware, Maryland, Virginia, North Carolina, South Carolina, Georgia.",
    listAnswer: {
      count: 5,
      pool: [
        "New Hampshire",
        "Massachusetts",
        "Rhode Island",
        "Connecticut",
        "New York",
        "New Jersey",
        "Pennsylvania",
        "Delaware",
        "Maryland",
        "Virginia",
        "North Carolina",
        "South Carolina",
        "Georgia",
      ],
    },
  },
  {
    id: 82,
    section: "Colonial Period and Independence",
    question: "What founding document was written in 1787?",
    answers: ["(U.S.) Constitution"],
    distractors: [
      "The Declaration of Independence",
      "The Bill of Rights",
      "The Articles of Confederation",
      "The Mayflower Compact",
    ],
  },
  {
    id: 83,
    section: "Colonial Period and Independence",
    question:
      "The Federalist Papers supported the passage of the U.S. Constitution. Name one of the writers.",
    answers: [
      "(James) Madison",
      "(Alexander) Hamilton",
      "(John) Jay",
      "Publius",
    ],
    distractors: [
      "Thomas Jefferson",
      "George Washington",
      "Benjamin Franklin",
      "John Adams",
    ],
  },
  {
    id: 84,
    section: "Colonial Period and Independence",
    question: "Why were the Federalist Papers important?",
    answers: [
      "They helped people understand the U.S. Constitution",
      "They supported passing the U.S. Constitution",
    ],
    distractors: [
      "They declared independence from Britain",
      "They opposed the U.S. Constitution",
      "They ended the Revolutionary War",
      "They created the Bill of Rights",
    ],
  },
  {
    id: 85,
    section: "Colonial Period and Independence",
    question: "Benjamin Franklin is famous for many things. Name one.",
    answers: [
      "Founded the first free public libraries",
      "First Postmaster General of the United States",
      "Helped write the Declaration of Independence",
      "Inventor",
      "U.S. diplomat",
    ],
    distractors: [
      "First president of the United States",
      "Wrote the U.S. Constitution alone",
      "Commanded the Continental Army",
      "Third president of the United States",
    ],
  },
  {
    id: 86,
    section: "Colonial Period and Independence",
    question: "George Washington is famous for many things. Name one.",
    answers: [
      "“Father of Our Country”",
      "First president of the United States",
      "General of the Continental Army",
      "President of the Constitutional Convention",
    ],
    distractors: [
      "Wrote the Declaration of Independence",
      "First Secretary of the Treasury",
      "Freed the slaves",
      "Wrote the Federalist Papers",
    ],
  },
  {
    id: 87,
    section: "Colonial Period and Independence",
    question: "Thomas Jefferson is famous for many things. Name one.",
    answers: [
      "Writer of the Declaration of Independence",
      "Third president of the United States",
      "Doubled the size of the United States (Louisiana Purchase)",
      "First Secretary of State",
      "Founded the University of Virginia",
      "Writer of the Virginia Statute on Religious Freedom",
    ],
    distractors: [
      "First president of the United States",
      "“Father of the Constitution”",
      "First Postmaster General",
      "General of the Continental Army",
    ],
  },
  {
    id: 88,
    section: "Colonial Period and Independence",
    question: "James Madison is famous for many things. Name one.",
    answers: [
      "“Father of the Constitution”",
      "Fourth president of the United States",
      "President during the War of 1812",
      "One of the writers of the Federalist Papers",
    ],
    distractors: [
      "Wrote the Declaration of Independence",
      "First Secretary of the Treasury",
      "“Father of Our Country”",
      "President during the Civil War",
    ],
  },
  {
    id: 89,
    section: "Colonial Period and Independence",
    question: "Alexander Hamilton is famous for many things. Name one.",
    answers: [
      "First Secretary of the Treasury",
      "One of the writers of the Federalist Papers",
      "Helped establish the First Bank of the United States",
      "Aide to General George Washington",
      "Member of the Continental Congress",
    ],
    distractors: [
      "Second president of the United States",
      "Wrote the Declaration of Independence",
      "First Chief Justice of the United States",
      "First Secretary of State",
    ],
  },

  // ============ AMERICAN HISTORY — B: 1800s ============
  {
    id: 90,
    section: "1800s",
    question: "What territory did the United States buy from France in 1803?",
    answers: ["Louisiana Territory", "Louisiana"],
    distractors: ["Alaska", "Texas", "Florida", "California"],
  },
  {
    id: 91,
    section: "1800s",
    question: "Name one war fought by the United States in the 1800s.",
    answers: [
      "War of 1812",
      "Mexican-American War",
      "Civil War",
      "Spanish-American War",
    ],
    distractors: [
      "World War I",
      "Revolutionary War",
      "Korean War",
      "Vietnam War",
    ],
  },
  {
    id: 92,
    section: "1800s",
    question: "Name the U.S. war between the North and the South.",
    answers: ["The Civil War"],
    distractors: [
      "The Revolutionary War",
      "The War of 1812",
      "The Mexican-American War",
      "The Spanish-American War",
    ],
  },
  {
    id: 93,
    section: "1800s",
    question: "The Civil War had many important events. Name one.",
    answers: [
      "(Battle of) Fort Sumter",
      "Emancipation Proclamation",
      "(Battle of) Vicksburg",
      "(Battle of) Gettysburg",
      "Sherman’s March",
      "(Surrender at) Appomattox",
      "(Battle of) Antietam",
      "Lincoln was assassinated",
    ],
    distractors: [
      "(Battle of) Bunker Hill",
      "The attack on Pearl Harbor",
      "The Boston Tea Party",
      "(Battle of) Yorktown",
    ],
  },
  {
    id: 94,
    section: "1800s",
    question: "Abraham Lincoln is famous for many things. Name one.",
    answers: [
      "Freed the slaves (Emancipation Proclamation)",
      "Saved (or preserved) the Union",
      "Led the United States during the Civil War",
      "16th president of the United States",
      "Delivered the Gettysburg Address",
    ],
    distractors: [
      "First president of the United States",
      "Wrote the Declaration of Independence",
      "President during World War I",
      "Purchased the Louisiana Territory",
    ],
  },
  {
    id: 95,
    section: "1800s",
    question: "What did the Emancipation Proclamation do?",
    answers: [
      "Freed the slaves",
      "Freed slaves in the Confederacy",
      "Freed slaves in the Confederate states",
      "Freed slaves in most Southern states",
    ],
    distractors: [
      "Ended the Civil War",
      "Gave all men the right to vote",
      "Declared independence from Britain",
      "Made slavery illegal in the Constitution",
    ],
  },
  {
    id: 96,
    section: "1800s",
    question: "What U.S. war ended slavery?",
    answers: ["The Civil War"],
    distractors: [
      "The Revolutionary War",
      "World War I",
      "The War of 1812",
      "The Spanish-American War",
    ],
  },
  {
    id: 97,
    section: "1800s",
    question:
      "What amendment gives citizenship to all persons born in the United States?",
    answers: ["14th Amendment"],
    distractors: ["13th Amendment", "15th Amendment", "19th Amendment", "1st Amendment"],
  },
  {
    id: 98,
    section: "1800s",
    question: "When did all men get the right to vote?",
    answers: [
      "After the Civil War",
      "During Reconstruction",
      "(With the) 15th Amendment",
      "1870",
    ],
    distractors: ["1776", "1920", "After World War I", "With the 19th Amendment"],
  },
  {
    id: 99,
    section: "1800s",
    question: "Name one leader of the women’s rights movement in the 1800s.",
    answers: [
      "Susan B. Anthony",
      "Elizabeth Cady Stanton",
      "Sojourner Truth",
      "Harriet Tubman",
      "Lucretia Mott",
      "Lucy Stone",
    ],
    distractors: [
      "Rosa Parks",
      "Eleanor Roosevelt",
      "Abigail Adams",
      "Ruth Bader Ginsburg",
    ],
  },

  // ============ AMERICAN HISTORY — C: Recent American History ============
  {
    id: 100,
    section: "Recent American History",
    question: "Name one war fought by the United States in the 1900s.",
    answers: [
      "World War I",
      "World War II",
      "Korean War",
      "Vietnam War",
      "(Persian) Gulf War",
    ],
    distractors: [
      "The Civil War",
      "The Spanish-American War",
      "The Revolutionary War",
      "The War of 1812",
    ],
  },
  {
    id: 101,
    section: "Recent American History",
    question: "Why did the United States enter World War I?",
    answers: [
      "Because Germany attacked U.S. (civilian) ships",
      "To support the Allied Powers (England, France, Italy, and Russia)",
      "To oppose the Central Powers (Germany, Austria-Hungary, the Ottoman Empire, and Bulgaria)",
    ],
    distractors: [
      "Because Japan attacked Pearl Harbor",
      "To stop the spread of communism",
      "To force Iraq out of Kuwait",
      "Because Britain attacked American ports",
    ],
  },
  {
    id: 102,
    section: "Recent American History",
    question: "When did all women get the right to vote?",
    answers: ["1920", "After World War I", "(With the) 19th Amendment"],
    distractors: ["1870", "After the Civil War", "With the 15th Amendment", "1945"],
  },
  {
    id: 103,
    section: "Recent American History",
    question: "What was the Great Depression?",
    answers: ["Longest economic recession in modern history"],
    distractors: [
      "A war between the states",
      "A period of high inflation in the 1970s",
      "The banking crisis of 2008",
      "A severe drought in the Midwest",
    ],
  },
  {
    id: 104,
    section: "Recent American History",
    question: "When did the Great Depression start?",
    answers: ["The Great Crash (1929)", "Stock market crash of 1929"],
    distractors: ["World War I (1917)", "1941", "1873", "After World War II"],
  },
  {
    id: 105,
    section: "Recent American History",
    question:
      "Who was president during the Great Depression and World War II?",
    answers: ["(Franklin) Roosevelt"],
    distractors: [
      "Theodore Roosevelt",
      "Harry Truman",
      "Herbert Hoover",
      "Dwight Eisenhower",
    ],
  },
  {
    id: 106,
    section: "Recent American History",
    question: "Why did the United States enter World War II?",
    answers: [
      "(Bombing of) Pearl Harbor",
      "Japanese attacked Pearl Harbor",
      "To support the Allied Powers (England, France, and Russia)",
      "To oppose the Axis Powers (Germany, Italy, and Japan)",
    ],
    distractors: [
      "Because Germany attacked U.S. civilian ships",
      "To stop the spread of communism",
      "To gain new territory",
      "Because of the assassination of Archduke Franz Ferdinand",
    ],
  },
  {
    id: 107,
    section: "Recent American History",
    question: "Dwight Eisenhower is famous for many things. Name one.",
    answers: [
      "General during World War II",
      "President at the end of (during) the Korean War",
      "34th president of the United States",
      "Signed the Federal-Aid Highway Act of 1956 (created the Interstate System)",
    ],
    distractors: [
      "President during the Great Depression",
      "First man on the moon",
      "President during World War I",
      "Wrote the Marshall Plan alone",
    ],
  },
  {
    id: 108,
    section: "Recent American History",
    question:
      "Who was the United States’ main rival during the Cold War?",
    answers: ["Soviet Union", "USSR", "Russia"],
    distractors: ["China", "Germany", "Japan", "North Korea"],
  },
  {
    id: 109,
    section: "Recent American History",
    question:
      "During the Cold War, what was one main concern of the United States?",
    answers: ["Communism", "Nuclear war"],
    distractors: ["Terrorism", "Fascism", "The Great Depression", "Climate change"],
  },
  {
    id: 110,
    section: "Recent American History",
    question: "Why did the United States enter the Korean War?",
    answers: ["To stop the spread of communism"],
    distractors: [
      "Because Korea attacked Pearl Harbor",
      "To support the Axis Powers",
      "To force the Iraqi military from Kuwait",
      "To gain territory in Asia",
    ],
  },
  {
    id: 111,
    section: "Recent American History",
    question: "Why did the United States enter the Vietnam War?",
    answers: ["To stop the spread of communism"],
    distractors: [
      "Because Vietnam attacked U.S. ships in the Atlantic",
      "To support the French monarchy",
      "To end the Cold War",
      "To protect trade routes to China",
    ],
  },
  {
    id: 112,
    section: "Recent American History",
    question: "What did the civil rights movement do?",
    answers: ["Fought to end racial discrimination"],
    distractors: [
      "Fought for American independence",
      "Ended the Vietnam War",
      "Fought for workers to form unions",
      "Gave women the right to vote",
    ],
  },
  {
    id: 113,
    section: "Recent American History",
    question: "Martin Luther King, Jr. is famous for many things. Name one.",
    answers: [
      "Fought for civil rights",
      "Worked for equality for all Americans",
      "Worked to ensure that people would “not be judged by the color of their skin, but by the content of their character”",
    ],
    distractors: [
      "Was the first African American president",
      "Was a U.S. Supreme Court justice",
      "Led the Union Army in the Civil War",
      "Wrote the Emancipation Proclamation",
    ],
  },
  {
    id: 114,
    section: "Recent American History",
    question: "Why did the United States enter the Persian Gulf War?",
    answers: ["To force the Iraqi military from Kuwait"],
    distractors: [
      "To stop the spread of communism",
      "Because Iraq attacked Pearl Harbor",
      "To capture Osama bin Laden",
      "To support the Ottoman Empire",
    ],
  },
  {
    id: 115,
    section: "Recent American History",
    question:
      "What major event happened on September 11, 2001, in the United States?",
    answers: [
      "Terrorists attacked the United States",
      "Terrorists took over two planes and crashed them into the World Trade Center in New York City",
      "Terrorists crashed a plane into the Pentagon in Arlington, Virginia",
      "Terrorists crashed a plane in a field in Pennsylvania",
    ],
    distractors: [
      "The stock market crashed",
      "The United States invaded Iraq",
      "A major earthquake hit California",
      "The Berlin Wall fell",
    ],
  },
  {
    id: 116,
    section: "Recent American History",
    question:
      "Name one U.S. military conflict after the September 11, 2001 attacks.",
    answers: [
      "(Global) War on Terror",
      "War in Afghanistan",
      "War in Iraq",
    ],
    distractors: [
      "(Persian) Gulf War",
      "Vietnam War",
      "Korean War",
      "Cold War",
    ],
  },
  {
    id: 117,
    section: "Recent American History",
    question: "Name one American Indian tribe in the United States.",
    answers: [
      "Apache",
      "Blackfeet",
      "Cayuga",
      "Cherokee",
      "Cheyenne",
      "Chippewa",
      "Choctaw",
      "Creek",
      "Crow",
      "Hopi",
      "Huron",
      "Inupiat",
      "Lakota",
      "Mohawk",
      "Mohegan",
      "Navajo",
      "Oneida",
      "Onondaga",
      "Pueblo",
      "Seminole",
      "Seneca",
      "Shawnee",
      "Sioux",
      "Teton",
      "Tuscarora",
    ],
    distractors: ["Aztec", "Inca", "Maya", "Maori"],
  },
  {
    id: 118,
    section: "Recent American History",
    question: "Name one example of an American innovation.",
    answers: [
      "Light bulb",
      "Automobile (cars, internal combustion engine)",
      "Skyscrapers",
      "Airplane",
      "Assembly line",
      "Landing on the moon",
      "Integrated circuit (IC)",
    ],
    distractors: [
      "The printing press",
      "The steam engine",
      "The World Wide Web",
      "Penicillin",
    ],
  },

  // ============ SYMBOLS AND HOLIDAYS — A: Symbols ============
  {
    id: 119,
    section: "Symbols",
    question: "What is the capital of the United States?",
    answers: ["Washington, D.C."],
    distractors: ["New York City", "Philadelphia", "Boston", "Los Angeles"],
  },
  {
    id: 120,
    section: "Symbols",
    question: "Where is the Statue of Liberty?",
    answers: [
      "New York (Harbor)",
      "Liberty Island",
      "New Jersey (also acceptable)",
      "Near New York City (also acceptable)",
      "On the Hudson (River) (also acceptable)",
    ],
    distractors: [
      "Washington, D.C.",
      "Boston Harbor",
      "Philadelphia",
      "San Francisco Bay",
    ],
  },
  {
    id: 121,
    section: "Symbols",
    question: "Why does the flag have 13 stripes?",
    answers: [
      "(Because there were) 13 original colonies",
      "(Because the stripes) represent the original colonies",
    ],
    distractors: [
      "One stripe for each president",
      "Because there were 13 signers of the Constitution",
      "One stripe for each branch of the military",
      "For the 13 amendments in the Bill of Rights",
    ],
  },
  {
    id: 122,
    section: "Symbols",
    question: "Why does the flag have 50 stars?",
    answers: [
      "(Because there is) one star for each state",
      "(Because) each star represents a state",
      "(Because there are) 50 states",
    ],
    distractors: [
      "One star for each original colony",
      "One star for each president",
      "For the 50 signers of the Declaration of Independence",
      "One star for each year of independence",
    ],
  },
  {
    id: 123,
    section: "Symbols",
    question: "What is the name of the national anthem?",
    answers: ["The Star-Spangled Banner"],
    distractors: [
      "America the Beautiful",
      "God Bless America",
      "My Country, ’Tis of Thee",
      "Yankee Doodle",
    ],
  },
  {
    id: 124,
    section: "Symbols",
    question:
      "The Nation’s first motto was “E Pluribus Unum.” What does that mean?",
    answers: ["Out of many, one", "We all become one"],
    distractors: [
      "In God we trust",
      "Land of the free",
      "Liberty and justice for all",
      "One nation under God",
    ],
  },

  // ============ SYMBOLS AND HOLIDAYS — B: Holidays ============
  {
    id: 125,
    section: "Holidays",
    question: "What is Independence Day?",
    answers: [
      "A holiday to celebrate U.S. independence (from Britain)",
      "The country’s birthday",
    ],
    distractors: [
      "A holiday to honor soldiers who died in military service",
      "A holiday to celebrate the Constitution",
      "A holiday to honor the first president",
      "A holiday to celebrate the end of the Civil War",
    ],
  },
  {
    id: 126,
    section: "Holidays",
    question: "Name three national U.S. holidays.",
    answers: [
      "New Year’s Day, Memorial Day, and Independence Day",
      "Martin Luther King, Jr. Day, Presidents Day, and Labor Day",
      "Veterans Day, Thanksgiving Day, and Christmas Day",
      "Independence Day, Juneteenth, and Columbus Day",
      "Memorial Day, Labor Day, and Thanksgiving Day",
    ],
    distractors: [
      "Valentine’s Day, Halloween, and Mother’s Day",
      "Flag Day, Election Day, and April Fools’ Day",
      "Easter, St. Patrick’s Day, and Cinco de Mayo",
      "Groundhog Day, Earth Day, and Boxing Day",
    ],
    note: "National holidays: New Year’s Day; Martin Luther King, Jr. Day; Presidents Day (Washington’s Birthday); Memorial Day; Juneteenth; Independence Day; Labor Day; Columbus Day; Veterans Day; Thanksgiving Day; Christmas Day (any three).",
    listAnswer: {
      count: 3,
      // "Day" is in parentheses so that "Christmas" counts as well as
      // "Christmas Day" — people rarely say the whole name.
      pool: [
        "New Year’s (Day)",
        "Martin Luther King, Jr. (Day)",
        "Presidents (Day)",
        "Memorial (Day)",
        "Juneteenth",
        "Independence (Day)",
        "Labor (Day)",
        "Columbus (Day)",
        "Veterans (Day)",
        "Thanksgiving (Day)",
        "Christmas (Day)",
      ],
    },
  },
  {
    id: 127,
    section: "Holidays",
    question: "What is Memorial Day?",
    answers: ["A holiday to honor soldiers who died in military service"],
    distractors: [
      "A holiday to honor all people who have served in the military",
      "A holiday to celebrate U.S. independence",
      "A holiday to remember the end of World War II",
      "A holiday to honor the first president",
    ],
  },
  {
    id: 128,
    section: "Holidays",
    question: "What is Veterans Day?",
    answers: [
      "A holiday to honor people in the (U.S.) military",
      "A holiday to honor people who have served (in the U.S. military)",
    ],
    distractors: [
      "A holiday to honor soldiers who died in military service",
      "A holiday to celebrate U.S. independence",
      "A holiday to celebrate the end of the Civil War",
      "A holiday to honor the flag",
    ],
  },
];

export const TEST_SIZE = 20;
export const PASS_SCORE = 12;
