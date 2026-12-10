import { memo } from 'react';
import { WithSkiaWeb } from '@shopify/react-native-skia/lib/module/web';
import { canvasKitFileUrl } from '@clinai/mobile-shared/components/StackedBar/_Constants/canvasKitFile';
import { StackedBarLoading } from '@clinai/mobile-shared/components/StackedBar/_Element/StackedBarLoading';
import type { StackedBarProps } from './types';

const asDefaultExport = (
  module: typeof import('@clinai/mobile-shared/components/StackedBar/_Element/StackedBarCanvas')
) => ({ default: module.StackedBarCanvas });

const loadCanvas = () =>
  import('@clinai/mobile-shared/components/StackedBar/_Element/StackedBarCanvas').then(
    asDefaultExport
  );

function StackedBarComponent(props: StackedBarProps) {
  return (
    <WithSkiaWeb
      getComponent={loadCanvas}
      fallback={<StackedBarLoading {...props} />}
      opts={{ locateFile: canvasKitFileUrl }}
      componentProps={props}
    />
  );
}

export const StackedBar = memo(StackedBarComponent);
