export interface Skill {
  name: string
  level: number
}

export interface Project {
  name: string
  description: string
  techStack: string[]
  githubUrl: string
  liveUrl: string
  category: string
}

export interface Education {
  degree: string
  university: string
  year: string
  gpa: string
}

export interface Experience {
  role: string
  company: string
  duration: string
  achievements: string[]
}

export interface ContactInfo {
  github: string
  email: string
  linkedin: string
}

export interface PortfolioData {
  name: string
  title: string
  bio: string
  contact: ContactInfo
  skills: Skill[]
  projects: Project[]
  education: Education[]
  experience: Experience[]
}

export const contactInfo: ContactInfo = {
  github: 'https://github.com/chathuranga00',
  email: 'chathurangasadaruwan076@gmail.com',
  linkedin: 'https://www.linkedin.com/in/chathuranga-sandaruwan-44b054365/',
}

export const portfolioData: PortfolioData = {
  name: 'Chathuranga Sandaruwan',
  title: 'Full Stack Developer | CS Student | 3D Web Developer',
  bio: 'Passionate full stack developer and computer science student who builds immersive web experiences with React and Three.js. I love turning complex ideas into elegant, performant applications that blend beautiful design with solid engineering. Always exploring the intersection of 3D graphics, modern web tech, and real-world problem solving.',
  contact: contactInfo,
  skills: [
    { name: 'React', level: 90 },
    { name: 'Three.js', level: 85 },
    { name: 'JavaScript', level: 92 },
    { name: 'TypeScript', level: 88 },
    { name: 'Node.js', level: 80 },
    { name: 'Firebase', level: 75 },
    { name: 'Supabase', level: 78 },
    { name: 'Python', level: 70 },
    { name: 'Java', level: 72 },
    { name: 'Git', level: 85 },
  ],
  projects: [
    {
      name: 'Space Portfolio',
      description:
        'An interactive 3D portfolio website featuring a galaxy navigation system, shader-based star fields, and smooth scene transitions built with React Three Fiber.',
      techStack: ['React', 'Three.js', 'TypeScript', 'GSAP', 'Tailwind CSS'],
      githubUrl: 'https://github.com/chathuranga00/Space-Portfolio',
      liveUrl: 'https://chathuranga.dev',
      category: '3D Web',
    },
    {
      name: 'TaskFlow',
      description:
        'A real-time collaborative task management app with drag-and-drop boards, team workspaces, and live updates powered by Firebase.',
      techStack: ['React', 'TypeScript', 'Firebase', 'Node.js'],
      githubUrl: 'https://github.com/chathuranga00/OneTapHelp',
      liveUrl: 'https://taskflow-demo.vercel.app',
      category: 'Full Stack',
    },
    {
      name: 'DevMetrics Dashboard',
      description:
        'Analytics dashboard for tracking developer productivity metrics with custom charts, GitHub integration, and Supabase-backed data storage.',
      techStack: ['React', 'Supabase', 'TypeScript', 'Python'],
      githubUrl: 'https://github.com/chathuranga00/Fitness-sharks',
      liveUrl: 'https://devmetrics-demo.vercel.app',
      category: 'Data Visualization',
    },
    {
      name: 'Campus Connect',
      description:
        'University social platform connecting students through study groups, event listings, and a resource-sharing marketplace.',
      techStack: ['React', 'Node.js', 'Firebase', 'Java'],
      githubUrl: 'https://github.com/chathuranga00/Forum-Website',
      liveUrl: 'https://campus-connect-demo.vercel.app',
      category: 'Social',
    },
    {
      name: 'Shader Playground',
      description:
        'A browser-based GLSL shader editor with live preview, preset library, and export tools for Three.js material integration.',
      techStack: ['Three.js', 'TypeScript', 'React', 'WebGL'],
      githubUrl: 'https://github.com/chathuranga00/Cyberpunk-City-Portfolio',
      liveUrl: 'https://shader-playground.vercel.app',
      category: '3D Web',
    },
  ],
  education: [
    {
      degree: 'Bachelor of Science in Computer Science',
      university: 'University of Colombo',
      year: '2022 – Present',
      gpa: '3.7 / 4.0',
    },
  ],
  experience: [
    {
      role: 'Frontend Developer Intern',
      company: 'TechNova Solutions',
      duration: 'Jun 2024 – Dec 2024',
      achievements: [
        'Built responsive React dashboards used by 500+ internal users',
        'Reduced page load time by 40% through code splitting and lazy loading',
        'Collaborated with design team to implement a shared component library',
      ],
    },
    {
      role: 'Freelance Web Developer',
      company: 'Self-Employed',
      duration: 'Jan 2023 – Present',
      achievements: [
        'Delivered 10+ client projects spanning e-commerce, portfolios, and SaaS landing pages',
        'Integrated Firebase and Supabase backends for authentication and real-time features',
        'Maintained 100% on-time delivery across all contracted projects',
      ],
    },
  ],
}
