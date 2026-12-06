import type { Collection } from '@/types'

export const seedCollections: Collection[] = [
  {
    slug: 'developers',
    title: 'Best AI for Developers',
    description:
      'A practical starting stack for software engineers: AI pair programmers, code review and rapid prototyping. Chosen for day-to-day usefulness, not demo appeal.',
    toolSlugs: ['cursor', 'github-copilot', 'windsurf', 'v0', 'chatgpt'],
    premiumOnly: false,
    colors: ['#38BDF8', '#3D7EFF'],
  },
  {
    slug: 'students',
    title: 'Best AI for Students',
    description:
      'Study companions, research tools and writing editors that support learning. Includes a note on using AI honestly in academic work.',
    toolSlugs: ['notebooklm', 'khanmigo', 'quillbot', 'quizlet', 'grammarly'],
    premiumOnly: false,
    colors: ['#60A5FA', '#8B5CF6'],
  },
  {
    slug: 'content-creators',
    title: 'Best AI for Content Creators',
    description:
      'Generate visuals, video and voiceovers, then edit it all together. A creator-focused stack that covers most short-form and long-form workflows.',
    toolSlugs: ['runway', 'elevenlabs', 'midjourney', 'canva', 'descript'],
    premiumOnly: false,
    colors: ['#F472B6', '#8B5CF6'],
  },
  {
    slug: 'freelancers',
    title: 'Best AI for Freelancers',
    description:
      'Get proposals, drafts, design and admin done faster. Built around tools that pay for themselves in billable hours.',
    toolSlugs: ['claude', 'canva', 'grammarly', 'zapier', 'copy-ai'],
    premiumOnly: false,
    colors: ['#34D399', '#3D7EFF'],
  },
  {
    slug: 'startups',
    title: 'Best AI for Startups',
    description:
      'Ship product, write copy and automate operations with a small team. A premium collection for lean teams that need leverage.',
    toolSlugs: ['cursor', 'v0', 'claude', 'zapier', 'notion-ai', 'runway'],
    premiumOnly: true,
    colors: ['#8B5CF6', '#F472B6'],
  },
  {
    slug: 'job-seekers',
    title: 'Best AI for Job Seekers',
    description:
      'Build stronger resumes, tailor applications and practice interviews. Every tool here is designed to present your experience accurately.',
    toolSlugs: ['rezi', 'teal', 'grammarly', 'chatgpt', 'quillbot'],
    premiumOnly: false,
    colors: ['#FBBF24', '#F472B6'],
  },
  {
    slug: 'free-ai',
    title: 'Best Free AI Tools',
    description:
      'Genuinely usable free tiers and open-source tools. No trials that expire in 24 hours, no fake “free” labels.',
    toolSlugs: ['chatgpt', 'claude', 'gemini', 'notebooklm', 'deepl', 'upscayl'],
    premiumOnly: false,
    colors: ['#4ADE80', '#22D3EE'],
  },
  {
    slug: 'under-10',
    title: 'Best AI Under $10 / Month',
    description:
      'Tools that deliver real value on a small budget. Prices change often — always confirm on the official site.',
    toolSlugs: ['elevenlabs', 'ideogram', 'pika', 'kling-ai', 'quizlet', 'remove-bg'],
    premiumOnly: false,
    colors: ['#FBBF24', '#F97316'],
  },
  {
    slug: 'youtube',
    title: 'Best AI for YouTube',
    description:
      'Script, generate, edit and voice a video pipeline end-to-end. Ideal for faceless channels, explainers and avatar-led content.',
    toolSlugs: ['runway', 'heygen', 'descript', 'elevenlabs', 'suno', 'canva'],
    premiumOnly: false,
    colors: ['#FB7185', '#F59E0B'],
  },
  {
    slug: 'business',
    title: 'Best AI for Business',
    description:
      'Automation, internal search and meeting intelligence for teams. A premium collection focused on measurable operational gains.',
    toolSlugs: ['notion-ai', 'zapier', 'otter-ai', 'rows', 'motion', 'reclaim-ai'],
    premiumOnly: true,
    colors: ['#94A3B8', '#3D7EFF'],
  },
]
