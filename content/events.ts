import { eventDays, site, TBA } from "./site";
import type { EventConfig, RealmEvent } from "@/types/event";

export type {
  EventConfig,
  RealmEvent,
  CompetitionRound,
  Coordinator,
  JudgingCriterion,
  PrizeItem,
  ContentStatus,
} from "@/types/event";
export type EventMode = "online" | "offline";

/**
 * TechXcelerate 2027 competitions — single source of truth for the realm map,
 * event cards, camera route, schedule, contact directory, sitemap, and `/events/[slug]`.
 *
 * Order matches the golden pathway (camera route) across the 10 realm landmarks:
 * Online (5): Hackathon, Promptathon, CTF, Valorant, Tech Quiz
 * Offline (5): Data Forge, IT Manager, Architecture Pitch, Anime Design, GenesisChain Quest
 */
export const ALL_EVENTS: EventConfig[] = [
  {
    id: "hackathon",
    slug: "hackathon",
    name: "Hackathon",
    subtitle: "24-Hour Online Innovation Challenge",
    domain: "Software Engineering",
    category: "Online Innovation & Hackathon",
    mode: "online",
    modeConfirmed: true,
    status: "confirmed",
    landmark: "citadel",
    shortDescription:
      "A 24-hour online innovation challenge where teams of 2–4 identify real-world problems through visual clues and develop creative technological solutions across three rounds.",
    detailedDescription:
      "HACKATHON is a 24-hour online innovation challenge where teams identify real-world problems through visual clues and develop creative technological solutions. Conducted online via Google Meet across three rounds — image-based problem identification and a technical quiz, project evaluation through demo videos, and live pitching — the event encourages creativity, technical skills, teamwork, and practical problem-solving.",
    participationType: "Team",
    teamSize: { min: 2, max: 4, text: "Team of 2–4 Members" },
    eligibility:
      "Open to registered collegiate teams of 2–4 members; participants must arrange their own laptops and stable internet connections.",
    generalGuidelines: [
      "Team event consisting of 2–4 members.",
      "The hackathon will be conducted online for 24 hours in three rounds.",
      "Participants must arrange their own laptops and stable internet connections.",
      "Teams must select one image-based problem statement and develop an innovative solution.",
      "AI tools and open-source technologies are permitted, with proper disclosure.",
      "All submissions must be original and completed within the deadline.",
      "Only shortlisted teams will qualify for the final pitching round.",
      "Plagiarism and unfair practices are strictly prohibited.",
      "The judges' decisions will be final and binding.",
    ],
    rounds: [
      {
        roundNumber: 1,
        title: "Decode, Develop and Submit",
        duration: TBA,
        format: "Online Image-Based Problem Identification, Prototype & Technical Quiz",
        description:
          "An image-based problem-solving round where teams identify real-world challenges, develop innovative solutions and complete a technical quiz.",
        task: "Select one image-based problem statement, develop a working prototype, complete the 15-question Google Forms quiz and submit the project details.",
        guidelines: [
          "Each team must select one image and formulate its own problem statement.",
          "Teams must develop an original solution within the allotted time.",
          "Project details and quiz responses must be submitted before the deadline.",
        ],
        deliverables: [
          "Selected image-based problem statement and original prototype submission",
          "Completed 15-question Google Forms technical quiz",
        ],
        advancementCriteria: "Evaluated out of 30 Marks; qualifying submissions advance to Round 2.",
      },
      {
        roundNumber: 2,
        title: "Project Evaluation",
        duration: TBA,
        format: "Online Demo Video & Repository Assessment",
        description:
          "An evaluation round where judges assess submitted projects based on innovation, functionality and technical implementation.",
        task: "Submit a 3–5 minute demonstration video showcasing the project, along with a public GitHub repository link and a deployed link, if available.",
        guidelines: [
          "The video must demonstrate the project's working features and real-world applications.",
          "Submissions must include an accessible GitHub repository.",
          "Bonus points may be awarded for deployed projects.",
          "Shortlisted teams will advance to the final round.",
        ],
        deliverables: [
          "3–5 minute project demonstration video",
          "Accessible public GitHub repository link",
          "Deployed project link (if available, eligible for bonus points)",
        ],
        advancementCriteria: "Evaluated out of 40 Marks; shortlisted teams advance to Round 3 live pitching.",
      },
      {
        roundNumber: 3,
        title: "The Final Showdown – Live Pitching",
        duration: "5 mins pitch + 2 mins Q&A per shortlisted team",
        format: "Live Google Meet Presentation & Panel Q&A",
        description:
          "A final presentation round where shortlisted teams showcase their projects and explain their solutions to the judging panel.",
        task: "Present the problem statement, proposed solution, technical implementation and working prototype through Google Meet.",
        guidelines: [
          "Each team will receive 5 minutes for pitching and 2 minutes for questions.",
          "Participants must clearly explain their project's functionality and innovation.",
          "Judges will evaluate technical knowledge, creativity and presentation skills.",
          "The final winners will be announced based on the evaluation results.",
        ],
        deliverables: [
          "Live 5-minute project pitch and working prototype walkthrough on Google Meet",
          "2-minute Q&A defense before the judging panel",
        ],
        advancementCriteria: "Evaluated out of 30 Marks (Overall Total: 100 Marks); final winners announced.",
      },
    ],
    judgingCriteria: [
      { criterion: "Technical Quiz (Round 1)", weightage: "15 Marks", description: "Evaluated under Round 1 – Decode, Develop and Submit (30 Marks total)." },
      { criterion: "Problem Identification & Understanding (Round 1)", weightage: "5 Marks", description: "Clarity in framing the image-based problem statement." },
      { criterion: "Creativity & Originality of Proposed Solution (Round 1)", weightage: "5 Marks", description: "Originality of the proposed technological solution." },
      { criterion: "Initial Project Submission & Relevance (Round 1)", weightage: "5 Marks", description: "Quality and relevance of initial Round 1 project details." },
      { criterion: "Innovation & Creativity (Round 2)", weightage: "10 Marks", description: "Evaluated under Round 2 – Project Evaluation (40 Marks total)." },
      { criterion: "Technical Implementation (Round 2)", weightage: "10 Marks", description: "Code architecture, quality, and repository execution." },
      { criterion: "Working Functionality (Round 2)", weightage: "10 Marks", description: "Completeness and reliability of working prototype features." },
      { criterion: "Practical Relevance & Feasibility (Round 2)", weightage: "5 Marks", description: "Real-world applicability and deployment feasibility." },
      { criterion: "Demo Video Clarity & Explanation (Round 2)", weightage: "5 Marks", description: "Clarity of the 3–5 minute project walkthrough video." },
      { criterion: "Problem Explanation (Round 3)", weightage: "5 Marks", description: "Evaluated under Round 3 – The Final Showdown (30 Marks total; Overall Total: 100 Marks)." },
      { criterion: "Solution Presentation (Round 3)", weightage: "5 Marks", description: "Structure and clarity of the proposed solution pitch." },
      { criterion: "Technical Knowledge & Understanding (Round 3)", weightage: "10 Marks", description: "Mastery of underlying tech stack and implementation choices." },
      { criterion: "Demonstration & Communication (Round 3)", weightage: "5 Marks", description: "Live demonstration execution and communication poise." },
      { criterion: "Response to Judges' Questions (Round 3)", weightage: "5 Marks", description: "Accuracy and clarity during the 2-minute Q&A." },
    ],
    date: eventDays.online.date,
    time: TBA,
    venue: `Online · Google Meet (Inauguration: ${TBA})`,
    duration: "24 Hours",
    fee: "₹800 per team (National) · Free for International participants",
    prizes: [
      { position: "1st Place", amount: TBA },
      { position: "2nd Place", amount: TBA },
      { position: "3rd Place", amount: TBA },
    ],
    coordinators: [
      { name: "Justin Johnson", role: "Head", phone: "+91 76968 11958" },
      { name: "Anal Shaju", role: "Head", phone: "+91 79076 58361" },
      { name: "Ronal George Rajesh", role: "Member", phone: "+91 79949 04974" },
      { name: "Siyona Sukesh", role: "Member", phone: "+91 97782 21909" },
      { name: "Likhith Latheesh", role: "Member" },
    ],
    registerHref: "/register?event=hackathon",
    seo: {
      title: "Hackathon | TechXcelerate 2027",
      description:
        "24-hour online innovation challenge at TechXcelerate 2027 across 3 rounds: Decode, Develop & Submit, Project Evaluation, and Live Pitching on Google Meet.",
      keywords: ["Hackathon", "24-Hour Hackathon", "TechXcelerate 2027", "Online Competition", "Kristu Jayanti"],
    },
  },
  {
    id: "promptathon",
    slug: "promptathon",
    name: "Promptathon",
    subtitle: "AI Visual Storytelling & Prompt Engineering",
    domain: "Artificial Intelligence",
    category: "AI & Generative Media",
    mode: "online",
    modeConfirmed: true,
    status: "confirmed",
    landmark: "observatory",
    shortDescription:
      "An AI-powered creative challenge testing prompt-engineering skills, imagination, and visual storytelling across two rounds.",
    detailedDescription:
      "Promptathon is an AI-powered creative challenge that tests participants' prompt-engineering skills, imagination, and visual storytelling abilities. Across two rounds, teams of two transform unrelated scenarios into connected AI-generated visual storylines and build innovative AI-driven concepts, fostering creativity, teamwork, and practical real-world AI problem-solving.",
    participationType: "Team",
    teamSize: { min: 2, max: 2, text: "2 Members (Duo Event)" },
    eligibility: "Open to registered collegiate participants (2 members per team).",
    generalGuidelines: [
      "Team Event — Each team must consist of 2 members (Duo Event).",
      "The competition will consist of 2 rounds, with challenges and topics announced by the organizers.",
      "The event will be conducted entirely online through Google Meet.",
      "Participants must arrange their own laptops and maintain a proper, stable internet connection.",
      "All prompts and submissions must be original and completed within the allotted time. Plagiarism, late submissions, or unfair assistance is strictly prohibited.",
      "Participants must follow all instructions provided by the coordinators. The judges' decision will be final and binding.",
    ],
    rounds: [
      {
        roundNumber: 1,
        title: "The Unrelated Connection",
        duration: "30 Minutes total (10 Minutes per scenario)",
        format: "Online AI Image Generation & Visual Storytelling",
        description:
          "An AI visual storytelling round where teams receive three completely unrelated scenarios one at a time and generate three individual images united by a single storyline or concept.",
        task: "Use AI image-generation tools to create one image per scenario (three images total) and creatively connect all three images through a cohesive storyline, theme, or concept.",
        guidelines: [
          "Each team will be provided with three completely unrelated scenarios, revealed one at a time.",
          "Time limit: Teams get 10 minutes per scenario to generate and submit each image immediately after the 10-minute interval.",
          "All three images must demonstrate originality, effective prompt engineering, and a clear narrative or conceptual connection.",
          "Generate all images strictly within the allotted intervals; late submissions will not be considered.",
          "Shortlisted teams from Round 1 move to the next round.",
        ],
        deliverables: [
          "Three AI-generated images (one per scenario)",
          "Cohesive storyline, theme, or concept connecting all three images",
        ],
        advancementCriteria: "Evaluated out of 40 Marks; shortlisted teams advance to Round 2.",
      },
      {
        roundNumber: 2,
        title: "The Creative Showcase",
        duration: TBA,
        format: "Online Concept Building & Presentation",
        description:
          "A concept-building and presentation round where shortlisted teams transform an organizer-assigned topic into a creative, practical solution using AI tools.",
        task: "Develop and present an innovative concept (such as a product, website, application, digital platform, or business idea) based on the assigned topic, clearly explaining its purpose, functionality, and real-world applications.",
        guidelines: [
          "Each shortlisted team will be assigned a distinct topic by the organizers.",
          "Participants may use AI tools to ideate, generate visuals, design prototypes, or create supporting presentations.",
          "Teams must complete development and deliver their presentation strictly within the time allotted by the organizers.",
          "Clearly cover the concept's purpose, functionality, and real-world utility; the judges' decision will be final and binding.",
        ],
        deliverables: [
          "Concept proposal and presentation (product, website, application, platform, or business idea)",
          "Supporting AI-generated visuals or prototypes",
        ],
        advancementCriteria: "Evaluated out of 60 Marks; final winners are announced after jury evaluation.",
      },
    ],
    judgingCriteria: [
      { criterion: "Creativity and Originality (Round 1)", weightage: "10 Marks", description: "Evaluated under Round 1 — The Unrelated Connection (40 Marks total)." },
      { criterion: "Storyline and Connection Between the Three Images (Round 1)", weightage: "10 Marks", description: "Cohesion linking the three generated visuals." },
      { criterion: "Relevance to the Given Scenarios (Round 1)", weightage: "10 Marks", description: "Alignment with each of the three assigned scenarios." },
      { criterion: "Visual Quality and Aesthetic Appeal (Round 1)", weightage: "10 Marks", description: "Overall quality and visual execution." },
      { criterion: "Innovation and Creativity (Round 2)", weightage: "10 Marks", description: "Evaluated under Round 2 — The Creative Showcase (60 Marks total)." },
      { criterion: "Relevance to the Assigned Topic (Round 2)", weightage: "15 Marks", description: "Alignment of the concept with the assigned topic." },
      { criterion: "Effective Use of AI Tools (Round 2)", weightage: "10 Marks", description: "Effective application of AI tools in ideation, visuals, or prototyping." },
      { criterion: "Feasibility and Practical Application (Round 2)", weightage: "10 Marks", description: "Practical viability and real-world utility." },
      { criterion: "Presentation and Communication (Round 2)", weightage: "15 Marks", description: "Clarity and effectiveness of concept presentation." },
    ],
    date: eventDays.online.date,
    time: TBA,
    venue: "Online · Google Meet",
    duration: "TBA (Round 1: 30 Minutes; Round 2 duration TBA)",
    fee: "₹200 per member (National) · Free for International participants",
    prizes: [
      { position: "1st Place", amount: TBA },
      { position: "2nd Place", amount: TBA },
      { position: "3rd Place", amount: TBA },
    ],
    coordinators: [
      { name: "Fathimath Rifa", role: "Head", phone: "+91 74118 72026" },
      { name: "George C A", role: "Head", phone: "+91 83174 47762" },
      { name: "Raissa Fathima Khanum", role: "Member", phone: "+91 95918 84997" },
      { name: "Ayshath Raisha", role: "Member", phone: "+91 99169 81123" },
    ],
    registerHref: "/register?event=promptathon",
    seo: {
      title: "Promptathon | TechXcelerate 2027",
      description:
        "AI-powered creative prompt-engineering and visual storytelling competition at TechXcelerate 2027 via Google Meet.",
      keywords: ["Promptathon", "Prompt-A-Thon", "AI Competition", "Prompt Engineering", "TechXcelerate 2027"],
    },
  },
  {
    id: "data-forge",
    slug: "data-forge",
    name: "Data Forge",
    subtitle: "Two-Round Power BI Dashboard Building & Pitching",
    domain: "Data Science",
    category: "Data Analytics & BI",
    mode: "offline",
    modeConfirmed: true,
    status: "confirmed",
    landmark: "workshop",
    shortDescription:
      "A two-round Power BI dashboard building competition testing analytical insight, visual design, and live pitching to judges.",
    detailedDescription:
      "Conducted under the Data Science Domain at TechXcelerate 2027, Data Forge is a two-round dashboard building event that tests participants' end-to-end analytical skills — starting with hands-on technical dashboard creation in Power BI from a provided dataset, and culminating in a live presentation where finalists pitch their visual insights and recommendations to a panel of judges.",
    participationType: "Team",
    teamSize: { min: 2, max: 2, text: "Team of 2" },
    eligibility: "Open to registered collegiate participants (team of two with Power BI installed).",
    generalGuidelines: [
      "Team of two.",
      "Laptop is compulsory with Microsoft Power BI pre-installed and ready to use.",
      "Participants must bring fully charged laptops.",
      "Use of AI tools is strictly not allowed while building the dashboard.",
      "Participants must report 15 minutes before the event begins.",
      "Any malpractice such as use of AI or similar incidents during the event will result in team disqualification.",
      "The final winners are decided by the panel of judges.",
    ],
    rounds: [
      {
        roundNumber: 1,
        title: "Dashboard Building",
        duration: "1 hour and 30 minutes",
        format: "Offline Hands-On Power BI Challenge",
        description:
          "Participants are provided with a dataset and build a competition-ready interactive dashboard in Power BI that surfaces key insights and parameters.",
        task: "Build a well-rounded, presentable Power BI dashboard from the provided dataset with accurate insights, predictions, and parameters ready to pitch.",
        guidelines: [
          "Laptops with Power BI already installed are mandatory for all participating teams.",
          "Usage of AI tools is prohibited during dashboard building; participants are expected to know Power BI fundamentals.",
          "Maximum time allotted for this round is 1 hour and 30 minutes.",
          "Selected teams advance to the pitching round.",
        ],
        deliverables: ["Completed interactive Power BI dashboard built from the provided dataset"],
        advancementCriteria: "Round 1 winners/qualifiers are selected to pitch their dashboard in Round 2.",
      },
      {
        roundNumber: 2,
        title: "Pitching",
        duration: "10 to 12 minutes per team",
        format: "Live Dashboard Presentation & Q&A",
        description:
          "Qualified finalists present their created Power BI dashboards live before the judging panel and respond to cross-questioning.",
        task: "Pitch the created dashboard, explain insights clearly with a coherent solution, and handle the judges' Q&A session.",
        guidelines: [
          "All teams must strictly adhere to their allotted timings.",
          "The pitch must remain clear, directly tied to the dashboard, and present a clear solution.",
          "Every team gets 5 to 7 minutes to pitch their ideas followed by 3 to 4 minutes for Q&A.",
        ],
        deliverables: ["Live dashboard walkthrough and Q&A defense"],
        advancementCriteria: "Final round — winners are announced by the judges.",
      },
    ],
    judgingCriteria: [
      { criterion: "Creative Dashboard", description: "Originality, layout, and clarity of the Power BI dashboard design." },
      { criterion: "Clear Idea & Presentation Skills", description: "Cohesive communication of the dashboard concept and analytical solution." },
      { criterion: "Strong Pitching Skills", description: "Effectiveness and confidence during the 5–7 minute pitch." },
      { criterion: "Ability to Answer Under Pressure", description: "Composure and accuracy during the 3–4 minute judges' Q&A." },
    ],
    date: eventDays.offline.date,
    time: TBA,
    venue: `On Campus · Classroom/hall with team-sized tables (${TBA})`,
    duration: "Round 1: 1 hr 30 mins + Round 2: 10–12 mins per team",
    fee: "₹200 per member",
    prizes: [
      { position: "1st Place", amount: TBA },
      { position: "2nd Place", amount: TBA },
      { position: "3rd Place", amount: TBA },
    ],
    coordinators: [
      { name: "Subham Malla", role: "Domain Head", phone: "+91 88372 75099" },
      { name: "Aadrish Chakraborty", role: "Co-Head", phone: "+91 89108 94408" },
    ],
    registerHref: "/register?event=data-forge",
    seo: {
      title: "Data Forge | TechXcelerate 2027",
      description:
        "Two-round Power BI dashboard building and pitching competition under the Data Science Domain at TechXcelerate 2027.",
      keywords: ["Data Forge", "DataForge", "Data Science", "Power BI", "TechXcelerate 2027"],
    },
  },
  {
    id: "ctf",
    slug: "ctf",
    name: "CTF",
    subtitle: "7-Hour Boot-to-Root Penetration Testing Challenge",
    domain: "Cybersecurity",
    category: "Offensive Security",
    mode: "online",
    modeConfirmed: true,
    status: "confirmed",
    landmark: "castle",
    shortDescription:
      "Online single-round boot-to-root Capture The Flag competition where teams of 2 tackle 3 vulnerable machines in 7 hours.",
    detailedDescription:
      "CTF is an online, single-round Capture The Flag competition built around real-world penetration testing in a boot-to-root format. Teams of 2 are given 7 hours to compromise 3 vulnerable machines — Easy, Medium, and Hard — each containing 2 flags (user and root), worth 100 points in total. Expect enumeration, exploitation, privilege escalation, and hands-on problem solving followed by mandatory writeup verification.",
    participationType: "Team",
    teamSize: { min: 2, max: 2, text: "Team of 2 Members" },
    eligibility: "Registered college teams of 2 equipped with a laptop, Kali Linux (or equivalent), pentesting tools, and a VPN client.",
    generalGuidelines: [
      "Team participation only — each team has 2 members, and every member must be registered.",
      "The online platform will be declared on the event day. Join the platform and complete the VPN/connectivity check at least 15 minutes before the start time.",
      "Only a laptop may be used. Mobile phones, tablets, and smartwatches are not allowed during the event.",
      "No AI tools or agents of any kind are allowed (including Claude, ChatGPT, Hermes, DeepSeek, OpenCode, AI harnesses, code assistants, AI-powered search, and copilots). Personal notes, standard search engines, and public tool documentation are allowed.",
      "Stealing, sharing, trading, or leaking flags, hints, exploits, or solutions with other teams or public channels is prohibited. Working outside your team of 2 is not allowed.",
      "Attack only the 3 provided target machines. Do not attack the event platform, scoreboard, VPN or network infrastructure, other participants, or organizers. DoS and deliberately destructive actions are prohibited.",
      "Organizers may ask participants to keep cameras on or share screens. Maintain decorum throughout.",
      "Every team must submit a human-written writeup and explain their machines to event staff immediately after the event; failure leads to disqualification.",
      "Any violation leads to immediate disqualification and forfeiture of all points. Judges' decision is final.",
    ],
    rounds: [
      {
        roundNumber: 1,
        title: "Capture the Flag — Boot to Root",
        duration: "7 Hours",
        format: "Online Single-Round Penetration Testing Lab",
        description:
          "A single-round boot-to-root CTF with no qualifiers. All teams compete simultaneously across 3 active target machines: Easy (20 pts), Medium (30 pts), and Hard (50 pts) for 100 points total.",
        task: "Enumerate the 3 vulnerable machines, gain initial access to capture each User flag (40 pts total), and escalate privileges to root for each Root flag (60 pts total).",
        guidelines: [
          "All 3 machines (Easy, Medium, Hard) activate simultaneously and may be attempted in any order.",
          "Easy Machine (20 pts): User flag = 8 pts, Root flag = 12 pts.",
          "Medium Machine (30 pts): User flag = 12 pts, Root flag = 18 pts.",
          "Hard Machine (50 pts): User flag = 20 pts, Root flag = 30 pts.",
          "Flags must be submitted on the scoreboard in the format specified on the platform within the 7-hour window.",
          "Keep notes as you go for the mandatory post-event writeup; avoid aggressive automated brute-force or scans that could crash or disrupt shared machines.",
        ],
        deliverables: [
          "Up to 6 valid flags submitted on the scoreboard (User + Root per machine)",
          "Mandatory human-written writeup and live staff walkthrough immediately after the 7-hour window",
        ],
        advancementCriteria:
          "Single round — top 3 teams (1st, 2nd, and 3rd) are confirmed once the 7-hour window ends and writeups/explanations are verified.",
      },
    ],
    judgingCriteria: [
      { criterion: "Total Points Earned (Out of 100)", weightage: "100 Points", description: "Sum of captured flags across Easy (20), Medium (30), and Hard (50); root flags carry higher weight." },
      { criterion: "Machines Fully Compromised", description: "Number of machines with both user and root flags captured." },
      { criterion: "Submission Speed (Tie-Breaker)", weightage: "Tie-Breaker", description: "In case of a tie, the team that submitted its final valid flag earlier ranks higher." },
      { criterion: "Mandatory Writeup & Walkthrough", weightage: "Required", description: "Every team, including the top 3, must explain their methodology (enumeration, foothold, privilege escalation) without AI." },
      { criterion: "Rule Adherence", description: "Strict compliance with anti-AI, scope, and fair-play rules." },
    ],
    date: eventDays.online.date,
    time: TBA,
    venue: "Online (platform declared on event day)",
    duration: "7 Hours",
    fee: "₹200 per member (National) · Free for International participants",
    prizes: [
      { position: "1st Place", amount: TBA },
      { position: "2nd Place", amount: TBA },
      { position: "3rd Place", amount: TBA },
    ],
    coordinators: [
      { name: "Jitraj Esh", role: "Head", phone: "+91 90515 88355" },
      { name: "Christy Sen Robert", role: "Head", phone: "+91 9497560772" },
      { name: "Aman Sharma", role: "Member", phone: "+91 73894 65482" },
      { name: "Agampreet Sandhu", role: "Member", phone: "+91 62830 15727" },
    ],
    registerHref: "/register?event=ctf",
    seo: {
      title: "CTF | TechXcelerate 2027",
      description:
        "7-hour online boot-to-root Capture The Flag cybersecurity competition at TechXcelerate 2027 across 3 vulnerable machines.",
      keywords: ["CTF", "Capture The Flag", "Cybersecurity", "Penetration Testing", "TechXcelerate 2027"],
    },
  },
  {
    id: "it-manager",
    slug: "it-manager",
    name: "IT Manager",
    subtitle: "Spot the Flaw, Split or Steal & Press Conference",
    domain: "Management & Leadership",
    category: "IT Management",
    mode: "offline",
    modeConfirmed: true,
    status: "confirmed",
    landmark: "palace",
    shortDescription:
      "An individual management and decision-making competition spanning flaw diagnosis, Split or Steal negotiation, and a live press conference.",
    detailedDescription:
      "IT Manager challenges solo participants to step into the role of an IT company leader across three progressive stages: spotting hidden flaws in a project scenario and defending fixes on stage, negotiating a shared points pool in Split or Steal, and handling a character interview and press conference under intense questioning.",
    participationType: "Solo",
    teamSize: { min: 1, max: 1, text: "Individual (Solo Event)" },
    eligibility: "Open to individual collegiate participants.",
    generalGuidelines: [
      "Individual Event — Participants compete on their own, not in teams.",
      "Participants must report to the venue 15 minutes before the event begins.",
      "The use of mobile phones, AI tools, notes, or any external help or reference material is strictly prohibited during rounds (only provided prep notes are allowed on stage in Round 3).",
      "Participants must maintain discipline and decorum, follow organizer instructions, and treat judges, volunteers, and fellow participants with respect.",
      "Malpractice such as copying, unfair means, or misbehavior leads to disqualification. Judges' decision is final and binding.",
    ],
    rounds: [
      {
        roundNumber: 1,
        title: "Spot the Flaw",
        duration: "45 minutes",
        format: "Scenario Diagnosis & Stage Defense",
        description:
          "Each participant draws a distinct project scenario containing hidden flaws and must identify the issues, propose practical fixes, and explain them on stage.",
        task: "Find the hidden flaws in your assigned scenario, write a reason and fix for each within 15 minutes, and explain them in your own words on stage in 2 minutes.",
        guidelines: [
          "Scenarios are assigned by draw; participants must not swap or share them.",
          "Time limit: 15 minutes to write on the answer sheet, followed by 2 minutes on stage (signaled by a bell).",
          "Explain in your own words rather than reading the sheet word for word; judges may ask one quick follow-up question.",
          "No phones, notes, outside help, or talking to other participants.",
        ],
        deliverables: ["Written flaws and fixes answer sheet", "2-minute stage explanation"],
        advancementCriteria: "Top 10 participants advance to Round 2.",
      },
      {
        roundNumber: 2,
        title: "Split or Steal",
        duration: "30 minutes",
        format: "Paired Negotiation Simulation",
        description:
          "A high-stakes negotiation game where paired participants share a points pool and must decide secretly whether to Split or Steal after 3 minutes of discussion.",
        task: "Negotiate with your randomly assigned partner for 3 minutes, then secretly commit to either Split or Steal before both cards are revealed together.",
        guidelines: [
          "Pairs are drawn by the organizers and cannot be chosen by participants.",
          "If both Split, the pool is shared equally; if one Steals and the other Splits, the stealer takes the entire pool; if both Steal, neither earns points.",
          "Promises made during the 3-minute discussion are persuasive only and not binding.",
          "Cards are chosen secretly and cannot be changed once selected; no communication is permitted after discussion ends.",
          "Judges award additional marks for negotiation skill and reasoning.",
        ],
        deliverables: ["Secret Split/Steal card selection and negotiated reasoning"],
        advancementCriteria: "Top 5 participants advance to Round 3.",
      },
      {
        roundNumber: 3,
        title: "Character Interview & Press Conference",
        duration: "45 minutes",
        format: "Role-Play Interview & Media Grilling",
        description:
          "Finalists draw a character card assigning an IT leadership persona and tough corporate situation, then face a host interview and live judge press conference.",
        task: "Prepare for 5 minutes after drawing a character card, then stay in character for approximately 6 minutes on stage answering host and judge-reporter questions.",
        guidelines: [
          "Order of appearance and character cards are decided by draw; waiting finalists remain isolated so they cannot hear other answers.",
          "Preparation notes written on the provided sheet may be carried on stage; no phones allowed.",
          "Stay in character throughout both the host interview and the tough press conference Q&A.",
          "Every question must be answered calmly and directly (questions may be repeated once on request) without dodging or interrupting reporters.",
        ],
        deliverables: ["Live in-character interview and press conference defense"],
        advancementCriteria: "Final round — Top 3 winners are announced.",
      },
    ],
    judgingCriteria: [
      { criterion: "Analytical Thinking", description: "How well the participant identifies flaws and proposes practical, sensible fixes." },
      { criterion: "Negotiation & Decision-Making", description: "Quality of reasoning, persuasion, and strategic choices during the deal." },
      { criterion: "Communication & Confidence", description: "Clear structure, speaking style, and confident stage delivery." },
      { criterion: "Composure & Professionalism", description: "Remaining calm, staying in character, and handling tough press questions." },
    ],
    date: eventDays.offline.date,
    time: TBA,
    venue: `On Campus · Auditorium (${TBA})`,
    duration: "2 Hours (45m + 30m + 45m)",
    fee: "₹300 per participant",
    prizes: [
      { position: "1st Place", amount: TBA },
      { position: "2nd Place", amount: TBA },
      { position: "3rd Place", amount: TBA },
    ],
    coordinators: [
      { name: "Ajil Siby", role: "Head", phone: "+91 75930 07407" },
      { name: "K S Ajay", role: "Head", phone: "+91 91130 68626" },
      { name: "Seher Inaya Altaf", role: "Member" },
      { name: "Arpitha M Nair", role: "Member" },
    ],
    registerHref: "/register?event=it-manager",
    seo: {
      title: "IT Manager | TechXcelerate 2027",
      description:
        "Individual IT Manager competition at TechXcelerate 2027 featuring Spot the Flaw, Split or Steal negotiation, and a live Press Conference.",
      keywords: ["IT Manager", "Solo Competition", "Leadership", "TechXcelerate 2027"],
    },
  },
  {
    id: "valorant",
    slug: "valorant",
    name: "Valorant",
    subtitle: "International-Level 5v5 College Esports Tournament",
    domain: "Animation & Gaming",
    category: "Tactical FPS Esports",
    mode: "online",
    modeConfirmed: true,
    status: "confirmed",
    landmark: "exhibition",
    shortDescription:
      "An online international-level 5v5 collegiate VALORANT tournament progressing through knockouts and semi-finals to a two-map Grand Final.",
    detailedDescription:
      "The TechXcelerate VALORANT Tournament is an online, 5v5 team-based international-level collegiate esports event with an expected participation of 64 teams. Conducted across 4th and 5th February 2027, squads battle through a single-elimination knockout bracket into the semi-finals and a two-map Grand Final championship.",
    participationType: "Team",
    teamSize: { min: 5, max: 5, text: "5 Players per team (5v5)" },
    eligibility: "Open to college-level teams of 5 players using their own registered VALORANT accounts.",
    generalGuidelines: [
      "Each team must consist of five players (5v5) and arrange their own devices, game accounts, and peripherals.",
      "Conducted online on 4–5 February 2027; match fixtures and joining instructions will be communicated to registered teams by the organizers.",
      "All players must use their own registered game accounts and compete only for their registered team.",
      "Teams must adhere to competitive VALORANT rules and organizer match instructions.",
      "Cheating, unauthorized third-party software, bug exploits, account sharing, match manipulation, or deliberate disruption is strictly prohibited.",
      "Abusive or unsportsmanlike conduct toward opponents or organizers may result in penalties or disqualification.",
      "Ensure a stable internet connection and report technical issues promptly; organizers' decisions on administration and disputes are final.",
    ],
    rounds: [
      {
        roundNumber: 1,
        title: "Knockout Stage",
        duration: TBA,
        format: "Online Single-Elimination Bracket (64 Expected Teams)",
        description:
          "All registered teams enter a single-elimination knockout bracket and compete across assigned matches until four teams remain.",
        task: "Win assigned single-elimination fixtures to eliminate opposing squads and advance.",
        guidelines: [
          "Losing teams are eliminated; winning teams advance through the bracket.",
          "Knockout matches continue until four qualifying teams remain.",
        ],
        deliverables: ["Completed match results per organizer fixture instructions"],
        advancementCriteria: "Top 4 surviving teams advance to the Semi-Finals.",
      },
      {
        roundNumber: 2,
        title: "Semi-Finals",
        duration: TBA,
        format: "Two Semi-Final Matches",
        description:
          "The four qualifying teams from the knockout stage compete in two high-stakes semi-final matchups.",
        task: "Compete under organizer map/fixture instructions to claim a spot in the Grand Final.",
        guidelines: [
          "Conducted strictly under competitive match rules and map/fixture instructions issued by organizers.",
        ],
        deliverables: ["Verified semi-final match victory"],
        advancementCriteria: "Both semi-final winners advance to the Grand Final.",
      },
      {
        roundNumber: 3,
        title: "Grand Final (Best of 2 Maps)",
        duration: TBA,
        format: "Two-Map Championship Series",
        description:
          "The two semi-final winners clash across two maps to decide the TechXcelerate 2027 VALORANT Champion and Runner-Up.",
        task: "Win the greater number of maps in the two-map Grand Final (or win the pre-announced tiebreaker if tied 1–1).",
        guidelines: [
          "If teams tie at one map each, the organizers apply the pre-announced competitive tiebreaker or resolution procedure.",
          "Champion and runner-up are declared upon final score confirmation.",
        ],
        deliverables: ["Confirmed two-map Grand Final result"],
        advancementCriteria: "Crowns the TechXcelerate VALORANT Champion and Runner-Up.",
      },
    ],
    judgingCriteria: [
      { criterion: "Official Match & Map Results", description: "Verified outcomes of knockout, semi-final, and two-map Grand Final matches." },
      { criterion: "Bracket Progression & Performance", description: "Advancement through elimination stages." },
      { criterion: "Rule Compliance", description: "Strict adherence to competitive VALORANT rules and match instructions." },
      { criterion: "Fair Play & Sportsmanship", description: "Respectful conduct and compliance with organizer decisions." },
    ],
    date: site.dates,
    time: TBA,
    venue: `Online Matches (Campus classroom coordination ${TBA})`,
    duration: "2 Days (4–5 February 2027)",
    fee: "₹200 per member (National) · Free for International participants",
    prizes: [
      { position: "1st Place", amount: TBA },
      { position: "2nd Place", amount: TBA },
    ],
    coordinators: [
      { name: "Franklin G", role: "Head", phone: "+91 89041 66094" },
      { name: "Mohammad Razil O.S", role: "Member", phone: "+91 81389 93381" },
      { name: "Prashant Sangroula", role: "Member", phone: "+91 94115 82883" },
    ],
    registerHref: "/register?event=valorant",
    seo: {
      title: "Valorant Tournament | TechXcelerate 2027",
      description:
        "Online 5v5 international-level college VALORANT tournament at TechXcelerate 2027 across 4–5 February 2027.",
      keywords: ["Valorant", "Esports", "5v5 Tournament", "Gaming", "TechXcelerate 2027"],
    },
  },
  {
    id: "architecture-pitch",
    slug: "architecture-pitch",
    name: "Architecture Pitch",
    subtitle: "Cloud Architecture Design Under Real Constraints",
    domain: "Cloud Computing",
    category: "Cloud & Systems Architecture",
    mode: "offline",
    modeConfirmed: true,
    status: "confirmed",
    landmark: "lighthouse",
    shortDescription:
      "A three-round cloud computing competition testing cloud fundamentals, mid-round adaptation, and budgeted system architecture design.",
    detailedDescription:
      "Architecture Pitch is a cloud computing event where teams of 3 don't just present a slide deck — they design a real cloud architecture under real constraints, adapt when requirements suddenly shift mid-round, and defend every decision before judges. Moving from fundamentals to problem framing to budgeted Cloud Toolkit architecture, it rewards sound engineering judgment.",
    participationType: "Team",
    teamSize: { min: 3, max: 3, text: "Team of 3 Students" },
    eligibility: "Open to registered college teams of 3 students.",
    generalGuidelines: [
      "Team of 3 students.",
      "Teams must report 15 minutes before the scheduled start time for registration and briefing.",
      "Phones and internet are not allowed during Rounds 1 and 2.",
      "Reference material or external help is prohibited unless provided by organizers.",
      "No disruptive behavior, copying or overhearing another team's architecture, or arguing with judges.",
      "Unauthorized devices/internet, plagiarism, repeated time-limit violations, or misconduct leads to disqualification. Judges' decision is final.",
    ],
    rounds: [
      {
        roundNumber: 1,
        title: "Cloud Aptitude MCQ",
        duration: "15–20 minutes",
        format: "Timed Team Fundamentals Filter",
        description:
          "A timed multiple-choice round testing foundational cloud concepts across compute, storage, databases, networking, security basics, and general AWS awareness.",
        task: "Answer 20–25 recommended MCQs collaboratively as a team on a shared answer sheet or quiz platform.",
        guidelines: [
          "No phones, laptops, or reference material allowed.",
          "Each correct answer carries equal marks; no negative marking.",
          "Strict time limit — no extensions once the timer starts.",
          "Ties for the final qualifying spot are broken via rapid-fire tiebreaker.",
        ],
        deliverables: ["Shared team MCQ answer submission"],
        advancementCriteria: "Top 6–10 teams advance to Round 2.",
      },
      {
        roundNumber: 2,
        title: "Architect's Gambit",
        duration: "15–20 minutes",
        format: "Card Draw & Mid-Round Surprise Constraint",
        description:
          "Teams draw 3 random cards (Application, Scale/Requirement, Constraint), decompose the architecture, and adapt to a surprise requirement announced around minute 10.",
        task: "Map user flows, required components, candidate cloud services, the biggest architectural challenge, and adapt on the spot when a surprise requirement hits at ~10 minutes.",
        guidelines: [
          "Each team randomly draws 3 cards: Application, Scale/Requirement, and Constraint; cards cannot be swapped or re-drawn.",
          "No phones or internet allowed.",
          "Submit a rough architecture concept (block diagram is sufficient), requirements, proposed services, major challenge, and surprise adaptation.",
          "Judges evaluate problem understanding and adaptability over rote service depth.",
        ],
        deliverables: [
          "Rough block architecture concept & requirements analysis",
          "Adapted approach responding to the 10-minute surprise constraint",
        ],
        advancementCriteria: "Top shortlisted teams advance to Round 3.",
      },
      {
        roundNumber: 3,
        title: "Build the Cloud",
        duration: "30–40 minutes",
        format: "Budgeted Cloud Toolkit Design & Curveball Defense",
        description:
          "Teams convert their Round 2 concept into a complete cloud architecture using a Cloud Toolkit and a strict budget of 100 Cloud Credits, adapting to a mid-round curveball.",
        task: "Design a full architecture diagram detailing request flow, data flow, security, scalability, and cost within 100 Cloud Credits; after ~20 minutes adapt within 5 minutes to an Architecture Curveball.",
        guidelines: [
          "Teams cannot exceed 100 Cloud Credits and may only use services in the provided Cloud Toolkit.",
          "No phones or internet; only the provided toolkit and paper/whiteboard/chart materials.",
          "Around minute 20, every team receives an Architecture Curveball (e.g., 20x traffic spike, server crash, security attack, 30-credit budget cut, or global expansion) with 5 minutes to adapt.",
          "Final submission must include architecture diagram, service list, credit usage total, and short written explanations of request flow, security, and scalability.",
        ],
        deliverables: [
          "Complete cloud architecture diagram & service list within 100 Cloud Credits",
          "Written explanations (request flow, data flow, security, scalability) & curveball defense",
        ],
        advancementCriteria: "Final round — winners announced based on cumulative performance across all three rounds.",
      },
    ],
    judgingCriteria: [
      { criterion: "Problem Understanding & Adaptability", description: "Grasp of the assigned scenario and swift adjustment to surprise requirements." },
      { criterion: "Architecture Design & Service Selection", description: "Logical soundness of the architecture diagram and appropriate service selection." },
      { criterion: "Scalability, Security & Cost Awareness", description: "Handling growth, data protection, and adhering to the 100-credit budget." },
      { criterion: "Technical Explanation & Justification", description: "Clarity and reasoning behind every architectural decision." },
      { criterion: "Crisis / Curveball Response", description: "Quality and speed when challenged mid-round in Round 3." },
    ],
    date: eventDays.offline.date,
    time: TBA,
    venue: `On Campus · Classroom (${TBA})`,
    duration: "Approx. 60–80 minutes across 3 rounds",
    fee: "₹200 per member",
    prizes: [
      { position: "1st Place", amount: TBA },
      { position: "2nd Place", amount: TBA },
      { position: "3rd Place", amount: TBA },
    ],
    coordinators: [
      { name: "Navomi Mathew", role: "Head", phone: "+91 79074 83759" },
      { name: "Abiya Binu", role: "Head", phone: "+91 62826 83837" },
      { name: "Raghu E", role: "Member", phone: "+91 63616 23904" },
      { name: "Ankit Biyani", role: "Member", phone: "+91 91731 21381" },
    ],
    registerHref: "/register?event=architecture-pitch",
    seo: {
      title: "Architecture Pitch | TechXcelerate 2027",
      description:
        "Three-round Cloud Computing system design competition at TechXcelerate 2027 featuring Cloud Aptitude MCQ, Architect's Gambit, and Build the Cloud.",
      keywords: ["Architecture Pitch", "Cloud Computing", "Cloud Architecture", "TechXcelerate 2027"],
    },
  },
  {
    id: "anime-design",
    slug: "anime-design",
    name: "Anime Design",
    subtitle: "Hand-Drawn Storytelling & Animated Video Creation",
    domain: "Animation & Gaming",
    category: "Storytelling & Animation",
    mode: "offline",
    modeConfirmed: true,
    status: "confirmed",
    landmark: "garden",
    shortDescription:
      "A two-round storytelling and animation competition from hand-drawn prompt sketches to a 20–30 second animated video.",
    detailedDescription:
      "Anime Design is a storytelling and animation event that challenges participants to bring their imagination to life without AI tools. Starting from a randomly assigned prompt, participants craft an original storyline, sketch key scenes on paper, pitch their vision, and animate photographs of their original sketches into a 20–30 second video using motion, audio, and simple VFX.",
    participationType: "Solo or Team",
    teamSize: { min: 1, max: 2, text: "Solo or Team of 2" },
    eligibility: "Open to registered collegiate participants.",
    generalGuidelines: [
      "The event consists of two rounds.",
      "Participants must follow the creative prompt and instructions provided by the organizers.",
      "All storylines, sketches, photographs, and video content must be original and created by the participants.",
      "Participants must complete each round within the allotted time.",
      "The use of AI tools or AI-generated content is strictly prohibited at every stage of the event.",
      "No plagiarism or copying another participant's work; sketches from Round 1 form the mandatory basis for Round 2.",
      "Judges' decisions regarding shortlisting and final results are final.",
    ],
    rounds: [
      {
        roundNumber: 1,
        title: "Sketch & Pitch",
        duration: "45 minutes",
        format: "Offline Drawing & Concept Pitch",
        description:
          "Participants draw a sealed random creative prompt, craft an original storyline, sketch key scenes on separate sheets of paper, and pitch their story to the judges.",
        task: "Develop an original storyline from the assigned prompt, sketch key scenes on separate blank sheets, and pitch the narrative, scene progression, and creative approach.",
        guidelines: [
          "Each team/participant receives a slip with a randomly assigned creative prompt.",
          "Key scenes must be sketched on separate sheets of paper, one scene per sheet.",
          "Sketches must be original and created without any AI tools.",
          "Preserve Round 1 sketches as they serve as the visual source material for Round 2.",
        ],
        deliverables: [
          "Hand-drawn key scene sketches on separate paper sheets",
          "Live concept pitch to judges",
        ],
        advancementCriteria: "Shortlisted participants advance to Round 2 based on storyline and artwork.",
      },
      {
        roundNumber: 2,
        title: "Animate Your Story",
        duration: "60 minutes",
        format: "Offline Digital Editing & Animation",
        description:
          "Shortlisted participants photograph their Round 1 sketches and edit them into a 20–30 second animated video with camera motion, sound, voice-over, and simple VFX.",
        task: "Photograph individual Round 1 sketches and assemble a 20–30 second animated video using permitted editing techniques.",
        guidelines: [
          "Only Round 1 shortlisted participants may compete in Round 2.",
          "Animation must use photographs of the original Round 1 artwork.",
          "Permitted techniques: scene transitions/cuts, zooming, panning, camera movement, sound effects, background audio, voice-overs/narration, and simple VFX.",
          "Final video duration must strictly be 20 to 30 seconds.",
          "AI tools, AI-generated visuals, AI animation, and AI-assisted content are strictly prohibited.",
        ],
        deliverables: ["Final 20–30 second animated video submitted in the specified format before deadline"],
        advancementCriteria: "Final round — winners announced based on judges' evaluation.",
      },
    ],
    judgingCriteria: [
      { criterion: "Creativity & Originality", description: "Uniqueness of storyline, concept, and creative execution." },
      { criterion: "Storytelling & Narrative Clarity", description: "Coherence of storyline and effectiveness of scene progression." },
      { criterion: "Artistic Quality & Visual Appeal", description: "Quality of sketches and visual representation." },
      { criterion: "Animation & Presentation", description: "Effective use of editing, transitions, motion, sound, and VFX." },
    ],
    date: eventDays.offline.date,
    time: TBA,
    venue: `On Campus · Classroom/hall with team-sized tables (${TBA})`,
    duration: "1 Hour 45 Minutes (45m + 60m)",
    fee: "₹200 per member",
    prizes: [
      { position: "1st Place", amount: TBA },
      { position: "2nd Place", amount: TBA },
      { position: "3rd Place", amount: TBA },
    ],
    coordinators: [
      { name: "Aryan Salil", role: "Head", phone: "+91 84337 14280" },
      { name: "Shravya Hegde", role: "Head", phone: "+91 96633 66888" },
      { name: "Tanisha Sharma", role: "Member", phone: "+91 76181 16945" },
      { name: "Lanleichan Hope Awungashi Suirangwo", role: "Member", phone: "+91 87987 56273" },
    ],
    registerHref: "/register?event=anime-design",
    seo: {
      title: "Anime Design | TechXcelerate 2027",
      description:
        "Two-round hand-drawn storytelling and animation competition at TechXcelerate 2027.",
      keywords: ["Anime Design", "Animation", "Storytelling", "Sketching", "TechXcelerate 2027"],
    },
  },
  {
    id: "genesischain-quest",
    slug: "genesischain-quest",
    name: "GenesisChain Quest",
    subtitle: "Blockchain Social Deduction, Crypto Market Simulation & QR Hunt",
    domain: "Blockchain Technology",
    category: "Blockchain & Strategy",
    mode: "offline",
    modeConfirmed: true,
    status: "confirmed",
    landmark: "village",
    shortDescription:
      "A three-stage blockchain-themed competition for teams of 2 combining social deduction, virtual crypto trading, and a two-role QR hunt finale.",
    detailedDescription:
      "GenesisChain Quest is a three-stage blockchain-themed competition designed for two-member teams to test deduction, market strategy, and problem-solving under pressure. Participants progress from live stage-and-audience social deduction (Zero-Knowledge Bluff) and real-time virtual crypto trading (The Wolf of TechXcelerate) into a two-role QR hunt, math unlock, and hash-linked blockchain assembly finale (Proof of Hunt).",
    participationType: "Team",
    teamSize: { min: 2, max: 2, text: "Team of 2 Members" },
    eligibility: "Open to registered 2-member teams with web-enabled smartphones for official event platform play.",
    generalGuidelines: [
      "Teams of 2 members: Each team must consist of 2 registered participants across all rounds (exceptions subject to organizer approval).",
      "Reporting time: Teams must report at least 15–30 minutes before the scheduled start time for check-in, PIN setup, and briefing.",
      "Devices & external help: Smartphones/web-enabled devices are permitted strictly for official event platform access, voting, trading, and round tasks; external AI tools, unauthorized chat/messaging, outside assistance, and reference notes/search engines are prohibited unless explicitly allowed.",
      "Conduct & PIN privacy: Maintain campus decorum, follow room/zone instructions, and keep screen and secret team PIN details private during active play.",
      "Disqualification: Sharing secret PINs/credentials, concurrent multi-device logins where restricted, tampering with or removing QR codes/materials, leaving assigned zones during restricted rounds, cheating, or disruptive conduct may lead to penalties or disqualification.",
      "Final decision: Decisions of judges, event coordinators, and organizers regarding rules, scoring, disputes, and pacing adjustments are final and binding.",
    ],
    rounds: [
      {
        roundNumber: 1,
        title: "Zero-Knowledge Bluff",
        duration: "30–35 Minutes",
        format: "Live Stage-and-Audience Social Deduction",
        description:
          "A live stage-and-audience social deduction game based on blockchain terms where stage representatives give clues for secret words while seated validator teams identify the odd one out.",
        task: "Press and hold to view your secret word on stage without giving direct giveaways, or vote from seated tables as validators to spot the player holding the decoy word.",
        guidelines: [
          "Teams register on the web platform using a secret PIN; when one teammate rotates onto stage, the seated teammate continues voting and scoring as a Validator.",
          "Anti-Peek & Device Rule: Keep your finger pressed to view your secret word, blur immediately upon release, and never share screens or PINs.",
          "No Direct Giveaways: Stage players cannot say, spell, rhyme, translate, give initials/acronyms, or signal teammates; accidental reveals or technical issues may trigger a fresh mini-round reset.",
          "Automated timers govern clues and table voting; ties are broken by faster cumulative response time on correct votes.",
          "Do not vote for your own teammate on stage.",
        ],
        deliverables: ["Live verbal stage clues & platform validator votes across mini-rounds"],
        advancementCriteria: "Top-scoring teams qualify for Round 2 (exact cutoff announced prior to Round 1 based on turnout).",
      },
      {
        roundNumber: 2,
        title: "The Wolf of TechXcelerate",
        duration: "35–40 Minutes",
        format: "Real-Time Virtual Crypto Trading Simulation",
        description:
          "A multi-round real-time market simulation where qualifying teams trade two virtual crypto assets — NodeCoin (NDC) and BlockToken (BKT) — reacting to breaking market news headlines.",
        task: "Manage virtual starting capital each round by analyzing breaking news headlines and submitting one trade decision (Buy 100% NDC, Buy 100% BKT, Split 50/50, Sell to Cash, or Hold $0 Gas) before the timer expires.",
        guidelines: [
          "Device & PIN Rule: Only one active device per team may log in and trade using the team PIN; concurrent logins or PIN sharing cause trade rejection or disqualification.",
          "Dynamic Gas Fee & Balance Guardrail: Active trades incur a live network gas fee that scales upward with room trade volume; trades exceeding available funds after gas fees are blocked.",
          "Idle Cash Decay: Uninvested cash incurs a per-round decay penalty at the close of each settled round.",
          "Time Limit & Auto-Hold: Failing to submit before the countdown expires automatically defaults the move to Hold ($0 Gas).",
        ],
        deliverables: ["Per-round virtual asset allocation trades on the web platform"],
        advancementCriteria: "Top-ranked teams by final portfolio net worth advance to Round 3 (cutoff announced prior to Round 2).",
      },
      {
        roundNumber: 3,
        title: "Proof of Hunt",
        duration: "Up to 90 Minutes",
        format: "Two-Role Classroom QR Hunt & Blockchain Assembly Finale",
        description:
          "A live two-role blockchain finale splitting each team into a Hunter (scanning room QR codes and solving basic math to dispatch locked blocks) and a Solver (staying in the assigned room to unlock blocks via intermediate math and hash-link them).",
        task: "Hunters verify authentic team-assigned QR codes across designated rooms; Solvers solve intermediate math challenges in real time to unlock blocks and order them using hash links into a valid blockchain.",
        guidelines: [
          "Role & Zone Discipline: Hunters may only enter designated rooms and Solvers must remain inside their assigned room throughout the round.",
          "Do not tamper with or remove QR codes, share team PINs/assignments, or use external AI or outside help.",
          "No Skipping & Fair Play: Math challenges cannot be skipped (multiple attempts allowed); fake or duplicate QR scans do not yield blocks; all blocks must be unlocked before assembling the final chain.",
          "Strict round timer announced prior to start.",
        ],
        deliverables: ["Verified unlocked digital blocks assembled into a valid hash-linked blockchain submitted within the round timer"],
        advancementCriteria: "Final round — winners announced based on valid blockchain completion, speed, and pre-announced tie/ranking rules.",
      },
    ],
    judgingCriteria: [
      { criterion: "Logical Deduction & Deception", description: "Clarity of clues, validator voting accuracy, and bluffing effectiveness in Round 1." },
      { criterion: "Strategic & Market Decision-Making", description: "Asset allocation quality, timing against dynamic gas fees, and adaptability to news in Round 2." },
      { criterion: "Technical Accuracy & Problem-Solving", description: "Accuracy in verifying authentic QR challenges, solving math prompts without skipping, and valid hash-linked chain assembly." },
      { criterion: "Teamwork, Speed & Rule Adherence", description: "Hunter-Solver coordination, execution within timers, and strict compliance with zone and fairness rules." },
    ],
    date: eventDays.offline.date,
    time: TBA,
    venue: `On Campus · 1 Main Hall & 8–10 Classrooms (${TBA})`,
    duration: "Up to 2 hrs 45 mins (30–35m + 35–40m + up to 90m)",
    fee: "₹200 per member",
    prizes: [
      { position: "1st Place", amount: TBA },
      { position: "2nd Place", amount: TBA },
      { position: "3rd Place", amount: TBA },
    ],
    coordinators: [
      { name: "Abhay Binoy", role: "Head", phone: "+91 79075 23410" },
      { name: "Adrian Cherian Veliyathumalil", role: "Head", phone: "+91 90742 58575" },
      { name: "K Sejal Ghorpade", role: "Member", phone: "+91 76763 03366" },
      { name: "Shaksham Singh", role: "Member", phone: "+91 72043 50080" },
    ],
    registerHref: "/register?event=genesischain-quest",
    seo: {
      title: "GenesisChain Quest | TechXcelerate 2027",
      description:
        "Three-stage blockchain competition at TechXcelerate 2027 featuring Zero-Knowledge Bluff, The Wolf of TechXcelerate crypto trading, and Proof of Hunt.",
      keywords: ["GenesisChain Quest", "Blockchain Competition", "Crypto Trading", "TechXcelerate 2027"],
    },
  },
  {
    id: "tech-quiz",
    slug: "tech-quiz",
    name: "Tech Quiz",
    subtitle: "Think Fast. Think Across.",
    domain: "Cross-Domain Computing",
    category: "General Tech & Trivia",
    mode: "online",
    modeConfirmed: true,
    status: "confirmed",
    landmark: "library",
    shortDescription:
      "An international online cross-disciplinary tech quiz spanning Data Science, AI/ML, Cloud, Cybersecurity, Animation & Gaming, Blockchain, and Quantum Computing.",
    detailedDescription:
      "Tech Quiz is a general technology quiz open to students across all computing disciplines: Data Science, AI/ML, Cloud, Cybersecurity, Animation & Gaming, Blockchain Technology, and Quantum Computing. Teams of 2 move from a live timed MCQ/one-word prelim to a mixed puzzle semi-final, and finish in a live camera buzzer, domain wildcard, and rapid-fire finale.",
    participationType: "Team",
    teamSize: { min: 2, max: 2, text: "Team of 2 Members (Mixed-course teams encouraged)" },
    eligibility: "Open to teams of 2 students (mixed-course teams encouraged); requires laptop/desktop, camera, microphone, and stable internet.",
    generalGuidelines: [
      "Participants register in teams of 2; mixed-course teams are allowed and encouraged.",
      "Teams must join the video call 20 minutes before start for briefing and tech check.",
      "Camera and microphone must stay on throughout. Displayed names must match registered team names; virtual backgrounds are prohibited in Round 3.",
      "The quiz window must stay in focus at all times — switching away triggers a warning followed by penalty (honour-code rule monitored by organizers).",
      "Mobile phones, notes, other devices, AI tools, or search engines are only allowed when explicitly instructed by the host.",
      "No inter-team communication (warnings, deductions, then disqualification). All questions are in English.",
      "Disconnection during a question loses only that question; each team has a 2-minute rejoin allowance per round.",
      "Factual disputes must be raised immediately and politely; the quizmaster's and judges' decisions are final.",
    ],
    rounds: [
      {
        roundNumber: 1,
        title: "Live Prelims",
        duration: TBA,
        format: "Online Timed MCQ & One-Word Prelim",
        description:
          "A fast, timed quiz on the live quiz platform designed to filter the field quickly and fairly across 25 questions.",
        task: "Answer 25 timed questions (mix of MCQ and one-word answers) at 15–20 seconds per question.",
        guidelines: [
          "25 questions on the quiz platform with randomized option order and no going back.",
          "Scoring per Round 1 rules: +4 for a correct answer, -1 for a wrong MCQ answer, 0 for no answer (Criteria note also references equivalent +1 / -0.25 scaling).",
          "Response speed is used as a tie-breaker only; remaining ties go to a sudden-death set.",
        ],
        deliverables: ["Server-timestamped answers on the quiz platform"],
        advancementCriteria: "Top 12 teams advance to Round 2 (exact cut-offs announced before Round 1).",
      },
      {
        roundNumber: 2,
        title: "Semi-Final",
        duration: TBA,
        format: "Timed Mixed Puzzle Route",
        description:
          "A timed puzzle gauntlet featuring mixed formats — anagrams, crosswords, find-the-errors, and more — rewarding both accuracy and completion speed.",
        task: "Complete all 20 mixed puzzle questions as quickly and accurately as possible on the platform.",
        guidelines: [
          "20 questions per team including anagrams, crosswords, and find-the-errors challenges.",
          "Every accurate answer earns +10 points (inaccurate answers earn 0).",
          "Speed and 100% accuracy determine finalists.",
        ],
        deliverables: ["Completed mixed-puzzle set submitted on platform"],
        advancementCriteria: "Top 6 teams (first 6 to complete accurately) advance to the Grand Finale.",
      },
      {
        roundNumber: 3,
        title: "Grand Finale",
        duration: TBA,
        format: "Live Camera Buzzer, Domain Wildcard & Rapid Fire",
        description:
          "A live on-camera finale deciding the podium across a Buzzer round, Domain Wildcard, and 60-second Rapid Fire.",
        task: "Compete live across server-timed buzzer locks, chosen domain wildcards, and a 60-second rapid-fire sprint while explaining reasoning on request.",
        guidelines: [
          "Buzzer round: First answer received by the server wins the lock (+10 correct, -5 wrong; other teams may steal).",
          "Domain wildcard: Each team selects a category from which their question is drawn and verified.",
          "Rapid fire: 60 seconds per team, +5 per correct answer, passes allowed.",
          "Both teammates' cameras stay on (no virtual backgrounds); the quizmaster may ask spot-check reasoning questions ('walk me through how you got that').",
          "Highest cumulative total wins; ties go to sudden death.",
        ],
        deliverables: ["Live buzzer locks, domain wildcard responses, rapid-fire answers, and reasoning walkthroughs"],
        advancementCriteria: "Final round — 1st, 2nd, and 3rd place winners announced.",
      },
    ],
    judgingCriteria: [
      { criterion: "Accuracy", description: "Round 1 prelim scoring (+4/-1 or scaled equivalent), Round 2 (+10 per accurate puzzle), Round 3 buzzer (+10/-5) & rapid fire (+5)." },
      { criterion: "Speed", description: "Primary factor in Round 2 puzzle route, tie-break in Round 1, and server-side buzzer lock in Round 3." },
      { criterion: "Reasoning", description: "Spot-check verbal explanations requested by the quizmaster in the finale; inability to explain reduces score." },
      { criterion: "Fair Play", description: "Strict adherence to camera, microphone, window-focus, device, and anti-AI rules throughout all 3 rounds." },
    ],
    date: eventDays.online.date,
    time: TBA,
    venue: "Online · Video Call (Meet / Zoom / Teams) & Live Quiz Platform",
    duration: TBA,
    fee: "₹200 per member (National) · Free for International participants",
    prizes: [
      { position: "1st Place", amount: TBA },
      { position: "2nd Place", amount: TBA },
      { position: "3rd Place", amount: TBA },
    ],
    coordinators: [
      { name: "Aadhithya Rajesh", role: "Head", phone: "+91 99958 82264" },
      { name: "Kabir Saboo", role: "Head", phone: "+91 82096 30341" },
      { name: "Ananya N", role: "Member", phone: "+91 90360 08823" },
      { name: "Tom Varghese", role: "Member", phone: "+91 86063 93694" },
    ],
    registerHref: "/register?event=tech-quiz",
    seo: {
      title: "Tech Quiz | TechXcelerate 2027",
      description:
        "Three-round online cross-domain Tech Quiz at TechXcelerate 2027 spanning AI, Data Science, Cloud, Cybersecurity, Gaming, Blockchain, and Quantum Computing.",
      keywords: ["Tech Quiz", "Computing Quiz", "Cross-Domain Trivia", "TechXcelerate 2027"],
    },
  },
];

