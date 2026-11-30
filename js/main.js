(function () {
  "use strict";

  document.getElementById("year").textContent = String(new Date().getFullYear());

  // Header shadow after scroll
  var header = document.getElementById("header");
  var onScroll = function () {
    header.classList.toggle("is-scrolled", window.scrollY > 8);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveal on scroll
  var revealItems = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15 });
    revealItems.forEach(function (el) { observer.observe(el); });
  } else {
    revealItems.forEach(function (el) { el.classList.add("is-visible"); });
  }

  // Booking form
  var form = document.getElementById("booking-form");
  var success = document.getElementById("form-success");
  var status = document.getElementById("form-status");
  var submitBtn = form.querySelector('button[type="submit"]');
  var dateInput = document.getElementById("date");
  var phoneInput = document.getElementById("phone");

  var pad = function (n) { return String(n).padStart(2, "0"); };
  var today = new Date();
  var minDate = today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate());
  dateInput.min = minDate;

  var clearErrors = function () {
    form.querySelectorAll(".field.is-invalid").forEach(function (field) {
      field.classList.remove("is-invalid");
    });
    form.querySelectorAll(".field__error").forEach(function (el) {
      el.textContent = "";
    });
    document.getElementById("consent-error").textContent = "";
    status.textContent = "";
    status.className = "form__status";
  };

  var showErrors = function (errors) {
    var firstField = null;
    Object.keys(errors).forEach(function (name) {
      var input = form.elements[name];
      if (!input) return;
      var errorEl = document.getElementById(name + "-error");
      if (errorEl) errorEl.textContent = errors[name];
      var field = input.closest(".field");
      if (field) field.classList.add("is-invalid");
      if (!firstField) firstField = input;
    });
    if (firstField) firstField.focus();
    status.textContent = "Проверьте поля формы и отправьте ещё раз.";
    status.className = "form__status is-error";
  };

  form.addEventListener("input", function (event) {
    var field = event.target.closest(".field");
    if (field) field.classList.remove("is-invalid");
    var errorEl = document.getElementById(event.target.name + "-error");
    if (errorEl) errorEl.textContent = "";
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    clearErrors();

    var data = {
      name: form.elements.name.value,
      phone: form.elements.phone.value,
      date: form.elements.date.value,
      time: form.elements.time.value,
      zone: form.elements.zone.value,
      comment: form.elements.comment.value,
      consent: form.elements.consent.checked,
      website: form.elements.website.value
    };

    submitBtn.disabled = true;
    status.textContent = "Отправляем…";
    status.className = "form__status";

    fetch("/api/book", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data)
    })
      .then(function (response) {
        return response.json().then(function (body) {
          return { ok: response.ok, body: body };
        });
      })
      .then(function (result) {
        if (result.ok && result.body.ok) {
          form.hidden = true;
          success.hidden = false;
          success.querySelector("h3").focus();
          form.reset();
          return;
        }
        if (result.body.errors) {
          showErrors(result.body.errors);
        } else {
          status.textContent = result.body.error || "Не удалось отправить заявку. Попробуйте ещё раз.";
          status.className = "form__status is-error";
        }
      })
      .catch(function () {
        status.textContent = "Не удалось отправить. Проверьте соединение и попробуйте ещё раз.";
        status.className = "form__status is-error";
      })
      .finally(function () {
        submitBtn.disabled = false;
      });
  });

  document.getElementById("form-again").addEventListener("click", function () {
    success.hidden = true;
    form.hidden = false;
    clearErrors();
    form.elements.name.focus();
  });

  // Make the success heading focusable for screen readers
  success.querySelector("h3").setAttribute("tabindex", "-1");

  // Phone input: keep digits and common separators only
  phoneInput.addEventListener("input", function () {
    var cleaned = phoneInput.value.replace(/[^\d+()\s-]/g, "");
    if (cleaned !== phoneInput.value) phoneInput.value = cleaned;
  });
})();
