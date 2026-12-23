module.exports = {
  // Static site: `next build` writes plain files to out/
  output: 'export',
  // Bundled together so baseui and the app share one styletron context
  transpilePackages: ['baseui', 'styletron-react', 'styletron-engine-atomic'],
}
