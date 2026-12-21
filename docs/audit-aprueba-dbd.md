# Auditoria Aprueba-DBD

Branca: `audit/aprueba-dbd`. Base: `f2c8e73` (`fix/revision-preguntas`). Auditoria local del 21 de desembre de 2026. Sense push, PR ni accés a producció.

## Resultat i abast

S’han revisat tots els fitxers font i de configuració versionats, els scripts, els manifests i lockfiles, l’esquema SQLite, els tests i les dades completes. React 19 + Vite 5 + TypeScript, sql.js i IndexedDB/localforage. No hi ha autenticació ni backend Rails en aquest repo. Les dades canòniques viuen a `data/questions.json`; `sync_to_web.py` en genera la còpia pública i incrementa DATA_VERSION. Les consultes ordenen els subtemes per sortOrder i les preguntes per number.

Les 538 entrades conserven ID, número, enunciat, opcions, lletra correcta i explicació. S’han corregit només les assignacions verificades de subtema i els tres identificadors de tema intercanviats. DATA_VERSION ha augmentat exactament una unitat: 18 → 19. Els tests comproven que font i còpia pública són idèntiques.

## Contrast amb el PDF

El PDF inclòs està datat l’11 de juliol de 2026, té 76 pàgines, **521 preguntes numerades (1–521) i 521 respostes al solucionari**. Per tant, la xifra de 538 correspon al JSON, no al PDF. SHA-256 del document no modificat: `504b9cbe3e12d6e26e08d99e448e3011875cc663688d7473979632676a4e6517`.

S’han extret els enunciats, opcions, encapçalaments i solucionari de totes les pàgines. S’han inspeccionat visualment les pàgines 34 (subtemes 5.4/5.5) i 76 (solucionari final). La normalització elimina accents TeX separats, espais, puntuació de prosa i guions de final de línia; conserva operadors matemàtics. No és una comparació byte a byte amb el text extret del PDF.

El fitxer `audit-pdf-reference.json` conté els 521 ítems normalitzats i la correspondència completa ID → número/pàgina del PDF. Es comproven 537 entrades del JSON contra aquesta referència: cap pregunta del PDF falta, totes les opcions i el contingut de la resposta correcta coincideixen. `q_74` és l’únic ítem sense contrapartida al document. Això no certifica que el solucionari o les explicacions generades siguin teòricament infal·libles.

### Assignacions corregides

Els IDs dels temes eren `5.6` per Managing Large Arrays, `5.4` per Semi-structured Database Model i `5.5` per JSON Data Type. Ara són `5.4`, `5.5` i `5.6`, com al PDF. Els 75 sortOrder ja eren únics i contigus (0–74); es mantenen. Amb els IDs corregits, l’ordre numèric i l’índex coincideixen.

| ID de l’app | Abans | Ara | Número PDF | Pàgina PDF |
|---|---|---|---|---|
| q_88 | 2.3 | 2.4 | 88 | 17 |
| q_89 | 2.3 | 2.4 | 89 | 17 |
| q_183 | 4.5 | 4.7 | 183 | 30 |
| q_209 | 5.4 | 5.5 | 215 | 34 |
| q_210 | 5.4 | 5.5 | 216 | 34 |
| q_211 | 5.4 | 5.5 | 217 | 34 |
| q_212 | 5.4 | 5.5 | 218 | 35 |
| q_213 | 5.4 | 5.5 | 219 | 35 |
| q_214 | 5.4 | 5.5 | 220 | 35 |
| q_215 | 5.4 | 5.5 | 221 | 35 |
| q_216 | 5.4 | 5.5 | 222 | 35 |
| q_217 | 5.3 | 5.5 | 217 | 34 |
| q_218 | 5.5 | 5.6 | 224 | 35 |
| q_219 | 5.5 | 5.6 | 225 | 35 |
| q_220 | 5.5 | 5.6 | 226 | 35 |
| q_222 | 5.3 | 5.5 | 222 | 35 |
| q_226 | 5.3 | 5.6 | 226 | 35 |
| q_325 | 8.1 | 8.2 | 325 | 50 |
| q_413 | 10.2 | 10.3 | 413 | 60 |
| q_446 | 11.1 | 11.3 | 446 | 64 |
| q_516 | 5.6 | 5.4 | 209 | 34 |
| q_517 | 5.6 | 5.4 | 210 | 34 |
| q_518 | 5.6 | 5.4 | 211 | 34 |
| q_519 | 5.6 | 5.4 | 212 | 34 |
| q_520 | 5.6 | 5.4 | 213 | 34 |
| q_521 | 5.6 | 5.4 | 214 | 34 |
| q_522 | 5.4 | 5.5 | 223 | 35 |

