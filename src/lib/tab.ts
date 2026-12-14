/**
 * Unique id for this page instance. Deliberately NOT stored in sessionStorage:
 * browsers copy sessionStorage into duplicated tabs / window.open, which would
 * give two tabs the same id and break echo-suppression in cross-tab sync.
 */
export const TAB_ID = Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
export const TAB_OPENED_AT = Date.now();

let counter = 0;
export const uid = (prefix: string) => `${prefix}-${Date.now().toString(36)}-${(counter++).toString(36)}${Math.random().toString(36).slice(2, 5)}`;
