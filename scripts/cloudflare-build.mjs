// Build command for Cloudflare Pages: `node scripts/cloudflare-build.mjs`
//
// @mcaessens/cookie-consent comes from a private GitHub repo. Cloudflare's own
// dependency install has no access to it, so the project sets
// SKIP_DEPENDENCY_INSTALL=1 and this script installs instead, with a read-only
// GitHub token (GH_DEPS_TOKEN) for the git dependencies.
//
// The token is handed to git through environment variables (GIT_CONFIG_*), so it
// is never written to a config file and lives only as long as this build.
import { spawnSync } from 'node:child_process';

const token = process.env.GH_DEPS_TOKEN;
const env = { ...process.env };

if (token) {
  const authed = `https://x-access-token:${token}@github.com/`;
  // The lockfile records git dependencies as ssh URLs; Cloudflare has no SSH key.
  const rewrites = ['ssh://git@github.com/', 'git@github.com:', 'https://github.com/'];
  let n = Number(env.GIT_CONFIG_COUNT) || 0;
  for (const from of rewrites) {
    env[`GIT_CONFIG_KEY_${n}`] = `url.${authed}.insteadOf`;
    env[`GIT_CONFIG_VALUE_${n}`] = from;
    n++;
  }
  env.GIT_CONFIG_COUNT = String(n);
} else if (process.env.CF_PAGES) {
  console.error('GH_DEPS_TOKEN is not set: cannot install @mcaessens/cookie-consent from its private repo.');
  process.exit(1);
}
// Never wait for a password prompt in CI.
env.GIT_TERMINAL_PROMPT = '0';

const run = (cmd, args) => {
  const r = spawnSync(cmd, args, { stdio: 'inherit', env, shell: process.platform === 'win32' });
  if (r.status !== 0) process.exit(r.status ?? 1);
};

run('npm', ['ci']);
run('npm', ['run', 'build']);
