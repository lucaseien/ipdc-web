import { defineCliConfig } from 'sanity/cli';

export default defineCliConfig({
  api: { projectId: 'a3q22a2b', dataset: 'production' },
  // URL del Studio publicado: https://idsp.sanity.studio
  studioHost: 'idsp',
  deployment: { autoUpdates: true },
  typegen: {
    path: '../src/**/*.{ts,tsx}',
    schema: 'schema.json',
    generates: '../src/sanity/types.ts',
  },
});
