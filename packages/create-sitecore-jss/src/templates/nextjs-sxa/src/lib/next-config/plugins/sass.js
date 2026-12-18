const path = require('path');
const { pathToFileURL } = require('url');

/**
 * Creates a Sass importer that resolves path aliases (e.g. `@sass/abstracts/vars`).
 * Uses the modern Sass JS API (`importers` with `findFileUrl`), required by Next.js 16 (sass-loader v16).
 * Sass itself resolves partials (`_file.scss`), extensions and index files of the returned URL.
 * @param {Record<string, string>} aliases map of alias prefix to absolute directory path
 * @returns {import('sass').FileImporter<'async'>} Sass file importer
 */
const createAliasImporter = (aliases) => ({
  findFileUrl(url) {
    const alias = Object.keys(aliases).find((a) => url === a || url.startsWith(`${a}/`));
    if (!alias) {
      // not an alias, let other importers handle it
      return null;
    }
    // strip trailing slash so directory imports (e.g. '@sass/base/links/') resolve to index files
    const relativePath = url.slice(alias.length).replace(/\/+$/, '');
    return pathToFileURL(path.join(aliases[alias], relativePath));
  },
});

/**
 * @param {import('next').NextConfig} nextConfig
 */
const sassPlugin = (nextConfig = {}) => {
  return Object.assign({}, nextConfig, {
    sassOptions: {
      importers: [
        createAliasImporter({
          '@sass': path.join(__dirname, '../../../assets', 'sass'),
          '@fontawesome': path.join(__dirname, '../../../../node_modules', 'font-awesome'),
        }),
      ],
      // temporary measure until new versions of bootstrap and font-awesome released
      quietDeps: true,
      silenceDeprecations: ['import', 'legacy-js-api'],
    },
  });
};

module.exports = sassPlugin;
