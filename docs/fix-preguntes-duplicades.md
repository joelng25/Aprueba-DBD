# Correcció de duplicats: PDF de juliol de 2026

Base: `origin/main` (`f293530`), dades v19. Inventari extret abans de modificar el JSON. Font editable: `data/questions.json`. Document oficial llegit de nou: `TestQuestions.pdf`, 76 pàgines, 521 preguntes i 521 respostes. SHA-256: `504b9cbe3e12d6e26e08d99e448e3011875cc663688d7473979632676a4e6517`.

## Mètode i inventari previ

Normalització Unicode NFKD, sense accents, minúscules, apòstrofs tipogràfics equivalents i espais col·lapsats. Es compara enunciat i conjunt d’opcions ordenat pel text normalitzat, ignorant les lletres. Resultat: 15 duplicats exactes i la variant ortogràfica q_377/q_384.

Les 521 referències congelades a `audit-pdf-reference.json` s’han tornat a verificar contra l’extracció actual del PDF: enunciat, opcions, text correcte, tema, número, pàgina i lletra del solucionari. La referència històrica (inclosa la correspondència antiga de 537 IDs) no es modifica.

## Duplicats reals, revisats parella per parella

La columna «Lloc alliberat» mostra el contingut oficial que substitueix la còpia sobrant. No s’assumeix que provingui sempre del final: moltes preguntes intermèdies també tenien el número desplaçat.

| ID eliminat | ID conservat / número PDF | Enunciat conservat | Pàgina PDF | Lloc alliberat: ID que hi va i enunciat oficial | Pàgina PDF |
|---|---|---|---|---|---|
| `q_211` | `q_217` / 217 | JSON és un model de base de dades semi-estructurat. | 34 | 211: `q_518` (518 → 211), Només podem calcular distàncies entre vectors o arrays utilitzant extensions del SGBD com ara PGvector. | 34 |
| `q_216` | `q_222` / 222 | El principal propòsit de niuar diferents instàncies en un mateix document JSON és evitar joins. | 35 | 216: `q_210` (210 → 216), XML és un model de base de dades semi-estructurat. | 34 |
| `q_220` | `q_226` / 226 | El tipus JSONB de PostgreSQL elimina claus duplicades al document. | 35 | 220: `q_214` (214 → 220), Podem tenir claus primàries en documents JSON. | 35 |
| `q_221` | `q_227` / 227 | ¿Quin NO és un dels quatre nivells de l'arquitectura ANSI/SPARC? | 36 | 221: `q_215` (215 → 221), Podem tenir claus foranes en documents JSON. | 35 |
| `q_229` | `q_235` / 235 | ¿Quan es dóna el problema de View expansion? | 37 | 229: `q_223` (223 → 229), ¿Quina de les següents possibilitats NO existeix en els SGBDs relacionals? | 36 |
| `q_255` | `q_261` / 261 | ¿Quin NO és un dels requisits per a poder rescriure una consulta en termes d'una vista materialitzada? | 40 | 255: `q_249` (249 → 255), Fer el manteniment d’una vista materialitzada de forma incremental sempre és el més eficient. | 39 |
| `q_276` | `q_282` / 282 | Les estructures d'accés (és a dir, els índexs) són ... respecte a les taules. | 44 | 276: `q_270` (270 → 276), ¿Quina NO és una dificultat en el disseny físic? | 43 |
| `q_311` | `q_317` / 317 | ¿En quina posició se situa l'optimització dins del procés de processament de consultes que du a terme el gestor de consultes? | 49 | 311: `q_305` (305 → 311), El millor és sempre definir tants índexs com puguem, però sense arribar a omplir el disc del tot. | 47 |
| `q_319` | `q_325` / 325 | L'optimització semàntica pot fer que el cost d'execució d'una consulta sigui zero. | 50 | 319: `q_313` (313 → 319), ¿Quina NO és una de les tres fases de l’optimització de consultes? | 49 |
| `q_377` | `q_384` / 384 | Els índexs tipus hash serveixen per avaluar clàusules lògiques només amb comparacions per igualtat. | 56 | 377: `q_370` (370 → 377), Estimem el nombre de blocs d’una taula com la cardinalitat de la taula dividida pel nombre de registres per bloc arrodonit per excés. | 55 |
| `q_402` | `q_409` / 409 | L'algorisme de Block Nested Loops sempre es pot utilitzar. | 60 | 402: `q_395` (395 → 402), L’opció que dona el cost més baix per a fer una join es sempre tenir les dues taules en una estructura cluster. | 59 |
| `q_406` | `q_413` / 413 | L'algorisme de Hash-join requereix l'existència d'un índex tipus hash a priori. | 60 | 406: `q_399` (399 → 406), L’algorisme de Row Nested Loops només es pot utilitzar si la comparació de la join és la igualtat. | 59 |
| `q_439` | `q_446` / 446 | ¿Quin tipus d'índex és millor en cas que l'atribut indexat tingui moltes repeticions? | 64 | 439: `q_432` (432 → 439), El nombre de repeticions de cada valor es irrellevant per a la utilitat d’un índex tipus arbre. | 63 |
| `q_461` | `q_468` / 468 | El nivell d'aïllament read uncommitted només bloqueja escriptures. | 67 | 461: `q_454` (454 → 461), L’ordre dels atributs d’un índex multiatribut afecta a la seva utilitat. | 66 |
| `q_492` | `q_499` / 499 | ¿Quina de les quatre propietats ACID està relacionada principalment amb la restauració? | 70 | 492: `q_485` (485 → 492), El control de concurrència snapshot isolation serialitzable pot abortar alguna transacció de forma innecessària. | 69 |
| `q_493` | `q_500` / 500 | ¿Quina de les quatre propietats ACID està relacionada principalment amb la reconstrucció? | 71 | 493: `q_486` (486 → 493), Per comprovar que una història sigui serialitzable utilitzant el control de concurrència snapshot isolation, necessitem guardar la llista de transaccions que han modificat cada grànul. | 70 |

