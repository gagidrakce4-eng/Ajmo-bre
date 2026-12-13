import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {Thumb} from './Thumb';
import {ThumbDoc} from './ThumbDoc';
import {Doc} from './Doc';
import {Sample} from './Sample';
import {CraftDemo} from './CraftDemo';
import {AntTest, ANT_DUR} from './AntTest';
import {AntA01, A01_DUR} from './AntA01';
import {AntEp01, EP01_DUR} from './AntEp01';
import EP01P from '../episodes/a01_no_boss/props.json';
import {AntLab} from './AntLab';
import {AntPhotoLab, ANT_PHOTO_LAB_DUR} from './AntPhotoLab';
import {TL} from './types';

const demo: TL = {fps: 30, durationInFrames: 90, scenes: [{start: 0, end: 90, layout: 'col', els: [{t: 'title', at: 5, text: 'Hello world', hl: 'world'}]}]};

export const Root: React.FC = () => (
  <>
  <Composition id="Main" component={Main as any} width={1920} height={1080} fps={30} durationInFrames={90}
    defaultProps={{tl: demo}}
    calculateMetadata={({props}: any) => ({durationInFrames: props.tl.durationInFrames, fps: props.tl.fps})} />
    <Composition id="Thumb" component={Thumb as any} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{}} />
    <Composition id="ThumbDoc" component={ThumbDoc as any} width={1280} height={720} fps={30} durationInFrames={1} defaultProps={{person: "", lines: []} as any} />
    <Composition id="Doc" component={Doc as any} width={1920} height={1080} fps={30} durationInFrames={300}
        defaultProps={{fps: 30, dur: 300, words: [], groups: [], shots: [], robots: []}}
        calculateMetadata={({props}: any) => ({durationInFrames: props.dur})} />
      <Composition id="Sample" component={Sample as any} width={1920} height={1080} fps={30} durationInFrames={210}
      defaultProps={{words: [], snap: {w: 1, h: 1, marks: []}, dur: 7}}
      calculateMetadata={({props}: any) => ({durationInFrames: Math.round(props.dur * 30)})} />
    <Composition id="CraftDemo" component={CraftDemo} width={1920} height={1080} fps={30} durationInFrames={250} />
    <Composition id="AntTest" component={AntTest} width={1920} height={1080} fps={30} durationInFrames={ANT_DUR} />
    <Composition id="AntA01" component={AntA01} width={1920} height={1080} fps={30} durationInFrames={A01_DUR} />
    <Composition id="AntEp01" component={AntEp01} width={1920} height={1080} fps={30} durationInFrames={EP01_DUR} defaultProps={EP01P as any} />
    <Composition id="AntLab" component={AntLab} width={1920} height={1080} fps={30} durationInFrames={60} />
    <Composition id="AntPhotoLab" component={AntPhotoLab} width={1920} height={1080} fps={30} durationInFrames={ANT_PHOTO_LAB_DUR} />
  </>
);
