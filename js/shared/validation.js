/**
 * Shared form validation helpers.
 */
(function (global) {
  "use strict";

  function isEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(value || "").trim());
  }

  function required(value, label) {
    if (value === undefined || value === null || String(value).trim() === "") {
      return (label || "This field") + " is required.";
    }
    return "";
  }

  function minLength(value, min, label) {
    if (String(value || "").length < min) {
      return (label || "This field") + " must be at least " + min + " characters.";
    }
    return "";
  }

  function isPositiveNumber(value, label) {
    var number = Number(value);
    if (value === "" || value === null || value === undefined || Number.isNaN(number) || number < 0) {
      return (label || "Value") + " must be a valid non-negative number.";
    }
    return "";
  }

  function passwordsMatch(password, confirm) {
    if (password !== confirm) return "Passwords do not match.";
    return "";
  }

  function showFieldError(input, message) {
    if (!input) return;
    clearFieldError(input);
    input.classList.add("is-invalid");
    input.setAttribute("aria-invalid", "true");

    var error = document.createElement("p");
    error.className = "field-error";
    error.textContent = message;
    input.insertAdjacentElement("afterend", error);
  }

  function clearFieldError(input) {
    if (!input) return;
    input.classList.remove("is-invalid");
    input.removeAttribute("aria-invalid");
    var next = input.nextElementSibling;
    if (next && next.classList.contains("field-error")) {
      next.remove();
    }
  }

  function clearFormErrors(form) {
    if (!form) return;
    form.querySelectorAll(".is-invalid").forEach(function (el) {
      el.classList.remove("is-invalid");
      el.removeAttribute("aria-invalid");
    });
    form.querySelectorAll(".field-error").forEach(function (el) {
      el.remove();
    });
  }

  function setFormMessage(container, message, type) {
    if (!container) return;
    container.hidden = !message;
    container.textContent = message || "";
    container.className = "form-message" + (type ? " form-message--" + type : "");
  }

  global.BetLinkValidation = {
    isEmail: isEmail,
    required: required,
    minLength: minLength,
    isPositiveNumber: isPositiveNumber,
    passwordsMatch: passwordsMatch,
    showFieldError: showFieldError,
    clearFieldError: clearFieldError,
    clearFormErrors: clearFormErrors,
    setFormMessage: setFormMessage
  };
})(window);