### Discrepàncies conservades i dubtes

1. **16 repeticions del mateix ítem del PDF**, incloent una variant ortogràfica. No s’han eliminat: canviarien el recompte demanat de 538 i podrien tenir progrés associat a qualsevol dels dos IDs. Resoldre-les requereix decidir una política de recompte i migració de l’historial. Els tests documenten la llista tancada i detecten duplicats nous.

| Número PDF | IDs duplicats conservats |
|---|---|
| 217 | `q_211`, `q_217` |
| 222 | `q_216`, `q_222` |
| 226 | `q_220`, `q_226` |
| 227 | `q_221`, `q_227` |
| 235 | `q_229`, `q_235` |
| 261 | `q_255`, `q_261` |
| 282 | `q_276`, `q_282` |
| 317 | `q_311`, `q_317` |
| 325 | `q_319`, `q_325` |
| 384 | `q_377`, `q_384` |
| 409 | `q_402`, `q_409` |
| 413 | `q_406`, `q_413` |
| 446 | `q_439`, `q_446` |
| 468 | `q_461`, `q_468` |
| 499 | `q_492`, `q_499` |
| 500 | `q_493`, `q_500` |

2. **`q_74` és una pregunta afegida**, sobre la FK en una associació 1–*. La pregunta 74 del PDF està coberta per `q_515`. No se substitueix ni s’atribueix al solucionari oficial.

3. **314 entrades tenen un number diferent del número PDF**. Es mantenen perquè són IDs/números estables de l’aplicació; la correspondència exacta és a `audit-pdf-reference.json`. No es renumeren.

4. **45 entrades tenen les opcions permutades respecte del PDF**: `q_221`, `q_223`, `q_229`, `q_230`, `q_231`, `q_232`, `q_246`, `q_255`, `q_256`, `q_268`, `q_269`, `q_270`, `q_272`, `q_273`, `q_276`, `q_279`, `q_293`, `q_313`, `q_326`, `q_339`, `q_340`, `q_341`, `q_344`, `q_345`, `q_348`, `q_366`, `q_418`, `q_419`, `q_420`, `q_421`, `q_422`, `q_438`, `q_439`, `q_444`, `q_445`, `q_447`, `q_466`, `q_467`, `q_480`, `q_481`, `q_491`, `q_494`, `q_495`, `q_496`, `q_497`. No es reetiqueten per no reinterpretar respostes desades.

   En 34 d’aquestes entrades també canvia la lletra correcta, però el text correcte és el mateix: `q_221`, `q_223`, `q_229`, `q_230`, `q_231`, `q_232`, `q_255`, `q_256`, `q_269`, `q_270`, `q_272`, `q_276`, `q_293`, `q_313`, `q_341`, `q_344`, `q_345`, `q_348`, `q_366`, `q_419`, `q_421`, `q_422`, `q_439`, `q_445`, `q_447`, `q_466`, `q_467`, `q_480`, `q_481`, `q_491`, `q_494`, `q_495`, `q_496`, `q_497`. No són errors de correcció.

5. **Variants de transcripció**: `q_384` diu «índexs» on el PDF i `q_377` diuen «index»; es manté la correcció ortogràfica. `q_167` conserva el guió de «n-dimensional» i `q_475` el de «multi-versió», que l’extracció tracta com a guions de final de línia. Els tests expliciten aquestes tres equivalències. No s’han trobat caràcters de substitució, controls indesitjats ni patrons habituals de mojibake.

