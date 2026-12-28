import React from 'react';
import { ImageFrame, type ImageFrameAspect, type ImageFrameProps } from '@/components/motion/ImageFrame';

export type MediaAspect = ImageFrameAspect;
export type MediaFrameProps = ImageFrameProps;

/**
 * Backwards-compatible studio frame backed by the shared ImageFrame foundation.
 */
export function MediaFrame(props: MediaFrameProps) {
  return <ImageFrame {...props} />;
}
