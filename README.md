# Pokretanje aplikacije i testiranje

## Pokretanje aplikacije

**Pokrenite aplikaciju koristeći Docker Compose**  
   (Ovo će pokrenuti i backend, frontend i bazu podataka):
   ```
   docker-compose up --build
   ```
   - Backend će biti dostupan na: `http://localhost:3001`
   - Frontend će biti dostupan na: `http://localhost:3000`

## Testiranje SQL injectiona (Rucno)

1. Nakon sto pristupite aplikaciji na `http://localhost:3000`,
  unesite username, sifru ili id iz istaknutih polja.

2. Mozete pratiti rezultate u terminalu ili na dnu stranice.

### Testiranje SQL injectiona

1. Pokrenite aplikaciju (prethodni koraci).
2. Pokrenite skriptu za testiranje SQL injection-a:
   ```
   python sql-injection-tester.py
   ```
   Skripta će pokušati da izvrši SQL injection napade na backend i prikazaće rezultate u terminalu.

3. Pratite rezultate u terminalu ili test-results.json koji ce biti generisan nakon pokretanja skripte.


**Napomena:**  
Za pokretanje skripte za testiranje potrebno je imati instaliran Python.