## Mateix enunciat, preguntes diferents

- `q_2`, `q_3`, `q_4`: «¿Quin NO podem considerar un sinònim?», opcions diferents, PDF 2, 3 i 4.
- `q_43`, `q_45`: «¿Quina afirmació es certa?», opcions diferents, PDF 43 i 45.

## Coincidències aproximades revisades

Llista completa de candidats del detector aproximat: similitud SequenceMatcher ≥ 0,85 amb les mateixes opcions, o similitud ≥ 0,94 tant a l’enunciat com a les opcions. Aquest llindar és una ajuda de revisió, no una prova d’equivalència semàntica. Excepte q_377/q_384, són preguntes diferents del PDF i es conserven.

| Parella | Números PDF | Enunciats diferents | Decisió |
|---|---|---|---|
| `q_37` / `q_38` | 37 / 38 | Parlem de relativisme semàntic només quan els dos (o més) esquemes representen exactament la mateixa realitat. / Parlem de relativisme semàntic només quan els dos (o més) esquemes contenen exactament el mateix nombre de taules. | Conservar totes dues |
| `q_47` / `q_48` | 47 / 48 | Si a l’entrada de l’operació algebraica d’intersecció hi ha dues files (una a cada taula) que només tenen valor null a tots els seus atributs, a la sortida NO apareixerà aquesta fila. / Si a l’entrada de l’operació algebraica de diferència hi ha dues files (una a cada taula) que només tenen valor null a tots els seus atributs, a la sortida NO apareixerà aquesta fila. | Conservar totes dues |
| `q_58` / `q_59` | 58 / 59 | Quan implementem una Generalització/Especializació en un SGBD relacional, sempre cal fer una join per consultar juntes totes les dades de la superclasse. / Quan implementem una Generalització/Especializació en un SGBD relacional, sempre cal utilitzar una outer join per consultar juntes totes les dades de qualsevol de les subclasses. | Conservar totes dues |
| `q_197` / `q_198` | 197 / 198 | La independència física, d’acord amb l’arquitectura ANSI/SPARC, garanteix que un canvi en l’esquema intern NO afectarà a les taules de la base de dades. / La independència lògica, d’acord amb l’arquitectura ANSI/SPARC, garanteix que un canvi en les vistes NO afectarà a les taules de la base de dades. | Conservar totes dues |
| `q_210` / `q_211` | 216 / 217 | XML és un model de base de dades semi-estructurat. / JSON és un model de base de dades semi-estructurat. | Conservar totes dues |
| `q_210` / `q_217` | 216 / 217 | XML és un model de base de dades semi-estructurat. / JSON és un model de base de dades semi-estructurat. | Conservar totes dues |
| `q_214` / `q_215` | 220 / 221 | Podem tenir claus primàries en documents JSON. / Podem tenir claus foranes en documents JSON. | Conservar totes dues |
| `q_229` / `q_231` | 235 / 237 | ¿Quan es dóna el problema de View expansion? / ¿Quan es dóna el problema de View updating? | Conservar totes dues |
| `q_231` / `q_235` | 237 / 235 | ¿Quan es dóna el problema de View updating? / ¿Quan es dóna el problema de View expansion? | Conservar totes dues |
| `q_243` / `q_244` | 249 / 250 | Els SGBDs sempre permeten modificar una taula a través d’una vista que tingui un agregat. / Els SGBDs sempre permeten modificar una taula a través d’una vista que faci una join. | Conservar totes dues |
| `q_263` / `q_264` | 269 / 270 | Utilitzant un algorisme greedy, sempre tindrem el conjunt òptim de vistes materialitzades. / Utilitzant un algorisme greedy, mai tindrem el conjunt òptim de vistes materialitzades. | Conservar totes dues |
| `q_284` / `q_287` | 290 / 293 | Les entrades que trobem a les fulles d’un índex tipus arbre sempre estan ordenades. / Les entrades que trobem als buckets d’un índex tipus hash sempre estan ordenades. | Conservar totes dues |
| `q_285` / `q_288` | 291 / 294 | Tots els nodes d’un índex tipus arbre estan normalment plens al 100%. / Tots els buckets d’un índex tipus hash estan normalment plens al 100%. | Conservar totes dues |
| `q_286` / `q_290` | 292 / 296 | Un índex tipus arbre incrementa la grandària de la taula. / Un índex tipus hash incrementa la grandària de la taula. | Conservar totes dues |
| `q_286` / `q_292` | 292 / 298 | Un índex tipus arbre incrementa la grandària de la taula. / Un índex tipus cluster incrementa la grandària de la taula. | Conservar totes dues |
| `q_290` / `q_292` | 296 / 298 | Un índex tipus hash incrementa la grandària de la taula. / Un índex tipus cluster incrementa la grandària de la taula. | Conservar totes dues |
| `q_299` / `q_300` | 305 / 306 | Per estimar el cost d’accedir a una certa estructura, comptem només el cost corresponent a accedir els blocs de la taula. / Per estimar el cost d’accedir a una certa estructura, comptem només el cost corresponent a accedir els blocs de disc. | Conservar totes dues |
| `q_320` / `q_321` | 326 / 327 | L’optimització semàntica pot fer més curta la clàusula WHERE. / L’optimització semàntica pot fer més llarga la clàusula WHERE. | Conservar totes dues |
| `q_322` / `q_529` | 329 / 323 | L’optimització sintàctica canvia el llenguatge de representació de la consulta. / L’optimització semàntica canvia el llenguatge de representació de la consulta. | Conservar totes dues |
| `q_333` / `q_335` | 340 / 342 | La selecció sempre commuta (sense posar ni treure res) amb la join. / La selecció sempre commuta (sense posar ni treure res) amb la projecció. | Conservar totes dues |
| `q_333` / `q_336` | 340 / 343 | La selecció sempre commuta (sense posar ni treure res) amb la join. / La projecció sempre commuta (sense posar ni treure res) amb la join. | Conservar totes dues |
| `q_334` / `q_337` | 341 / 344 | La selecció sempre commuta (sense posar ni treure res) amb qualsevol operació de conjunts (es a dir, unió, intersecció i diferència). / La projecció sempre commuta (sense posar ni treure res) amb qualsevol operació de conjunts (es a dir, unió, intersecció i diferència). | Conservar totes dues |
| `q_335` / `q_336` | 342 / 343 | La selecció sempre commuta (sense posar ni treure res) amb la projecció. / La projecció sempre commuta (sense posar ni treure res) amb la join. | Conservar totes dues |
| `q_342` / `q_343` | 349 / 350 | L’arbre de procés mai té menys operacions que l’arbre sintàctic un cop optimitzat. / L’arbre de procés mai té més operacions que l’arbre sintàctic un cop optimitzat. | Conservar totes dues |
| `q_355` / `q_356` | 362 / 363 | El càlcul del factor de selecció de la UNION és el mateix que el de la UNION ALL. / El càlcul del factor de selecció de la join és el mateix que el de la intersecció. | Conservar totes dues |
| `q_363` / `q_364` | 370 / 371 | El factor de selecció d’un predicat mai pot ser “0”. / El factor de selecció d’un predicat mai pot ser “1”. | Conservar totes dues |
| `q_376` / `q_381` | 383 / 388 | Els index tipus arbre serveixen per avaluar clàusules lògiques amb qualsevol tipus de comparació. / Els index tipus bitmaps serveixen per avaluar clàusules lògiques amb qualsevol tipus de comparació. | Conservar totes dues |
| `q_377` / `q_384` | 384 / 384 | Els index tipus hash serveixen per avaluar clàusules lògiques només amb comparacions per igualtat. / Els índexs tipus hash serveixen per avaluar clàusules lògiques només amb comparacions per igualtat. | Duplicat ortogràfic, es conserva q_384 |
| `q_386` / `q_387` | 393 / 394 | Un índex tipus arbre es pot utilitzar per ordenar les dades. / Un índex tipus hash es pot utilitzar per ordenar les dades. | Conservar totes dues |
| `q_396` / `q_403` | 403 / 410 | L’algorisme de Row Nested Loops és simètric. / L’algorisme de Block Nested Loops és simètric. | Conservar totes dues |
| `q_399` / `q_407` | 406 / 414 | L’algorisme de Row Nested Loops només es pot utilitzar si la comparació de la join és la igualtat. / L’algorisme de Hash-join només es pot utilitzar si la comparació de la join és la igualtat. | Conservar totes dues |
| `q_399` / `q_412` | 406 / 419 | L’algorisme de Row Nested Loops només es pot utilitzar si la comparació de la join és la igualtat. / L’algorisme de Sort-Match només es pot utilitzar si la comparació de la join és la igualtat. | Conservar totes dues |
| `q_405` / `q_533` | 412 / 416 | L’algorisme de Block Nested Loops requereix que una de les taules càpigui a memòria. / L’algorisme de Hash-join requereix que una de les taules càpigui a memòria. | Conservar totes dues |
| `q_407` / `q_412` | 414 / 419 | L’algorisme de Hash-join només es pot utilitzar si la comparació de la join és la igualtat. / L’algorisme de Sort-Match només es pot utilitzar si la comparació de la join és la igualtat. | Conservar totes dues |
| `q_434` / `q_435` | 441 / 442 | Fer una inserció a una taula que té un índex tipus bitmap NO incrementa la grandària de l’índex, tret que el valor de l’atribut corresponent NO existís abans a la taula. / Fer una modificació (UPDATE) a una taula que té un índex tipus bitmap NO incrementa la grandària de l’índex, tret que el nou valor assignat a l’atribut corresponent NO existís abans a la taula. | Conservar totes dues |
| `q_456` / `q_457` | 463 / 464 | Com més repeticions tingui un atribut, millor serà posar un índex tipus hash en comptes d’un arbre. / Com més repeticions tingui un atribut, millor serà posar un índex tipus bitmap en comptes d’un arbre. | Conservar totes dues |
| `q_483` / `q_484` | 490 / 491 | Per a comprovar que el control de concurrència snapshot isolation sigui serialitzable busquem dues arestes consecutives de tipus “RW” en el graf de precedències. / Per a comprovar que el control de concurrència snapshot isolation sigui serialitzable busquem cicles en el graf de precedències. | Conservar totes dues |
| `q_492` / `q_493` | 499 / 500 | ¿Quina de les quatre propietats ACID està relacionada principalment amb la restauració? / ¿Quina de les quatre propietats ACID està relacionada principalment amb la reconstrucció? | Conservar totes dues |
| `q_492` / `q_500` | 499 / 500 | ¿Quina de les quatre propietats ACID està relacionada principalment amb la restauració? / ¿Quina de les quatre propietats ACID està relacionada principalment amb la reconstrucció? | Conservar totes dues |
| `q_493` / `q_499` | 500 / 499 | ¿Quina de les quatre propietats ACID està relacionada principalment amb la reconstrucció? / ¿Quina de les quatre propietats ACID està relacionada principalment amb la restauració? | Conservar totes dues |
| `q_494` / `q_495` | 501 / 502 | ¿Què fa el gestor de la cache quan rep una petició de Fetch? / ¿Què fa el gestor de la cache quan rep una petició de Flush? | Conservar totes dues |
| `q_499` / `q_500` | 499 / 500 | ¿Quina de les quatre propietats ACID està relacionada principalment amb la restauració? / ¿Quina de les quatre propietats ACID està relacionada principalment amb la reconstrucció? | Conservar totes dues |

