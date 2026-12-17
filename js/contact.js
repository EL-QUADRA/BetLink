(function () {
  "use strict";

  document.addEventListener("DOMContentLoaded", function () {
    var form = document.getElementById("contact-form");
    var messageBox = document.getElementById("contact-message");
    if (!form) return;

    form.addEventListener("submit", function (event) {
      event.preventDefault();
      BetLinkValidation.clearFormErrors(form);

      var nameInput = form.elements.namedItem("name");
      var emailInput = form.elements.namedItem("email");
      var subjectInput = form.elements.namedItem("subject");
      var messageInput = form.elements.namedItem("message");
      var name = nameInput.value.trim();
      var email = emailInput.value.trim();
      var subject = subjectInput.value.trim();
      var message = messageInput.value.trim();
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
        BetLinkValidation.showFieldError(emailInput, "Please enter a valid email address.");
        valid = false;
      }

      var subjectError = BetLinkValidation.required(subject, "Subject");
      if (subjectError) {
        BetLinkValidation.showFieldError(subjectInput, subjectError);
        valid = false;
      }

      var messageError = BetLinkValidation.required(message, "Message");
      if (messageError) {
        BetLinkValidation.showFieldError(messageInput, messageError);
        valid = false;
      }

      if (!valid) {
        BetLinkValidation.setFormMessage(
          messageBox,
          "Please fix the highlighted fields.",
          "error"
        );
        return;
      }

      BetLinkValidation.setFormMessage(messageBox, "Sending…", "info");
      BetLinkApi.post("/api/contact", {
        name: name,
        email: email,
        subject: subject,
        message: message
      })
        .then(function (result) {
          form.reset();
          BetLinkValidation.setFormMessage(
            messageBox,
            result.message ||
              "Thanks — your message was received. Our team will review it soon.",
            "success"
          );
        })
        .catch(function (error) {
          BetLinkValidation.setFormMessage(
            messageBox,
            error.message || "Could not save your message.",
            "error"
          );
        });
    });
  });
})();
