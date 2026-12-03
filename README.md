# Kotova shift cover demo

> English: [README.en.md](README.en.md)

Selaindemo: kun siivooja merkitään poissaolevaksi, sovellus nostaa vuorot kattamattomiksi ja ehdottaa sijaisia. Data on kuvitteellista (8 siivoajaa, 15 ostoskeskusta). Ei palvelinta — tila localStoragessa.

**Ongelma:** aamulla sairastunut siivooja → vuorovastaava tarvitsee nopeasti sijaisen jokaiselle menetetylle vuorolle (avaimet, päällekkäisyydet, päivän tuntirajat).

## Kokeile verkossa

Live: **https://santeritoaalto.github.io/kotova-shift-cover-demo/**

Kirjautuminen: **demo@demo.fi** / **demo** (`src/auth.ts`, ei oikeaa authia).

Kokeile esimerkiksi näin:

1. Merkitse vuoro valmiiksi siivoajan kortista.
2. Merkitse Siivoaja1 poissaolevaksi. Kolme vuoroa muuttuu kattamattomiksi, ja jokaiselle näkyy järjestetyt ehdotukset. Vahvista Kamppi siivoajalle Siivoaja6: Tripla jää sen jälkeen ilman sopivaa sijaista, koska Siivoaja6 ylittäisi 6 tunnin rajansa.
3. Nollaa demodata ja merkitse Siivoaja5 poissaolevaksi. Flamingolle ei löydy yhtään sopivaa sijaista, ja jokaisen hylkäämisen syy näytetään.
4. Lataa sivu uudelleen: tila säilyy. "Nollaa demodata" palauttaa alkutilan.
5. Vaihda kieli EN/FI-painikkeella (valinta tallentuu localStorageen).

## Ajaminen paikallisesti

```
npm install
npm run dev      # Vite, avaa tulostettu osoite
npm test         # Vitest
npm run build    # tyypit + tuotantobuild
```

Sama kirjautuminen kuin verkossa: **demo@demo.fi** / **demo**.

## Pääominaisuudet

- **Poissaolo → peitto** — poissaolo muuttaa suunnitellut vuorot kattamattomiksi; vahvistus palauttaa vuoron `planned`-tilaan uudella tekijällä.
- **Ranking** — kelvolliset ehdokkaat: ensin sama alue, sitten eniten jäljellä olevia tunteja. Kelpoisuus on kova sääntö (avain, vapaa aika, tuntiraja).
- **Pehmeät varoitukset** — esim. tiukka matka eri alueelle tai epätavallinen kohde; eivät estä valintaa.
- **Siirrä myöhemmäksi** — jos sopivaa sijaista ei ole mutta tunteja on vielä jäljellä, vuoroa voi siirtää +60 min (demo-päivän rajaan asti) ja ehdotukset päivittyvät.
- **FI/EN** — kielipainike; valinta tallentuu localStorageen (oletus suomi).

Logiikka elää `src/logic/`-kansiossa puhtaina funktioina; UI vain kutsuu ja näyttää.