## Les 24 preguntes afegides al final

| ID estable | Número antic | Número PDF nou | Tema PDF | Pàgina PDF |
|---|---|---|---|---|
| `q_515` | 515 | 74 | 2.1 | 15 |
| `q_516` | 516 | 209 | 5.4 | 34 |
| `q_517` | 517 | 210 | 5.4 | 34 |
| `q_518` | 518 | 211 | 5.4 | 34 |
| `q_519` | 519 | 212 | 5.4 | 34 |
| `q_520` | 520 | 213 | 5.4 | 34 |
| `q_521` | 521 | 214 | 5.4 | 34 |
| `q_522` | 522 | 223 | 5.5 | 35 |
| `q_523` | 523 | 228 | 6.1 | 36 |
| `q_524` | 524 | 232 | 6.1 | 36 |
| `q_525` | 525 | 233 | 6.1 | 36 |
| `q_526` | 526 | 241 | 6.2 | 38 |
| `q_527` | 527 | 267 | 6.6 | 41 |
| `q_528` | 528 | 288 | 7.3 | 45 |
| `q_529` | 529 | 323 | 8.2 | 49 |
| `q_530` | 530 | 328 | 8.2 | 50 |
| `q_531` | 531 | 332 | 8.3 | 50 |
| `q_532` | 532 | 391 | 9.2 | 57 |
| `q_533` | 533 | 416 | 10.3 | 60 |
| `q_534` | 534 | 420 | 10.4 | 61 |
| `q_535` | 535 | 453 | 11.4 | 65 |
| `q_536` | 536 | 475 | 12.2 | 68 |
| `q_537` | 537 | 506 | 12.3 | 72 |
| `q_538` | 538 | 507 | 12.3 | 72 |

