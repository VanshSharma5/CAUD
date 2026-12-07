(function () {
  var input = document.querySelector("[data-search-input]");
  var resultsEl = document.querySelector("[data-search-results]");
  var statusEl = document.querySelector("[data-search-status]");
  if (!input || !resultsEl) return;

  var index = null;
  var fetchPromise = fetch("/search-index.json")
    .then(function (res) {
      return res.json();
    })
    .then(function (data) {
      index = data;
      if (statusEl) statusEl.textContent = "";
    })
    .catch(function () {
      if (statusEl) {
        statusEl.textContent = "Search index failed to load. Please refresh.";
      }
    });

  function render(query) {
    if (!index) return;
    var q = query.trim().toLowerCase();
    resultsEl.innerHTML = "";

    if (!q) {
      if (statusEl) statusEl.textContent = "Start typing to search.";
      return;
    }

    var matches = index.filter(function (entry) {
      var haystack = (
        entry.title +
        " " +
        entry.description +
        " " +
        entry.tags.join(" ")
      ).toLowerCase();
      return haystack.indexOf(q) !== -1;
    });

    if (statusEl) {
      statusEl.textContent =
        matches.length + " result" + (matches.length === 1 ? "" : "s");
    }

    matches.slice(0, 30).forEach(function (entry) {
      var a = document.createElement("a");
      a.href = entry.url;
      a.className =
        "card flex flex-col gap-1 p-4 text-left focus:ring-2 focus:ring-brand-500";

      var kindEl = document.createElement("span");
      kindEl.className = "badge w-fit";
      kindEl.textContent = entry.kind;

      var titleEl = document.createElement("span");
      titleEl.className = "font-semibold text-slate-900 dark:text-white";
      titleEl.textContent = entry.title;

      var descEl = document.createElement("span");
      descEl.className = "text-sm text-slate-600 dark:text-slate-300";
      descEl.textContent = entry.description;

      a.appendChild(kindEl);
      a.appendChild(titleEl);
      a.appendChild(descEl);
      resultsEl.appendChild(a);
    });
  }

  input.addEventListener("input", function () {
    fetchPromise.then(function () {
      render(input.value);
    });
  });

  // Support ?q= prefill from the header search link.
  var params = new URLSearchParams(window.location.search);
  var initialQuery = params.get("q") || "";
  if (initialQuery) input.value = initialQuery;
  fetchPromise.then(function () {
    render(input.value);
  });
})();
