// Firefox ignores text-wrap: pretty, so where it is unsupported, join the last
// two words of each paragraph, and of each line that ends in a line break,
// with a non-breaking space: a last word never sits on a line by itself.
// Paragraphs with class "body-text" are fixed on load; pages that add text
// later call preventOrphans(paragraphs) themselves.
(function () {
  const supported = window.CSS && CSS.supports("text-wrap", "pretty");
  const NBSP = String.fromCharCode(160);

  // texts: the text nodes of one line, in order.
  function joinLastTwoWords(texts) {
    // Work back from the end to the last space, which may sit before a link or <em>.
    // Spaces at the very end of the line don't count; a space just before a link does.
    for (let i = texts.length - 1, end = true; i >= 0; i--) {
      const v = texts[i].nodeValue;
      const at = (end ? v.trimEnd() : v).lastIndexOf(" ");
      if (v.trim()) end = false;
      if (at >= 0) { texts[i].nodeValue = v.slice(0, at) + NBSP + v.slice(at + 1); return; }
    }
  }

  function preventOrphans(paragraphs) {
    if (supported) return;
    paragraphs.forEach((p) => {
      let line = [];
      const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT);
      while (w.nextNode()) {
        const n = w.currentNode;
        if (n.nodeType === Node.TEXT_NODE) line.push(n);
        else if (n.nodeName === "BR") { joinLastTwoWords(line); line = []; }
      }
      joinLastTwoWords(line);
    });
  }

  window.preventOrphans = preventOrphans;
  const run = () => preventOrphans(document.querySelectorAll(".body-text"));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
