/* Milka Emoji for zp2
   Usage: :milka:
   Files: milka.js + milka.png in repository root
*/

(() => {
  "use strict";

  const TOKEN = ":milka:";

  const scriptUrl = document.currentScript?.src;

  const IMAGE_SRC = window.MILKA_EMOJI_SRC ||
    new URL("./milka.png", scriptUrl || window.location.href).href;

  function createEmoji() {
    const wrapper = document.createElement("span");

    wrapper.className = "milka-emoji-wrap";
    wrapper.setAttribute("role", "img");
    wrapper.setAttribute("aria-label", "Milka");
    wrapper.title = "Milka";

    wrapper.style.cssText = `
      display: inline-flex !important;
      align-items: center !important;
      vertical-align: middle !important;
      line-height: 1 !important;
      width: auto !important;
      height: 1.7em !important;
      max-width: none !important;
      margin: 0 .1em !important;
      padding: 0 !important;
      border: 0 !important;
      background: transparent !important;
      overflow: visible !important;
      box-shadow: none !important;
    `;

    const img = document.createElement("img");

    img.src = IMAGE_SRC;
    img.alt = "";
    img.draggable = false;
    img.decoding = "async";

    img.style.cssText = `
      display: block !important;
      width: auto !important;
      height: 1.7em !important;
      max-width: 4em !important;
      max-height: none !important;
      min-width: 0 !important;
      min-height: 0 !important;
      object-fit: contain !important;
      object-position: center !important;
      opacity: 1 !important;
      visibility: visible !important;
      filter: none !important;
      clip-path: none !important;
      mask: none !important;
      -webkit-mask: none !important;
      transform: none !important;
      position: static !important;
      float: none !important;
      margin: 0 !important;
      padding: 0 !important;
      border: 0 !important;
      border-radius: 0 !important;
      background: transparent !important;
      box-shadow: none !important;
    `;

    wrapper.appendChild(img);

    return wrapper;
  }

  function replaceTextNode(node) {
    if (
      !node ||
      !node.parentNode ||
      !node.nodeValue ||
      !node.nodeValue.includes(TOKEN)
    ) return;

    const pieces = node.nodeValue.split(TOKEN);
    const fragment = document.createDocumentFragment();

    pieces.forEach((piece, i) => {
      if (piece) {
        fragment.appendChild(
          document.createTextNode(piece)
        );
      }

      if (i < pieces.length - 1) {
        fragment.appendChild(createEmoji());
      }
    });

    node.parentNode.replaceChild(fragment, node);
  }

  function scan(root) {
    if (!root) return;

    const walker = document.createTreeWalker(
      root,
      NodeFilter.SHOW_TEXT,
      {
        acceptNode(node) {
          const el = node.parentElement;

          if (!el || !node.nodeValue.includes(TOKEN)) {
            return NodeFilter.FILTER_REJECT;
          }

          if (
            el.closest(
              "script, style, textarea, input, code, pre, " +
              ".milka-emoji-wrap, [contenteditable='true']"
            )
          ) {
            return NodeFilter.FILTER_REJECT;
          }

          return NodeFilter.FILTER_ACCEPT;
        }
      }
    );

    const found = [];

    while (walker.nextNode()) {
      found.push(walker.currentNode);
    }

    found.forEach(replaceTextNode);
  }

  function init() {
    if (!document.body) return;

    scan(document.body);

    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "characterData") {
          replaceTextNode(mutation.target);
        } else {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.TEXT_NODE) {
              replaceTextNode(node);
            } else if (node.nodeType === Node.ELEMENT_NODE) {
              scan(node);
            }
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
    document.addEventListener(
      "DOMContentLoaded",
      init,
      { once: true }
    );
  } else {
    init();
  }

})();
