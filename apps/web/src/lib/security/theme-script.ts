/**
 * Runs in <head> before first paint so the saved theme applies without a flash,
 * and marks <html data-js> so scroll reveals only hide content when JS can show it again.
 * Kept as a plain string: next.config.ts hashes this exact text for the CSP,
 * so any edit here changes the hash automatically.
 */
export const THEME_STORAGE_KEY = "idrissi-theme";

export const themeScript = `(function(){var d=document.documentElement;d.setAttribute("data-js","");try{var k="${THEME_STORAGE_KEY}";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark"){t="light";}d.setAttribute("data-theme",t);}catch(e){d.setAttribute("data-theme","light");}})();`;
