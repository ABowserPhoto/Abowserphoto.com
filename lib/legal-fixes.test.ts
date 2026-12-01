import assert from "node:assert/strict";
import test from "node:test";
import { getDictionarySync } from "./i18n/getDictionary";
import { getLocalizedCategory } from "./i18n/localizeContent";
import { getLegalDocument } from "./legalContent";

const STREIT =
  "Die Aaron Bowser Photography UG (haftungsbeschränkt) ist nicht bereit, an Streitbeilegungsverfahren vor einer Verbraucherschlichtungsstelle teilzunehmen.";
const GA4_DE =
  "Ereignisdaten werden nach 2 Monaten gelöscht. Nutzerbezogene Daten werden nach 14 Monaten gelöscht; diese Frist beginnt bei erneuter Aktivität des Nutzers neu.";
const GA4_EN =
  "Event data is deleted after 2 months. User-level data is deleted after 14 months; this period restarts when the user is active again.";
const REPRINT_DE =
  "Nach Abschluss des Auftrags bewahren wir die Aufnahmen auf, damit wir Ihnen auf Wunsch später Nachbestellungen und Abzüge liefern können.";

test("the legal notice states the dispute sentence and keeps the published address", () => {
  const de = getLegalDocument("/impressum", "de");
  const en = getLegalDocument("/impressum", "en");
  const deText = JSON.stringify(de);
  const enText = JSON.stringify(en);
  assert.equal(deText.includes(STREIT), true);
  assert.equal(
    enText.includes(
      "is not willing to take part in dispute-resolution proceedings before a consumer conciliation body."
    ),
    true
  );
  assert.equal(deText.includes("Eckeseyer Str. 133"), true);
  assert.equal(deText.includes("W-IdNr"), false);
  assert.equal(deText.includes("Steuernummer"), false);
  assert.equal("draftNote" in de, false);
  assert.equal(deText.includes("Entwurf"), false);
  assert.equal(enText.includes("Draft"), false);
});

test("the privacy and cookie pages name the processors and the GA4 periods", () => {
  for (const locale of ["de", "en"] as const) {
    const privacy = JSON.stringify(getLegalDocument("/datenschutz", locale));
    const cookies = JSON.stringify(getLegalDocument("/cookie-richtlinie", locale));
    assert.equal(privacy.includes("nicht hinterlegt"), false);
    assert.equal(privacy.includes("nicht festgelegt"), false);
    assert.equal(privacy.includes("Vercel"), true);
    assert.equal(privacy.includes("eu-west-1"), true);
    assert.equal(privacy.includes("Cloudflare"), true);
    assert.equal(privacy.includes("Google Workspace"), true);
    assert.equal(privacy.includes("Google Drive"), true);
    assert.equal(privacy.includes("e-passtransfer GmbH"), true);
    assert.equal(privacy.includes("WhatsApp"), true);
    assert.equal(privacy.includes("Google Maps"), true);
    assert.equal(privacy.includes("internen Server") || privacy.includes("own internal server"), true);
    assert.equal(privacy.includes("Art. 6 Abs. 1 lit. f") || privacy.includes("Article 6 (1) (f)"), true);
    assert.equal(privacy.includes("Art. 6 Abs. 1 lit. a") || privacy.includes("Article 6 (1) (a)"), true);
    assert.equal(privacy.includes("ohne Konto"), false);
    assert.equal(privacy.includes("without an account"), false);
    assert.equal(cookies.includes(locale === "de" ? "Cookie-Auswahl (lokaler Speicher)" : "Cookie choice (local storage)"), true);
    assert.equal(privacy.includes(locale === "de" ? GA4_DE : GA4_EN), true);
    assert.equal(cookies.includes(locale === "de" ? GA4_DE : GA4_EN), true);
  }
  const german = JSON.stringify(getLegalDocument("/datenschutz", "de"));
  assert.equal(german.includes(REPRINT_DE), true);
});

test("staged pictures carry the required label and the cookie buttons stay German", () => {
  const german = getLocalizedCategory("real-estate", "de");
  const english = getLocalizedCategory("real-estate", "en");
  const stagedDe = german.services.find((service) => service.title === "Digitales Homestaging");
  const stagedEn = english.services.find((service) => service.title === "Digital Room Staging");
  assert.ok(stagedDe);
  assert.ok(stagedEn);
  assert.equal(stagedDe.badge, "Virtuell eingerichtet");
  assert.equal(stagedEn.badge, "Virtuell eingerichtet");
  assert.equal(stagedDe.description.includes("Wände, Fenster, Ausblicke oder Mängel"), true);
  assert.equal(stagedEn.description.includes("walls, windows, views, and defects"), true);
  assert.equal(german.services.some((service) => service.title === "Premium Home Paket"), true);
  assert.equal(english.services.some((service) => service.title === "Premium Home package"), true);

  const de = getDictionarySync("de").footer.cookieBanner;
  const en = getDictionarySync("en").footer.cookieBanner;
  assert.equal(de.accept, "Alle akzeptieren");
  assert.equal(de.essential, "Nur essenzielle");
  assert.equal(en.accept, "Alle akzeptieren");
  assert.equal(en.essential, "Nur essenzielle");
  assert.equal(de.body.includes("Alle akzeptieren"), true);
  assert.equal(en.cookiePolicy, "Cookie policy");
});
