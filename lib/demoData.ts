import { demoPrompts as rawDemoPrompts } from './demo/demoPrompts';
import { textDemo } from './demo/responses/textDemo';
import { documentDemo } from './demo/responses/documentDemo';
import { mindmapDemo } from './demo/responses/mindmapDemo';
import { statistikDemo } from './demo/responses/statistikDemo';
import { imageDemo } from './demo/responses/imageDemo';

export const demoPrompts = rawDemoPrompts;

export const demoResponses = {
  text: textDemo,
  document: documentDemo,
  code: '',
  mindmap: mindmapDemo,
  statistik: statistikDemo,
  image: imageDemo
};
