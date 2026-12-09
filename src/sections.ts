import en from './lang/en-us.json';

export const SECTIONS = [
  { id: 'about', title: en.about.title, nav: en.about.nav },
  { id: 'projects', title: en.projects.title, nav: en.projects.nav },
  { id: 'members', title: en.members.title, nav: en.members.nav },
  { id: 'socials', title: en.socials.title, nav: en.socials.nav },
] as const;

export const SECTION_IDS: readonly string[] = SECTIONS.map((s) => s.id);

/** Shared easing for all entrance animations. */
export const EASE = [0.22, 1, 0.36, 1] as const;

export const GITHUB_ORG = 'PlainForge';

export interface ProjectInfo {
  /** Short summary shown on the card. Overrides the repo's GitHub description. */
  description?: string;
  /** Project link (live site, download page, …). Overrides the repo's "Website" field on GitHub. */
  site?: string;
}

/**
 * Extra details per repository name (case-insensitive). Anything left out
 * falls back to what's set on the repository in GitHub.
 */
export const PROJECTS: Record<string, ProjectInfo> = {
  stemup: {
    description:
      'A home base for programs and clubs. Members pick up tasks, earn their spot on the leaderboard, and chat with their team, on the web or on iPhone.',
    site: 'stemup.web.app',
  },
  TianPack: {
    description:
      'A cozy Minecraft modpack with furniture, food, Create machines, new worlds, and in-game voice chat. Built for playing with friends.',
    site: 'https://www.curseforge.com/minecraft/modpacks/tianpack',
  },
  ezmeets: {
    description: 'Something new is starting here. Simple meetups, made easy.',
  },
  clicky: {
    description: 'A simple clicking game. Sign in, click, and keep your progress.',
    site: 'clickyio.web.app',
  },
  'secret-swap': {
    description: 'Secret gift swaps for any occasion. Built with React + Vite + Firebase.',
  },
  'anvil-plainforge': {
    site: 'https://anvil.plain-forge.com'
  }
};

export interface Member {
  /** GitHub username. */
  login: string;
  /** Display name; falls back to the username. */
  name?: string;
  role?: string;
}

/**
 * Members always shown, in this order. Anyone who makes their PlainForge
 * membership public on GitHub is also added automatically after these.
 */
export const MEMBERS: Member[] = [
  { login: 'arensagun2', role: 'Owner' },
  { login: 'toribeqr', role: 'Co-Owner'},
  { login: 'ZenonPadua', role: 'Co-Owner'},
  { login: 'jasonthree', role: 'Co-Owner'},
  { login: 'iEric0228', role: 'Co-Owner'},
  { login: 'BlueJello00', role: 'Co-Owner'}
];
