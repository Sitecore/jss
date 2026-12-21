const path = require('path');
const CWD = process.cwd();

/**
 * @param {import('next').NextConfig} nextConfig
 */
const monorepoPlugin = (nextConfig = {}) => {
  return Object.assign({}, nextConfig, {
    webpack: (config, options) => {
      if (options.isServer) {
        config.externals = ['vertx', ...config.externals];
      } else {
        // In the monorepo every JSS package has its own copy of react and react-dom
        // (nmHoistingLimits: workspaces), and webpack resolves the linked packages from their real path.
        // Without these aliases the browser bundle contains several React instances,
        // and hooks fail with "Cannot read properties of null (reading 'useContext')".
        ['react', 'react-dom'].forEach((pkg) => {
          config.resolve.alias[pkg] = path.dirname(
            require.resolve(`${pkg}/package.json`, { paths: [CWD] })
          );
        });
      }

      // Overload the Webpack config if it was already overloaded
      if (typeof nextConfig.webpack === 'function') {
        return nextConfig.webpack(config, options);
      }

      return config;
    },
  });
};

module.exports = monorepoPlugin;
