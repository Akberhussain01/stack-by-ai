import type { Category } from '@/types'

export const seedCategories: Category[] = [
  {
    slug: 'assistants',
    name: 'AI Assistants',
    emoji: '💬',
    blurb: 'Chatbots, personal assistants and general-purpose AI.',
    description:
      'General-purpose AI assistants for writing, research, brainstorming and everyday tasks. These are the tools most people start with — flexible, conversational and constantly improving.',
    colors: ['#5B8CFF', '#8B5CF6'],
  },
  {
    slug: 'coding',
    name: 'Coding',
    emoji: '💻',
    blurb: 'AI coding assistants, code generation, debugging and development.',
    description:
      'AI pair programmers, code completion, refactoring and debugging tools. Built for developers who want to move faster without giving up control of their codebase.',
    colors: ['#38BDF8', '#3D7EFF'],
  },
  {
    slug: 'image',
    name: 'Image',
    emoji: '🎨',
    blurb: 'Image generation, editing and design.',
    description:
      'Text-to-image generators, design assistants and creative tools for concept art, marketing visuals, product shots and illustration.',
    colors: ['#F472B6', '#8B5CF6'],
  },
  {
    slug: 'video',
    name: 'Video',
    emoji: '🎬',
    blurb: 'AI video generation, editing and avatars.',
    description:
      'Generate video from text or images, edit footage with AI, and create avatar-led explainers. A fast-moving category with new releases every month.',
    colors: ['#FB7185', '#F59E0B'],
  },
  {
    slug: 'music-audio',
    name: 'Music & Audio',
    emoji: '🎵',
    blurb: 'Music generation, sound effects, audio editing and voice.',
    description:
      'Create original music, sound effects and audio beds with AI. Useful for creators, game developers and anyone who needs royalty-managed audio.',
    colors: ['#A78BFA', '#EC4899'],
  },
  {
    slug: 'writing',
    name: 'Writing',
    emoji: '✍️',
    blurb: 'Copywriting, blogging, rewriting and content generation.',
    description:
      'Writing assistants for marketing copy, long-form articles, editing and rewriting. Many integrate directly into browsers and documents.',
    colors: ['#34D399', '#3D7EFF'],
  },
  {
    slug: 'research',
    name: 'Research',
    emoji: '🔍',
    blurb: 'Research assistants, search and knowledge tools.',
    description:
      'AI search and literature tools that cite sources, summarize papers and help you explore a topic with evidence instead of guesswork.',
    colors: ['#22D3EE', '#2563EB'],
  },
  {
    slug: 'data',
    name: 'Data',
    emoji: '📊',
    blurb: 'Data analysis, visualization and business intelligence.',
    description:
      'Ask questions of your spreadsheets and databases in plain language. These tools generate charts, summaries and models without manual scripting.',
    colors: ['#FBBF24', '#F97316'],
  },
  {
    slug: 'education',
    name: 'Education',
    emoji: '📚',
    blurb: 'Study tools, tutoring, learning and homework assistance.',
    description:
      'Tutoring and study companions for students and teachers — with guardrails designed around learning rather than shortcuts.',
    colors: ['#60A5FA', '#8B5CF6'],
  },
  {
    slug: 'business',
    name: 'Business',
    emoji: '💼',
    blurb: 'Business automation, CRM, operations and productivity.',
    description:
      'AI inside the tools businesses already run on: automation, scheduling, documentation and operations. Measured by time saved, not novelty.',
    colors: ['#94A3B8', '#3D7EFF'],
  },
  {
    slug: 'marketing',
    name: 'Marketing',
    emoji: '📢',
    blurb: 'SEO, advertising, social media and content marketing.',
    description:
      'SEO research, ad creative and campaign content. These tools plug into marketing workflows and are often judged on measurable output.',
    colors: ['#F472B6', '#F59E0B'],
  },
  {
    slug: 'voice',
    name: 'Voice',
    emoji: '🎤',
    blurb: 'Voice generation, cloning, transcription and speech.',
    description:
      'Text-to-speech, voice cloning, dubbing and transcription. Quality is now close to human for many languages — check licensing before publishing.',
    colors: ['#818CF8', '#22D3EE'],
  },
  {
    slug: 'photo-editing',
    name: 'Photo Editing',
    emoji: '📸',
    blurb: 'Background removal, enhancement, restoration and editing.',
    description:
      'Fast, focused image utilities: remove backgrounds, retouch product photos, upscale old images and clean up shots in seconds.',
    colors: ['#2DD4BF', '#3D7EFF'],
  },
  {
    slug: 'translation',
    name: 'Translation',
    emoji: '🌐',
    blurb: 'Translation, language learning and localization.',
    description:
      'Translation and localization tools for documents, websites and conversations. Accuracy varies by language pair — verify important content.',
    colors: ['#38BDF8', '#A78BFA'],
  },
  {
    slug: 'resume-career',
    name: 'Resume & Career',
    emoji: '📝',
    blurb: 'Resume builders, interview preparation and career tools.',
    description:
      'Resume optimization, cover letters and interview practice. These tools help you present real experience clearly — not invent it.',
    colors: ['#FBBF24', '#F472B6'],
  },
  {
    slug: 'productivity',
    name: 'Productivity',
    emoji: '⚡',
    blurb: 'Automation, task management, notes and workflow tools.',
    description:
      'Automation and capture tools that remove repetitive work: scheduling, note-taking, meeting follow-ups and cross-app workflows.',
    colors: ['#4ADE80', '#22D3EE'],
  },
]
