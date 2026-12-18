/*! Suede email gate v1
 *
 * Every page stays readable. The first time a visitor works a control (a
 * button, a field, a player, the microphone) they are asked for an email
 * address once; the address is logged and the browser keeps a pass.
 *
 *   <script src="/email-gate.js" defer
 *           data-site="strumly.suedeai.ai"
 *           data-name="Strumly"
 *           data-privacy="https://suedeai.org/privacy/"></script>
 *
 * Options, all optional, as data- attributes on the script tag:
 *   data-site     name the address is logged under (default: the hostname)
 *   data-name     what the dialog calls the site (default: the hostname)
 *   data-mode     "use" (default): ask when a control is worked.
 *                 "wall": ask as soon as the page loads, with no way past.
 *   data-gate     CSS selectors: gate only these controls instead of every one
 *   data-allow    CSS selectors: never gate these (or anything inside them)
 *   data-title, data-body, data-cta   copy for the dialog
 *   data-privacy  URL of the privacy policy linked under the form
 *   data-replay   "off": do not repeat the blocked click once the pass is given
 *   data-skip     paths where the gate stays out of the way, * as a wildcard.
 *                 Default: sign-in, sign-up, account and checkout pages.
 *   data-pass-if  names of localStorage keys or cookies, * as a wildcard, that
 *                 mean the visitor is signed in (their address is already
 *                 held), e.g. "sb-*-auth-token": they are never asked
 *
 * Mark anything in the page with data-email-gate-allow to leave it ungated.
 * window.suedeEmailGate = { hasPass(), require(), open() } for a page's own code.
 */
