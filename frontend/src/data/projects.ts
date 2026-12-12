// PortionUp images
import portionup1 from '../assets/images/portionup/1.png';
import portionup2 from '../assets/images/portionup/2.png';
import portionup3 from '../assets/images/portionup/3.png';
import portionup4 from '../assets/images/portionup/4.png';
import portionup5 from '../assets/images/portionup/5.png';

// Citrusaas images
import citrusaas1 from '../assets/images/citrusaas/1.png';
import citrusaas2 from '../assets/images/citrusaas/2.png';
import citrusaas3 from '../assets/images/citrusaas/3.png';
import citrusaas4 from '../assets/images/citrusaas/4.png';

// Self Driving Car images
import selfdrivingcar1 from '../assets/images/selfdrivingcar/1.png';

// Citrova images
import citrova1 from '../assets/images/citrova/1.png';
import citrova2 from '../assets/images/citrova/2.png';

export interface ProjectItem {
  title: string;
  shortName: string;
  tag: string;
  description: string;
  githubUrl: string;
  images: string[];
  techStack: string[];
}

export interface WorkCategory {
  slug: string;
  name: string;
  subtitle: string;
  projects: ProjectItem[];
}

export const fullStackProjects: ProjectItem[] = [
  {
    title: "PortionUp: Automated Meal Nutrient Estimator",
    shortName: "portionup",
    tag: "REAL-TIME FOOD DETECTION & PORTION TRACKING",
    description: "Built with YOLO & OpenCV achieving 88% mAP. Mapped detected items to calories & macronutrients with <10% variance and 35% latency reduction.",
    githubUrl: "https://github.com/ojasdhargave-iiitv/portionup",
    images: [portionup1, portionup2, portionup3, portionup4, portionup5],
    techStack: ["Python", "YOLO", "OpenCV", "FastAPI", "React Native", "TypeScript", "React"]
  },
  {
    title: "SaaS Backend Boilerplate IDE",
    shortName: "saas-boilerplate",
    tag: "MODULAR BOILERPLATE ENGINE & INTEGRATED IDE",
    description: "Automates production boilerplate with auth, RBAC, DB, and payments. In-browser editor with compilation + execution runtime.",
    githubUrl: "https://github.com/ojasdhargave-iiitv/CitruSaaS",
    images: [citrusaas1, citrusaas2, citrusaas3, citrusaas4],
    techStack: ["TypeScript", "React", "Node.js", "Express", "Docker", "PostgreSQL"]
  },
  {
    title: "Self Driving Car",
    shortName: "self-driving-car",
    tag: "VANILLA JS NEURAL NETWORK & AUTONOMOUS TRAFFIC",
    description: "Implemented entirely in vanilla JavaScript with zero library dependencies. Features ray-casting sensors and neural path finding.",
    githubUrl: "https://github.com/ojasdhargave-iiitv/Self_driving_Car",
    images: [selfdrivingcar1],
    techStack: ["JavaScript", "Neural Networks"]
  },
  {
    title: "Citrova",
    shortName: "citrova",
    tag: "ORGAN DONATION & TRANSPLANT MANAGEMENT",
    description: "Full-stack platform streamlining transplant tracking workflows. Integrated Matplotlib & NumPy for real-time statistical insights.",
    githubUrl: "https://github.com/ojasdhargave-iiitv/Citrova-OrganDonation-Procurement-dbmsProject",
    images: [citrova1, citrova2],
    techStack: ["Python", "Flask", "MySQL", "HTML", "Bootstrap", "Matplotlib", "NumPy"]
  }
];

export const workCategories: WorkCategory[] = [
  {
    slug: "full-stack-dev",
    name: "Full Stack Dev",
    subtitle: "Web apps, backend systems, and ML-powered products",
    projects: fullStackProjects,
  },
  {
    slug: "ui-ux-designs",
    name: "UI/UX Designs",
    subtitle: "Product interfaces, wireframes, and interactive prototypes",
    projects: [],
  },
  {
    slug: "graphic-design",
    name: "Graphic Design",
    subtitle: "Brand identities, posters, and visual compositions",
    projects: [],
  },
];

