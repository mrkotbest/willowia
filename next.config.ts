import type { NextConfig } from 'next';

// The project keeps its own instructions for assistants, and the development server would write a second set beside them.
const config: NextConfig = {
  agentRules: false,
  // The title arrives with the page, for everyone. Sent after it, it was missing for a moment when a page changed.
  htmlLimitedBots: /.*/,
  experimental: { agentUpgrade: false },
};

export default config;
