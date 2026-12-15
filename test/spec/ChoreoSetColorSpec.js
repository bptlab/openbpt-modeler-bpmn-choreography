import { bootstrapChorModeler, getChorJS, inject } from '../TestHelper';

import { is } from 'bpmn-js/lib/util/ModelUtil';

describe('features/modeling - set color', function() {

  const oneTask = require('../resources/oneTask.bpmn');

  beforeEach(bootstrapChorModeler(oneTask));

  let elementRegistry, modeling, commandStack;
  let task, band, messageShape;

  beforeEach(inject(function(injector) {
    elementRegistry = injector.get('elementRegistry');
    modeling = injector.get('modeling');
    commandStack = injector.get('commandStack');

    task = elementRegistry.get('ChoreographyTask_Activity');
    band = elementRegistry.get('Participant_P1_ChoreographyTask_Activity');
    messageShape = elementRegistry.filter(e => is(e, 'bpmn:Message') && e.parent === band)[0];
  }));


  it('should color a choreography task', function() {

    // when
    modeling.setColor(task, { fill: 'red', stroke: '#00ff00' });

    // then
    expect(task.di.get('color:background-color')).to.equal('#ff0000');
    expect(task.di.get('bioc:fill')).to.equal('#ff0000');
    expect(task.di.get('color:border-color')).to.equal('#00ff00');
    expect(task.di.get('bioc:stroke')).to.equal('#00ff00');
  });


  it('should color a participant band', function() {

    // when
    modeling.setColor(band, { fill: 'red' });

    // then
    expect(band.diBand.get('color:background-color')).to.equal('#ff0000');
    expect(band.diBand.get('bioc:fill')).to.equal('#ff0000');
    expect(band.diBand.get('color:border-color')).not.to.exist;
  });


  it('should color the band of a message', function() {

    // assume
    expect(messageShape).to.exist;

    // when
    modeling.setColor(messageShape, { stroke: 'blue' });

    // then
    expect(band.diBand.get('color:border-color')).to.equal('#0000ff');
    expect(band.diBand.get('bioc:stroke')).to.equal('#0000ff');
  });


  it('should undo coloring of a band and its message', function() {

    // given
    modeling.setColor(band, { fill: 'red' });

    // when
    modeling.setColor([ band, messageShape ], { fill: 'blue' });
    commandStack.undo();

    // then
    expect(band.diBand.get('color:background-color')).to.equal('#ff0000');

    // when
    commandStack.undo();

    // then
    expect(band.diBand.get('color:background-color')).not.to.exist;
    expect(band.diBand.get('bioc:fill')).not.to.exist;
  });


  it('should remove colors', function() {

    // given
    modeling.setColor([ task, band ], { fill: 'red', stroke: 'blue' });

    // when
    modeling.setColor([ task, band ], undefined);

    // then
    expect(task.di.get('color:background-color')).not.to.exist;
    expect(band.diBand.get('color:background-color')).not.to.exist;
    expect(band.diBand.get('bioc:stroke')).not.to.exist;
  });


  it('should export colors', async function() {

    // given
    modeling.setColor([ task, band ], { fill: 'red' });

    // when
    const { xml } = await getChorJS().saveXML();

    // then
    expect(xml).to.match(/id="ChoreographyTask_Activity_di"[^>]*color:background-color="#ff0000"/);
    expect(xml).to.match(/id="BPMNShape_P1"[^>]*color:background-color="#ff0000"/);
  });

});
