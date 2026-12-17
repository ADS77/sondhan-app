const MIN_LINE_HEIGHT_RATIO = 1.3;

interface TextSize {
  fontSize?: number;
  lineHeight?: number;
}

/**
 * The line height for text whose style only changes the font size. Without it, large text keeps
 * the variant's smaller line height, which cuts off letters like "y" and "g".
 */
export function getSafeLineHeight(variant: Required<TextSize>, style: TextSize | null | undefined): number | undefined {
  if (!style?.fontSize || style.lineHeight) {
    return undefined;
  }
  const needed = Math.ceil(style.fontSize * MIN_LINE_HEIGHT_RATIO);
  return needed > variant.lineHeight ? needed : undefined;
}