## Explicacions

Les 16 parelles tenen explicacions diferents. Per defecte es conserva la de l’ID que coincideix amb el número oficial. S’han revisat els dos textos de cada parella. Les sis excepcions següents copien literalment l’explicació existent de la còpia retirada: és més autònoma i detallada, evita remetre a un ID eliminat i té les mateixes lletres d’opcions. No s’inventa ni es reescriu cap explicació.

| ID conservat | Explicació triada | Motiu |
|---|---|---|
| q_217 | q_211 | Explica camps opcionals i variables; no remet a la còpia retirada. |
| q_222 | q_216 | Explica la desnormalització i la localitat sense remissió a un duplicat. |
| q_226 | q_220 | Detalla què passa amb una clau repetida i evita la remissió a q_220. |
| q_325 | q_319 | Inclou l’exemple de predicat insatisfactible i no remet a q_319. |
| q_384 | q_377 | Explica directament el bucket i la manca d’ordre, en lloc de «Mateixa raó que q_377». |
| q_409 | q_402 | Detalla el recorregut per blocs i que aplicable no implica més barat. |

A q_227, q_235, q_261, q_282, q_317, q_413, q_446, q_468, q_499 i q_500 es manté l’explicació pròpia. Les opcions permutades conserven les seves lletres; no es reutilitzen explicacions que n’indicarien una d’errònia. Algunes explicacions conservades encara esmenten la còpia antiga com a comparació; el seu raonament i les lletres correctes són autònoms.

