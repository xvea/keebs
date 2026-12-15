import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const buildDatabaseUrl = (): string => {
  const raw = process.env.DATABASE_URL;
  if (raw && !raw.includes('${')) {
    return raw;
  }
  const user = process.env.DB_USER ?? 'postgres';
  const password = process.env.DB_PASSWORD ?? 'your_password_here';
  const host = process.env.DB_HOST ?? 'localhost';
  const port = process.env.DB_PORT ?? '5432';
  const dbName = process.env.DB_NAME ?? 'keebs_db';
  return `postgresql://${user}:${password}@${host}:${port}/${dbName}?schema=public`;
};

const adapter = new PrismaPg({ connectionString: buildDatabaseUrl() });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('Seeding Keebs database...');

  const hashedPassword = await bcrypt.hash('Password123!', 10);

  const demoUser = await prisma.user.upsert({
    where: { email: 'surya@keebs.dev' },
    update: { password: hashedPassword },
    create: {
      name: 'Surya Pradipta',
      email: 'surya@keebs.dev',
      password: hashedPassword,
    },
  });

  const builds = [
    {
      buildName: 'Envoy Obscura Edition',
      baseKit: 'Mode Envoy (Mirage Aluminum / Copper Weight)',
      layoutSize: '65%',
      mountingStyle: 'Lattice Block',
      switchModel: 'Gateron Oil King (Krytox 205g0)',
      switchType: 'Linear',
      keycapSet: 'GMK White-on-Black (WoB) ABS',
      soundProfile: 'Creamy',
      estimatedCost: 4650000,
      isFavorite: true,
      isPublic: true,
      likes: 24,
      tags: ['aluminum', 'copper-weight', 'daily'],
      userId: demoUser.id,
      createdAt: new Date('2026-01-10T09:00:00.000Z'),
    },
    {
      buildName: 'Neo Studio Monolith',
      baseKit: 'Qwertykeys Neo65 (Anodized Silver / Brass)',
      layoutSize: '65%',
      mountingStyle: 'Gasket Mount',
      switchModel: 'Gazzew Boba U4T 62g',
      switchType: 'Tactile',
      keycapSet: 'PBTfans Resonance Double-Shot',
      soundProfile: 'Thocky',
      estimatedCost: 2850000,
      isFavorite: false,
      isPublic: true,
      likes: 15,
      tags: ['brass', 'tactile'],
      userId: demoUser.id,
      createdAt: new Date('2026-01-15T14:30:00.000Z'),
    },
    {
      buildName: 'Acoustica 75 Daily',
      baseKit: 'Monsgeek M1W V3 (Black CNC Aluminum)',
      layoutSize: '75%',
      mountingStyle: 'Gasket Mount',
      switchModel: 'Vertex V1 Linear (Factory Lubed)',
      switchType: 'Linear',
      keycapSet: 'Osume Dusk Cherry Profile PBT',
      soundProfile: 'Thocky',
      estimatedCost: 2150000,
      isFavorite: true,
      isPublic: false,
      likes: 0,
      tags: ['wireless', 'budget-friendly'],
      userId: demoUser.id,
      createdAt: new Date('2026-02-01T11:15:00.000Z'),
    },
    {
      buildName: 'Typist Tactile Archive',
      baseKit: 'Luminkey80 TKL (E-Coated Warm White)',
      layoutSize: 'TKL',
      mountingStyle: 'Top Mount',
      switchModel: 'Kailh Box Jade Clickbar',
      switchType: 'Clicky',
      keycapSet: 'CRP Tulip R4 Dye-Sub PBT',
      soundProfile: 'Clacky',
      estimatedCost: 3900000,
      isFavorite: false,
      isPublic: false,
      likes: 0,
      tags: ['tkl', 'clicky'],
      userId: demoUser.id,
      createdAt: new Date('2026-02-12T16:45:00.000Z'),
    },
  ];

  for (const build of builds) {
    await prisma.build.upsert({
      where: {
        userId_buildName: {
          userId: demoUser.id,
          buildName: build.buildName,
        },
      },
      update: { isPublic: build.isPublic, likes: build.likes },
      create: build,
    });
  }

  const switches = [
    {
      name: 'Gateron Oil King',
      manufacturer: 'Gateron',
      type: 'Linear',
      springWeight: 62,
      quantity: 90,
      isLubed: true,
      price: 650000,
      userId: demoUser.id,
      createdAt: new Date('2026-01-12T08:30:00.000Z'),
    },
    {
      name: 'Gazzew Boba U4T',
      manufacturer: 'Outemu / Gazzew',
      type: 'Tactile',
      springWeight: 62,
      quantity: 70,
      isLubed: false,
      price: 590000,
      userId: demoUser.id,
      createdAt: new Date('2026-01-20T10:15:00.000Z'),
    },
    {
      name: 'Vertex V1 Linear',
      manufacturer: 'Vertex',
      type: 'Linear',
      springWeight: 62,
      quantity: 90,
      isLubed: true,
      price: 420000,
      userId: demoUser.id,
      createdAt: new Date('2026-02-02T14:00:00.000Z'),
    },
    {
      name: 'Kailh Box Jade',
      manufacturer: 'Kailh',
      type: 'Clicky',
      springWeight: 50,
      quantity: 110,
      isLubed: false,
      price: 480000,
      userId: demoUser.id,
      createdAt: new Date('2026-02-14T17:20:00.000Z'),
    },
  ];

  for (const sw of switches) {
    await prisma.switch.upsert({
      where: {
        userId_name: {
          userId: demoUser.id,
          name: sw.name,
        },
      },
      update: {},
      create: sw,
    });
  }

  const keycaps = [
    {
      name: 'GMK White-on-Black (WoB)',
      profile: 'Cherry',
      material: 'ABS Double-Shot',
      kitting: 'Base Kit + Spacebars',
      isMounted: true,
      price: 1850000,
      notes: 'Mounted on Envoy Obscura Edition',
      userId: demoUser.id,
      createdAt: new Date('2026-01-11T09:30:00.000Z'),
    },
    {
      name: 'PBTfans Resonance',
      profile: 'Cherry',
      material: 'PBT Double-Shot',
      kitting: 'Base Kit + Novelties',
      isMounted: true,
      price: 1150000,
      notes: 'Clean legends, deep thocky profile',
      userId: demoUser.id,
      createdAt: new Date('2026-01-16T15:00:00.000Z'),
    },
    {
      name: 'Osume Dusk',
      profile: 'Cherry',
      material: 'PBT Dye-Sub',
      kitting: 'Base + Accent Kit',
      isMounted: true,
      price: 1050000,
      notes: null,
      userId: demoUser.id,
      createdAt: new Date('2026-02-03T12:00:00.000Z'),
    },
    {
      name: 'CRP Tulip R4',
      profile: 'Cherry',
      material: 'PBT Dye-Sub',
      kitting: 'All-in-One Base',
      isMounted: false,
      price: 1650000,
      notes: 'Stored in original tray',
      userId: demoUser.id,
      createdAt: new Date('2026-02-15T18:10:00.000Z'),
    },
  ];

  for (const keycap of keycaps) {
    await prisma.keycap.upsert({
      where: {
        userId_name: {
          userId: demoUser.id,
          name: keycap.name,
        },
      },
      update: {},
      create: keycap,
    });
  }

  const communityBuilds = [
    {
      buildName: 'Kohaku Burgundy Reserve',
      author: 'raihan.keebs',
      baseKit: 'SingaKBD Kohaku R2 (Burgundy)',
      layoutSize: '65%',
      mounting: 'Gasket Mount',
      switchModel: 'Cherry MX Black Hyperglide (Lubed & Filmed)',
      keycapSet: 'GMK Redacted + Base',
      soundProfile: 'Clacky',
      estimatedCost: 12500000,
      likes: 42,
      createdAt: new Date('2026-01-18T10:00:00.000Z'),
    },
    {
      buildName: 'Bauer Lite Frost',
      author: 'nabila.typing',
      baseKit: 'Omnitype Bauer Lite (Ghost)',
      layoutSize: '65%',
      mounting: 'Gasket Mount',
      switchModel: 'Gateron Oil King',
      keycapSet: 'PBTfans X-Ray',
      soundProfile: 'Creamy',
      estimatedCost: 3450000,
      likes: 29,
      createdAt: new Date('2026-01-25T13:45:00.000Z'),
    },
    {
      buildName: 'Zoom75 Milk Tea',
      author: 'dimas.thock',
      baseKit: 'Meletrix Zoom75 (Anodized Milk Tea)',
      layoutSize: '75%',
      mounting: 'Gasket Mount',
      switchModel: 'Gazzew Boba U4T 62g',
      keycapSet: 'Osume Matcha',
      soundProfile: 'Thocky',
      estimatedCost: 4100000,
      likes: 37,
      createdAt: new Date('2026-02-05T09:20:00.000Z'),
    },
    {
      buildName: 'Silent Studio TKL',
      author: 'arief.office',
      baseKit: 'Cycle8 TKL (Anodized Void)',
      layoutSize: 'TKL',
      mounting: 'Lattice Block',
      switchModel: 'TTC Frozen Silent V2',
      keycapSet: 'GMK White-on-Black (WoB)',
      soundProfile: 'Silent',
      estimatedCost: 3800000,
      likes: 18,
      createdAt: new Date('2026-02-19T16:10:00.000Z'),
    },
  ];

  for (const cm of communityBuilds) {
    await prisma.communityBuild.upsert({
      where: {
        author_buildName: {
          author: cm.author,
          buildName: cm.buildName,
        },
      },
      update: {},
      create: cm,
    });
  }

  console.log('Seeding completed successfully. Demo user: surya@keebs.dev / Password123!');
}

main()
  .catch((error) => {
    console.error('Error seeding database:', error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
