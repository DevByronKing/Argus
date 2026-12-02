import path from 'path';
import { Config } from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setOverwriteOutput(true);

Config.overrideWebpackConfig((currentConfiguration) => {
  const existingRules = currentConfiguration.module?.rules ?? [];

  return {
    ...currentConfiguration,
    resolve: {
      ...currentConfiguration.resolve,
      alias: {
        ...(currentConfiguration.resolve?.alias ?? {}),
        '@': path.resolve(__dirname, '../src'),
      },
    },
    module: {
      ...currentConfiguration.module,
      rules: [
        {
          resourceQuery: /raw/,
          type: 'asset/source',
        },
        ...existingRules.map((rule) => {
          if (typeof rule === 'object' && rule !== null && !('resourceQuery' in rule)) {
            return {
              ...rule,
              resourceQuery: { not: [/raw/] },
            };
          }
          return rule;
        }),
      ],
    },
  };
});
