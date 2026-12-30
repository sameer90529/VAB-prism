import type {
  CodeFormat,
  ComponentItem,
  CustomizationState,
} from '../types/component';

export interface GeneratedCodeResult {
  code: string;
  filename: string;
  language: string;
}

const PART2_DATA_SLUGS = new Set([
  'animated-statistics',
  'number-ticker',
  'data-reveal-animation',
  'interactive-bar-chart',
  'animated-data-cards',
  'progress-ring-animation',
  'live-updating-data-display',
]);

export async function generateCodeAsync(
  item: ComponentItem,
  format: CodeFormat,
  settings: CustomizationState
): Promise<GeneratedCodeResult> {
  if (item.category === 'cursor-effects') {
    const mod = await import('./cursorCodeGenerator');
    const result = mod.generateCursorCode(item, format, settings);
    if (result) return result;
  } else if (PART2_DATA_SLUGS.has(item.slug)) {
    const mod = await import('./interactiveDataCodeGeneratorPart2');
    const result = mod.generateInteractiveDataCodePart2(item, format, settings);
    if (result) return result;
  } else {
    const mod = await import('./interactiveDataCodeGenerator');
    const result = mod.generateInteractiveDataCode(item, format, settings);
    if (result) return result;
  }

  throw new Error(`No code generator registered for "${item.slug}".`);
}
