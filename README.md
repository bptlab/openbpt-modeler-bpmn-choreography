# openbpt-modeler-bpmn-choreography

A fork of [chor-js](https://github.com/bptlab/chor-js) for the OpenBPT platform.
Unlike chor-js, it only provides ES modules and always displays the first choreography of a file: switching between choreographies was removed.

View and edit [BPMN 2.0](https://www.omg.org/spec/BPMN/2.0.2/) choreography diagrams in the browser.
Based on [bpmn-js](https://github.com/bpmn-io/bpmn-js/).

:boom: Supports most of the elements in the choreography diagram standard  
:boom: Imports/exports standard-compliant BPMN2 XML  
:boom: Provides features specifically designed for choreography modeling

Check out our [demo application](https://github.com/bptlab/chor-js-demo) for an example web application using chor-js, adding additional features like a model validator and properties panel.

## Research

If you use chor-js in an academic setting, please cite our demo paper:

> Jan Ladleif, Anton von Weltzien, Mathias Weske: _chor-js: A Modeling Framework for BPMN 2.0 Choreography Diagrams._ ER Forum/Posters/Demos (2019)
> [[PDF]](http://ceur-ws.org/Vol-2469/ERDemo02.pdf)
> [[Bibtex]](https://dblp.org/rec/bibtex/conf/er/LadleifWW19)

## Installation

Install the package via `npm install @bptlab/openbpt-modeler-bpmn-choreography` and import it in your application:

```javascript
import ChorJS from '@bptlab/openbpt-modeler-bpmn-choreography/lib/Modeler';
// ... or 'Viewer' or 'NavigatedViewer'!
```

Also include the styles from `assets/styles/chor-js.css`.
They import the bpmn-js styles by package name, so your bundler has to resolve them.

## Usage

Create a chor-js instance and link it to a canvas:

```javascript
const xml; // your BPMN2 choreography XML

// Setup modeler
const modeler = new ChorJS({
  container: '#canvas'
});

// Load model (the first choreography in the XML is displayed)
await modeler.importXML(xml);
```

Keyboard shortcuts work while the canvas has the focus.

## Upgrading from 1.x

Version 2 is based on bpmn-js 18 instead of 7.

- The `keyboard.bindTo` option is no longer supported. The keyboard is bound to the canvas.
- There are no pre-packaged bundles (`dist/`) anymore.
- The DI of a diagram element is `element.di`, not `element.businessObject.di`.
- Colors are written in the BPMN in Color format (`color:background-color`, `color:border-color`) in addition to the bpmn.io format.

The [bpmn-js changelog](https://github.com/bpmn-io/bpmn-js/blob/develop/CHANGELOG.md) lists the other changes, which may affect extensions.

## Development

```sh
npm install
npm run all  # lint and run the tests in headless Chrome
npm run dev  # run the tests in a visible Chrome and rerun them on changes
```

## Further Documentation

As the library is based on [bpmn-js](https://github.com/bpmn-io/bpmn-js/), a lot of the instructions and techniques described there also work for chor-js.

## License

Licensed under the [MIT license](./LICENSE).
