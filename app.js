(function () {
  "use strict";
  var panel = document.getElementById("panel");
  var tabs = Array.prototype.slice.call(document.querySelectorAll("[data-tab]"));
  var data = null;

  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") node.textContent = attrs[k];
      else node.setAttribute(k, attrs[k]);
    });
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function item(title, text, extra) {
    var h = el("h3", { text: title });
    if (extra && extra.badge) h.appendChild(el("span", { class: "badge", text: extra.badge }));
    var kids = [h, el("p", { text: text })];
    if (extra && extra.demo) {
      var video = el("video", { controls: "", preload: "none", src: extra.demo.src });
      kids.push(el("details", { class: "demo" }, [el("summary", { text: extra.demo.label }), video]));
    }
    return el("div", { class: "item" }, kids);
  }

  function list(label, rows) {
    var ul = el("ul", { class: "plain" }, rows);
    return el("div", {}, [el("div", { class: "label", text: label }), ul]);
  }

  var views = {
    focus: function () {
      return data.focus.map(function (f) { return item(f.title, f.text); });
    },
    about: function () {
      var edu = data.education.map(function (e) {
        return el("li", {}, [document.createTextNode(e.school + " "), el("span", { class: "sub", text: "· " + e.detail })]);
      });
      var langs = data.languages.map(function (l) { return el("li", { text: l }); });
      return [list("education", edu), list("languages", langs)];
    },
    projects: function () {
      return data.projects.map(function (p) { return item(p.title, p.text, p); });
    }
  };

  function show(name, focusTab) {
    tabs.forEach(function (t) {
      var on = t.dataset.tab === name;
      t.setAttribute("aria-selected", on ? "true" : "false");
      t.tabIndex = on ? 0 : -1;
      if (on) {
        panel.setAttribute("aria-labelledby", t.id);
        if (focusTab) t.focus();
      }
    });
    panel.replaceChildren.apply(panel, views[name]());
  }

  function render() {
    document.getElementById("name").textContent = data.name;
    document.getElementById("tagline").textContent = data.tagline;
    document.getElementById("prompt").textContent = data.prompt;
    document.title = data.name;
    var links = document.getElementById("links");
    data.links.forEach(function (l) {
      var a = el("a", { href: l.url, text: l.label });
      if (l.url.indexOf("http") === 0) { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      links.appendChild(el("li", {}, [a]));
    });
    document.getElementById("year").textContent = "© " + new Date().getFullYear() + " " + data.name;
    show("focus");
  }

  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { show(t.dataset.tab); });
    t.addEventListener("keydown", function (e) {
      var n = e.key === "ArrowRight" ? i + 1 : e.key === "ArrowLeft" ? i - 1 : null;
      if (n === null) return;
      e.preventDefault();
      show(tabs[(n + tabs.length) % tabs.length].dataset.tab, true);
    });
  });

  fetch("./data.json")
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { data = d; render(); })
    .catch(function () {
      panel.textContent = "Couldn't load data.json. Serve this folder with a local server (see README) instead of opening index.html directly.";
    });
})();
