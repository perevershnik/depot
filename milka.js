/* Milka inline emoji for zp2
   Usage in "Что нового": write :milka:
   Keep milka.png beside this file, or set window.MILKA_EMOJI_SRC before loading.
*/
(() => {
  "use strict";

  const TOKEN = ":milka:";
  const IMAGE_SRC = window.MILKA_EMOJI_SRC || new URL("./milka.png", document.currentScript?.src || location.href).href;
  const CLASS_NAME = "milka-inline-emoji";
  const PROCESSED_ATTR = "data-milka-processed";

  function makeEmoji() {
    const img = document.createElement("img");
    img.src = IMAGE_SRC;
    img.alt = "🐮";
    img.title = "Milka";
    img.className = CLASS_NAME;
    img.setAttribute("aria-label", "Milka");
    img.setAttribute("draggable", "false");
    img.style.cssText = [
      "display:inline-block",
      "height:1.55em",
      "width:auto",
      "max-width:3.2em",
      "object-fit:contain",
      "vertical-align:-0.38em",
      "margin:0 .08em",
      "border:0",
      "box-shadow:none"
    ].join(";");
    return img;
  }

  function replaceInTextNode(node) {
    const value = node.nodeValue;
    if (!value || !value.includes(TOKEN)) return;

    const fragment = document.createDocumentFragment();
    const parts = value.split(TOKEN);

    parts.forEach((part, index) => {
      if (part) fragment.appendChild(document.createTextNode(part));
      if (index < parts.length - 1) fragment.appendChild(makeEmoji());
    });

    node.parentNode.replaceChild(fragment, node);
  }

  function scan(root) {
    if (!root) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const parent = node.parentElement;
        if (!parent || !node.nodeValue.includes(TOKEN)) return NodeFilter.FILTER_REJECT;
        if (parent.closest("script, style, textarea, input, code, pre, .milka-inline-emoji")) {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(replaceInTextNode);
  }

  function start() {
    scan(document.body);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "characterData") {
          replaceInTextNode(mutation.target);
        } else {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) replaceInTextNode(node);
            else if (node.nodeType === Node.ELEMENT_NODE) scan(node);
          });
        }
      }
    });

    observer.observe(document.body, {
      subtree: true,
      childList: true,
      characterData: true
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
