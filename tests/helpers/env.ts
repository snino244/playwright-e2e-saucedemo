import * as dotenv from 'dotenv';

dotenv.config({ quiet: true });

/**
 * Single source of truth for environment configuration.
 * No spec reads process.env directly or hardcodes a URL: switching
 * environments is only a matter of setting STAGE.
 *
 * To add a new environment, add one entry to ENVIRONMENTS and its *_URL variable.
 */
type Environment = { baseUrl: string };

const ENVIRONMENTS: Record<string, () => Environment> = {
  production: () => ({
    baseUrl: process.env.PRODUCTION_URL ?? 'https://www.saucedemo.com',
  }),
  // Example of a second stage. Point QA_URL to another deployment to use it.
  qa: () => ({
    baseUrl: requireVar('QA_URL'),
  }),
};

function requireVar(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const STAGE = (process.env.STAGE ?? 'production').toLowerCase();

const resolver = ENVIRONMENTS[STAGE];
if (!resolver) {
  throw new Error(
    `Unknown STAGE "${STAGE}". Valid values: ${Object.keys(ENVIRONMENTS).join(', ')}`,
  );
}

export const BASE_URL = resolver().baseUrl;

// Saucedemo publishes these demo credentials on its login page.
// They are still read from the environment (and from repository secrets in CI)
// to keep the same hygiene a real project needs.
export const TEST_USERNAME = process.env.TEST_USERNAME ?? 'standard_user';
export const TEST_PASSWORD = process.env.TEST_PASSWORD ?? 'secret_sauce';

/** Path where the authenticated session is stored by auth.setup.ts. */
export const AUTH_STATE_PATH = 'playwright/.auth/standard-user.json';
