import { braces } from './braces.ts';
import { comments } from './comments.ts';
import { explicitTypes } from './explicit-types.ts';

const plugin = {
  rules: {
    braces,
    comments,
    'explicit-types': explicitTypes,
  },
};

export default plugin;
