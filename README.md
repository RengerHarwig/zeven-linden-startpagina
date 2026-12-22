# Zeven Linden Startpagina

Moderne leerlingenstartpagina voor alle online apps en PWA's van het Zeven Linden College.

> **Live startpagina (voor Google Admin Console / Chromebooks):**
> [https://rengerharwig.github.io/zeven-linden-startpagina/](https://rengerharwig.github.io/zeven-linden-startpagina/)

## Onderhoud via GitHub

Alle links en logo's staan gescheiden van de code in twee plekken:

- **`public/links.txt`** — plat tekstbestand met alle categorieën en links.
- **`public/logos/`** — map met alle app-logo's (`.svg`, `.png` of `.webp`).

### Formaat van `public/links.txt`

```txt
[School & Rooster]
Somtoday | https://somtoday.nl | somtoday.png | Rooster, cijfers en huiswerk
Zermelo | https://zlc.zportal.nl/ | zermelo.png | Dagrooster en roosterwijzigingen
```

- Gebruik `[Categorienaam]` op een eigen regel om apps te groeperen, of `[Hoofdcategorie / Subcategorie]` (bijv. `[Tools / Coderen]`) voor subcategorieën met eigen subfilters.
- Gebruik per app het formaat: `Naam | URL | bestandsnaam-logo | Korte omschrijving`.
- Regels die beginnen met `#` zijn commentaar en worden genegeerd.
- Als een logo ontbreekt, toont de pagina automatisch een net monogram-icoon.

## Beheer in Google AI Studio & losse HTML-export

De knop **Beheer** is uitsluitend zichtbaar in Google AI Studio (ontwikkelomgeving) en verdwijnt automatisch zodra de app wordt gebouwd of gepubliceerd naar GitHub Pages of een eigen webserver (de beheer-UI wordt dan niet meegeleverd in de productiebundel).

Via **Beheer** kun je:
1. Een eigen `links.txt` en lokale logo-bestanden uploaden om direct te testen.
2. Nieuwe apps toevoegen of tekst direct aanpassen met foutcontrole.
3. Het bijgewerkte `links.txt` downloaden voor GitHub, of een **losse HTML-pagina** (`index.html`) exporteren die zonder build-stap naast `links.txt` en `logos/` op elke webserver of GitHub Pages draait.

### Ondersteunde functies in de losse HTML-export
- **Wel ondersteund:** dynamisch laden van `./links.txt` (met ingebouwde terugvalkopie), logo's uit `./logos/` én `https://`-logo-URL's (met monogram-fallback), zoeken (inclusief `/`-sneltoets), categoriefilters, automatische lichte/donkere weergave (`prefers-color-scheme`) en dezelfde URL- en invoervalidatie als de hoofdapplicatie.
- **Alleen in de volledige React/Vite-versie:** het beheerpaneel voor live uploaden/bewerken, persoonlijke favorieten (`localStorage`) en de handmatige themaschakelaar.
