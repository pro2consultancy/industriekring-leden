// Kleine hulpfuncties voor alle pagina's.
window.ik = (() => {
  const TZ = "Europe/Amsterdam";
  const fmt = (o) => new Intl.DateTimeFormat("nl-NL", { timeZone: TZ, ...o });
  return {
    esc(s) {
      return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
    },
    datumLang: (iso) => fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date(iso)),
    tijd: (iso) => fmt({ hour: "2-digit", minute: "2-digit" }).format(new Date(iso)),
    dag: (iso) => fmt({ day: "numeric" }).format(new Date(iso)),
    maand: (iso) => fmt({ month: "short" }).format(new Date(iso)).replace(".", ""),
    el(tag, attrs = {}, ...kinderen) {
      const e = document.createElement(tag);
      for (const [k, v] of Object.entries(attrs)) {
        if (v === false || v === null || v === undefined) continue;
        if (k === "class") e.className = v;
        else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
        else if (k === "text") e.textContent = v;
        else e.setAttribute(k, v === true ? "" : v);
      }
      for (const k of kinderen.flat()) if (k !== null && k !== undefined && k !== false) e.append(k instanceof Node ? k : document.createTextNode(String(k)));
      return e;
    },
    initialen(naam) {
      return String(naam ?? "").trim().split(/\s+/).filter((w) => /^[A-Za-zÀ-ÿ0-9]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("") || "?";
    },
    // De kaart zoals op de pagina Onze leden. d = { naam, branche, kort, foto (url), pas ('passend'|'vullend') }
    lidkaart(d) {
      const { el } = window.ik;
      const beeld = el("div", { class: `beeld${d.foto ? ` foto${d.pas === "vullend" ? "" : " passend"}` : ""}` },
        el("span", { class: "mono", "aria-hidden": "true", text: window.ik.initialen(d.naam) }),
        d.branche ? el("span", { class: "branche", text: d.branche }) : null);
      if (d.foto) beeld.style.backgroundImage = `url(${JSON.stringify(String(d.foto))})`;
      return el("article", { class: "lidkaart" }, beeld,
        el("div", { class: "tekst" }, el("h3", { text: d.naam || "Bedrijfsnaam" }),
          el("p", { text: d.kort || "Hier komt je korte tekst." }), el("span", { class: "meer", text: "Lees verder" })));
    },
    // Kader "Mis niets van de kring" (zelfde teksten als in de mails). Elk blok alleen als de link er is.
    missNiets({ whatsapp, agenda } = {}) {
      const { el } = window.ik;
      const ICOON = {
        telefoon: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#11418E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10.5 18h3" stroke="#E87500"/></svg>',
        agenda: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="#11418E" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/><path d="M8 14h3" stroke="#E87500"/></svg>',
      };
      const blokken = [
        whatsapp && ["telefoon", "Herinneringen op je telefoon", "Alleen het bestuur plaatst berichten. Niemand ziet je nummer.", "Meedoen op WhatsApp", whatsapp],
        agenda && ["agenda", "Alle bijeenkomsten in je agenda", "Zet de jaarplanning in één keer in je agenda. Wijzigt er iets, dan past je agenda zich aan.", "Jaarplanning toevoegen", agenda],
      ].filter(Boolean);
      if (!blokken.length) return null;
      return el("section", { class: "missniets", "aria-label": "Mis niets van de kring" }, el("h3", { text: "Mis niets van de kring" }),
        blokken.map(([icoon, titel, zin, knop, link]) => {
          const pic = el("span"); pic.innerHTML = ICOON[icoon];
          return el("div", { class: "mn-blok" }, pic, el("div", {}, el("strong", { text: titel }), el("p", { text: zin }),
            el("a", { class: "mn-knop", href: link, rel: "noopener", target: icoon === "telefoon" ? "_blank" : null, text: knop })));
        }));
    },
    async functie(naam, { method = "GET", query = "", body, token } = {}) {
      const headers = { "content-type": "application/json" };
      if (token) headers.authorization = `Bearer ${token}`;
      const r = await fetch(`${window.IKTA.functies}/${naam}${query}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
      let data = {};
      try { data = await r.json(); } catch { /* geen json */ }
      if (!r.ok || data.ok === false) throw Object.assign(new Error(data.fout || "Er ging iets mis. Probeer het later opnieuw."), { status: r.status, data });
      return data;
    },
  };
})();