(function () {
  "use strict";
  if (window.suedeEmailGate) return;

  var ENDPOINT = "https://mckgdwjimtvodxvxyjos.supabase.co/rest/v1/rpc/email_gate_capture";
  // A publishable key: it can call the insert-only function and nothing else
  // on the signups table, which has no read or write policy at all.
  var KEY = "sb_publishable_JX7VoS-_mgN69fzuS7-Q1g_qBeDVB-N";
  var PASS_KEY = "suede:email-pass:v1";
  var TIMEOUT_MS = 8000;

  var cfg = (document.currentScript && document.currentScript.dataset) || {};
  var host = location.hostname.replace(/^www\./, "");
  var SITE = (cfg.site || host).toLowerCase();
  var NAME = cfg.name || host;
  var WALL = cfg.mode === "wall";
  var GATE_SEL = cfg.gate || "";
  var REPLAY = cfg.replay !== "off";

  function globs(list) {
    return String(list || "")
      .split(",")
      .map(function (item) { return item.trim(); })
      .filter(Boolean)
      .map(function (item) {
        return new RegExp("^" + item.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*") + "$", "i");
      });
  }
  // Someone signing in, managing an account or paying is already saying who
  // they are: the gate stays out of the way there.
  var SKIP = globs(cfg.skip != null ? cfg.skip :
    "/sign-in*, /signin*, /sign-up*, /signup*, /login*, /log-in*, /register*, /join*, /auth/*, /account*, /checkout*, */login, */login/*");
  function skipped() {
    var here = location.pathname;
    return SKIP.some(function (pattern) { return pattern.test(here); });
  }

  // What counts as working the site rather than reading it.
  var CONTROLS =
    'button, input:not([type="hidden"]), select, textarea, audio, video, canvas, ' +
    '[contenteditable=""], [contenteditable="true"], [onclick], ' +
    '[role="button"], [role="slider"], [role="switch"], [role="checkbox"], [role="radio"], ' +
    '[role="option"], [role="menuitem"], [role="textbox"], [role="combobox"], [role="spinbutton"]';
  // Getting around a site is reading it: menus, page furniture, cookie notices.
  var ALLOW =
    'nav, header, footer, [role="navigation"], [role="banner"], [role="contentinfo"], ' +
    '[data-email-gate-allow], [id*="cookie" i], [class*="cookie" i], [id*="consent" i], [class*="consent" i]' +
    (cfg.allow ? ", " + cfg.allow : "");
  // Opening a panel, a tab or an answer is still reading.
  var READING_AIDS = 'summary, [role="tab"], button[aria-expanded], a[aria-expanded]';
  var DISMISSALS = /^(dismiss|close|close menu|got it|ok|okay|no thanks|not now|maybe later|skip|accept|accept all|decline|reject|reject all|×|✕|x)$/i;
  // Controls that answer to the press itself, with no click to wait for.
  var DRAGGED = 'canvas, input[type="range"], [role="slider"]';
  var TYPES_IN = 'input, textarea, select, [contenteditable=""], [contenteditable="true"], [role="textbox"], [role="slider"], [role="spinbutton"], [role="combobox"]';
  // A form that takes an address or a password is already asking who this is.
  var IDENTITY_FIELD = 'input[type="email"], input[type="password"], input[autocomplete~="email"], input[name*="email" i]';

  // ---- The pass -----------------------------------------------------------

  var SIGNED_IN = globs(cfg.passIf);

  /** Signed in to the site's own accounts, which already hold an address. */
  function signedIn() {
    if (!SIGNED_IN.length) return false;
    var names = [];
    try {
      names = Object.keys(localStorage);
    } catch (e) {
      // Storage is blocked: cookies are still worth a look.
    }
    document.cookie.split(";").forEach(function (pair) {
      names.push(pair.split("=")[0].trim());
    });
    return names.some(function (name) {
      return SIGNED_IN.some(function (pattern) { return pattern.test(name); });
    });
  }

  var passed = false;
  function hasPass() {
    if (passed) return true;
    try {
      passed = !!localStorage.getItem(PASS_KEY);
    } catch (e) {
      // Storage is blocked: the pass lasts for this page only.
    }
    // Neither is remembered: signing out, or leaving the sign-in page, brings
    // the question back.
    return passed || signedIn() || skipped();
  }
  function grantPass() {
    passed = true;
    try {
      // The date, never the address: nothing personal is kept in the browser.
      localStorage.setItem(PASS_KEY, new Date().toISOString());
    } catch (e) {
      // Kept in memory above.
    }
    try {
      window.dispatchEvent(new CustomEvent("emailgate:pass", { detail: { site: SITE } }));
    } catch (e) {
      // CustomEvent missing: nothing depends on it here.
    }
  }

  // ---- Which presses are gated -------------------------------------------

  function closest(el, sel) {
    try {
      return el.closest(sel);
    } catch (e) {
      return null; // a bad selector in an option must not break the page
    }
  }

  /** A link that goes somewhere, as opposed to one dressed up as a button. */
  function isNavLink(a) {
    var href = (a.getAttribute("href") || "").trim();
    if (!href || href === "#" || /^javascript:/i.test(href)) return false;
    return a.getAttribute("role") !== "button";
  }

  /**
   * The control a press lands on, or null when the press is free: outside any
   * control, on a link, inside page furniture, or in a form that already asks
   * for an address or password.
   */
  function gatedControl(node, byPointer) {
    var el = node && node.nodeType === 1 ? node : node && node.parentElement;
    if (!el || !el.closest) return null;
    if (ui && (el === ui.host || ui.host.contains(el))) return null;
    if (closest(el, ALLOW)) return null;
    var link = el.closest("a[href]");
    if (link && isNavLink(link)) return null;
    var form = el.closest("form");
    if (form && form.querySelector(IDENTITY_FIELD)) return null;

    if (GATE_SEL) return closest(el, GATE_SEL);
    if (el.closest(READING_AIDS)) return null;
    // Putting a notice away is not use either.
    var button = el.closest('button, [role="button"]');
    if (button && DISMISSALS.test((button.getAttribute("aria-label") || button.textContent || "").trim())) return null;
    var control = el.closest(CONTROLS) || link;
    if (control) return control;
    // A plain element given a click handler: the pointer cursor gives it away.
    if (byPointer) {
      for (var up = el, i = 0; up && up !== document.body && i < 4; up = up.parentElement, i += 1) {
        if (getComputedStyle(up).cursor === "pointer") return up;
      }
    }
    return null;
  }

  // No press yet: a page that makes a sound as it loads must not be taken
  // for someone pressing something.
  var lastGesture = -Infinity;
  /** True while code is running because of a press, not on its own at load. */
  function inGesture() {
    return performance.now() - lastGesture < 1500;
  }

  var replayTarget = null;

  /**
   * Notes a real press, and says whether this event is a visitor's doing. A
   * page clicks its own buttons while it sets itself up; that is not use. A
   * scripted click right after a real press is the press, carried out.
   */
  function byVisitor(e) {
    if (e.isTrusted) {
      lastGesture = performance.now();
      return true;
    }
    return inGesture();
  }

  function block(e) {
    e.stopImmediatePropagation();
    if (e.cancelable) e.preventDefault();
  }

  function isDragged(control) {
    if (!control.matches(DRAGGED)) return false;
    // A canvas the page scrolls past is not taking touches for itself.
    return !control.matches("canvas") || getComputedStyle(control).touchAction !== "auto";
  }

  function onPointer(e) {
    if (!byVisitor(e) || hasPass()) return;
    var control = gatedControl(e.target, true);
    if (!control) return;
    // A finger landing on a button may be the start of a scroll: a tap is only
    // known at the click. Things that are dragged answer to the touch itself.
    if (e.type === "pointerdown" && e.pointerType === "touch" && !isDragged(control)) return;
    block(e);
    if (!isOpen) replayTarget = REPLAY && !control.matches(DRAGGED) ? control : null;
    openGate(control);
  }

  function onKey(e) {
    if (!byVisitor(e) || hasPass() || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.type === "keydown" && /^(Tab|Escape|Shift|Control|Alt|Meta|CapsLock|F\d+)$/.test(e.key)) return;
    var target = e.target && e.target.nodeType === 1 ? e.target : null;
    if (!target) return;
    // A file handed to the page is use wherever it lands.
    var data = e.dataTransfer || e.clipboardData;
    var files = !!data && Array.prototype.indexOf.call(data.types || [], "Files") >= 0;
    if (files && (e.type === "drop" || e.type === "paste")) {
      if (ui && target === ui.host) return;
      if (closest(target, ALLOW)) return;
      block(e);
      openGate(null);
      return;
    }
    // Typing into a field or nudging a slider is use; Enter and Space on a
    // button arrive as a click and are caught there.
    if (!closest(target, TYPES_IN + ", canvas")) return;
    var control = gatedControl(target, false);
    if (!control) return;
    block(e);
    openGate(control);
  }

  function onSubmit(e) {
    var form = e.target;
    // A visitor sends a form with a click or the Enter key, and both were
    // noted above. A form sent with no press behind it is the page's own doing.
    if (!inGesture()) return;
    if (hasPass() || !form || !form.matches || !form.matches("form")) return;
    if (closest(form, ALLOW) || form.querySelector(IDENTITY_FIELD)) return;
    if (GATE_SEL && !closest(form, GATE_SEL) && !form.querySelector(GATE_SEL)) return;
    block(e);
    openGate(null);
  }

  /** Sound that starts without a press we saw: a shortcut, or a page's own code. */
  function onPlay(e) {
    var media = e.target;
    if (hasPass() || !media || typeof media.pause !== "function" || media.muted) return;
    if (closest(media, ALLOW)) return;
    media.pause();
    if (inGesture()) openGate(media);
  }

  function listen() {
    var capture = { capture: true };
    ["pointerdown", "mousedown", "click", "dblclick"].forEach(function (type) {
      window.addEventListener(type, onPointer, capture);
    });
    // Passive, so scrolling a phone is never slowed: the click that follows a
    // tap is where a tap is stopped.
    window.addEventListener("touchstart", function () { lastGesture = performance.now(); }, { capture: true, passive: true });
    ["keydown", "beforeinput", "paste", "drop"].forEach(function (type) {
      window.addEventListener(type, onKey, capture);
    });
    window.addEventListener("submit", onSubmit, capture);
    window.addEventListener("play", onPlay, capture);
  }

  // ---- The microphone and sound, for starts no press explains --------------

  function refuse(what) {
    if (inGesture()) openGate(null);
    var message = "An email address opens " + what + " on this site.";
    try {
      return Promise.reject(new DOMException(message, "NotAllowedError"));
    } catch (e) {
      return Promise.reject(new Error(message));
    }
  }

  function guardApis() {
    var devices = navigator.mediaDevices;
    ["getUserMedia", "getDisplayMedia"].forEach(function (name) {
      if (!devices || typeof devices[name] !== "function") return;
      var real = devices[name].bind(devices);
      devices[name] = function () {
        return hasPass() ? real.apply(null, arguments) : refuse("the microphone");
      };
    });

    var Media = window.HTMLMediaElement;
    if (Media && Media.prototype.play) {
      var play = Media.prototype.play;
      Media.prototype.play = function () {
        if (hasPass() || this.muted || closest(this, ALLOW)) return play.apply(this, arguments);
        return refuse("playback");
      };
    }

    // Web Audio: a source that is never started makes no sound, whatever state
    // its context is in. Once the pass is held these are plain pass-throughs.
    var Source = window.AudioScheduledSourceNode;
    if (Source && Source.prototype.start) {
      var start = Source.prototype.start;
      var stop = Source.prototype.stop;
      var held = new WeakSet();
      Source.prototype.start = function () {
        if (hasPass()) return start.apply(this, arguments);
        held.add(this);
        if (inGesture()) openGate(null);
      };
      Source.prototype.stop = function () {
        // Stopping a source that was never started throws; one we held back
        // was never started.
        if (held.has(this)) return;
        return stop.apply(this, arguments);
      };
    }
  }

  // ---- The dialog -----------------------------------------------------------

  var TYPOS = {
    "gmial.com": "gmail.com", "gmai.com": "gmail.com", "gamil.com": "gmail.com", "gmail.co": "gmail.com",
    "gmail.con": "gmail.com", "gnail.com": "gmail.com", "gmal.com": "gmail.com",
    "hotmial.com": "hotmail.com", "hotmai.com": "hotmail.com", "hotmail.con": "hotmail.com",
    "yaho.com": "yahoo.com", "yahooo.com": "yahoo.com", "yahoo.con": "yahoo.com",
    "outlok.com": "outlook.com", "outlook.con": "outlook.com", "icloud.con": "icloud.com", "iclould.com": "icloud.com"
  };
  function isEmail(value) {
    return value.length <= 254 && /^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(value);
  }
  function suggestion(value) {
    var at = value.lastIndexOf("@");
    var fix = at > 0 ? TYPOS[value.slice(at + 1)] : null;
    return fix ? value.slice(0, at + 1) + fix : null;
  }

  /** Light or dark, to sit with the page behind it. */
  function pageIsDark() {
    var nodes = [document.body, document.documentElement];
    for (var i = 0; i < nodes.length; i += 1) {
      var m = nodes[i] && /rgba?\(([^)]+)\)/.exec(getComputedStyle(nodes[i]).backgroundColor);
      if (!m) continue;
      var p = m[1].split(",").map(parseFloat);
      if (p.length > 3 && p[3] === 0) continue; // transparent: look behind it
      return (0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]) / 255 < 0.4;
    }
    return window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches;
  }

  var CSS =
    ":host{all:initial;position:fixed;inset:0;z-index:2147483647;display:none}" +
    ":host([open]){display:block}" +
    "*{box-sizing:border-box}" +
    ".veil{position:absolute;inset:0;background:rgba(15,15,20,.55);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto;font:16px/1.5 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif}" +
    ".wall .veil{background:rgba(15,15,20,.72);-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}" +
    ".card{width:100%;max-width:440px;margin:auto;padding:28px;border-radius:16px;background:var(--bg);color:var(--fg);border:1px solid var(--line);box-shadow:0 24px 60px rgba(0,0,0,.35);outline:0}" +
    ".light{--bg:#fff;--fg:#17171a;--dim:#5c5c66;--line:#d9d9e0;--field:#fff;--btn:#17171a;--btnfg:#fff;--bad:#a3201a}" +
    ".dark{--bg:#1b1b20;--fg:#f3f3f5;--dim:#b3b3bd;--line:#3a3a44;--field:#121216;--btn:#f3f3f5;--btnfg:#17171a;--bad:#ff9d94}" +
    ".eyebrow{margin:0 0 8px;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:var(--dim)}" +
    "h2{margin:0 0 10px;font-size:24px;line-height:1.2;font-weight:650;color:var(--fg)}" +
    "p{margin:0}.lede{color:var(--dim)}" +
    "label{display:block;margin:20px 0 6px;font-size:14px;font-weight:600}" +
    "input{display:block;width:100%;min-height:48px;padding:10px 14px;font:inherit;font-size:16px;color:var(--fg);background:var(--field);border:1px solid var(--line);border-radius:10px}" +
    "input[aria-invalid=true]{border-color:var(--bad)}" +
    "input:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid var(--fg);outline-offset:2px}" +
    ".hint,.error{margin-top:8px;font-size:14px}.error{color:var(--bad)}" +
    ".hint button{min-height:0;padding:0;background:none;border:0;color:inherit;font:inherit;text-decoration:underline;cursor:pointer}" +
    ".row{display:flex;flex-wrap:wrap;gap:8px;margin-top:20px}" +
    ".go,.later{min-height:48px;padding:0 20px;font:inherit;font-weight:600;border-radius:999px;cursor:pointer}" +
    ".go{background:var(--btn);color:var(--btnfg);border:1px solid var(--btn)}.go[disabled]{opacity:.6;cursor:progress}" +
    ".later{background:none;color:var(--fg);border:1px solid transparent}" +
    ".note{margin-top:16px;font-size:12px;line-height:1.5;color:var(--dim)}.note a{color:inherit}" +
    ".sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}" +
    "@media (prefers-reduced-motion:no-preference){:host([open]) .card{animation:in .18s ease-out}}" +
    "@keyframes in{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}";

  var ui = null;
  var isOpen = false;
  var busy = false;
  var returnFocus = null;
  var scrollWas = "";

  function el(tag, attrs, text) {
    var node = document.createElement(tag);
    for (var k in attrs || {}) node.setAttribute(k, attrs[k]);
    if (text != null) node.textContent = text;
    return node;
  }

  function build() {
    var hostEl = el("div", { "data-email-gate": "" });
    var root = hostEl.attachShadow({ mode: "open" });
    // A constructed sheet is allowed by a Content-Security-Policy that bans
    // inline <style>; the element is the fallback for older browsers.
    try {
      var sheet = new CSSStyleSheet();
      sheet.replaceSync(CSS);
      root.adoptedStyleSheets = [sheet];
    } catch (e) {
      root.appendChild(el("style", null, CSS));
    }

    var wrap = el("div", { class: (pageIsDark() ? "dark" : "light") + (WALL ? " wall" : "") });
    var veil = el("div", { class: "veil" });
    var card = el("div", { class: "card", role: "dialog", "aria-modal": "true", "aria-labelledby": "eg-title", "aria-describedby": "eg-body", tabindex: "-1" });
    var form = el("form", { novalidate: "" });
    var input = el("input", { id: "eg-email", type: "email", name: "email", autocomplete: "email", inputmode: "email", autocapitalize: "off", spellcheck: "false", placeholder: "name@example.com", required: "", maxlength: "254" });
    var hint = el("p", { class: "hint", hidden: "" });
    var error = el("p", { class: "error", id: "eg-error", role: "alert", hidden: "" });
    var go = el("button", { class: "go", type: "submit" }, cfg.cta || "Continue");
    var later = WALL ? null : el("button", { class: "later", type: "button" }, "Not now");
    var status = el("p", { class: "sr", role: "status" });

    card.appendChild(el("p", { class: "eyebrow" }, "One step first"));
    card.appendChild(el("h2", { id: "eg-title" }, cfg.title || "Enter your email to continue"));
    card.appendChild(el("p", { class: "lede", id: "eg-body" }, cfg.body || NAME + " opens with an email address. Enter yours once and everything here is ready in this browser."));
    form.appendChild(el("label", { for: "eg-email" }, "Email address"));
    form.appendChild(input);
    form.appendChild(hint);
    form.appendChild(error);
    var row = el("div", { class: "row" });
    row.appendChild(go);
    if (later) row.appendChild(later);
    form.appendChild(row);
    card.appendChild(form);
    var note = el("p", { class: "note" }, "No password. We keep your address so we can reach you about " + NAME + ".");
    if (cfg.privacy && /^https?:\/\//.test(cfg.privacy)) {
      note.appendChild(document.createTextNode(" "));
      note.appendChild(el("a", { href: cfg.privacy, target: "_blank", rel: "noopener" }, "Privacy policy"));
    }
    card.appendChild(note);
    card.appendChild(status);
    veil.appendChild(card);
    wrap.appendChild(veil);
    root.appendChild(wrap);

    function showError(message) {
      error.textContent = message;
      error.hidden = false;
      input.setAttribute("aria-invalid", "true");
      input.setAttribute("aria-describedby", "eg-error");
      input.focus();
    }
    function clearError() {
      error.hidden = true;
      input.removeAttribute("aria-invalid");
      input.removeAttribute("aria-describedby");
    }

    input.addEventListener("input", function () {
      clearError();
      var fix = suggestion(input.value.trim().toLowerCase());
      hint.textContent = "";
      hint.hidden = !fix;
      if (!fix) return;
      hint.appendChild(document.createTextNode("Did you mean "));
      var use = el("button", { type: "button" }, fix);
      use.addEventListener("click", function () {
        input.value = fix;
        hint.hidden = true;
        input.focus();
      });
      hint.appendChild(use);
      hint.appendChild(document.createTextNode("?"));
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (busy) return;
      var email = input.value.trim().toLowerCase();
      // What was typed stays in the field on every failure.
      if (!isEmail(email)) return showError("Enter a valid email address, like name@example.com.");
      clearError();
      busy = true;
      go.disabled = true;
      go.textContent = "One moment…";
      send(email).then(function (result) {
        busy = false;
        go.disabled = false;
        go.textContent = cfg.cta || "Continue";
        if (result === "ok") {
          status.textContent = "You're in.";
          grantPass();
          closeGate(true);
        } else if (result === "email") {
          showError("Enter a valid email address, like name@example.com.");
        } else {
          showError("We couldn't save that just now. Try again in a moment.");
        }
      });
    });

    if (later) later.addEventListener("click", function () { closeGate(false); });

    // A press that began on a control opens the dialog under the pointer, and
    // its release would land here: only a press that began on the veil closes.
    var downOnVeil = false;
    veil.addEventListener("pointerdown", function (e) { downOnVeil = e.target === veil; });
    veil.addEventListener("click", function (e) {
      if (!WALL && downOnVeil && e.target === veil) closeGate(false);
      downOnVeil = false;
    });

    root.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !WALL) {
        e.stopPropagation();
        closeGate(false);
        return;
      }
      if (e.key !== "Tab") return;
      var stops = Array.prototype.filter.call(card.querySelectorAll("input, button, a[href]"), function (n) {
        return !n.disabled && n.offsetParent !== null;
      });
      if (!stops.length) return;
      var first = stops[0];
      var last = stops[stops.length - 1];
      var at = root.activeElement;
      if (e.shiftKey && (at === first || at === card)) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && at === last) {
        e.preventDefault();
        first.focus();
      }
    });

    (document.body || document.documentElement).appendChild(hostEl);
    return { host: hostEl, input: input, card: card, clearError: clearError };
  }

  function openGate(control) {
    if (isOpen || hasPass()) return;
    if (!document.body) return;
    if (!ui) ui = build();
    isOpen = true;
    returnFocus = control && control.focus ? control : document.activeElement;
    scrollWas = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    ui.host.setAttribute("open", "");
    // After the press that opened it has finished, or the focus is taken back.
    setTimeout(function () { if (isOpen) ui.input.focus(); }, 30);
  }

  function closeGate(granted) {
    if (!isOpen) return;
    isOpen = false;
    ui.host.removeAttribute("open");
    document.documentElement.style.overflow = scrollWas;
    var back = returnFocus;
    returnFocus = null;
    if (back && back.isConnected && back.focus) {
      try { back.focus({ preventScroll: true }); } catch (e) { /* not focusable */ }
    }
    var again = replayTarget;
    replayTarget = null;
    // The press that was stopped, now that the pass is held.
    if (granted && again && again.isConnected && typeof again.click === "function") {
      setTimeout(function () { again.click(); }, 0);
    }
  }

  // ---- Logging the address -------------------------------------------------

  function referrerHost() {
    try {
      var h = new URL(document.referrer).hostname.toLowerCase();
      return h && h !== location.hostname ? h : null;
    } catch (e) {
      return null;
    }
  }

  /** "ok" only when the address is held; anything else leaves the gate shut. */
  function send(email) {
    var abort = typeof AbortController === "function" ? new AbortController() : null;
    var timer = abort && setTimeout(function () { abort.abort(); }, TIMEOUT_MS);
    return fetch(ENDPOINT, {
      method: "POST",
      headers: { "Content-Type": "application/json", apikey: KEY, Authorization: "Bearer " + KEY },
      body: JSON.stringify({ p_email: email, p_site: SITE, p_path: location.pathname, p_referrer: referrerHost() }),
      signal: abort ? abort.signal : undefined,
      credentials: "omit",
      referrerPolicy: "no-referrer"
    })
      .then(function (res) { return res.ok ? res.json() : null; })
      .then(function (data) {
        if (data && data.ok === true) return "ok";
        return data && data.reason === "email" ? "email" : "failed";
      })
      .catch(function () { return "failed"; })
      .then(function (result) {
        if (timer) clearTimeout(timer);
        return result;
      });
  }

  // ---- Start ----------------------------------------------------------------

  window.suedeEmailGate = {
    version: 1,
    hasPass: hasPass,
    /** Whether a press on this element would be stopped right now. */
    gates: function (el) { return !hasPass() && !!gatedControl(el, true); },
    /** For a page's own code: true when the pass is held, else asks and returns false. */
    require: function () {
      if (hasPass()) return true;
      openGate(null);
      return false;
    },
    open: function () { openGate(null); }
  };

  listen();
  guardApis();
  if (WALL && !hasPass() && !skipped()) {
    if (document.body) openGate(null);
    else document.addEventListener("DOMContentLoaded", function () { openGate(null); });
  }
})();
