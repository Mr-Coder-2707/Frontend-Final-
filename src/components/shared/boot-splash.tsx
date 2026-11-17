/**
 * CARBONA BootSplash — static, server-rendered loading surface.
 *
 * Paints the brand splash within the initial HTML (zero white flash before
 * hydration) and shares its visual language with the React SplashScreen,
 * so the pre-hydration -> hydrated handoff is seamless.
 *
 * The inline script runs pre-paint and:
 *   1. Applies the stored language to <html> (lang/dir + .preload-ar) so
 *      Arabic users get an RTL first paint and a localized footer, even if
 *      React later regenerates this subtree during hydration recovery.
 *   2. Registers `window.__carbonaDismissBoot` (called by AppRoot on mount)
 *      with a fresh DOM lookup each time, plus a window-`load` fallback and
 *      a hard cap — the splash can never trap the user. A CSS-only
 *      auto-dismiss animation covers the no-JS case.
 */

const BOOT_SCRIPT = `(function () {
  try {
    var stored = localStorage.getItem("carbona-i18n");
    if (stored && stored.indexOf('"ar"') !== -1) {
      var de = document.documentElement;
      de.lang = "ar";
      de.dir = "rtl";
      de.classList.add("preload-ar");
    }
  } catch (e) {}

  if (window.__carbonaDismissBoot) return;
  var dismissed = false;
  function dismiss() {
    if (dismissed) return;
    dismissed = true;
    var el = document.getElementById("boot-splash");
    if (!el) return;
    el.classList.add("boot-splash--exit");
    window.setTimeout(function () {
      var node = document.getElementById("boot-splash");
      if (node) node.style.display = "none";
    }, 480);
  }
  window.__carbonaDismissBoot = dismiss;
  var MIN_SHOW_MS = 700;
  function onLoad() {
    window.setTimeout(dismiss, Math.max(0, MIN_SHOW_MS - performance.now()));
  }
  if (document.readyState === "complete") onLoad();
  else window.addEventListener("load", onLoad, { once: true });
  window.setTimeout(dismiss, 4000);
})();`;

export function BootSplash() {
  return (
    <div id="boot-splash" className="boot-splash splash-surface" aria-hidden="true">
      <div className="splash-inner">
        <img
          src="/mascot.png"
          alt=""
          width={145}
          height={112}
          className="splash-mascot animate-[splash-float_3.4s_ease-in-out_0.7s_infinite]"
          fetchPriority="high"
        />
        <div className="splash-wordmark">
          <span className="splash-ar" dir="rtl" lang="ar">
            كربونة
          </span>
          <span className="splash-en">CARBONA</span>
        </div>
        <div className="splash-bar">
          <div className="splash-fill splash-fill--indeterminate" />
        </div>
      </div>
      <p className="splash-footer">
        <span className="splash-line splash-line--en">
          Carbon footprint management and environmental intelligence for Egyptian industry.
        </span>
        <span className="splash-line splash-line--ar" dir="rtl" lang="ar">
          إدارة البصمة الكربونية والذكاء البيئي للصناعة المصرية.
        </span>
      </p>
      <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
    </div>
  );
}
