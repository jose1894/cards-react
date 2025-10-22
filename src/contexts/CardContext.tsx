export { CardProvider } from '@/features/cards/context/CardContextImpl';
// Re-export only the provider from the feature folder. Hooks (useCard) are exported
// from their own module to keep this file component-only and avoid fast-refresh warnings.
export { CardProvider as CardContextProvider } from '@/features/cards/context';
// Backwards-compatible re-export so existing imports like `import { useCard } from '@/contexts/CardContext'`
// still work. This avoids the runtime SyntaxError where a consumer expected `useCard`.
// useCard is exported from `src/contexts/index.ts` to avoid mixing hooks with component exports in this file.