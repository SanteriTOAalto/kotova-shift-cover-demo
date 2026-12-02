# Kotova shift cover demo

> English: see [README.en.md](README.en.md).

Pieni paikallinen demo siivousvuorojen sijaisten löytämiseen. Kun siivooja ilmoittautuu poissaolevaksi, sovellus nostaa hänen vuoronsa kattamattomiksi ja ehdottaa jokaiselle sopivimmat sijaiset perusteluineen. Jos sopivaa sijaista ei ole, se kertoo sen selvästi.

Kaikki data on kuvitteellista: kahdeksan siivoajaa (`Siivoaja1`–`Siivoaja8`) ja 15 ostoskeskuskohdetta Helsingissä, Espoossa ja Vantaalla. Sovellus toimii kokonaan selaimessa, eikä taustapalvelinta ole. Käyttöliittymän kielen voi vaihtaa FI/EN-painikkeella (oletus suomi).

## 1. Ajaminen ja testaus

Tarvitset Node.js:n ja npm:n.

```
npm install
npm run dev      # kehityspalvelin, avaa osoite jonka Vite tulostaa
npm test         # Vitest (logiikka + pieni UI-testisarja)
npm run test:watch
npm run build    # tyyppitarkistus (tsc) ja tuotantobuild
```

Kirjautuminen: **demo@demo.fi** / **demo**. Tunnukset on kovakoodattu tiedostoon `src/auth.ts`, eikä kyse ole oikeasta tunnistautumisesta.

Kokeile näin:

1. Merkitse vuoro valmiiksi siivoajan kortista.
2. Merkitse `Siivoaja1` poissaolevaksi. Kolme vuoroa muuttuu kattamattomiksi, ja jokaiselle näkyy järjestetyt ehdotukset. Vahvista Kamppi siivoajalle `Siivoaja6`: Tripla jää sen jälkeen ilman sopivaa sijaista, koska `Siivoaja6` ylittäisi 6 tunnin rajansa.
3. Nollaa demodata ja merkitse `Siivoaja5` poissaolevaksi. Flamingolle ei löydy yhtään sopivaa sijaista, ja jokaisen hylkäämisen syy näytetään.
4. Lataa sivu uudelleen: tila säilyy. "Nollaa demodata" palauttaa alkutilan.
5. Vaihda kieli EN/FI-painikkeella (valinta tallentuu localStorageen).

## 2. Valittu ongelma ja miksi

**Ongelma:** siivooja sairastuu aamulla, ja vuorovastaavan pitää nopeasti löytää jokaiselle menetetylle vuorolle sijainen.

Ongelma on valittu, koska:

- Se on oikea arjen päätös, jossa on selkeät mutta toisiaan vastaan vetävät säännöt: avaimet, päällekkäiset vuorot ja päivän enimmäistunnit.
- Oikea vastaus ei ole aina ilmeinen. Joskus sopivia on kaksi eri kompromissilla, ja joskus ei yhtään. Siksi ehdotuksen perustelu on tärkeämpi kuin pelkkä "paras valinta".
- Säännöt voi kirjoittaa puhtaiksi funktioiksi ja testata ilman käyttöliittymää.

Sijainen on kelvollinen, kun hänellä on avain kohteeseen (jos kohde vaatii avaimen), hän on vapaa vuoron ajan eikä päivän tunnit ylitä hänen rajaansa. Alue ei ole ehto, vaan järjestykseen vaikuttava tekijä.

## 3. Kolme tärkeintä suunnitteluvalintaa

**1. Logiikka on erillään Reactista (`src/logic`).**
`findConflicts`, `suggestSubstitutes` ja tilanmuutokset (`demoState.ts`) ovat puhtaita funktioita, jotka eivät tiedä Reactista tai selaimesta. Syy: säännöt ovat sovelluksen arvokkain osa, ja ne on helppo testata nopeasti ja luotettavasti. Käyttöliittymä vain kutsuu niitä ja näyttää tuloksen.

**2. Kelpoisuus on kova sääntö, järjestys on pehmeä.**
Ehdokas arvioidaan kokeilemalla, mitä tapahtuisi jos hän ottaisi vuoron, ja käyttämällä samaa `findConflicts`-funktiota kuin muussakin sovelluksessa. Näin sääntöjä ei ole kahta eri versiota. Kelvolliset ehdokkaat järjestetään näin: ensin sama alue, sitten eniten jäljelle jääviä tunteja. Alue painaa enemmän kuin tunnit, koska lyhyt matka on vuorovastaavalle selkeämpi etu kuin muutama ylimääräinen vapaa minuutti. Kelpaamattomat ehdokkaat näytetään silti varoituksineen, jotta ihminen näkee miksi joku lähellä oleva ei käy. Tämä on myös tapa tehdä tilanne "ei sopivaa sijaista" ymmärrettäväksi eikä vain tyhjäksi listaksi.

