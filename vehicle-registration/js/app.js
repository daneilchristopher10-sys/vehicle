(function () {
  "use strict";

  const TOTAL_STEPS = 4;
  let currentStep = 1;

  const form = document.getElementById("regForm");
  const progressFill = document.getElementById("progressFill");
  const progressBar = document.getElementById("progressBar");
  const stepLabels = document.querySelectorAll("#stepLabels .step");
  const panels = document.querySelectorAll(".panel");
  const btnPrev = document.getElementById("btnPrev");
  const btnNext = document.getElementById("btnNext");
  const btnSubmit = document.getElementById("btnSubmit");
  const formTitle = document.querySelector(".form-title");
  const summaryBox = document.getElementById("summaryBox");
  const toast = document.getElementById("toast");
  const vinInput = document.getElementById("vin");
  const vinHint = document.getElementById("vinHint");
  const yearFoot = document.getElementById("yearFoot");

  const titles = [
    "Vehicle details",
    "Registered owner",
    "Documents & declarations",
    "Review & submit",
  ];

  if (yearFoot) {
    yearFoot.textContent = new Date().getFullYear();
  }

  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () {
      toast.classList.remove("show");
    }, 3200);
  }

  function isValidVin(vin) {
    if (!vin || vin.length !== 17) return false;
    if (/[IOQ]/i.test(vin)) return false;
    return /^[A-HJ-NPR-Z0-9]{17}$/i.test(vin);
  }

  function updateVinHint() {
    const v = (vinInput.value || "").trim().toUpperCase();
    vinInput.value = v;
    if (!v) {
      vinHint.textContent = "";
      vinHint.className = "hint";
      return;
    }
    if (isValidVin(v)) {
      vinHint.textContent = "VIN format looks valid.";
      vinHint.className = "hint ok";
    } else {
      vinHint.textContent = "Use 17 characters: letters (no I,O,Q) and digits.";
      vinHint.className = "hint err";
    }
  }

  vinInput.addEventListener("input", updateVinHint);

  function getField(id) {
    const el = document.getElementById(id);
    return el ? el.value.trim() : "";
  }

  function setError(id, bad) {
    const el = document.getElementById(id);
    if (!el) return;
    el.classList.toggle("error", bad);
  }

  function validateStep(step) {
    let ok = true;
    if (step === 1) {
      const vin = getField("vin");
      const make = getField("make");
      const model = getField("model");
      const year = getField("year");
      const color = getField("color");
      setError("vin", !isValidVin(vin));
      setError("make", !make);
      setError("model", !model);
      const y = parseInt(year, 10);
      const yearOk = !Number.isNaN(y) && y >= 1980 && y <= 2030;
      setError("year", !yearOk);
      setError("color", !color);
      ok = isValidVin(vin) && make && model && yearOk && color;
    }
    if (step === 2) {
      const first = getField("firstName");
      const last = getField("lastName");
      const email = getField("email");
      const phone = getField("phone");
      const addr = getField("address");
      const city = getField("city");
      const state = getField("state");
      const zip = getField("zip");
      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      const phoneOk = phone.replace(/\D/g, "").length >= 10;
      setError("firstName", !first);
      setError("lastName", !last);
      setError("email", !emailOk);
      setError("phone", !phoneOk);
      setError("address", !addr);
      setError("city", !city);
      setError("state", !state);
      setError("zip", !zip);
      ok = first && last && emailOk && phoneOk && addr && city && state && zip;
    }
    if (step === 3) {
      const ins = getField("insurance");
      const title = getField("titleDoc");
      const dec = document.getElementById("declaration").checked;
      const terms = document.getElementById("terms").checked;
      setError("insurance", !ins);
      setError("titleDoc", !title);
      ok = ins && title && dec && terms;
    }
    if (step === 4) {
      const sig = getField("signature");
      const fullName = (getField("firstName") + " " + getField("lastName")).trim().toLowerCase();
      const sigOk = sig.length >= 3 && sig.toLowerCase() === fullName;
      setError("signature", !sigOk);
      ok = sigOk;
    }
    return ok;
  }

  function buildSummary() {
    const rows = [
      ["VIN", getField("vin")],
      ["Vehicle", getField("year") + " " + getField("make") + " " + getField("model")],
      ["Color", getField("color")],
      ["Plate", getField("plate") || "—"],
      ["Owner", getField("firstName") + " " + getField("lastName")],
      ["Email", getField("email")],
      ["Phone", getField("phone")],
      ["Address", getField("address") + ", " + getField("city") + ", " + getField("state") + " " + getField("zip")],
      ["Insurance", getField("insurance")],
      ["Title ref.", getField("titleDoc")],
    ];
    let html = "<dl>";
    rows.forEach(function (r) {
      html += "<dt>" + escapeHtml(r[0]) + "</dt><dd>" + escapeHtml(r[1]) + "</dd>";
    });
    html += "</dl>";
    summaryBox.innerHTML = html;
  }

  function escapeHtml(s) {
    const div = document.createElement("div");
    div.textContent = s;
    return div.innerHTML;
  }

  function updateUI() {
    const pct = (currentStep / TOTAL_STEPS) * 100;
    progressFill.style.width = pct + "%";
    progressBar.setAttribute("aria-valuenow", String(currentStep));

    stepLabels.forEach(function (li) {
      const n = parseInt(li.getAttribute("data-step"), 10);
      li.classList.remove("active", "done");
      if (n < currentStep) li.classList.add("done");
      if (n === currentStep) li.classList.add("active");
    });

    panels.forEach(function (p) {
      const n = parseInt(p.getAttribute("data-panel"), 10);
      p.classList.toggle("active", n === currentStep);
    });

    formTitle.textContent = titles[currentStep - 1] || "";
    btnPrev.disabled = currentStep === 1;
    btnNext.classList.toggle("hidden", currentStep === TOTAL_STEPS);
    btnSubmit.classList.toggle("hidden", currentStep !== TOTAL_STEPS);

    if (currentStep === 4) {
      buildSummary();
    }
  }

  btnNext.addEventListener("click", function () {
    if (!validateStep(currentStep)) {
      showToast("Please fix the highlighted fields.");
      return;
    }
    if (currentStep < TOTAL_STEPS) {
      currentStep += 1;
      updateUI();
    }
  });

  btnPrev.addEventListener("click", function () {
    if (currentStep > 1) {
      currentStep -= 1;
      updateUI();
    }
  });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!validateStep(4)) {
      showToast("Signature must match your full name.");
      return;
    }
    showToast("Registration submitted successfully (demo — no server).");
    try {
      localStorage.setItem(
        "dvreg_last_submit",
        JSON.stringify({
          at: new Date().toISOString(),
          vin: getField("vin"),
        })
      );
    } catch (err) {
      /* ignore */
    }
  });

  updateUI();
})();
