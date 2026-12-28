export const LOOK_ORIGIN_KEY = 'aanya_portfolio_scroll';

export interface LookOriginRect {
  top: number;
  left: number;
  width: number;
  height: number;
  borderRadius: string;
  image: string | null;
}

export interface StoredLookOrigin {
  url?: string;
  y?: number;
  slug?: string;
  originRect?: LookOriginRect;
  openAnimated?: boolean;
}

/**
 * Records the clicked look card's viewport rect and current scroll position
 * so LookLightbox can expand directly from the card and shrink back to it
 * across /portfolio, /find-your-look, /saved, /bridal, and /party.
 */
export function recordLookOrigin(
  slug: string,
  linkEl: HTMLElement,
  image: string | null,
): LookOriginRect {
  const media = linkEl.querySelector<HTMLElement>('[data-card-media="true"]') ?? linkEl;
  const r = media.getBoundingClientRect();
  const originRect: LookOriginRect = {
    top: r.top,
    left: r.left,
    width: r.width,
    height: r.height,
    borderRadius: getComputedStyle(linkEl).borderRadius || '16px',
    image,
  };

  try {
    const payload: StoredLookOrigin = {
      url: `${window.location.pathname}${window.location.search}`,
      y: window.scrollY,
      slug,
      originRect,
      openAnimated: false,
    };
    window.sessionStorage.setItem(LOOK_ORIGIN_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage errors.
  }

  return originRect;
}

export function readLookOrigin(): StoredLookOrigin {
  try {
    const raw = window.sessionStorage.getItem(LOOK_ORIGIN_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as StoredLookOrigin;
  } catch {
    return {};
  }
}

export function markLookOriginAnimated(stored: StoredLookOrigin): void {
  try {
    window.sessionStorage.setItem(
      LOOK_ORIGIN_KEY,
      JSON.stringify({ ...stored, openAnimated: true, originRect: undefined }),
    );
  } catch {
    // Ignore storage errors.
  }
}
