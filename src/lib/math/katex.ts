import katex from 'katex';

export function renderMath(expression: string, displayMode = false): string {
  return katex.renderToString(expression, {
    displayMode,
    throwOnError: true,
    output: 'htmlAndMathml',
    strict: 'warn',
    trust: false,
  });
}
