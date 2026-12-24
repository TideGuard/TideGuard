/**
 * Shared pill links for TideGuard HTML pages.
 * Pages must define --muted, --accent, --accent-2, and --line.
 */
export const NAV_PILL_STYLES = `
      .nav-pills {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }
      .nav-pills a,
      a.nav-pill {
        color: var(--muted);
        text-decoration: none;
        font-size: 0.85rem;
        font-weight: 600;
        line-height: 1;
        padding: 0.4rem 0.75rem;
        border: 1px solid var(--line);
        border-radius: 999px;
      }
      .nav-pills a:hover,
      .nav-pills a:focus-visible,
      a.nav-pill:hover,
      a.nav-pill:focus-visible {
        color: var(--accent-2);
        border-color: color-mix(in oklab, var(--accent) 70%, transparent);
      }
      .nav-pills a:focus-visible,
      a.nav-pill:focus-visible {
        outline: 2px solid color-mix(in oklab, var(--accent) 65%, transparent);
        outline-offset: 2px;
      }
`;
