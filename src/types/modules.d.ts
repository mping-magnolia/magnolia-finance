/**
 * Type declarations for third-party modules with ESM/CJS interop issues
 */

// Fix decimal.js default export for NodeNext module resolution
declare module 'decimal.js' {
  import type DecimalClass from 'decimal.js/decimal';
  const Decimal: typeof DecimalClass;
  export default Decimal;
}
