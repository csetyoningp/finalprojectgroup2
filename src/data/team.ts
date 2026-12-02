export interface TeamMember {
  id: string;
  name: string;
  studentId: string;
  role: string;
  focusArea: string;
  bio: string;
  colorName: string;
  colorHex: string;
  textOnAccent: string;
  photoPath: string;
  initials: string;
  contributions: string[];
}

export const TEAM_MEMBERS: TeamMember[] = [
  {
    id: 'citra',
    name: 'Citra Ayu Setyoningputri',
    studentId: '021202600020',
    role: 'Discrete Mathematics & Graph Theory Lead',
    focusArea: 'Matrix Representations, Vertex Degrees & Structural Properties',
    bio: 'Leads the formal discrete mathematics modeling, adjacency and incidence matrix verification, connectedness proofs, and academic narrative across the learning platform.',
    colorName: 'Pink',
    colorHex: '#F2AEBC',
    textOnAccent: '#6C0820',
    photoPath: '/team/citra.jpg',
    initials: 'CA',
    contributions: [
      'Graph Theory Explorer mathematical specifications',
      'Adjacency & Incidence matrix formal conventions',
      'Handshaking Lemma & structural property validation',
    ],
  },
  {
    id: 'elfiandra',
    name: 'Elfiandra Putra Permana',
    studentId: '021202600044',
    role: 'GNN Architecture & Algorithms Engineer',
    focusArea: 'GCN Message Passing, Aggregation Mechanics & Pathfinding',
    bio: 'Designs the interactive Graph Neural Network forward-pass simulator, neighborhood aggregation pipelines, and animated BFS, DFS, and Dijkstra traversal algorithms.',
    colorName: 'Light Blue',
    colorHex: '#A9C9F0',
    textOnAccent: '#213B63',
    photoPath: '/team/elfiandra.jpg',
    initials: 'EP',
    contributions: [
      'Normalized GCN propagation & Mean/Sum/Max aggregators',
      'Step-by-step BFS, DFS & Dijkstra visualization engine',
      'Automated mathematical test suite & numerical verification',
    ],
  },
  {
    id: 'rachel',
    name: 'Rachel Lucia Tabitha Silitonga',
    studentId: '021202600024',
    role: 'Interactive Visualization & UX Lead',
    focusArea: 'Cytoscape Canvas Experience, Visual Design System & Documentation',
    bio: 'Crafts the academic interface aesthetic, interactive Graph Playground user experience, responsive layouts, and presentation-ready educational documentation.',
    colorName: 'Red',
    colorHex: '#C62845',
    textOnAccent: '#FFFFFF',
    photoPath: '/team/rachel.jpg',
    initials: 'RL',
    contributions: [
      'Interactive Graph Playground & direct-manipulation UX',
      'Group 2 visual design system & responsive layouts',
      'User guide, architecture docs & presentation polish',
    ],
  },
];
