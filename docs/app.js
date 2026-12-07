const meta = document.querySelector("#meta");
const results = document.querySelector("#results");

const month = new URLSearchParams(location.search).get("miesiac");
const archive = /^\d{4}-(0[1-9]|1[0-2])$/.test(month ?? "");

fetch(archive ? `raporty/${month}.json` : "report.json", { cache: "no-store" })
  .then((response) => {
    if (!response.ok) throw new Error("Brak raportu");
    return response.json();
  })
  .then((report) => {
    const updated = new Date(report.updatedAt).toLocaleString("pl-PL", {
      dateStyle: "medium",
      timeStyle: "short",
      timeZone: "Europe/Warsaw",
    });
    const deadline = report.commentsThrough ? ` Komentarze do ${report.commentsThrough} włącznie.` : "";
    meta.textContent = `${archive ? "Raport końcowy. " : ""}Okres: ${report.period}.${deadline} Ostatnie odświeżenie: ${updated}.`;
    results.replaceChildren(...report.results.map((result) => {
      const row = document.createElement("tr");
      row.insertCell().textContent = result.username;
      row.insertCell().textContent = result.weekdays.join(", ");
      row.insertCell().textContent = result.eligible
        ? `${result.commented}/${result.eligible} (${result.percentage.toFixed(1)}%)`
        : "0/0";
      const status = document.createElement("strong");
      status.className = result.passed ? "pass" : "fail";
      status.textContent = result.eligible ? (result.passed ? "TAK" : "NIE") : "Brak tekstów";
      row.insertCell().append(status);
      return row;
    }));
  })
  .catch(() => {
    meta.textContent = "Raport nie jest jeszcze dostępny. Spróbuj ponownie za chwilę.";
  });
