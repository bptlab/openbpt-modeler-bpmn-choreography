// configures browsers to run test against, e.g. 'ChromeHeadless' or 'Chrome'
// (overridden by the --browsers command line option)
const browsers = (process.env.TEST_BROWSERS || 'ChromeHeadless').split(',');

const suite = 'test/testBundle.js';


module.exports = async function(karma) {

  // use the Chrome downloaded by puppeteer unless a browser binary is configured
  if (!process.env.CHROME_BIN) {
    process.env.CHROME_BIN = await require('puppeteer').executablePath();
  }

  karma.set({

    basePath: '../..',

    frameworks: [
      'mocha',
      'webpack'
    ],

    files: [
      suite
    ],

    preprocessors: {
      [ suite ]: [ 'webpack' ]
    },

    reporters: [ 'dots' ],

    browsers,

    browserNoActivityTimeout: 30000,

    singleRun: true,
    autoWatch: false,

    webpack: {
      mode: 'development',
      module: {
        rules: [
          {
            test: /\.css$|\.bpmn$/,
            type: 'asset/source'
          }
        ]
      },
      devtool: 'eval-source-map'
    }
  });
};
