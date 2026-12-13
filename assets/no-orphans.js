// Firefox ignores text-wrap: pretty, so where it is unsupported, join each
// paragraph's last two words with a non-breaking space: the last word never
// sits on a line by itself. Paragraphs with class "body-text" are fixed on load;
// pages that add text later call preventOrphans(paragraphs) themselves.
(function () {
  const supported = window.CSS && CSS.supports("text-wrap", "pretty");

  function preventOrphans(paragraphs) {
    if (supported) return;
    paragraphs.forEach((p) => {
      const texts = [];
      for (const w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); w.nextNode();) texts.push(w.currentNode);
      // Work back from the end to the last space in the text, which may sit before a link or <em>.
      // Spaces at the very end of the paragraph don't count; a space just before a link does.
      for (let i = texts.length - 1, end = true; i >= 0; i--) {
        const v = texts[i].nodeValue;
        const at = (end ? v.trimEnd() : v).lastIndexOf(" ");
        if (v.trim()) end = false;
        if (at >= 0) { texts[i].nodeValue = v.slice(0, at) + " " + v.slice(at + 1); return; }
      }
    });
  }

  window.preventOrphans = preventOrphans;
  const run = () => preventOrphans(document.querySelectorAll(".body-text"));
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
})();
