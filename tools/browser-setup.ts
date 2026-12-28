import { log } from '../src/log.ts';
import { startSite } from './site.ts';
import type { Site } from './site.ts';
import { startTestDatabase } from './test-database.ts';
import { startWorkOS } from './workos.ts';

export default async function setup(): Promise<() => Promise<void>> {
  const workos = await startWorkOS();
  const database = await startTestDatabase();
  let site: Site | undefined;

  async function teardown(): Promise<void> {
    await site?.stop();
    await workos.stop();
    await database.stop();
  }

  try {
    site = await startSite({ ...workos.variables, DATABASE_URL: database.url });
    process.env.SITE_URL = site.address;
    process.env.DATABASE_URL = database.url;
    // A test that breaks its database starts a site of its own with these.
    process.env.CLUSTER_URL = database.clusterUrl;
    process.env.WORKOS_VARIABLES = JSON.stringify(workos.variables);
  } catch (error) {
    log.error('The browser tests were not prepared', error);
    await teardown();
    throw error;
  }

  return teardown;
}
