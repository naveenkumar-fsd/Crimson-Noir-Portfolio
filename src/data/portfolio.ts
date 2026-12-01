import type { Portfolio } from "../types/portfolio";

/**
 * ============================================================================
 *  CRIMSON NOIR — all editable content lives in this one file.
 * ============================================================================
 *  RULES USED WHEN WRITING THIS FILE
 *   - Nothing here is invented. Anything not yet verified is left empty ("" or []).
 *   - Empty optional fields are hidden on the live site (and shown as ADD-markers in `npm run dev`).
 *   - Entries marked `confirm: true` use copy from the approved design mock-ups. Please check them.
 *
 *  STILL NEEDED FROM YOU  (see CRIMSON_NOIR_PROGRESS.md for the full list)
 *   email, socialLinks, project links, project features, internship details, portrait photo, resume.pdf
 * ============================================================================
 */
export const portfolio: Portfolio = {
  name: "Naveen",
  role: "Full Stack Developer",
  location: "Chennai, India",
  version: "v1.0",

  // DEMO PLACEHOLDER: replace with your real email before publishing.
  email: "naveenkumar977912345@gmail.com",

  // TODO: full profile URLs, e.g. "https://github.com/<your-handle>". While "" the links show as NOT SET.
  socialLinks: { github: "https://github.com/naveenkumar-fsd", linkedin: "https://www.linkedin.com/in/naveenkumar-fsd" },

  // Put your PDF at public/resume.pdf. Until it exists the button says "Resume unavailable".
  resumeUrl: "/resume.pdf",
  resumeFileName: "Naveenkumar-Resume.pdf",

  navLinks: [
    { id: "home", label: "Home", href: "#home" },
    { id: "about", label: "About", href: "#about" },
    { id: "skills", label: "Skills", href: "#skills" },
    { id: "projects", label: "Projects", href: "#projects" },
    { id: "journey", label: "Journey", href: "#journey" },
    { id: "contact", label: "Contact", href: "#contact" },
  ],

  hero: {
    headline: "Engineering the web, one system at a time.",
    intro:
      "Java full stack developer building practical, user-focused web applications with Spring Boot, React and MySQL.",
    status: "Open to opportunities",
  },

  about: {
    heading: ["A DEVELOPER", "WHO BUILDS", "REAL SOLUTIONS."],
    paragraphs: [
      "I'm Naveen, a full stack developer who enjoys turning ideas into practical, user-focused web applications.",
      "I build with Java, Spring Boot, React and MySQL, and I'm currently focused on creating scalable, real-world projects while growing my understanding of system design and frontend tooling.",
    ],
    facts: [
      { label: "Location", value: "Chennai, India" },
      { label: "Education", value: "B.E. Agriculture Engineering — KIT Coimbatore" },
      { label: "Focus", value: "Java full stack · web applications" },
      { label: "Experience", value: "Web Development Internship" },
    ],
    // Drop your photo at public/assets/about/portrait.jpg — the placeholder is replaced automatically.
    portrait: { src: "/assets/about/portrait.jpeg", alt: "Portrait of Naveen" },
  },

  // Technologies named in your approved design references. No proficiency percentages on purpose.
  
  skills: [
  // FRONTEND
  {
    id: "react", 
    name: "React",
    category: "Frontend",
    description: "Building interactive and reusable user interfaces using React.",
    keywords: ["Components", "Hooks", "Props", "State Management"],
    icon: "react",
  },
  {
    id: "typescript",
    name: "TypeScript",
    category: "Frontend",
    description: "Writing structured and type-safe JavaScript applications.",
    keywords: ["Types", "Interfaces", "Type Safety"],
    icon: "typescript",
  },
  {
    id: "javascript",
    name: "JavaScript",
    category: "Frontend",
    description: "Creating dynamic and interactive web experiences.",
    keywords: ["ES6+", "DOM", "Async JavaScript"],
    icon: "javascript",
  },
  {
    id: "html",
    name: "HTML5",
    category: "Frontend",
    description: "Structuring semantic and accessible web pages.",
    keywords: ["Semantic HTML", "Forms", "Web Structure"],
    icon: "html",
  },
  {
    id: "css",
    name: "CSS3",
    category: "Frontend",
    description: "Styling responsive and visually appealing interfaces.",
    keywords: ["Flexbox", "Grid", "Animations", "Responsive Design"],
    icon: "css",
  },
  {
    id: "tailwind",
    name: "Tailwind CSS",
    category: "Frontend",
    description: "Building modern interfaces using utility-first CSS.",
    keywords: ["Utility Classes", "Responsive UI", "Custom Styling"],
    icon: "tailwind",
  },
  {
    id: "bootstrap",
    name: "Bootstrap",
    category: "Frontend",
    description: "Developing responsive layouts using Bootstrap components.",
    keywords: ["Grid System", "Components", "Responsive Design"],
    icon: "bootstrap",
  },

  // BACKEND
  {
    id: "java",
    name: "Java",
    category: "Backend",
    description: "Developing backend logic using Core Java and OOP concepts.",
    keywords: ["OOP", "Collections", "Exception Handling"],
    icon: "java",
  },
  {
    id: "spring",
    name: "Spring Boot",
    category: "Backend",
    description: "Building RESTful backend applications using Spring Boot.",
    keywords: ["Spring MVC", "Spring Data JPA", "Dependency Injection"],
    icon: "spring",
  },
  {
    id: "api",
    name: "REST APIs",
    category: "Backend",
    description: "Designing and integrating REST APIs for frontend-backend communication.",
    keywords: ["HTTP Methods", "JSON", "CRUD", "API Integration"],
    icon: "api",
  },

  // DATABASE
  {
    id: "mysql",
    name: "MySQL",
    category: "Database",
    description: "Managing relational databases and application data.",
    keywords: ["Tables", "Joins", "Relationships", "Queries"],
    icon: "database",
  },
  {
    id: "sql",
    name: "SQL",
    category: "Database",
    description: "Writing SQL queries to retrieve and manage structured data.",
    keywords: ["SELECT", "INSERT", "UPDATE", "DELETE", "Joins"],
    icon: "sql",
  },

  // TOOLS
  {
    id: "git",
    name: "Git & GitHub",
    category: "Tools",
    description: "Managing source code and collaborating through version control.",
    keywords: ["Version Control", "Repositories", "Branching"],
    icon: "git",
  },
  {
    id: "docker",
    name: "Docker",
    category: "Tools",
    description: "Understanding containerization and packaging applications using Docker.",
    keywords: ["Containers", "Images", "Dockerfile"],
    icon: "docker",
  },
  {
    id: "postman",
    name: "Postman",
    category: "Tools",
    description: "Testing and validating backend API endpoints.",
    keywords: ["API Testing", "HTTP Requests", "JSON Responses"],
    icon: "postman",
  },

  // 3D WEB
  {
    id: "three",
    name: "Three.js",
    category: "3D Web",
    description: "Creating interactive 3D scenes and web experiences.",
    keywords: ["3D Graphics", "WebGL", "3D Scenes"],
    icon: "three",
  },
  {
    id: "r3f",
    name: "React Three Fiber",
    category: "3D Web",
    description: "Building 3D experiences using Three.js within React.",
    keywords: ["React", "3D Components", "Drei"],
    icon: "three",
  },
  {
    id: "gsap",
    name: "GSAP",
    category: "3D Web",
    description: "Creating smooth animations and interactive motion effects.",
    keywords: ["Timeline", "ScrollTrigger", "Animations"],
    icon: "gsap",
  },

  // PROFESSIONAL SKILLS
  {
    id: "problem-solving",
    name: "Problem Solving",
    category: "Professional",
    description: "Breaking down technical challenges and finding practical solutions.",
    keywords: ["Logical Thinking", "Debugging", "Decision Making"],
    icon: "problem-solving",
  },
  {
    id: "teamwork",
    name: "Team Collaboration",
    category: "Professional",
    description: "Working with others to achieve shared development goals.",
    keywords: ["Collaboration", "Teamwork", "Knowledge Sharing"],
    icon: "teamwork",
  },
  {
    id: "adaptability",
    name: "Adaptability",
    category: "Professional",
    description: "Adapting to new technologies, tools, and changing requirements.",
    keywords: ["Flexibility", "New Technologies", "Learning"],
    icon: "adaptability",
  },
  {
    id: "learning",
    name: "Continuous Learning",
    category: "Professional",
    description: "Continuously improving technical knowledge and development skills.",
    keywords: ["Self Learning", "Practice", "Skill Development"],
    icon: "learning",
  },
  {
    id: "time-management",
    name: "Time Management",
    category: "Professional",
    description: "Organizing tasks and managing development time effectively.",
    keywords: ["Planning", "Prioritization", "Deadlines"],
    icon: "time-management",
  },
  {
    id: "analytical",
    name: "Analytical Thinking",
    category: "Professional",
    description: "Analyzing requirements and understanding problems before implementation.",
    keywords: ["Analysis", "Critical Thinking", "Reasoning"],
    icon: "analytical",
  },
],

  // Ten featured projects. Empty technology/feature arrays are intentional where repository details still need verification.
  projects: [
    {
      id: "solar-solutions",
      title: "Solar Solutions",
      env: "solar",
      tagline: "Solar energy management platform",
      description: "A solar energy management platform designed for customers, vendors and administrators to monitor and manage solar energy usage.",
      technologies: ["Java", "Spring Boot", "React", "MySQL", "REST API"],
      features: ["Customer dashboard for solar energy monitoring", "Vendor management and reporting", "Admin control panel for system oversight"],
      githubUrl: "https://github.com/naveenkumar-fsd/solstice-innovations",
      liveUrl: "https://solarwebnav.lovable.app/",
    },
    {
      id: "chronos",
      title: "CHRONOS 3D Watch",
      env: "watch",
      tagline: "Interactive 3D luxury watch experience",
      description: "An interactive luxury watch website combining real-time 3D presentation, scroll-driven storytelling and a cinematic product experience.",
      technologies: ["React", "TypeScript", "Three.js", "GSAP"],
      features: ["Interactive 3D watch presentation", "Scroll-driven storytelling"],
      githubUrl: "https://github.com/naveenkumar-fsd/chronos-3d-watch-experience",
      liveUrl: "https://chronos-3d-watch-experience.vercel.app/",
    },
    {
      id: "workflowpro",
      title: "WorkflowPro",
      env: "workflow",
      tagline: "Workflow and approval management platform",
      description: "A workflow and approval platform for managing internal requests, user access and administrative approvals through a React frontend and Spring Boot backend.",
      technologies: ["React", "TypeScript", "Spring Boot", "Java", "MySQL", "JWT"],
      features: ["User registration and login", "Workflow request management", "Admin approval flow", "JWT-based authentication"],
      githubUrl: "https://github.com/naveenkumar-fsd/workflow-hub",
      liveUrl: "",
    },
    {
      id: "expense-tracker",
      title: "Expense Tracker",
      env: "ledger",
      tagline: "Core Java personal finance tracker",
      description: "A Core Java expense tracker with an object-oriented structure and wallet balance management for recording and maintaining personal expenses.",
      technologies: ["Java", "OOP", "LocalDate"],
      features: ["Add, update and delete expenses", "Wallet balance tracking", "Input validation", "Monthly summary reports"],
      githubUrl: "https://github.com/naveenkumar-fsd/expense-tracker-java-oops",
      liveUrl: "",
    },
    {
      id: "proppulse-crm",
      title: "PropPulse CRM",
      env: "property",
      tagline: "Property CRM experience",
      description: "A property-focused CRM project  designed for sales teams to manage customer leads, property inventory, follow-ups, and apartment bookings in one centralized platform.",
      technologies: [ "Java", "Spring Boot", "React", "MySQL", "REST API"],
      features: [ "Lead management and tracking", "Property inventory management", "Follow-up scheduling and reminders", "Apartment booking and confirmation"],
      githubUrl: "https://github.com/naveenkumar-fsd/pulse-property-pro",
      liveUrl: "",
    },
    {
      id: "almi-gym",
      title: "ALMI Fitness Center",
      env: "fitness",
      tagline: "Full-stack fitness center website",
      description: "A full-stack fitness center web application built to demonstrate responsive frontend design, Spring Boot backend development, authentication and database integration.",
      technologies: ["Java", "Spring Boot", "REST API"],
      features: ["Authentication", "Payment integration", "Email services", "Responsive user interface"],
      githubUrl: "https://github.com/naveenkumar-fsd/ALMI-FITNESS-PROJECT",
      liveUrl: "",
    },
    {
      id: "smart-service",
      title: "Smart Service Booking",
      env: "service",
      tagline: "Service booking web experience",
      description: "A service-booking website project built with HTML, CSS and JavaScript. Specific booking capabilities will be listed after source-level verification.",
      technologies: ["HTML", "CSS", "JavaScript"],
      features: ["Service listing and search", "Booking calendar", "User authentication", "Payment processing"],
      githubUrl: "https://github.com/naveenkumar-fsd/smart--service-booking-project",
      liveUrl: "",
    },
    {
      id: "novafusion-studio",
      title: "NovaFusion Studio",
      env: "studio",
      tagline: "Creative digital studio website",
      description: "A digital agency website concept. Detailed project functionality and technology information will be added after source review.",
      technologies: ["HTML", "CSS", "JavaScript"],
      features: [ "Responsive design", "Portfolio showcase", "Contact form", "Interactive elements"],
      githubUrl: "https://github.com/naveenkumar-fsd/novafusion-studio",
      liveUrl: "",
    },
    {
      id: "personal-portfolio",
      title: "Personal Portfolio",
      env: "developer",
      tagline: "Personal developer portfolio website",
      description: "A personal portfolio website presenting developer profile information and selected work.",
      technologies: ["HTML", "CSS", "JavaScript"],
      features: ["Responsive design", "Project showcase", "Contact form"],
      githubUrl: "https://github.com/naveenkumar-fsd/animated-portfolio",
      liveUrl: "https://animated-portfolio-three-tau.vercel.app/",
    },
  ],

  // Honest progression — no invented companies, dates or courses. Add `period` only when verified.
  journey: [
    {
      id: "education",
      label: "01",
      title: "Education",
      subtitle: "B.E. Agriculture Engineering",
      detail: " Completed my Bachelor of Engineering in Agriculture Engineering at Kalaignar Karunanidhi Institute of Technology, Coimbatore. During my academic journey, I developed an interest in technology and problem-solving, which gradually sparked my curiosity towards software development. This became the starting point of my transition into the world of programming and full-stack development."
    },
    {
      id: "learning",
      label: "02",
      title: "Technical learning",
      subtitle: "Java full stack",
      detail:
         "Completed 8 months of Full Stack Development training at Greens Technologies OMR, gaining hands-on experience in Java, Spring Boot, React and MySQL. Worked on practical assignments and full-stack projects, participated in mock tests and technical interviews, and strengthened my problem-solving, debugging and application development skills.",
      tags: ["Java", "Spring Boot", "React", "MySQL", "HTML", "CSS", "JavaScript", "TypeScript", "REST APIs", "Bootstrap", "Git & GitHub", "Three.js"],
    },
    {
      id: "internship",
      label: "03",
      title: "Internship",
      subtitle: "Web development",
      detail: "Worked as a Web Developer Intern at ALMI Digital Marketing Agency, Chennai. Gained practical experience in developing and maintaining responsive web pages using HTML, CSS, and JavaScript. Collaborated with the team to implement website layouts and improve user interface elements. Applied frontend development concepts to real-world website tasks while strengthening problem-solving and debugging skills.",
      tags: ["System design", "Frontend tooling", "Web development", "Project management", "Team collaboration"],
    },
    {
      id: "projects",
      label: "04",
      title: "Projects",
      subtitle: "Practical, real-world builds",
      detail: "Built multiple full-stack applications through hands-on development, focusing on designing user interfaces, implementing backend functionality, integrating REST APIs, and managing databases. Worked through the complete development process, from planning and coding to debugging, testing, and deployment. Gained practical experience in solving technical challenges, improving application functionality, and turning ideas into working web applications while continuously exploring new tools and technologies.",
      tags: ["Solar Solutions", "WorkflowPro", "CHRONOS", "Expense Tracker", "PropPulse CRM", "ALMI Fitness Center", "Smart Service Booking", "NovaFusion Studio", "Personal Portfolio"],
    },
  ],

  contact: {
    heading: ["LET'S BUILD", "SOMETHING", "TOGETHER."],
    text: "Have an idea, a project or an opportunity? Let's connect and make it happen.",
    subject: "Hello from your portfolio",
    body: "Hi Naveen,\n\n",
    available: "Internships · Collaborations · Opportunities",
  },
};
