import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {Thumb} from './Thumb';
import {Sample} from './Sample';
import {TL} from './types';

const demo: TL = {fps: 30, durationInFrames: 90, scenes: [{start: 0, end: 90, layout: 'col', els: [{t: 'title', at: 5, text: 'Hello world', hl: 'world'}]}]};

export const Root: React.FC = () => (
  <>
  <Composition id="Main" component={Main as any} width={1920} height={1080} fps={30} durationInFrames={90}
    defaultProps={{tl: demo}}
    calculateMetadata={({props}: any) => ({durationInFrames: props.tl.durationInFrames, fps: props.tl.fps})} />
    <Composition id="Thumb" component={Thumb as any} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{}} />
    <Composition id="Sample" component={Sample as any} width={1920} height={1080} fps={30} durationInFrames={210}
      defaultProps={{words: [], snap: {w: 1, h: 1, marks: []}, dur: 7}}
      calculateMetadata={({props}: any) => ({durationInFrames: Math.round(props.dur * 30)})} />
  </>
);
