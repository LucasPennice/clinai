import { useState } from 'react';
import type { LayoutChangeEvent } from 'react-native';
import {
  ZOOM_MAX,
  ZOOM_MIN,
  ZOOM_STEP
} from '@mobile/features/DoctorAppointment/_Constants/doctorAppointmentLayout';

const ORIGINAL_SCALE = 1;

export function useStudyZoom() {
  const [scale, setScale] = useState(ORIGINAL_SCALE);
  const [frame, setFrame] = useState({ width: 0, height: 0 });

  return {
    scale,
    imageSize: { width: frame.width * scale, height: frame.height * scale },
    canZoomIn: scale < ZOOM_MAX,
    canZoomOut: scale > ZOOM_MIN,
    zoomIn: () => setScale(Math.min(ZOOM_MAX, scale + ZOOM_STEP)),
    zoomOut: () => setScale(Math.max(ZOOM_MIN, scale - ZOOM_STEP)),
    resetZoom: () => setScale(ORIGINAL_SCALE),
    onFrameLayout: (event: LayoutChangeEvent) => {
      const { width, height } = event.nativeEvent.layout;
      setFrame({ width, height });
    }
  };
}
