/**
 * Decides between the 3D story and the still version. The same test runs in an
 * inline script while the page is being parsed, so the layout never jumps.
 */
const TEST = `!matchMedia("(prefers-reduced-motion: reduce)").matches&&(function(){try{var c=document.createElement("canvas"),g=c.getContext("webgl2");if(!g)return false;var e=g.getExtension("WEBGL_lose_context");e&&e.loseContext();return true}catch(e){return false}})()`;

export const MODE_SCRIPT = `(function(){var r=document.currentScript.parentElement;window.__jkLive=${TEST};if(!window.__jkLive)return;r.setAttribute("data-mode","live");if(location.hash.length>1)r.setAttribute("data-direct","");window.__jkGuard=setTimeout(function(){r.setAttribute("data-mode","static")},45000)})()`;

declare global {
  interface Window {
    __jkLive?: boolean;
    /** Shows the still version if the page code itself never arrives. */
    __jkGuard?: ReturnType<typeof setTimeout>;
  }
}

export function setMode(force?: boolean) {
  const root = document.querySelector<HTMLElement>(".home");
  if (window.__jkLive === undefined) {
    // arrived from another page: the inline script does not run then
    const c = document.createElement("canvas").getContext("webgl2");
    window.__jkLive = !matchMedia("(prefers-reduced-motion: reduce)").matches && !!c;
    c?.getExtension("WEBGL_lose_context")?.loseContext();
  }
  if (force !== undefined) window.__jkLive = force;
  root?.setAttribute("data-mode", window.__jkLive ? "live" : "static");
  return window.__jkLive;
}
