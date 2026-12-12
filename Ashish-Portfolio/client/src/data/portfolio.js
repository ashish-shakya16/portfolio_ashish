export const portfolio = {
  name: 'Ashish Shakya',
  handle: 'ASHISH_SHAKYA_ROOT',
  title: 'AI/ML Developer · Python Developer · Software Engineer',
  intro: 'I build intelligent applications, AI-powered tools, and security-focused systems using Python, machine learning, and modern AI technologies.',
  email: 'ashishrahin@gmail.com',
  github: 'https://github.com/ashish-shakya16',
  linkedin: 'https://www.linkedin.com/in/ashish-shakya2023',
  education: 'B.Tech in Computer Science and Engineering',
  university: 'Sharda University, Greater Noida, India',
  graduation: 'Expected 2027',
};

export const skillGroups = [
  { label: 'PROGRAMMING', items: ['Python', 'Java', 'JavaScript', 'SQL'] },
  { label: 'AI / ML', items: ['scikit-learn', 'Anomaly Detection', 'LLM Apps', 'RAG'] },
  { label: 'BACKEND + WEB', items: ['Flask', 'REST APIs', 'React', 'MERN stack'] },
  { label: 'AI TOOLING', items: ['LangChain', 'Hugging Face', 'ChromaDB', 'sentence-transformers'] },
  { label: 'INFRASTRUCTURE', items: ['Git', 'Docker', 'Jenkins', 'Terraform', 'AWS EC2'] },
];

export const projects = [
  {
    name: 'SecureX',
    type: 'CYBERSECURITY / UNDER DEVELOPMENT',
    description: 'Adaptive threat detection and automated response platform combining signatures, rules, and Isolation Forest anomaly detection.',
    stack: ['Python', 'Flask', 'Isolation Forest', 'psutil', 'SQLite', 'ChromaDB'],
    github: null,
    status: 'BUILDING',
  },
  {
    name: 'Connect-AI',
    type: 'LLM APPLICATION',
    description: 'AI-powered customer support platform concept focused on intelligent query handling and automated assistance.',
    stack: ['Python', 'LLM APIs', 'REST APIs'],
    github: null,
    status: 'EXPLORING',
  },
  {
    name: 'VoiceVerse AI',
    type: 'VOICE ASSISTANT',
    description: 'Python voice assistant exploring voice interaction and LLM-powered responses.',
    stack: ['Python', 'GPT API'],
    github: 'https://github.com/ashish-shakya16/Voice_Assistant-Python',
    status: 'PROTOTYPE',
  },
  {
    name: 'MERN To-Do List',
    type: 'FULL-STACK APPLICATION',
    description: 'Task management application demonstrating CRUD operations and frontend/backend integration.',
    stack: ['MongoDB', 'Express.js', 'React', 'Node.js'],
    github: null,
    status: 'PROJECT',
  },
  {
    name: 'AI Coding Assistant Benchmarking',
    type: 'RESEARCH',
    description: 'Research comparing prompt sensitivity across Gemini 2.5 Flash and LLaMA-3.3-70B.',
    stack: ['Python', 'Jupyter', 'Matplotlib', 'Gemini API', 'OpenRouter'],
    github: null,
    status: 'RESEARCH',
  },
];

export const architecture = [
  ['01', 'INTERFACE LAYER', 'User and web / desktop interfaces'],
  ['02', 'TELEMETRY', 'Python monitoring and system telemetry'],
  ['03', 'DETECTION', 'Rule-based checks + ML anomaly detection'],
  ['04', 'DECISION', 'Risk scoring and threat classification'],
  ['05', 'ADVISORY', 'RAG-based security advisory assistant'],
  ['06', 'STORAGE', 'SQLite event logs + ChromaDB vectors'],
];