## Progrés

La importació migra els IDs de les 16 parelles abans de substituir les preguntes, dins de la mateixa transacció. Les lletres seleccionades es tradueixen pel text de l’opció original guardada al navegador, no per la posició. Hi ha permutacions a q_221/q_227, q_229/q_235, q_255/q_261, q_276/q_282 i q_439/q_446. Es mantenen ID, rowid, data, resultat i sessió de cada resposta; l’última resposta continua determinant les fallades després de fusionar els dos IDs. Si el contingut o la resposta no es pot fer correspondre, es rebutja l’actualització i es fa rollback. La protecció davant d’altres IDs eliminats amb progrés continua activa.

## Retirada de q_74 i resultat final

`q_74` no es pot assignar al PDF. La pregunta oficial 74 correspon a `q_515`, amb contingut diferent. Es retira del banc actiu per deixar les 521 preguntes oficials. La importació en conserva literalment la pregunta, les opcions i l’explicació a `retired_questions`; totes les seves respostes passen a `retired_user_answers`, amb ID, lletra, resultat, sessió, data i rowid original. No es traspassa cap resposta seva a q_515. Les sessions i els seus resultats històrics es mantenen; aquesta pregunta deixa de formar part del repàs de fallades actiu.

L’arxiu és dins de la mateixa base de dades local del navegador, sense enviaments a un servidor ni una interfície nova. Es pot consultar amb `SELECT * FROM retired_questions` i `SELECT * FROM retired_user_answers ORDER BY original_rowid`. Les taules es creen quan es migra una base que conté q_74; una instal·lació nova no necessita arxivar res. Les fixtures de tests conserven les entrades originals v19 com a evidència immutable, no com a font editable del banc.

