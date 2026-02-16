export interface Badge {
  id: string;
  name: string;
  description: string;
  icon: string; // Icon name or emoji
  color: string; // Gradient colors
  requirements: {
    xp?: number;
    projectsCompleted?: number;
    rating?: number;
    warnings?: number; // Max warnings allowed
    special?: string; // Special requirement description
  };
  unlocked: boolean;
}

export const ALL_BADGES: Badge[] = [
  {
    id: 'iniciante',
    name: 'Iniciante',
    description: 'O Selo de Potencial',
    icon: '🌱',
    color: 'from-blue-500 to-cyan-500',
    requirements: {
      xp: 0,
    },
    unlocked: true, // Always unlocked
  },
  {
    id: 'promessa',
    name: 'Promessa',
    description: '5 projetos entregues com avaliação acima de 4.5 estrelas',
    icon: '⭐',
    color: 'from-green-500 to-emerald-500',
    requirements: {
      xp: 1000,
      projectsCompleted: 5,
      rating: 4.5,
    },
    unlocked: false,
  },
  {
    id: 'sabe-o-que-faz',
    name: 'Sabe o que faz',
    description: '20 projetos entregues',
    icon: '💼',
    color: 'from-purple-500 to-pink-500',
    requirements: {
      xp: 2000,
      projectsCompleted: 20,
    },
    unlocked: false,
  },
  {
    id: 'lobo-solitario',
    name: 'Lobo Solitário',
    description: '50 projetos entregues + 0 advertências nos últimos 6 meses',
    icon: '🐺',
    color: 'from-yellow-500 to-orange-500',
    requirements: {
      xp: 5000,
      projectsCompleted: 50,
      warnings: 0,
    },
    unlocked: false,
  },
  {
    id: 'perfeccionista',
    name: 'Perfeccionista',
    description: 'Avaliação média acima de 4.8 estrelas em pelo menos 10 projetos',
    icon: '✨',
    color: 'from-pink-500 to-rose-500',
    requirements: {
      rating: 4.8,
      projectsCompleted: 10,
    },
    unlocked: false,
  },
  {
    id: 'rapido-como-raio',
    name: 'Rápido como Raio',
    description: 'Completar 5 projetos urgentes com sucesso',
    icon: '⚡',
    color: 'from-yellow-400 to-orange-500',
    requirements: {
      special: '5 projetos urgentes completados',
    },
    unlocked: false,
  },
  {
    id: 'mentor',
    name: 'Mentor',
    description: 'Ajudar outros desenvolvedores e ter 30+ projetos completados',
    icon: '🎓',
    color: 'from-indigo-500 to-purple-500',
    requirements: {
      xp: 3000,
      projectsCompleted: 30,
    },
    unlocked: false,
  },
  {
    id: 'lenda',
    name: 'Lenda',
    description: '100 projetos entregues + avaliação 5.0 + 0 advertências',
    icon: '👑',
    color: 'from-amber-500 to-yellow-500',
    requirements: {
      xp: 10000,
      projectsCompleted: 100,
      rating: 5.0,
      warnings: 0,
    },
    unlocked: false,
  },
];
