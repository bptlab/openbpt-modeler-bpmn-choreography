import { bootstrapChorModeler, getChorJS, inject } from '../TestHelper';

describe('export of modeled elements', function() {

  const oneTask = require('../resources/oneTask.bpmn');

  beforeEach(bootstrapChorModeler(oneTask));

  let newTask;

  beforeEach(inject(function(elementRegistry, elementFactory, autoPlace) {
    const task = elementRegistry.get('ChoreographyTask_Activity');

    newTask = autoPlace.append(task, elementFactory.createShape({ type: 'bpmn:ChoreographyTask' }));
  }));


  it('should export the participant bands of a new task', async function() {

    // when
    const { xml } = await getChorJS().saveXML();

    // then
    const taskDiId = newTask.di.id;
    const bandDis = xml.match(new RegExp('<bpmndi:BPMNShape [^>]*choreographyActivityShape="' + taskDiId + '"[^>]*>', 'g'));

    expect(bandDis).to.have.length(2);
    bandDis.forEach(bandDi => {
      expect(bandDi).to.match(/participantBandKind="(top|bottom)_(non_)?initiating"/);
    });
  });


  it('should not mark participant bands as horizontal', async function() {

    // when
    const { xml } = await getChorJS().saveXML();

    // then
    expect(xml).not.to.contain('isHorizontal');
  });


  it('should import the exported participant bands', async function() {

    // given
    const { xml } = await getChorJS().saveXML();
    const bandBounds = newTask.bandShapes.map(band => [ band.x, band.y, band.width, band.height ]);

    // when
    await getChorJS().importXML(xml);

    // then
    const importedTask = getChorJS().get('elementRegistry').get(newTask.id);
    expect(importedTask.bandShapes.map(band => [ band.x, band.y, band.width, band.height ])).to.eql(bandBounds);
  });

});
