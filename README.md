# Kotova shift cover demo

> English: [README.en.md](README.en.md)

Paikallinen selaindemo: kun siivooja merkitään poissaolevaksi, sovellus nostaa vuorot kattamattomiksi ja ehdottaa sijaisia. Data on kuvitteellista (8 siivoajaa, 15 ostoskeskusta). Ei palvelinta — tila localStoragessa.

**Ongelma:** aamulla sairastunut siivooja → vuorovastaava tarvitsee nopeasti sijaisen jokaiselle menetetylle vuorolle (avaimet, päällekkäisyydet, päivän tuntirajat).

## Ajaminen

```
npm install
npm run dev      # Vite, avaa tulostettu osoite
npm test         # Vitest
npm run build    # tyypit + tuotantobuild
```

Kirjautuminen: **demo@demo.fi** / **demo** (`src/auth.ts`, ei oikeaa authia).

## Pääominaisuudet

- **Poissaolo → peitto** — poissaolo muuttaa suunnitellut vuorot kattamattomiksi; vahvistus palauttaa vuoron `planned`-tilaan uudella tekijällä.
- **Ranking** — kelvolliset ehdokkaat: ensin sama alue, sitten eniten jäljellä olevia tunteja. Kelpoisuus on kova sääntö (avain, vapaa aika, tuntiraja).
- **Pehmeät varoitukset** — esim. tiukka matka eri alueelle tai epätavallinen kohde; eivät estä valintaa.
- **Siirrä myöhemmäksi** — jos sopivaa sijaista ei ole mutta tunteja on vielä jäljellä, vuoroa voi siirtää +60 min (demo-päivän rajaan asti) ja ehdotukset päivittyvät.
- **FI/EN** — kielipainike; valinta tallentuu localStorageen (oletus suomi).

Logiikka elää `src/logic/`-kansiossa puhtaina funktioina; UI vain kutsuu ja näyttää.
