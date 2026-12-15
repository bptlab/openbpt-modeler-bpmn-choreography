/**
 * Display the first choreography contained in the definitions attached to a viewer.
 *
 * @param {Object} viewer the viewer to use for displaying
 * @return {Promise} a promise resolving after the rendering
 */
export function displayChoreography(viewer) {
  return new Promise((resolve, reject) => {

    // modules
    const choreoUtil = viewer.get('choreoUtil');
    const eventBus = viewer.get('eventBus');

    // only the modeler has a clipboard; it may still hold elements of the previous diagram
    const clipboard = viewer.get('clipboard', false);
    if (clipboard) {
      clipboard.clear();
    }

    const definitions = viewer._definitions;

    // find the first choreography that has a diagram
    // note that we assume a 1-to-1 relationship between diagrams and choreographies
    const choreos = choreoUtil.choreographies();
    const diagram = choreoUtil.diagrams().find(element => element.plane && element.plane.bpmnElement && choreos.includes(element.plane.bpmnElement));
    if (!diagram) {
      return reject(new Error('could not find a choreography and/or diagram to display'));
    }
    const choreo = diagram.plane.bpmnElement;

    // clear the old diagram, i.e., the canvas and the command stack
    viewer.clear();

    // inform listeners about the start of the render process
    eventBus.fire('import.render.start', {
      definitions: definitions
    });

    // we get the walker from viewer, so it can be replaced by a different one if needed.
    const walker = viewer.get('treeWalker');
    walker.setVisitor(viewer.get('initialRenderVisitor'));

    // start the walker
    walker.start(choreo, diagram);
    eventBus.fire('import.render.complete');

    return resolve({ warnings: [] });
  });
}
