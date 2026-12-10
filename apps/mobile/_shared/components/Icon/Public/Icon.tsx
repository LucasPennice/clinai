import { memo } from 'react';
import { IconGlyph } from '@clinai/mobile-shared/components/Icon/_Element/IconGlyph';
import type { IconProps } from './types';

function IconComponent(props: IconProps) {
  return <IconGlyph {...props} />;
}

export const Icon = memo(IconComponent);
