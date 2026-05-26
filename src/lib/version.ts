import pkg from "../../package.json";

const sha = process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA;

// Display: "1.1.0" locally, "1.1.0 · fce3f88" on Vercel deploys.
export const APP_VERSION = sha
  ? `${pkg.version} · ${sha.slice(0, 7)}`
  : pkg.version;
