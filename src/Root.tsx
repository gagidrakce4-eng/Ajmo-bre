import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {TL} from './types';

const demo: TL = {fps: 30, durationInFrames: 90, scenes: [{start: 0, end: 90, layout: 'col', els: [{t: 'title', at: 5, text: 'Hello world', hl: 'world'}]}]};

export const Root: React.FC = () => (
  <Composition id="Main" component={Main as any} width={1920} height={1080} fps={30} durationInFrames={90}
    defaultProps={{tl: demo}}
    calculateMetadata={({props}: any) => ({durationInFrames: props.tl.durationInFrames, fps: props.tl.fps})} />
);