6. **Explicacions generades**: les 538 estan informades i no contenen TODO. S’han revisat estructura i referències explícites a la lletra correcta; no s’han regenerat ni s’afirma una prova formal de tota la teoria. El canvi de presentació reconeix els 511 encapçalaments de detall existents i els d’anàlisi sense duplicar text. No s’ha utilitzat l’API OpenAI ni cap clau real.

7. **Data d’examen**: HomeScreen conserva el compte enrere del 8 d’abril de 2026; quan la data ha passat no es mostra. No s’inventa una nova convocatòria.

8. **Dependències pendents**: npm audit continua informant de Vite (crítica) i esbuild (moderada). npm proposa Vite 8.4.5 amb un salt major; no s’ha aplicat `--force`. L’app és estàtica, però aquests avisos continuen sent rellevants per a l’eina de desenvolupament. No s’ha intentat reproduir cap vulnerabilitat.

## Canvis per fitxer

| Fitxer | Canvi |
|---|---|
| `.github/workflows/regressions.yml` | Instal·lació amb npm ci i Node 24; validació de dades, tests Bun, TypeScript i build. |
| `.gitignore` | Exclou work/, amb eines temporals i evidències locals. |
| `README.md` | Comandes de verificació, comparació PDF/JSON, IDs estables i enllaç a aquesta auditoria. |
| `data/questions.json` | 27 assignacions de subtema i 3 identificadors de tema corregits; es conserven 538 IDs i totes les opcions i explicacions. |
| `docs/audit-aprueba-dbd.md` | Informe, dubtes i resultats verificats. |
| `docs/audit-pdf-reference.json` | Referència congelada dels 521 ítems, 75 subtemes, solucionari, pàgines i correspondència amb 537 IDs del JSON. |
| `scripts/ui-smoke.cjs` | 13 comprovacions opcionals en navegador, amb contextos temporals. |
| `scripts/validate_questions_json.js` | CLI amb el mateix validador de la web; errors controlats. |
| `web/index.html` | Idioma ca i missatge inicial en català. |
| `web/package-lock.json` | Actualització compatible generada per npm audit fix, sense editar-la manualment ni canviar package.json. |
| `web/public/data/questions.json` | Còpia sincronitzada de la font canònica. |
| `web/src/App.tsx` | Estat explícit per a rutes inexistents. |
| `web/src/components/ExplanationBlock.tsx` | Separa resum, detall i anàlisi amb els encapçalaments reals del JSON. |
| `web/src/components/Jumper.tsx` | Pregunta actual i estats amb etiquetes accessibles. |
| `web/src/components/Layout.tsx` | Carrega les dades abans de qualsevol ruta; error accessible, salt al contingut, navegació etiquetada i Escape als ajustos. |
| `web/src/components/QuestionCard.tsx` | Selecció amb aria-pressed i feedback anunciat amb role=status. |
| `web/src/components/explanation-sections.ts` | Separació compatible amb encapçalaments antics i actuals; no duplica el text. |
| `web/src/db/bootstrap.ts` | DATA_VERSION 18 → 19; recarrega dades si hi ha temes però cap pregunta. |
| `web/src/db/import.ts` | Valida abans de començar la transacció, també en crides directes. |
| `web/src/db/repositories.ts` | Estadístiques i repàs de fallades utilitzen la mateixa definició: última resposta incorrecta. |
| `web/src/index.css` | Footer en el flux, ajust mòbil, salts de text, contrast, focus i mida dels salts de pregunta. |
| `web/src/screens/HomeScreen.tsx` | El recompte mostra subtemes, no pàgines del PDF. |
| `web/src/screens/ResultScreen.tsx` | La configuració de repetició conserva el mode Flash i els subtemes no intentats. |
| `web/src/screens/SectionReviewScreen.tsx` | Evita descodificar dues vegades la ruta i usa el navegador de preguntes amb finestra mòbil. |
| `web/src/screens/SettingsScreen.tsx` | Grups de preferències amb nom accessible; elimina la referència fixa a 20 preguntes. |
| `web/src/screens/TestScreen.tsx` | Flash compatible amb correcció al final, cancel·lació de temporitzadors, errors visibles, protecció de doble inici/final, repetició completa i elimina l’enllaç dins d’un botó. |
| `web/src/screens/TopicsScreen.tsx` | Estat buit explícit i enllaços amb noms accessibles específics. |
| `web/src/screens/test-selection.ts` | Lectura defensiva de seleccions desades com a dades no fiables. |
| `web/src/types/sqljs.d.ts` | Tipa el resultat de Database.exec; resol el TS18046 preexistent. |
| `web/src/types/validate-data.d.ts` | Declaració TypeScript del validador compartit. |
| `web/src/types/validate-data.js` | Valida registres, textos no buits, enters, ordenació única, referències i una única opció correcta. |
| `web/src/types/validate-import.ts` | Manté l’API TypeScript i delega en el validador compartit. |
| `web/tests/data.test.ts` | 538 ítems, IDs i números, temes, sortOrder, còpia pública, versió, caràcters i contrast complet amb la referència PDF. |
| `web/tests/import.test.ts` | Conservació del progrés, rebuig d’entrades incorrectes, rollback SQL i coherència de fallades. |
| `web/tests/ui-helpers.test.ts` | Encapçalaments d’explicacions i seleccions localStorage malformades. |
| `web/tests/validate.test.ts` | Casos invàlids: nuls, buits, números/ordres invàlids, opcions i resposta. |

