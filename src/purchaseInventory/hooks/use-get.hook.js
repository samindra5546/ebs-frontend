// Purchase & Inventory talks to the same backend through the accounting axios
// instance (the same one every page here already goes through), so this is the
// module's own import point for the shared GET hook rather than a second copy
// that could drift from it.
export { default } from '@accounting/hooks/use-get.hook';
