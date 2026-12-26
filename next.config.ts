import type { NextConfig } from 'next';

// The project keeps its own instructions for assistants, and the development server would write a second set beside them.
const config: NextConfig = {
  agentRules: false,
  experimental: { agentUpgrade: false },
};

export default config;