## Verificació

Entorn executat: Windows, Node.js 24.22.1, npm 11.19.1, Python 3.14.10, Bun 1.5.0. El navegador utilitzat és Brave/Chromium amb Playwright, amb perfils temporals. No s’han utilitzat dades de cap perfil personal.

| Comprovació | Resultat |
|---|---|
| npm ci --prefix web | Instal·lació neta completada amb el lockfile actualitzat |
| npm run validate-data | OK: 75 temes i 538 preguntes |
| bun test web/tests | 62 passen, 0 fallen; 8.370 expectatives |
| npm run typecheck | Passa; abans fallava TS18046 a import.ts |
| npm run build | Passa; 238 mòduls transformats |
| node scripts/ui-smoke.cjs | 13 comprovacions de navegador passen |
| git diff --check | Passa |
| npm audit --prefix web | 12 avisos inicials → 2 pendents (1 crítica, 1 moderada); sortida 1 esperada |
| TestQuestions.pdf | Hash idèntic al de la base; sense canvis |

La CI abans només executava Bun i instal·lava dependències amb bun install, mentre el README documentava npm ci. Ara CI i README utilitzen el lockfile npm i executen validació, tests, TypeScript i build.

En obrir la PR #4 s’ha verificat també la CI remota. La integració amb main només ha requerit conservar DATA_VERSION 19 davant la versió 18. SonarCloud ha detectat dues incidències noves: instal·lació sense --ignore-scripts i una crida asíncrona sense retorn explícit. S’han corregit amb npm ci --ignore-scripts i void a les crides d’inici/finalització que gestionen internament els errors.

Els tests de navegador comproven:

```text
PASS direct /test on a fresh browser bootstraps all 75 topics
PASS settings are keyboard operable and Escape restores focus
PASS Flash with correction at the end exposes no solution and offers advancement
PASS Flash test completes with all 6 available questions when 10 were requested, at 320px
PASS repeat preserves Flash; exiting cancels pending progression
PASS section review keeps the current question reachable after item 20
PASS unknown topic, literal percent route, unknown page and missing result have empty states
PASS topics have no horizontal overflow at 320, 375, 768 and 1280px
PASS dark primary text meets 4.5:1 contrast and config fits at 320px
PASS malformed localStorage selection does not crash or start an empty test
PASS no uncaught browser errors
PASS failed review on a fresh browser has an informative empty state
PASS failed bootstrap shows an alert instead of an unusable test
13 browser checks passed
```

