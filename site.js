(function () {
  var form = document.getElementById("contact");
  if (!form) return;
  var statut = form.querySelector(".statut");
  var bouton = form.querySelector("button[type=submit]");
  // Format strict : partie locale, @, domaine avec au moins un point et une extension de 2 lettres ou plus
  var reMail = /^[A-Za-z0-9.!#$%&'*+\/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;
  // Fautes de frappe courantes dans les domaines
  var fautes = {
    "gmial.com": "gmail.com", "gmal.com": "gmail.com", "gmail.fr": "gmail.com", "gamil.com": "gmail.com",
    "gnail.com": "gmail.com", "gmail.co": "gmail.com", "gmail.con": "gmail.com",
    "hotmial.com": "hotmail.com", "hotmail.con": "hotmail.com", "hotmal.fr": "hotmail.fr",
    "yahooo.fr": "yahoo.fr", "yaho.fr": "yahoo.fr", "orage.fr": "orange.fr", "ornage.fr": "orange.fr",
    "outlok.fr": "outlook.fr", "outlook.con": "outlook.com", "wanado.fr": "wanadoo.fr", "free.fe": "free.fr"
  };

  function erreur(champ, texte) {
    var el = champ.parentNode.querySelector(".erreur");
    if (el) el.textContent = texte || "";
    champ.setAttribute("aria-invalid", texte ? "true" : "false");
    return !texte;
  }

  function verifierMail(champ) {
    var v = champ.value.trim();
    champ.value = v;
    if (!v) return erreur(champ, "Indiquez votre adresse e-mail.");
    if (v.length > 254 || !reMail.test(v) || v.indexOf("..") >= 0)
      return erreur(champ, "Cette adresse e-mail n’est pas valide (exemple : nom@domaine.fr).");
    var domaine = v.split("@")[1].toLowerCase();
    if (fautes[domaine])
      return erreur(champ, "Vouliez-vous dire " + v.split("@")[0] + "@" + fautes[domaine] + " ?");
    return erreur(champ, "");
  }

  function verifierTexte(champ, texte) {
    return erreur(champ, champ.value.trim() ? "" : texte);
  }

  var nom = form.elements.name, mail = form.elements.email, msg = form.elements.message;
  mail.addEventListener("blur", function () { if (mail.value) verifierMail(mail); });
  mail.addEventListener("input", function () { if (mail.getAttribute("aria-invalid") === "true") verifierMail(mail); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    statut.textContent = "";
    var ok = [verifierTexte(nom, "Indiquez votre nom."), verifierMail(mail),
              verifierTexte(msg, "Écrivez votre message.")];
    if (ok.indexOf(false) >= 0) {
      form.querySelector("[aria-invalid=true]").focus();
      return;
    }
    if (form.elements.botcheck.checked) return;
    bouton.disabled = true;
    statut.textContent = "Envoi en cours…";
    fetch("https://api.web3forms.com/submit", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify(Object.fromEntries(new FormData(form)))
    }).then(function (r) { return r.json(); }).then(function (data) {
      if (data.success) {
        form.reset();
        statut.textContent = "Merci, votre message a bien été envoyé. Nous vous répondrons rapidement.";
      } else {
        statut.textContent = "L’envoi a échoué. Merci de réessayer dans quelques instants.";
      }
    }).catch(function () {
      statut.textContent = "L’envoi a échoué. Vérifiez votre connexion et réessayez.";
    }).then(function () { bouton.disabled = false; });
  });
})();
