import { expect, use as chaiUse } from 'chai';
import sinonChai from 'sinon-chai';

chaiUse(sinonChai);

// specs use expect as a global
window.expect = expect;

const allTests = require.context('./spec', true, /Spec\.js$/);

allTests.keys().forEach(allTests);