S’han revisat les captures mòbils del resultat i del repàs. El smoke cobreix 320, 375, 768 i 1280 píxels, focus/Escape, contrast del botó principal fosc, estats buits, errors de càrrega, navegació de més de 20 preguntes i mode Flash. No substitueix una auditoria WCAG completa ni proves en dispositius físics/iOS.

El build manté avisos previs de sql.js sobre fs, path i crypto externalitzats per al navegador; no són errors del build i la càrrega WASM funciona als smoke tests. npm ci avisa que l’script postinstall d’esbuild no està aprovat en aquesta instal·lació de npm; el binari instal·lat compila correctament. No s’ha canviat cap política global.

### Actualitzacions compatibles de dependències

Generades amb `npm audit fix --prefix web`, sense `--force` i sense modificar els rangs de package.json. Verificades amb npm ci, suite, TypeScript, build i navegador després de l’actualització.

| Paquet | Versió anterior | Versió actual |
|---|---|---|
| `@babel/code-frame` | 7.29.0 | 7.29.20 |
| `@babel/compat-data` | 7.29.0 | 7.29.17 |
| `@babel/core` | 7.29.0 | 7.29.21 |
| `@babel/generator` | 7.29.1 | 7.29.21 |
| `@babel/helper-compilation-targets` | 7.28.6 | 7.29.17 |
| `@babel/helper-globals` | 7.28.0 | 7.29.17 |
| `@babel/helper-module-imports` | 7.28.6 | 7.29.17 |
| `@babel/helper-module-transforms` | 7.28.6 | 7.29.20 |
| `@babel/helper-string-parser` | 7.27.1 | 7.29.20 |
| `@babel/helper-validator-identifier` | 7.28.5 | 7.29.20 |
| `@babel/helper-validator-option` | 7.27.1 | 7.29.17 |
| `@babel/helpers` | 7.28.6 | 7.29.20 |
| `@babel/parser` | 7.29.0 | 7.29.21 |
| `@babel/template` | 7.28.6 | 7.29.17 |
| `@babel/traverse` | 7.29.0 | 7.29.20 |
| `@babel/types` | 7.29.0 | 7.29.20 |
| `@rollup/rollup-android-arm-eabi` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-android-arm64` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-darwin-arm64` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-darwin-x64` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-freebsd-arm64` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-freebsd-x64` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-linux-arm-gnueabihf` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-linux-arm-musleabihf` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-linux-arm64-gnu` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-linux-arm64-musl` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-linux-loong64-gnu` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-linux-loong64-musl` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-linux-ppc64-gnu` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-linux-ppc64-musl` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-linux-riscv64-gnu` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-linux-riscv64-musl` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-linux-s390x-gnu` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-linux-x64-gnu` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-linux-x64-musl` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-openbsd-x64` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-openharmony-arm64` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-win32-arm64-msvc` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-win32-ia32-msvc` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-win32-x64-gnu` | 4.57.1 | 4.71.1 |
| `@rollup/rollup-win32-x64-msvc` | 4.57.1 | 4.71.1 |
| `@types/estree` | 1.0.8 | 1.0.11 |
| `baseline-browser-mapping` | 2.9.19 | 2.11.46 |
| `browserslist` | 4.28.1 | 4.30.0 |
| `caniuse-lite` | 1.0.30001769 | 1.0.30001835 |
| `electron-to-chromium` | 1.5.286 | 1.5.513 |
| `nanoid` | 3.3.11 | 3.3.20 |
| `node-releases` | 2.0.27 | 2.0.70 |
| `postcss` | 8.5.6 | 8.5.35 |
| `react-router` | 7.13.0 | 7.18.8 |
| `react-router-dom` | 7.13.0 | 7.18.8 |
| `rollup` | 4.57.1 | 4.71.1 |
| `semver` | 6.3.1 | 6.3.2 |
| `set-cookie-parser` | 2.7.2 | 2.7.3 |
| `source-map-js` | 1.2.1 | 1.3.0 |
| `update-browserslist-db` | 1.2.3 | 1.4.0 |

Els dos avisos restants són a `esbuild, vite`. No s’han afegit dependències declarades. Bun i les eines d’extracció s’han utilitzat localment; work/ queda exclòs de Git.
