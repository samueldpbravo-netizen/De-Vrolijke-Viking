# De Vrolijke Viking

Voorstel voor een website, gemaakt door Samuel. Nog geen officiële site: bovenaan staat een demobalk en zoekmachines worden geweigerd (`noindex`).

**Probleem:** Wat er vanavond te doen is, welke spellen er in de kast staan en hoe je een tafel krijgt, staat verspreid over sociale media, een eigen site en een Google-formulier. Pizza is er maar in kleine hoeveelheden, dus wie niet verwittigt valt soms zonder.

**Oplossing:** De site toont bovenaan wat er vanavond is. Een groep zegt met hoeveel ze zijn en hoelang ze hebben, krijgt de spellen die passen en vraagt in één bericht een tafel, het spel en het aantal pizza's. Wie te groot is als groep, krijgt een verdeling over twee tafels.

## Feiten en bronnen
| Feit | Bron |
|---|---|
| Adres, uren, telefoon, WhatsApp en mail | Eigen site van het café, december 2026 |
| Eenmanszaak Niels Viaene, BE 0645.955.959 | Eigen site |
| Gratis bordspellen, mede, Belgische bieren, pizza uit eigen keuken in beperkte voorraad | Eigen site |
| Magic draft op dinsdag 19:30, Improcessie op zondag 20:00 op 31 januari, 28 februari, 28 maart, 25 april, 30 mei en 27 juni | Eigen agenda |
| Maandelijkse quiz op zondag in ploegen van vier | Eigen site |
| Aantal spelers en speeltijd per spel | Zoals op de doos vermeld |
| Muurschildering met boom, vlecht en namen op de takken | Foto's op Instagram. De tekening op de site is nagetekend. |

## Nog na te vragen bij de zaak
- De volledige lijst van spellen in de kast.
- De datum van de volgende quiz en van de comedy op donderdag.
- Of de draft doorgaat in de kerstvakantie.
- Of reserveren via WhatsApp mag, of liever via het Google-formulier.
- Hoeveel pizza's er per avond zijn.
- Of er studenten nodig zijn, en vanaf welke leeftijd achter de toog.
- De agenda staat bovenaan in js/site.js als een gewone lijst. Afspreken wie ze bijhoudt.

## Hoe het werkt
Gewone HTML, CSS en JavaScript, geen bouwstap. Openen kan met `index.html`, online zetten kan met GitHub Pages (branch `main`, map `/`).

- `js/zaak.js`: gegevens van de zaak (openingsuren, telefoon). Hier pas je de uren aan.
- `js/site.js`: de functies van deze site. `js/basis.js`: menu, live openingsuren, berichtvenster. `js/laad.js`: laadscherm.
- `css/site.css`: de stijl van de zaak. `css/basis.css`: gedeelde bouwstenen.
- Testen op een ander moment: zet `?nu=5-10:30` achter het adres (0 is maandag, dan het uur).

Zodra de zaak akkoord is: demobalk weg, `noindex` weg, foto's van de zaak erin en de knoppen laten versturen in plaats van het voorbeeld tonen.