Resultat: 521 preguntes, IDs únics, números 1–521 en ordre, 75 temes. Es renumeren 298 entrades conservades, incloses les 24 del final. Enunciats, opcions, lletres correctes i temes de les preguntes conservades no canvien; només es copien les sis explicacions existents documentades més amunt. `sync_to_web.py` genera la còpia pública i incrementa DATA_VERSION una sola vegada, de 19 a 20. El PDF i la referència històrica no es modifiquen.

## Verificació local

| Comprovació executada | Resultat |
|---|---|
| `python scripts/sync_to_web.py` | Còpia pública generada; DATA_VERSION 19 → 20 |
| `node scripts/validate_questions_json.js` | 75 temes, 521 preguntes; format vàlid |
| `bun test web/tests` | 141 passen, 0 fallen; 9.134 expectatives |
| `npm run typecheck` | Passa |
| `npm run build` | Passa |
| `git diff --check` | Passa |
| Contrast complet amb la referència del PDF | 521 correspondències úniques, número, ordre, tema, enunciat, opcions i text correcte |
| Canònic i còpia pública | Idèntics byte a byte; IDs i números sense duplicats |
| Migració amb FK activades | 538 respostes preservades: 537 actives i 1 arxivada; reimportació idempotent |
| Errors d’importació i SQL | Rollback de preguntes, lletres migrades, arxiu, respostes i versió |

Les comprovacions anteriors són locals. La CI i els serveis de revisió remota es comproven després de publicar la PR.
