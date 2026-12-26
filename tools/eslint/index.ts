import { braces } from './braces.ts';
import { explicitTypes } from './explicit-types.ts';

const plugin = {
  rules: {
    braces,
    'explicit-types': explicitTypes,
  },
};

export default plugin;
