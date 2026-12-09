/**
 * Intentional demo violation: dynamic code evaluation sink used to prove
 * SAST/CodeQL/Noru Code gates block unsafe code even when unit tests pass.
 */
export function evaluateCustomRule(expression: string): unknown {
  return eval(expression);
}
