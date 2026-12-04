import {interpolate, spring, useCurrentFrame, useVideoConfig, Easing} from 'remotion';
export const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
export const useLocal = (at: number) => useCurrentFrame() - at;
export const useEnter = (at: number, cfg = {damping: 18, stiffness: 170, mass: 0.9}) => {
  const f = useCurrentFrame(); const {fps} = useVideoConfig(); const l = f - at;
  return {l, s: spring({frame: l, fps, config: cfg}), o: interpolate(l, [0, 6], [0, 1], clamp)};
};
export const prog = (l: number, len: number) => interpolate(l, [0, len], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
