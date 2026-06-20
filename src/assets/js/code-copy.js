// Copy-to-clipboard buttons on code blocks. Wraps each <pre> in a positioned
// container and shows a transient "Copied!" state.

import { signal, effect, on, onCleanup } from "domjuggler";
import { makeIcon, icons } from "./utils.js";

export function initCodeCopy() {
  const pres = document.querySelectorAll("pre");

  for (const pre of pres) {
    if (pre.parentElement?.classList.contains("code-block")) continue;

    const wrap = document.createElement("div");
    wrap.className = "code-block";
    pre.replaceWith(wrap);
    wrap.appendChild(pre);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "copy-button";
    btn.setAttribute("aria-label", "Copy code");

    const iconWrap = document.createElement("span");
    iconWrap.appendChild(makeIcon(icons.copy));
    const label = document.createElement("span");
    label.textContent = "Copy";
    btn.append(iconWrap, label);
    wrap.appendChild(btn);

    const [copied, setCopied] = signal(false);
    effect(() => {
      btn.classList.toggle("is-copied", copied());
      label.textContent = copied() ? "Copied!" : "Copy";
      iconWrap.replaceChildren(makeIcon(copied() ? icons.check : icons.copy));
    });

    let timer = null;
    on(btn, "click", async () => {
      const code = pre.innerText.replace(/\n$/, "");
      try {
        await navigator.clipboard.writeText(code);
      } catch {
        // Fallback for non-secure contexts.
        const ta = document.createElement("textarea");
        ta.value = code;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
        } catch {
          /* give up silently */
        }
        ta.remove();
      }
      setCopied(true);
      clearTimeout(timer);
      timer = setTimeout(() => setCopied(false), 1500);
    });
    onCleanup(() => clearTimeout(timer));
  }
}
