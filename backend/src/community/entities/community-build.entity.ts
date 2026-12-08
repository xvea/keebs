export class CommunityBuild {
  id: string;
  buildName: string;
  author: string;
  baseKit: string;
  layoutSize: '60%' | '65%' | '75%' | 'TKL' | 'Full-size';
  mounting: string;
  switchModel: string;
  keycapSet: string;
  soundProfile: 'Thocky' | 'Creamy' | 'Clacky' | 'Silent';
  estimatedCost: number;
  likes: number;
  createdAt: string;
}
