/* Arboria — renders legal/*.md into the Terms / Privacy pages.
   Supports: # headings, paragraphs, **bold**, *italic*, [links](url),
   bare emails, "- " and "1. " lists (indent 2+ spaces to nest), | tables |. */
(function () {
  var doc = document.getElementById("doc");
  if (!doc) return;
  var src = doc.getAttribute("data-src");

  function esc(s) { return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function inline(s) {
    s = esc(s);
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_, t, u) {
      var ext = /^https?:/.test(u) ? ' target="_blank" rel="noopener"' : "";
      return '<a href="' + u.replace(/"/g, "%22") + '"' + ext + ">" + t + "</a>";
    });
    s = s.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/(^|[^*\w])\*(?!\s)(.+?)\*(?!\w)/g, "$1<em>$2</em>");
    s = s.replace(/(^|[\s(>])([\w.+-]+@[\w-]+\.[\w.]+\w)/g, '$1<a href="mailto:$2">$2</a>');
    return s.replace(/ {2,}\n/g, "<br>").replace(/\n/g, " ");
  }
  function plain(s) { return s.replace(/\*\*|\*/g, "").replace(/\[([^\]]+)\]\([^)]*\)/g, "$1"); }
  function slug(t) {
    t = plain(t).replace(/&/g, "and");
    var m = t.match(/^(Part [A-Z]|Schedule \d+|[A-Z]\d+|\d+)\b/);
    var s = (m ? m[1] : t).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return /^\d/.test(s) ? "s" + s : s;
  }

  function list(lines) {
    // lines: [{ind, ord, text}] -> nested html
    var html = "", stack = [];
    lines.forEach(function (l) {
      while (stack.length && l.ind < stack[stack.length - 1].ind) { html += "</li></" + stack.pop().tag + ">"; }
      var top = stack[stack.length - 1];
      if (!top || l.ind > top.ind) {
        var tag = l.ord ? "ol" : "ul";
        stack.push({ ind: l.ind, tag: tag });
        html += "<" + tag + (l.ord && l.num > 1 ? ' start="' + l.num + '"' : "") + "><li>";
      } else { html += "</li><li>"; }
      html += inline(l.text);
    });
    while (stack.length) html += "</li></" + stack.pop().tag + ">";
    return html;
  }

  function table(lines) {
    var rows = lines.filter(function (l) { return !/^\|\s*:?-{3,}/.test(l); }).map(function (l) {
      return l.replace(/\\\|/g, "\u0000").replace(/^\||\|$/g, "").split("|").map(function (c) { return inline(c.trim().replace(/\u0000/g, "|")); });
    });
    var h = '<div class="table-wrap"><table><thead><tr>' + rows[0].map(function (c) { return "<th>" + c + "</th>"; }).join("") + "</tr></thead><tbody>";
    rows.slice(1).forEach(function (r) { h += "<tr>" + r.map(function (c) { return "<td>" + c + "</td>"; }).join("") + "</tr>"; });
    return h + "</tbody></table></div>";
  }

  function render(md) {
    var blocks = md.replace(/\r\n?/g, "\n").split(/\n\s*\n/);
    var out = [], title = null, meta = null, toc = [], used = {};
    blocks.forEach(function (b) {
      b = b.replace(/^\n+|\s+$/g, "");
      if (!b || /^<!--[\s\S]*-->$/.test(b)) return;
      var h = b.match(/^(#{1,4})\s+(.+)$/);
      if (h && b.indexOf("\n") < 0) {
        var lvl = h[1].length, text = h[2];
        if (lvl === 1 && title === null) { title = inline(text); return; }
        var id = slug(text); while (used[id]) id += "-2"; used[id] = 1;
        if (lvl === 2) toc.push({ id: id, label: plain(text).replace(/^Part ([A-Z]) — /, "$1 · ") });
        out.push("<h" + lvl + ' id="' + id + '">' + inline(text) + "</h" + lvl + ">");
        return;
      }
      if (title !== null && meta === null && !out.length) { meta = inline(b); return; }
      var lines = b.split("\n");
      if (/^\|/.test(lines[0])) { out.push(table(lines)); return; }
      if (/^(\s*)([-*]|\d+\.)\s/.test(lines[0])) {
        var items = [];
        lines.forEach(function (l) {
          var m = l.match(/^(\s*)([-*]|(\d+)\.)\s+(.*)$/);
          if (m) items.push({ ind: m[1].length, ord: !!m[3], num: +m[3] || 1, text: m[4] });
          else if (items.length) items[items.length - 1].text += " " + l.trim();
        });
        out.push(list(items)); return;
      }
      out.push("<p>" + inline(b) + "</p>");
    });
    return { title: title, meta: meta, toc: toc, body: out.join("\n") };
  }

  fetch(src, { cache: "no-cache" }).then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.text();
  }).then(function (md) {
    var d = render(md);
    if (d.title) document.getElementById("doc-title").innerHTML = d.title;
    if (d.meta) document.getElementById("doc-meta").innerHTML = d.meta;
    document.getElementById("doc-toc").innerHTML = d.toc.map(function (t) {
      return '<a href="#' + t.id + '">' + esc(t.label) + "</a>";
    }).join("");
    doc.insertAdjacentHTML("afterbegin", d.body);
    if (location.hash) { var el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
  }).catch(function () {
    doc.insertAdjacentHTML("afterbegin", '<p>Sorry, this page didn\'t load. <a href="' + src + '">Open the text version</a> or email contact@arboriasg.com.</p>');
  });
})();
