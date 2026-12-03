/**
 * Height of the fixed navbar (gold stripe + market bar + main bar),
 * measured live so a jump lands just under it at every breakpoint.
 */
export const navOffset = (): number => document.querySelector<HTMLElement>("[data-navbar]")?.offsetHeight ?? 0;
