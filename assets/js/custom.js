/**
 * LD11 - JavaScript form (contact.html)
 * All LD11 JavaScript changes live in this file.
 */
(function () {
  "use strict";

  const form = document.getElementById("ld11Form");
  if (!form) {
    return;
  }

  const submitButton = document.getElementById("ld11Submit");
  const resetButton = document.getElementById("ld11Reset");
  const resultPanel = document.getElementById("ld11Result");
  const ratingsError = document.getElementById("ratingsError");

  const namePattern = /^[A-Za-zĄČĘĖĮŠŲŪŽąčęėįšųūž]+$/;
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  const fields = [
    {
      key: "firstName",
      input: document.getElementById("firstName"),
      error: document.getElementById("firstNameError"),
      validate: function (value) {
        if (!value) {
          return "Įveskite vardą.";
        }
        if (!namePattern.test(value)) {
          return "Vardą gali sudaryti tik raidės.";
        }
        return "";
      }
    },
    {
      key: "lastName",
      input: document.getElementById("lastName"),
      error: document.getElementById("lastNameError"),
      validate: function (value) {
        if (!value) {
          return "Įveskite pavardę.";
        }
        if (!namePattern.test(value)) {
          return "Pavardę gali sudaryti tik raidės.";
        }
        return "";
      }
    },
    {
      key: "email",
      input: document.getElementById("email"),
      error: document.getElementById("emailError"),
      validate: function (value) {
        if (!value) {
          return "Įveskite el. pašto adresą.";
        }
        if (!emailPattern.test(value)) {
          return "Įveskite tinkamą el. pašto adresą (pvz., vardas@mail.lt).";
        }
        return "";
      }
    },
    {
      key: "phone",
      input: document.getElementById("phone"),
      error: document.getElementById("phoneError"),
      validate: function () {
        if (!getPhoneDigits()) {
          return "Įveskite telefono numerį.";
        }
        if (!isPhoneComplete()) {
          return "Telefono numeris turi būti formatu +370 6xx xxxxx.";
        }
        return "";
      }
    },
    {
      key: "address",
      input: document.getElementById("address"),
      error: document.getElementById("addressError"),
      validate: function (value) {
        if (!value) {
          return "Įveskite adresą.";
        }
        return "";
      }
    }
  ];

  const ratingInputs = Array.prototype.slice.call(
    form.querySelectorAll('input[type="range"][name^="rating"]')
  );

  /**
   * Strip formatting and country/leading zero prefixes, keep max 8 digits.
   */
  function getPhoneDigits() {
    const phone = document.getElementById("phone");
    let digits = phone.value.replace(/\D/g, "");

    if (digits.indexOf("370") === 0) {
      digits = digits.slice(3);
    } else if (digits.length > 8 && (digits.charAt(0) === "8" || digits.charAt(0) === "0")) {
      digits = digits.slice(1);
    }

    return digits.slice(0, 8);
  }

  /**
   * Format 8 local digits as +370 6xx xxxxx.
   */
  function formatPhone(digits) {
    if (!digits) {
      return "";
    }
    if (digits.length <= 3) {
      return "+370 " + digits;
    }
    return "+370 " + digits.slice(0, 3) + " " + digits.slice(3);
  }

  function isPhoneComplete() {
    const digits = getPhoneDigits();
    return digits.length === 8 && digits.charAt(0) === "6";
  }

  function isRatingValid(input) {
    const value = Number(input.value);
    return Number.isInteger(value) && value >= 1 && value <= 10;
  }

  function areRatingsValid() {
    return ratingInputs.every(isRatingValid);
  }

  function getFieldError(field) {
    if (!field.input) {
      return "";
    }
    return field.validate(field.input.value.trim());
  }

  function displayFieldError(field, show) {
    if (!field.input || !field.error) {
      return;
    }

    const message = getFieldError(field);
    const hasValue = field.input.value.trim() !== "";

    field.error.textContent = show ? message : "";
    field.input.classList.toggle("is-invalid", show && message !== "");
    field.input.classList.toggle("is-valid", show && message === "" && hasValue);
    field.input.setAttribute("aria-invalid", show && message !== "" ? "true" : "false");
  }

  function isFormValid() {
    return fields.every(function (field) {
      return getFieldError(field) === "";
    }) && areRatingsValid();
  }

  function updateSubmitState() {
    submitButton.disabled = !isFormValid();
  }

  function updateRatingOutput(input) {
    const output = document.getElementById(input.id + "Value");
    if (output) {
      output.textContent = input.value;
    }

    const min = Number(input.min) || 0;
    const max = Number(input.max) || 10;
    const progress = ((Number(input.value) - min) / (max - min)) * 100;
    input.style.setProperty("--range-progress", progress + "%");
    input.classList.toggle("is-invalid", !isRatingValid(input));
  }

  function showRatingsError() {
    const invalid = !areRatingsValid();
    ratingsError.textContent = invalid ? "Visi vertinimai turi būti nuo 1 iki 10." : "";
  }

  function collectFormData() {
    const ratings = ratingInputs.map(function (input) {
      return Number(input.value);
    });
    const average = ratings.reduce(function (sum, value) {
      return sum + value;
    }, 0) / ratings.length;

    return {
      firstName: fields[0].input.value.trim(),
      lastName: fields[1].input.value.trim(),
      email: fields[2].input.value.trim(),
      phone: fields[3].input.value.trim(),
      address: fields[4].input.value.trim(),
      rating1: ratings[0],
      rating2: ratings[1],
      rating3: ratings[2],
      average: Number(average.toFixed(2))
    };
  }

  function setResultText(id, value) {
    const element = document.getElementById(id);
    if (element) {
      element.textContent = value;
    }
  }

  function showResult(data) {
    setResultText("resultFirstName", data.firstName);
    setResultText("resultLastName", data.lastName);
    setResultText("resultEmail", data.email);
    setResultText("resultPhone", data.phone);
    setResultText("resultAddress", data.address);
    setResultText("resultRating1", data.rating1);
    setResultText("resultRating2", data.rating2);
    setResultText("resultRating3", data.rating3);
    setResultText("resultAverage", data.firstName + " " + data.lastName + ": " + data.average.toFixed(2));

    resultPanel.hidden = false;
  }

  function clearResult() {
    resultPanel.hidden = true;
    [
      "resultFirstName",
      "resultLastName",
      "resultEmail",
      "resultPhone",
      "resultAddress",
      "resultRating1",
      "resultRating2",
      "resultRating3",
      "resultAverage"
    ].forEach(function (id) {
      setResultText(id, "");
    });
  }

  /**
   * Live validation for the text fields.
   */
  fields.forEach(function (field) {
    if (!field.input) {
      return;
    }

    field.input.addEventListener("input", function () {
      if (field.key === "phone") {
        field.input.value = formatPhone(getPhoneDigits());
      }
      displayFieldError(field, true);
      updateSubmitState();
    });

    field.input.addEventListener("blur", function () {
      displayFieldError(field, true);
      updateSubmitState();
    });
  });

  ratingInputs.forEach(function (input) {
    updateRatingOutput(input);

    input.addEventListener("input", function () {
      updateRatingOutput(input);
      showRatingsError();
      updateSubmitState();
    });
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    fields.forEach(function (field) {
      displayFieldError(field, true);
    });
    showRatingsError();
    updateSubmitState();

    if (!isFormValid()) {
      return;
    }

    const data = collectFormData();
    console.log(data);
    showResult(data);
  });

  resetButton.addEventListener("click", function () {
    form.reset();

    fields.forEach(function (field) {
      displayFieldError(field, false);
    });

    ratingInputs.forEach(function (input) {
      updateRatingOutput(input);
    });

    ratingsError.textContent = "";
    clearResult();
    updateSubmitState();
    fields[0].input.focus();
  });

  updateSubmitState();
})();