**3. Tila on yksi pieni olio, jota päivitetään muuttumattomasti ja tallennetaan localStorageen.**
`DemoState` sisältää vuorot, poissaolijat ja tiedon siitä, kuka vuorolla alun perin oli. Poissaolo muuttaa suunnitellut vuorot tilaan `uncovered`, ja sijaisen vahvistus palauttaa vuoron tilaan `planned` uudella tekijällä. Ehdotukset lasketaan joka renderöinnillä uudelleen nykytilasta, joten jokaisen vahvistuksen jälkeen ne päivittyvät itsestään, esimerkiksi tuntirajat huomioiden. Mitään ei tarvitse synkronoida erikseen. localStorage sopii demoon, koska se on yksinkertainen eikä vaadi palvelinta. Rikkinäinen tai vanhentunut tallennus korvataan alkudatalla, ja nollauspainike palauttaa alkutilan.

## 4. Miten testaus tehtiin

Testit ajetaan Vitestillä (`npm test`). Mukana on logiikkatestit sekä pieni UI-testisarja (jsdom + Testing Library). `npm run build` tarkistaa lisäksi tyypit myös testitiedostoista.

- **Seed-data** (`src/data/seed.test.ts`): viitteet ovat eheitä, vuorojen pituus vastaa kohteen kestoa, lähtötilanteessa ei ole päällekkäisyyksiä eikä tuntirajojen ylityksiä ja jokaisessa kohteessa on vuoro.
- **Skenaariot** (`src/data/scenarios.ts`): käsin laskettu lista siitä, ketkä ovat kelvollisia sijaisia kullekin vuorolle. Testit varmistavat, että `suggestSubstitutes` antaa täsmälleen saman. Mukana on tapaus, jossa sijaista ei ole (Flamingo), ja tapauksia, joissa valinta ei ole ilmeinen.
- **`findConflicts`**: päällekkäisyys, peräkkäiset vuorot (ei päällekkäisyys), ylityö, tasan enimmäistunnit, puuttuva avain ja kattamattomien vuorojen ohittaminen.
- **`suggestSubstitutes`**: järjestys (alue ennen tunteja), perustelut ja varoitukset sekä tapaus "ei sopivaa sijaista".
- **Tilanmuutokset ja tallennus**: valmiiksi merkitseminen, poissaolo, sijaisen vahvistus, ehdotusten päivittyminen vahvistuksen jälkeen, rikkinäinen tallennus, nollaus, kirjautumistieto ja kielivalinta.
- **UI** (`src/App.test.tsx`): kirjautuminen onnistuu/epäonnistuu, poissaolopolun savutesti ja kielivaihto. UI-testeihin lisättiin `jsdom` sekä Testing Library, koska React-komponentteja ei voi järkevästi ajaa Node-ympäristössä ilman DOM-ia.

## 5. Mikä on kesken ja mitä tekisin seuraavaksi

**Tietoisesti jätetty myöhemmäksi:** GitHub Pages ja GitHub Actions. Työ tehtiin paikallisesti, ja ensin varmistettiin, että `npm run build` toimii. Seuraava askel on Vite-asetus (`base`), Actions-työnkulku joka ajaa testit ja buildin, ja julkaisu Pagesiin.

**Rajaukset ja puutteet:**

- Tunnistautuminen on näennäistä: tunnukset ovat koodissa. Oikeaan käyttöön tarvittaisiin palvelin ja oikea kirjautuminen.
- Vain yksi päivä. Monen päivän näkymä ja päivän vaihto puuttuvat.
- Poissaolo koskee koko päivää. Osapäiväpoissaoloa ja poissaolon peruutusta ei ole (nollaus palauttaa kaiken).
- Matka-aikaa kohteiden välillä ei huomioida. Alue on vain karkea arvio läheisyydestä.
- Ehdotukset katsovat yhtä vuoroa kerrallaan. Usean vuoron yhteisoptimointia ei ole: vuorovastaava vahvistaa vuorot yksi kerrallaan, ja ehdotukset päivittyvät sen mukaan.
- Data on kovakoodattua. Siivoajien, kohteiden ja vuorojen muokkaus käyttöliittymästä puuttuu.
- UI-testit kattavat vain savupolut; selainpohjainen E2E puuttuu vielä.

## Rakenne

```
src/
  types.ts            tyypit: Cleaner, Site, Shift
  i18n/               FI/EN-tekstit, formatLogic (koodit → merkkijonot)
  view/               day-view-malli (buildDayViewModel)
  auth.ts             demotunnukset
  storage.ts          localStorage (tila, kirjautuminen, kieli)
  data/               kuvitteellinen seed-data ja skenaariot
  logic/              puhtaat säännöt (ei locale-tekstejä)
  components/         React-esitys
  App.test.tsx        pieni UI-testisarja
```
