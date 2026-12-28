import type { NextConfig } from 'next';

// The project keeps its own instructions for assistants, and the development server would write a second set beside them.
const config: NextConfig = {
  agentRules: false,
  // By default the title is sent after the page, and a page that changes is then without one for a moment.
  htmlLimitedBots: /.*/,
  turbopack: { rules: { '*.css': { loaders: ['@tailwindcss/turbopack'] } } },
  experimental: { agentUpgrade: false },
};

export default config;