/**
 * Backward compatibility with existing realm map and camera components (`RealmEvent`).
 */
export const EVENTS: RealmEvent[] = ALL_EVENTS.map((e) => ({
  id: e.id,
  slug: e.slug,
  name: e.name,
  mode: e.mode,
  modeConfirmed: e.modeConfirmed,
  category: e.category,
  landmark: e.landmark,
  description: e.shortDescription,
  dateTime: `${e.date} · ${e.time === TBA ? "Time to be announced" : e.time}`,
  venue: e.venue,
  teamSize: e.teamSize.text,
  rules: e.generalGuidelines,
  fee: e.fee,
  registerHref: e.registerHref,
  status: e.status,
}));

export const getEventBySlug = (slug: string): EventConfig | undefined => {
  const normalized = slug.toLowerCase();
  if (normalized === "dataforge") {
    return ALL_EVENTS.find((e) => e.id === "data-forge");
  }
  return ALL_EVENTS.find((e) => e.slug === normalized || e.id === normalized);
};

export const getAllEvents = (): EventConfig[] => ALL_EVENTS;

export const getConfirmedEvents = (): EventConfig[] =>
  ALL_EVENTS.filter((e) => e.status === "confirmed");

export const isTBA = (v: string | null | undefined): boolean => {
  if (!v) return true;
  return v.includes(TBA) || v.trim().toUpperCase() === "TBA";
};

export const MISSING_EVENT_DATA = [
  "Exact hourly schedule and Day 1 / Day 2 slot allocations across competitions",
  "Confirmed prize pool amounts for all 10 competitions (currently marked TBA)",
  "Specific on-campus hall/room assignments for offline events and inauguration details",
  "Official fest contact email, faculty coordinator roster, and final production domain",
] as const;
