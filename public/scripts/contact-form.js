(function () {
  var form = document.querySelector("[data-contact-form]");
  if (!form) return;

  var statusEl = form.querySelector("[data-contact-form-status]");
  var submitBtn = form.querySelector("[data-contact-form-submit]");

  function setStatus(message, tone) {
    if (!statusEl) return;
    statusEl.textContent = message;
    statusEl.className =
      "text-sm " +
      (tone === "error"
        ? "text-rose-600 dark:text-rose-400"
        : tone === "success"
        ? "text-emerald-600 dark:text-emerald-400"
        : "text-slate-500 dark:text-slate-400");
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    if (submitBtn) submitBtn.setAttribute("disabled", "true");
    setStatus("Sending…", "info");

    var formData = new FormData(form);
    var payload = {
      name: String(formData.get("name") || ""),
      email: String(formData.get("email") || ""),
      subject: String(formData.get("subject") || ""),
      message: String(formData.get("message") || ""),
      company: String(formData.get("company") || ""), // honeypot
      turnstileToken: String(formData.get("cf-turnstile-response") || ""),
    };

    fetch("/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    })
      .then(function (response) {
        return response.json().then(function (body) {
          return { ok: response.ok, body: body };
        });
      })
      .then(function (result) {
        if (result.ok) {
          setStatus(
            result.body.message || "Thanks — your message was sent.",
            "success"
          );
          form.reset();
          if (window.turnstile && typeof window.turnstile.reset === "function") {
            window.turnstile.reset();
          }
        } else {
          setStatus(
            result.body.message || "Something went wrong. Please try again.",
            "error"
          );
        }
      })
      .catch(function () {
        setStatus(
          "Network error — please check your connection and try again.",
          "error"
        );
      })
      .finally(function () {
        if (submitBtn) submitBtn.removeAttribute("disabled");
      });
  });
})();
