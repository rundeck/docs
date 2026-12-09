/**
 * YouTube video engagement tracking (GA4)
 *
 * Tracks the `<YouTubeEmbed>` iframes rendered by @vuepress/plugin-media using
 * the YouTube IFrame Player API. Only call setupVideoTracking() after the user
 * has granted analytics consent: it loads the YouTube API script and reloads
 * each embed with `enablejsapi=1` so the player can report its state.
 *
 * Events sent (same names and parameters as the previous Vidstack tracking):
 * - video_start     { video_id, video_title, page_path }
 * - video_progress  { video_id, video_progress (25|50|75|100), video_title, page_path }
 * - video_complete  { video_id, video_title, page_path }
 */

import { hasConsent } from './analytics';

interface YTPlayer {
  getCurrentTime(): number;
  getDuration(): number;
  destroy(): void;
}

interface YTNamespace {
  Player: new (
    element: HTMLIFrameElement,
    options: { events: { onStateChange: (event: { data: number }) => void } },
  ) => YTPlayer;
  PlayerState: { ENDED: number; PLAYING: number; PAUSED: number };
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

const EMBED_SELECTOR = '.vp-youtube iframe';
const VIDEO_MILESTONES = [25, 50, 75, 100] as const;
const PROGRESS_POLL_MS = 1000;
const API_SRC = 'https://www.youtube.com/iframe_api';

let initialized = false;
let apiReady: Promise<YTNamespace> | null = null;

/** Per-video state, shared across embeds of the same video on a page visit. */
const videoState = new Map<string, { started: boolean; milestones: Set<number> }>();

function sendEvent(name: string, params: Record<string, unknown>): void {
  if (!hasConsent() || !window.gtag) return;
  window.gtag('event', name, {
    video_title: document.title,
    page_path: window.location.pathname,
    ...params,
  });
}

function loadApi(): Promise<YTNamespace> {
  if (apiReady) return apiReady;

  apiReady = new Promise((resolve) => {
    if (window.YT?.Player) {
      resolve(window.YT);
      return;
    }
    const previous = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      previous?.();
      resolve(window.YT!);
    };
    const script = document.createElement('script');
    script.src = API_SRC;
    script.async = true;
    document.head.appendChild(script);
  });

  return apiReady;
}

function videoIdFrom(src: string): string | null {
  const match = src.match(/\/embed\/([a-zA-Z0-9_-]{11})/);
  return match ? match[1] : null;
}

/**
 * Ensure the iframe src carries enablejsapi=1 and this page's origin.
 * Returns true if the src was changed (the iframe reloads).
 */
function enableJsApi(iframe: HTMLIFrameElement): boolean {
  const url = new URL(iframe.src);
  if (url.searchParams.get('enablejsapi') === '1' && url.searchParams.get('origin') === window.location.origin) {
    return false;
  }
  url.searchParams.set('enablejsapi', '1');
  url.searchParams.set('origin', window.location.origin);
  iframe.src = url.toString();
  return true;
}

async function trackEmbed(iframe: HTMLIFrameElement): Promise<void> {
  if (iframe.dataset.gaTracked) return;
  const videoId = videoIdFrom(iframe.src);
  if (!videoId) return;
  iframe.dataset.gaTracked = 'true';

  if (!videoState.has(videoId)) videoState.set(videoId, { started: false, milestones: new Set() });
  const state = videoState.get(videoId)!;

  enableJsApi(iframe);
  const YT = await loadApi();

  // The embed may have been removed by SPA navigation while the API loaded.
  if (!iframe.isConnected) return;

  let pollTimer: number | undefined;
  const stopPolling = () => {
    if (pollTimer !== undefined) window.clearInterval(pollTimer);
    pollTimer = undefined;
  };

  const checkProgress = () => {
    // Don't record milestones while consent is revoked, so they can still be
    // sent if consent is granted again later.
    if (!hasConsent()) return;
    const duration = player.getDuration();
    const current = player.getCurrentTime();
    if (!duration || !Number.isFinite(duration)) return;
    const progress = (current / duration) * 100;
    for (const milestone of VIDEO_MILESTONES) {
      if (progress >= milestone && !state.milestones.has(milestone)) {
        state.milestones.add(milestone);
        sendEvent('video_progress', { video_id: videoId, video_progress: milestone });
      }
    }
  };

  const player = new YT.Player(iframe, {
    events: {
      onStateChange: ({ data }) => {
        if (data === YT.PlayerState.PLAYING) {
          if (!hasConsent()) return;
          if (!state.started) {
            state.started = true;
            sendEvent('video_start', { video_id: videoId });
          }
          if (pollTimer === undefined) pollTimer = window.setInterval(checkProgress, PROGRESS_POLL_MS);
        } else if (data === YT.PlayerState.ENDED) {
          stopPolling();
          if (!hasConsent()) return;
          // Playback can end before the next poll (for example after seeking
          // near the end), so report every milestone not yet sent.
          for (const milestone of VIDEO_MILESTONES) {
            if (!state.milestones.has(milestone)) {
              state.milestones.add(milestone);
              sendEvent('video_progress', { video_id: videoId, video_progress: milestone });
            }
          }
          sendEvent('video_complete', { video_id: videoId });
        } else {
          stopPolling();
        }
      },
    },
  });

  // Clean up if the embed is removed by SPA navigation: stop polling and
  // destroy the player so the YouTube API releases its listeners.
  const removalObserver = new MutationObserver(() => {
    if (!iframe.isConnected) {
      stopPolling();
      removalObserver.disconnect();
      player.destroy();
    }
  });
  removalObserver.observe(document.body, { childList: true, subtree: true });
}

function trackAll(): void {
  // Never load the YouTube API or enable JS tracking without consent.
  if (!hasConsent()) return;
  document.querySelectorAll<HTMLIFrameElement>(EMBED_SELECTOR).forEach((iframe) => {
    void trackEmbed(iframe);
  });
}

/**
 * Start tracking YouTube embeds on this and later (SPA-navigated) pages.
 * Call after analytics consent has been granted. Calling it again (for
 * example when consent is granted again after being revoked) rescans the
 * current page.
 */
export function setupVideoTracking(): void {
  if (typeof window === 'undefined') return;
  if (initialized) {
    trackAll();
    return;
  }
  initialized = true;

  trackAll();

  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node instanceof Element && (node.matches(EMBED_SELECTOR) || node.querySelector(EMBED_SELECTOR))) {
          trackAll();
          return;
        }
      }
    }
  });
  observer.observe(document.body, { childList: true, subtree: true });
}
