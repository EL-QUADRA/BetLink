(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    bindPasswordToggle();
    bindLogin();
    bindRegister();
    bindForgot();
  });

  function bindPasswordToggle() {
    var toggle = document.getElementById("toggle-password");
    var password = document.getElementById("password");
    if (!toggle || !password) return;
    toggle.addEventListener("click", function () {
      var show = password.type === "password";
      password.type = show ? "text" : "password";
      toggle.textContent = show ? "Hide" : "Show";
    });
  }

  function bindLogin() {
    var form = document.getElementById("login-form");
    if (!form) return;
    var messageBox = document.getElementById("login-message");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      BetLinkValidation.clearFormErrors(form);

      var emailInput = form.elements.namedItem("email");
      var passwordInput = form.elements.namedItem("password");
      var email = emailInput.value.trim();
      var password = passwordInput.value;
      var valid = true;

      if (!email) {
        BetLinkValidation.showFieldError(emailInput, "Email is required.");
        valid = false;
      } else if (!BetLinkValidation.isEmail(email)) {
        BetLinkValidation.showFieldError(emailInput, "Enter a valid email address.");
        valid = false;
      }

      if (!password) {
        BetLinkValidation.showFieldError(passwordInput, "Password is required.");
        valid = false;
      }

      if (!valid) {
        BetLinkValidation.setFormMessage(messageBox, "Please complete the form.", "error");
        return;
      }

      BetLinkValidation.setFormMessage(messageBox, "Signing in…", "info");
      BetLinkAuth.login(email, password).then(function (result) {
        BetLinkValidation.setFormMessage(
          messageBox,
          result.message,
          result.ok ? "success" : "error"
        );
        if (result.ok) {
          window.setTimeout(function () {
            window.location.href = "../index.html";
          }, 500);
        }
      });
    });
  }

  function bindRegister() {
    var form = document.getElementById("register-form");
    if (!form) return;
    var messageBox = document.getElementById("register-message");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      BetLinkValidation.clearFormErrors(form);

      var nameInput = form.elements.namedItem("name");
      var emailInput = form.elements.namedItem("email");
      var phoneInput = form.elements.namedItem("phone");
      var passwordInput = form.elements.namedItem("password");
      var confirmInput = form.elements.namedItem("confirm-password");
      var name = nameInput.value.trim();
      var email = emailInput.value.trim();
      var phone = phoneInput.value.trim();
      var password = passwordInput.value;
      var confirm = confirmInput.value;
      var valid = true;

      var nameError = BetLinkValidation.required(name, "Full name");
      if (nameError) {
        BetLinkValidation.showFieldError(nameInput, nameError);
        valid = false;
      }

      if (!email) {
        BetLinkValidation.showFieldError(emailInput, "Email is required.");
        valid = false;
      } else if (!BetLinkValidation.isEmail(email)) {
        BetLinkValidation.showFieldError(emailInput, "Enter a valid email address.");
        valid = false;
      }

      var passwordError = BetLinkValidation.minLength(password, 6, "Password");
      if (passwordError) {
        BetLinkValidation.showFieldError(passwordInput, passwordError);
        valid = false;
      }

      var matchError = BetLinkValidation.passwordsMatch(password, confirm);
      if (matchError) {
        BetLinkValidation.showFieldError(confirmInput, matchError);
        valid = false;
      }

      if (!valid) {
        BetLinkValidation.setFormMessage(messageBox, "Please fix the highlighted fields.", "error");
        return;
      }

      BetLinkValidation.setFormMessage(messageBox, "Creating account…", "info");
      BetLinkAuth.register({
        name: name,
        email: email,
        phone: phone,
        password: password
      }).then(function (result) {
        BetLinkValidation.setFormMessage(
          messageBox,
          result.message,
          result.ok ? "success" : "error"
        );
        if (result.ok) {
          window.setTimeout(function () {
            window.location.href = "../index.html";
          }, 700);
        }
      });
    });
  }

  function bindForgot() {
    var form = document.getElementById("forgot-form");
    if (!form) return;
    var messageBox = document.getElementById("forgot-message");

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      BetLinkValidation.clearFormErrors(form);
      var emailInput = form.elements.namedItem("email");
      var email = emailInput.value.trim();

      if (!email) {
        BetLinkValidation.showFieldError(emailInput, "Email is required.");
        BetLinkValidation.setFormMessage(messageBox, "Please enter your email.", "error");
        return;
      }
      if (!BetLinkValidation.isEmail(email)) {
        BetLinkValidation.showFieldError(emailInput, "Enter a valid email address.");
        BetLinkValidation.setFormMessage(messageBox, "Please enter a valid email.", "error");
        return;
      }

      BetLinkValidation.setFormMessage(
        messageBox,
        "Password reset by email is not available yet. Contact a BetLink administrator for help recovering your account.",
        "info"
      );
      form.reset();
    });
  }
})();
