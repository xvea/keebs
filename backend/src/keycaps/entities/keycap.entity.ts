export class Keycap {
  id: string;
  name: string;
  profile: 'Cherry' | 'OEM' | 'SA' | 'MT3' | 'XDA';
  material: 'ABS Double-Shot' | 'PBT Double-Shot' | 'PBT Dye-Sub';
  kitting: string;
  isMounted: boolean;
  price: number;
  notes?: string;
  createdAt: string;
}
