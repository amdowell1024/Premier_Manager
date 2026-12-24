/* Premier Manager 26/27 - La Liga, Serie A, Bundesliga, Ligue 1 and European/English opponents.
   Squads after the summer 2026 window (best effort; ratings are game estimates).
   Smaller clubs list their best-known players and are topped up with generated academy players. */
"use strict";
// KEY|Name|Short|League|rep|budget(£m)|stadium|capacity|manager|formation|colour1|colour2
const EU_CLUBS = `
RMA|Real Madrid|Real Madrid|ESP|96|110|Santiago Bernabéu|83186|José Mourinho|4-3-3|#ffffff|#febe10
BAR|Barcelona|Barcelona|ESP|95|70|Spotify Camp Nou|99354|Hansi Flick|4-2-3-1|#a50044|#004d98
ATM|Atlético Madrid|Atlético|ESP|90|60|Riyadh Air Metropolitano|70460|Diego Simeone|4-4-2|#cb3524|#272e61
ATH|Athletic Club|Athletic|ESP|82|35|San Mamés|53289||4-2-3-1|#ee2523|#ffffff
VIL|Villarreal|Villarreal|ESP|83|35|Estadio de la Cerámica|23500||4-4-2|#ffe667|#005187
BET|Real Betis|Betis|ESP|82|30|Benito Villamarín|60721||4-2-3-1|#00954c|#ffffff
RSO|Real Sociedad|Real Sociedad|ESP|80|30|Reale Arena|39500||4-3-3|#0067b1|#ffffff
CEL|Celta Vigo|Celta|ESP|76|20|Abanca-Balaídos|24870||3-4-3|#8ac3ee|#e5254e
SEV|Sevilla|Sevilla|ESP|77|20|Ramón Sánchez-Pizjuán|43883||4-2-3-1|#ffffff|#d4021d
VAL|Valencia|Valencia|ESP|76|20|Mestalla|49430||4-4-2|#ffffff|#ee3524
ESY|Espanyol|Espanyol|ESP|73|15|RCDE Stadium|40000||4-2-3-1|#007fc8|#ffffff
OSA|Osasuna|Osasuna|ESP|73|15|El Sadar|23576||4-4-2|#d91a21|#0a346f
GET|Getafe|Getafe|ESP|72|12|Coliseum|16500||4-4-2|#005999|#ffffff
RAY|Rayo Vallecano|Rayo|ESP|73|14|Estadio de Vallecas|14708||4-2-3-1|#ffffff|#e53027
ALA|Deportivo Alavés|Alavés|ESP|71|12|Mendizorroza|19840||4-4-2|#0761af|#ffffff
ELC|Elche|Elche|ESP|71|12|Martínez Valero|31388||4-4-2|#ffffff|#05642c
LEV|Levante|Levante|ESP|70|10|Ciutat de València|26354||4-4-2|#b4053f|#004d98
RAC|Racing Santander|Racing|ESP|68|10|El Sardinero|22222||4-2-3-1|#ffffff|#00704a
DEP|Deportivo La Coruña|Deportivo|ESP|69|12|Abanca-Riazor|32490||4-2-3-1|#ffffff|#005bab
MAL|Málaga|Málaga|ESP|67|8|La Rosaleda|30044||4-2-3-1|#87ceeb|#ffffff
INT|Inter|Inter|ITA|91|60|San Siro|75817|Cristian Chivu|3-5-2|#0068a8|#000000
MIL|AC Milan|Milan|ITA|87|55|San Siro|75817||3-4-3|#fb090b|#000000
NAP|Napoli|Napoli|ITA|88|50|Diego Armando Maradona|54726|Massimiliano Allegri|4-3-3|#12a0d7|#ffffff
JUV|Juventus|Juventus|ITA|87|55|Allianz Stadium|41507|Luciano Spalletti|3-4-3|#ffffff|#000000
ROM|Roma|Roma|ITA|84|40|Stadio Olimpico|70634||3-4-3|#8e1f2f|#f0bc42
COM|Como|Como|ITA|82|45|Stadio Giuseppe Sinigaglia|13602|Cesc Fàbregas|4-2-3-1|#0a3a7d|#ffffff
ATA|Atalanta|Atalanta|ITA|82|35|Gewiss Stadium|24950||3-4-3|#1e71b8|#000000
LAZ|Lazio|Lazio|ITA|78|25|Stadio Olimpico|70634||4-3-3|#87d8f7|#ffffff
BOL|Bologna|Bologna|ITA|79|25|Renato Dall'Ara|36462||4-2-3-1|#1a2f48|#a21c26
FIO|Fiorentina|Fiorentina|ITA|77|25|Artemio Franchi|43147||3-5-2|#482e92|#ffffff
TOR|Torino|Torino|ITA|74|15|Stadio Olimpico Grande Torino|28177||3-5-2|#8a1e03|#ffffff
GEN|Genoa|Genoa|ITA|72|12|Luigi Ferraris|33205||3-5-2|#ad1919|#002d62
UDI|Udinese|Udinese|ITA|72|12|Bluenergy Stadium|25144||3-5-2|#ffffff|#000000
CAG|Cagliari|Cagliari|ITA|70|10|Unipol Domus|16416||4-3-3|#a6192e|#002350
LEC|Lecce|Lecce|ITA|69|8|Via del Mare|31533|Eusebio Di Francesco|4-3-3|#ffd700|#e1251b
PAR|Parma|Parma|ITA|70|12|Ennio Tardini|22352||3-5-2|#ffd200|#003c7d
SAS|Sassuolo|Sassuolo|ITA|71|12|Mapei Stadium|21584||4-3-3|#00a752|#000000
VEN|Venezia|Venezia|ITA|66|8|Pier Luigi Penzo|11150|Giovanni Stroppa|3-5-2|#000000|#f26522
FRO|Frosinone|Frosinone|ITA|64|6|Benito Stirpe|16227||4-3-3|#fde100|#00339a
MZA|Monza|Monza|ITA|66|8|U-Power Stadium|16917||3-4-3|#e2001a|#ffffff
FCB|Bayern Munich|Bayern|GER|95|90|Allianz Arena|75024|Vincent Kompany|4-2-3-1|#dc052d|#ffffff
BVB|Borussia Dortmund|Dortmund|GER|88|55|Signal Iduna Park|81365||3-4-3|#fde100|#000000
B04|Bayer Leverkusen|Leverkusen|GER|85|45|BayArena|30210||3-4-3|#e32221|#000000
RBL|RB Leipzig|Leipzig|GER|82|45|Red Bull Arena|47069||4-2-3-1|#dd0741|#ffffff
VFB|VfB Stuttgart|Stuttgart|GER|80|30|MHPArena|60449||4-2-3-1|#ffffff|#e32219
SGE|Eintracht Frankfurt|Frankfurt|GER|79|30|Deutsche Bank Park|58000||4-2-3-1|#000000|#e1000f
TSG|Hoffenheim|Hoffenheim|GER|75|20|PreZero Arena|30150||4-4-2|#1961b5|#ffffff
SCF|SC Freiburg|Freiburg|GER|76|18|Europa-Park Stadion|34700||4-2-3-1|#000000|#e2001a
M05|Mainz 05|Mainz|GER|73|14|Mewa Arena|33305||3-5-2|#c3141e|#ffffff
BMG|Borussia Mönchengladbach|Gladbach|GER|73|16|Borussia-Park|54042||4-2-3-1|#ffffff|#000000
SVW|Werder Bremen|Bremen|GER|72|12|Weserstadion|42100||3-5-2|#1d9053|#ffffff
FCA|FC Augsburg|Augsburg|GER|71|10|WWK Arena|30660||3-4-3|#ba3733|#46714d
FCU|Union Berlin|Union|GER|71|10|An der Alten Försterei|22012||3-5-2|#eb1923|#ffffff
KOE|1. FC Köln|Köln|GER|70|10|RheinEnergieStadion|50000||4-2-3-1|#ffffff|#ed1c24
HSV|Hamburger SV|Hamburg|GER|70|12|Volksparkstadion|57000||3-4-3|#ffffff|#0a3f86
S04|Schalke 04|Schalke|GER|68|10|Veltins-Arena|62271||4-2-3-1|#004d9d|#ffffff
SVE|SV Elversberg|Elversberg|GER|64|5|Ursapharm-Arena|10000||4-2-3-1|#000000|#ffffff
SCP|SC Paderborn|Paderborn|GER|64|5|Home Deluxe Arena|15000|Ralf Kettemann|4-2-3-1|#005ca9|#000000
PSG|Paris Saint-Germain|PSG|FRA|94|90|Parc des Princes|47929|Luis Enrique|4-3-3|#004170|#da291c
LEN|RC Lens|Lens|FRA|80|20|Stade Bollaert-Delelis|38223||3-4-3|#ffe500|#e30613
LIL|Lille|Lille|FRA|78|25|Stade Pierre-Mauroy|50186||4-2-3-1|#e01e13|#20325f
LYO|Lyon|Lyon|FRA|79|25|Groupama Stadium|59186||4-2-3-1|#ffffff|#da001a
MAR|Marseille|Marseille|FRA|81|30|Orange Vélodrome|67394||4-2-3-1|#2faee0|#ffffff
ASM|AS Monaco|Monaco|FRA|80|35|Stade Louis II|16360|Filipe Luís|4-4-2|#e51b22|#ffffff
REN|Rennes|Rennes|FRA|76|20|Roazhon Park|29778||4-4-2|#e13327|#000000
NIC|Nice|Nice|FRA|74|15|Allianz Riviera|36178||3-4-3|#c8102e|#000000
STR|Strasbourg|Strasbourg|FRA|76|25|Stade de la Meinau|26109||3-4-3|#009fe3|#ffffff
TOU|Toulouse|Toulouse|FRA|72|12|Stadium de Toulouse|33150||3-4-3|#5c2e91|#ffffff
B29|Brest|Brest|FRA|71|10|Stade Francis-Le Blé|15931||4-3-3|#e2001a|#ffffff
AUX|Auxerre|Auxerre|FRA|69|8|Stade de l'Abbé-Deschamps|18541||3-4-3|#ffffff|#004b9c
ANG|Angers|Angers|FRA|67|6|Stade Raymond Kopa|19350||3-4-3|#000000|#ffffff
HAC|Le Havre|Le Havre|FRA|67|6|Stade Océane|25178||3-5-2|#87ceeb|#003f7d
LOR|Lorient|Lorient|FRA|67|6|Stade du Moustoir|18890||3-4-3|#f58220|#000000
PFC|Paris FC|Paris FC|FRA|71|20|Stade Jean-Bouin|19904||4-3-3|#1b2a48|#ffffff
TRO|Troyes|Troyes|FRA|64|5|Stade de l'Aube|21684||4-2-3-1|#00539f|#ffffff
LMA|Le Mans|Le Mans|FRA|63|4|MMArena|25000||4-4-2|#e2001a|#ffd500
`;

const EU_SQUADS = {
RMA: `Thibaut Courtois|GK|34|88
Andriy Lunin|GK|27|79
Trent Alexander-Arnold|RB|27|86
Denzel Dumfries|RB|30|82
Eder Militao|CB|28|84
Antonio Rudiger|CB|33|83
Dean Huijsen|CB|21|84|90
Ibrahima Konate|CB|27|85
Raul Asencio|CB|23|79
Marc Cucurella|LB|28|84
Alvaro Carreras|LB|23|83
Federico Valverde|CM/RB|28|88
Aurelien Tchouameni|DM|26|86
Eduardo Camavinga|CM|23|83
Jude Bellingham|AM|23|89
Bernardo Silva|AM/RW|32|85
Arda Guler|AM|21|84|90
Franco Mastantuono|RW|19|80|90
Yan Diomande|LW|19|82|91
Vinicius Junior|LW|26|89
Rodrygo|RW|25|84
Kylian Mbappe|ST|27|92
Carlos Espi|ST|21|74|84`,
BAR: `Joan Garcia|GK|25|85
Marc-Andre ter Stegen|GK|34|82
Jules Kounde|RB|27|85
Pau Cubarsi|CB|19|85|92
Eric Garcia|CB/DM|25|80
Andreas Christensen|CB|30|79
Alejandro Balde|LB|22|82
Gerard Martin|LB|24|76
Pedri|CM|23|90
Rodri|DM|30|88
Frenkie de Jong|CM|29|85
Gavi|CM|22|82
Fermin Lopez|AM|23|82
Dani Olmo|AM|28|83
Lamine Yamal|RW|19|91|96
Raphinha|LW/RW|29|87
Anthony Gordon|LW|25|84
Karim Adeyemi|LW/ST|24|81
Roony Bardghji|RW|20|74|85`,
ATM: `Jan Oblak|GK|33|85
Juan Musso|GK|32|76
Marcos Llorente|RB/CM|31|81
Nahuel Molina|RB|28|80
Cristian Romero|CB|28|85
Robin Le Normand|CB|30|80
David Hancko|CB/LB|28|81
Morten Hjulmand|DM|27|84
Koke|CM|34|78
Pablo Barrios|CM|23|82|87
Johnny Cardoso|DM|24|81
Alex Baena|AM|25|84
Kang-in Lee|AM/RW|25|81
Thiago Almada|AM|25|80
Giuliano Simeone|RW|23|80
Nico Gonzalez|LW|28|79
Julian Alvarez|ST|26|87
Alexander Sorloth|ST|30|81`,
ATH: `Unai Simon|GK|29|83
Dani Vivian|CB|27|80
Aymeric Laporte|CB|32|80
Yuri Berchiche|LB|36|73
Andoni Gorosabel|RB|30|75
Mikel Jauregizar|CM|22|80|86
Beñat Prados|CM|25|76
Oihan Sancet|AM|26|82
Nico Williams|LW|24|85
Inaki Williams|RW|32|79
Gorka Guruzeta|ST|29|77
Alex Berenguer|RW|31|77
Unai Gomez|AM|23|75`,
VIL: `Luiz Junior|GK|25|79
Renato Veiga|CB|23|80
Juan Foyth|CB|28|79
Willy Kambwala|CB|21|77
Sergi Cardona|LB|27|77
Dani Parejo|CM|37|79
Santi Comesana|CM|23|78
Pape Gueye|DM|27|79
Alberto Moleiro|AM|22|81|86
Tajon Buchanan|LW|27|78
Nicolas Pepe|RW|31|79
Georges Mikautadze|ST|26|79
Gerard Moreno|ST|34|78
Ayoze Perez|ST|33|80`,
BET: `Pau Lopez|GK|31|77
Hector Bellerin|RB|31|77
Natan|CB|25|77
Marc Bartra|CB|35|73
Ricardo Rodriguez|LB|34|74
Marc Roca|DM|29|79
Sergi Altimira|CM|25|77
Pablo Fornals|AM|30|79
Isco|AM|34|81
Giovani Lo Celso|AM|30|79
Antony|RW|26|82
Abde Ezzalzouli|LW|24|80
Cucho Hernandez|ST|27|79
Rodrigo Riquelme|LW|26|77
Cedric Bakambu|ST|35|72`,
RSO: `Alex Remiro|GK|31|81
Jon Aramburu|RB|24|77
Igor Zubeldia|CB|25|79
Duje Caleta-Car|CB|30|76
Sergio Gomez|LB|25|78
Luka Sucic|CM|23|78
Beñat Turrientes|CM|24|77
Brais Mendez|AM|29|79
Arsen Zakharyan|AM|23|78
Ander Barrenetxea|LW|24|79
Takefusa Kubo|RW|25|82
Mikel Oyarzabal|ST|29|82
Orri Oskarsson|ST|22|76`,
CEL: `Ionut Radu|GK|29|75
Javi Rueda|RB|24|74
Carl Starfelt|CB|31|75
Marcos Alonso|LB|35|73
Fran Beltran|CM|27|76
Ilaix Moriba|CM|23|76
Williot Swedberg|AM|22|75
Bryan Zaragoza|LW|25|76
Hugo Alvarez|RW|23|74
Borja Iglesias|ST|33|76
Ferran Jutgla|ST|27|75
Iago Aspas|ST|39|75`,
SEV: `Orjan Nyland|GK|35|74
Jose Angel Carmona|RB|25|74
Kike Salas|CB|24|75
Arouna Sangante|CB|24|74
Tanguy Nianzou|CB|24|74
Youssouf Fofana|DM|27|80
Lucien Agoume|CM|24|76
Djibril Sow|CM|29|76
Ruben Vargas|LW|28|77
Chidera Ejuke|LW|28|75
Isaac Romero|ST|26|75
Akor Adams|ST|26|76`,
VAL: `Stole Dimitrievski|GK|32|76
Dimitri Foulquier|RB|33|73
Cesar Tarrega|CB|24|77
Mouctar Diakhaby|CB|29|74
Jose Gaya|LB|31|77
Javi Guerra|CM|23|79
Pepelu|DM|27|76
Andre Almeida|AM|26|76
Diego Lopez|LW|24|77
Luis Rioja|RW|32|74
Hugo Duro|ST|26|76
Arnaut Danjuma|LW|29|75`,
ESY: `Marko Dmitrovic|GK|34|76
Omar El Hilali|RB|23|75
Leandro Cabrera|CB|35|74
Fernando Calero|CB|31|74
Carlos Romero|LB|24|76
Pol Lozano|CM|26|74
Edu Exposito|CM|30|75
Urko Gonzalez|CM|25|74
Jofre Carreras|RW|25|74
Javi Puado|ST|28|76
Roberto Fernandez|ST|24|74`,
OSA: `Sergio Herrera|GK|33|76
Valentin Rosier|RB|29|74
Alejandro Catena|CB|31|76
Enzo Boyomo|CB|24|75
Abel Bretones|LB|25|73
Lucas Torro|DM|31|75
Jon Moncayola|CM|28|75
Aimar Oroz|AM|25|76
Ruben Garcia|LW|33|73
Ante Budimir|ST|35|76
Raul Garcia|ST|25|73`,
GET: `David Soria|GK|33|77
Djene|CB|34|74
Domingos Duarte|CB|31|74
Juan Iglesias|RB|28|73
Diego Rico|LB|33|72
Mario Martin|CM|22|74
Luis Milla|CM|31|75
Mauro Arambarri|DM|30|75
Adrian Liso|RW|21|74
Borja Mayoral|ST|29|75
Christantus Uche|ST|23|73`,
RAY: `Augusto Batalla|GK|30|76
Andrei Ratiu|RB|28|77
Florian Lejeune|CB|35|74
Luiz Felipe|CB|29|75
Nobel Mendy|CB|21|74
Unai Lopez|CM|30|75
Oscar Valentin|DM|32|74
Isi Palazon|AM|31|77
Alvaro Garcia|LW|33|74
Jorge de Frutos|RW|29|75
Alemao|ST|28|73`,
ALA: `Antonio Sivera|GK|29|75
Nahuel Tenaglia|RB|30|73
Jon Pacheco|CB|25|74
Facundo Garces|CB|27|73
Antonio Blanco|CM|26|74
Jon Guridi|CM|31|74
Carlos Vicente|RW|27|74
Toni Martinez|ST|29|74
Mariano Diaz|ST|33|71`,
ELC: `Inaki Pena|GK|27|75
Pedro Bigas|CB|36|71
Adria Pedrosa|LB|28|72
Aleix Febas|CM|30|74
Marc Aguado|CM|26|73
Thomas Lemar|AM|30|75
Rafa Mir|ST|29|74
Andre Silva|ST|30|74`,
LEV: `Pablo Campos|GK|25|71
Unai Elgezabal|CB|33|71
Adrian de la Fuente|CB|25|72
Manu Sanchez|LB|25|72
Pablo Martinez|CM|28|73
Oriol Rey|DM|28|72
Carlos Alvarez|AM|23|75
Jeremy Toljan|RB|32|71
Ivan Romero|ST|25|72
Karl Etta Eyong|ST|23|74`,
RAC: `Jokin Ezkieta|GK|30|71
Alfonso Espino|LB|34|70
Javi Castro|CB|26|69
Inigo Sainz-Maza|CM|28|69
Peio Canales|AM|21|71
Andres Martin|RW|27|73
Suleiman Camara|LW|22|70
Asier Villalibre|ST|28|70`,
DEP: `German Parreño|GK|33|70
Pablo Vazquez|CB|31|70
Jose Maria Gimenez|CB|31|80
Marc Casado|CM/DM|23|76
Mario Soriano|AM|24|72
Yeremay Hernandez|LW|24|78|84
David Mella|RW|19|73|84
Zakaria Eddahchouri|ST|26|70`,
MAL: `Alfonso Herrero|GK|31|70
Einar Galilea|CB|31|68
Dani Lorenzo|CM|22|70
David Larrubia|RW|24|71
Joaquin Munoz|LW|27|69
Chupe|ST|28|70`,
INT: `Ivan Provedel|GK|32|80
Josep Martinez|GK|28|79
Yann Bisseck|CB|25|81
Manuel Akanji|CB|31|83
Alessandro Bastoni|CB|27|86
John Stones|CB|32|80
Stefan de Vrij|CB|34|77
Djed Spence|RB|26|79
Federico Dimarco|LB|28|84
Nicolo Barella|CM|29|86
Hakan Calhanoglu|DM|32|83
Piotr Zielinski|CM|32|79
Davide Frattesi|CM|26|79
Petar Sucic|CM|23|80
Curtis Jones|CM|25|80
Aleksandar Stankovic|DM|21|77|85
Lautaro Martinez|ST|29|87
Marcus Thuram|ST|29|84
Ange-Yoan Bonny|ST|23|79
Luis Henrique|RW|24|77`,
MIL: `Mike Maignan|GK|31|86
Fikayo Tomori|CB|28|80
Strahinja Pavlovic|CB|25|79
Matteo Gabbia|CB|26|78
Mario Gila|CB|25|81
Pervis Estupinan|LB|28|78
Davide Bartesaghi|LB|20|74|83
Alexis Saelemaekers|RW|27|79
Luka Modric|CM|40|81
Adrien Rabiot|CM|31|81
Samuele Ricci|DM|25|78
Ruben Loftus-Cheek|CM|30|77
Christian Pulisic|RW|27|83
Goncalo Ramos|ST|25|80
Santiago Gimenez|ST|25|78
Diego Moreira|LW|22|78|84`,
NAP: `Alex Meret|GK|29|79
Vanja Milinkovic-Savic|GK|29|78
Giovanni Di Lorenzo|RB|33|80
Alessandro Buongiorno|CB|27|82
Amir Rrahmani|CB|32|80
Sam Beukema|CB|28|79
Mathias Olivera|LB|29|78
Leonardo Spinazzola|LB|33|74
Stanislav Lobotka|DM|31|83
Frank Anguissa|CM|30|81
Scott McTominay|CM|29|84
Kevin De Bruyne|AM|35|84
Billy Gilmour|CM|25|79
Matteo Politano|RW|33|77
David Neres|RW|29|79
Noa Lang|LW|27|78
Rasmus Hojlund|ST|23|80|85
Romelu Lukaku|ST|33|79`,
JUV: `Mattia Perin|GK|33|76
Federico Gatti|CB|28|80
Gleison Bremer|CB|29|83
Pierre Kalulu|CB/RB|26|79
Jhon Lucumi|CB|28|79
Lloyd Kelly|CB|27|76
Andrea Cambiaso|LB|26|81
Manuel Locatelli|DM|28|81
Khephren Thuram|CM|25|81
Teun Koopmeiners|CM|28|79
Weston McKennie|CM|28|77
Pape Matar Sarr|CM|24|80
Kenan Yildiz|LW|21|86|91
Francisco Conceicao|RW|23|80
Edon Zhegrova|RW|27|79
Kerim Alajbegovic|AM|19|76|86
Randal Kolo Muani|ST|27|80
Jonathan David|ST|26|79
Jeff Ekhator|ST|20|70|81`,
ROM: `Mile Svilar|GK|26|84
Gianluca Mancini|CB|30|80
Evan Ndicka|CB|27|80
Mario Hermoso|CB|31|77
Wesley|RB|23|79
Angelino|LB|29|78
Manu Kone|CM|25|81
Bryan Cristante|CM|31|77
Neil El Aynaoui|CM|25|78
Lorenzo Pellegrini|AM|30|78
Matias Soule|RW|23|80
Donyell Malen|ST|27|81
Artem Dovbyk|ST|29|79
Santiago Castro|ST|22|78|84`,
COM: `Jean Butez|GK|31|78
Ignace Van der Brempt|RB|24|75
Marc-Oliver Kempf|CB|31|76
Jacobo Ramon|CB|21|77|84
Trevoh Chalobah|CB|27|81
Alex Valle|LB|22|76
Maximo Perrone|CM|23|79
Lucas Da Cunha|CM|24|79
Maxence Caqueret|CM|26|78
Nico Paz|AM|22|84|90
Jesus Rodriguez|LW|20|78|86
Assane Diao|RW|21|79|86
Jayden Addai|RW|21|76
Anastasios Douvikas|ST|27|78
Alvaro Morata|ST|33|77`,
ATA: `Marco Carnesecchi|GK|26|82
Odilon Kossounou|CB|25|79
Isak Hien|CB|27|80
Giorgio Scalvini|CB|22|79
Berat Djimsiti|CB|33|77
Davide Zappacosta|RB|34|75
Lorenzo Bernasconi|LB|23|76
Marten de Roon|DM|35|77
Ederson|CM|27|82
Mario Pasalic|CM|31|77
Lazar Samardzic|AM|24|78
Charles De Ketelaere|AM|25|82
Ademola Lookman|LW|28|82
Giacomo Raspadori|ST|26|78
Nikola Krstovic|ST|26|78`,
LAZ: `Christos Mandas|GK|25|78
Manuel Lazzari|RB|32|75
Alessio Romagnoli|CB|31|78
Adam Marusic|RB|33|75
Nuno Tavares|LB|26|78
Alfonso Pedraza|LB|30|74
Danilho Doekhi|CB|28|75
Nicolo Rovella|DM|24|80
Matteo Guendouzi|CM|27|80
Fisayo Dele-Bashiru|CM|24|75
Mattia Zaccagni|LW|31|79
Gustav Isaksen|RW|25|76
Boulaye Dia|ST|30|75
Tijjani Noslin|ST|27|74`,
BOL: `Lukasz Skorupski|GK|35|77
Emil Holm|RB|26|76
Torbjorn Heggem|CB|25|76
Nicolo Casale|CB|28|76
Juan Miranda|LB|26|77
Remo Freuler|CM|34|77
Lewis Ferguson|CM|27|81
Tommaso Pobega|CM|27|75
Jens Odgaard|AM|27|77
Riccardo Orsolini|RW|29|80
Nicolo Cambiaghi|LW|25|76
Jonathan Rowe|LW|23|77
Thijs Dallinga|ST|25|75
Ciro Immobile|ST|36|73`,
FIO: `David de Gea|GK|35|80
Dodo|RB|28|79
Marin Pongracic|CB|29|76
Luca Ranieri|CB|27|76
Pietro Comuzzo|CB|21|77|84
Robin Gosens|LB|32|76
Rolando Mandragora|CM|29|77
Nicolo Fagioli|CM|25|78
Cher Ndour|CM|21|74
Albert Gudmundsson|AM|29|78
Moise Kean|ST|26|81
Mateo Pellegrino|ST|24|76`,
TOR: `Franco Israel|GK|26|75
Guillermo Maripan|CB|32|75
Saul Coco|CB|29|74
Marcus Pedersen|RB|26|74
Nemanja Ilic|CM|25|76
Cesare Casadei|CM|23|75
Nikola Vlasic|AM|28|77
Cyril Ngonge|RW|26|75
Che Adams|ST|30|76
Duvan Zapata|ST|35|74`,
GEN: `Nicola Leali|GK|33|74
Johan Vasquez|CB|27|75
Leo Ostigard|CB|26|74
Aaron Martin|LB|29|74
Morten Frendrup|CM|25|76
Ruslan Malinovskyi|AM|33|75
Patrizio Masini|CM|25|72
Lorenzo Colombo|ST|24|74
Vitinha|ST|26|74`,
UDI: `Maduka Okoye|GK|26|75
Thomas Kristensen|CB|24|74
Oumar Solet|CB|26|77
Alessandro Zanoli|RB|25|73
Hassane Kamara|LB|32|73
Jesper Karlstrom|CM|31|74
Jurgen Ekkelenkamp|CM|26|74
Nicolo Zaniolo|AM|27|74
Keinan Davis|ST|28|75`,
CAG: `Elia Caprile|GK|25|75
Yerry Mina|CB|31|73
Sebastiano Luperto|CB|30|72
Gabriele Zappa|RB|27|71
Yael Obert|LB|23|71
Michel Adopo|CM|25|73
Matteo Prati|CM|22|73
Gianluca Gaetano|AM|26|74
Sebastiano Esposito|ST|24|74
Zito Luvumbo|LW|24|72`,
LEC: `Wladimiro Falcone|GK|31|75
Kialonda Gaspar|CB|29|72
Federico Baschirotto|CB|29|72
Antonino Gallo|LB|26|73
Ylber Ramadani|DM|30|73
Lassana Coulibaly|CM|29|74
Santiago Pierotti|RW|25|72
Francesco Camarda|ST|18|72|86
Nikola Stulic|ST|25|72`,
PAR: `Edoardo Corvi|GK|22|72
Enrico Delprato|CB|26|72
Lautaro Valenti|CB|27|72
Emanuele Valeri|LB|27|73
Mandela Keita|DM|24|73
Adrian Bernabe|CM|25|75
Hans Nicolussi Caviglia|CM|26|73
Benjamin Cremaschi|CM|21|72
Pontus Almqvist|RW|27|72
Patrick Cutrone|ST|28|72`,
SAS: `Arijanet Muric|GK|28|74
Sebastian Walukiewicz|CB|26|72
Josh Doig|LB|24|74
Nemanja Matic|DM|37|75
Kristian Thorstvedt|CM|27|74
Ismael Kone|CM|24|74
Domenico Berardi|RW|32|78
Armand Laurienté|LW|27|77
Andrea Pinamonti|ST|27|75`,
VEN: `Filip Stankovic|GK|24|72
Antonio Candela|RB|26|69
Gianluca Busio|CM|24|72
Gaetano Oristanio|AM|24|71
John Yeboah|RW|26|71
Christian Gytkjaer|ST|36|68`,
FRO: `Michele Cerofolini|GK|27|69
Ilario Monterisi|CB|25|68
Giuseppe Ambrosino|ST|23|69`,
MZA: `Semuel Pizzignacco|GK|27|70
Andrea Carboni|CB|25|70
Matteo Pessina|AM|29|72
Andrea Colpani|AM|27|72
Gianluca Caprari|ST|33|69`,
FCB: `Manuel Neuer|GK|40|81
Jonas Urbig|GK|23|78|85
Joshua Kimmich|DM/RB|31|87
Dayot Upamecano|CB|27|84
Jonathan Tah|CB|30|84
Kim Min-jae|CB|29|82
Josip Stanisic|RB/CB|26|79
Konrad Laimer|RB/CM|29|80
Alphonso Davies|LB|25|82
Nathaniel Brown|LB|23|80|85
Aleksandar Pavlovic|CM|22|84|89
Jamal Musiala|AM|23|89
Ismael Saibari|AM|25|81
Lennart Karl|AM|18|78|90
Michael Olise|RW|24|88
Luis Diaz|LW|29|86
Serge Gnabry|RW|31|80
Bara Sapoko Ndiaye|LW|19|72|86
Harry Kane|ST|33|89`,
BVB: `Gregor Kobel|GK|28|85
Nico Schlotterbeck|CB|26|83
Waldemar Anton|CB|30|79
Niklas Sule|CB|31|76
Ramy Bensebaini|LB|31|76
Julian Ryerson|RB|28|77
Yan Couto|RB|24|77
Daniel Svensson|LB|24|77
Felix Nmecha|CM|25|80
Marcel Sabitzer|CM|32|78
Jobe Bellingham|CM|21|79|86
Pascal Gross|CM|35|76
Julian Brandt|AM|30|80
Konstantinos Karetsas|AM|19|77|88
Ethan Nwaneri|AM|19|79|89
Maximilian Beier|ST|23|79
Serhou Guirassy|ST|30|84
Fabio Silva|ST|24|76`,
B04: `Mark Flekken|GK|33|78
Edmond Tapsoba|CB|27|81
Jarell Quansah|CB|23|79
Loic Bade|CB|26|78
Facundo Medina|CB|27|80
Robert Andrich|DM|31|78
Miguel Gutierrez|LB|25|81
Arthur|RB|23|74
Lucas Vazquez|RB|35|74
Aleix Garcia|CM|29|81
Equi Fernandez|CM|24|77
Claudio Echeverri|AM|20|79|88
Malik Tillman|AM|24|79
Ernest Poku|RW|24|77
Afonso Moreira|LW|21|77|85
Ibrahim Maza|CM|20|77|86
Patrik Schick|ST|30|81
Christian Kofane|ST|20|76|86`,
RBL: `Peter Gulacsi|GK|36|76
Maarten Vandevoordt|GK|24|76
David Raum|LB|28|79
Castello Lukeba|CB|23|80
Willi Orban|CB|34|78
Lukas Klostermann|CB|30|75
Ridle Baku|RB|28|77
Nicolas Seiwald|DM|25|79
Assan Ouedraogo|CM|20|79|88
Christoph Baumgartner|AM|27|80
Christopher Nkunku|AM/ST|28|81
Antonio Nusa|LW|21|79|87
Johan Bakayoko|RW|23|79
Brajan Gruda|AM|22|77
Romulo|ST|24|75
Conrad Harder|ST|21|75`,
VFB: `Fabian Bredlow|GK|31|74
Finn Jeltsch|CB|22|76
Jeff Chabot|CB|28|77
Ramon Hendriks|CB|25|76
Maximilian Mittelstadt|LB|29|77
Josha Vagnoman|RB|25|74
Angelo Stiller|DM|25|81
Atakan Karazor|DM|30|75
Bilal El Khannouss|AM|22|79
Chris Fuhrich|LW|28|78
Jamie Leweling|RW|25|78
Ermedin Demirovic|ST|28|79
Deniz Undav|ST|30|79`,
SGE: `Kaua Santos|GK|23|77
Robin Koch|CB|30|77
Arthur Theate|CB|26|78
Rasmus Kristensen|RB|29|75
Hugo Larsson|CM|21|79|86
Ellyes Skhiri|DM|31|77
Fares Chaibi|AM|23|78
Can Uzun|AM|21|78|87
Ritsu Doan|RW|28|78
Ansgar Knauff|RW|24|75
Jonathan Burkardt|ST|26|78
Elye Wahi|ST|23|76`,
TSG: `Oliver Baumann|GK|36|76
Ozan Kabak|CB|26|76
Robin Hranac|CB|27|75
Bernardo|LB|31|74
Alexander Prass|LB|25|76
Fisnik Asllani|ST|24|74
Andrej Kramaric|ST|35|77
Adam Hlozek|ST|24|75
Leon Avdullahu|CM|22|75
Grischa Promel|CM|31|73
Tim Lemperle|ST|24|74`,
SCF: `Noah Atubolu|GK|24|78
Matthias Ginter|CB|32|76
Philipp Lienhart|CB|30|75
Christian Gunter|LB|33|73
Lukas Kubler|RB|33|74
Maximilian Eggestein|CM|29|74
Patrick Osterhage|CM|26|74
Vincenzo Grifo|LW|33|76
Derry Scherhant|RW|23|73
Junior Adamu|ST|25|73
Jan-Niklas Beste|LW|27|75`,
M05: `Robin Zentner|GK|31|76
Danny da Costa|RB|33|72
Andreas Hanche-Olsen|CB|29|75
Dominik Kohr|DM|32|73
Nadiem Amiri|CM|29|76
Kaishu Sano|CM|25|75
Paul Nebel|AM|23|76
Lee Jae-sung|AM|34|74
Armindo Sieb|ST|23|72
Phillip Tietz|ST|29|72`,
BMG: `Moritz Nicolas|GK|29|76
Ko Itakura|CB|29|77
Marvin Friedrich|CB|30|73
Luca Netz|LB|23|74
Joe Scally|RB|23|74
Rocco Reitz|CM|24|75
Julian Weigl|DM|30|75
Kevin Stoger|AM|32|75
Franck Honorat|RW|29|76
Tim Kleindienst|ST|31|76
Shuto Machino|ST|27|74`,
SVW: `Karl Hein|GK|24|73
Mio Backhaus|GK|22|74
Marco Friedl|CB|28|74
Niklas Stark|CB|31|73
Amos Pieper|CB|28|73
Felix Agu|LB|26|72
Senne Lynen|CM|27|74
Jens Stage|CM|29|76
Marco Grull|LW|23|75
Justin Njinmah|ST|25|73
Keke Topp|ST|22|72`,
FCA: `Finn Dahmen|GK|28|74
Jeffrey Gouweleeuw|CB|35|71
Keven Schlotterbeck|CB|29|73
Chrislain Matsima|CB|24|73
Dimitrios Giannoulis|LB|30|72
Kristijan Jakic|CM|29|72
Faik Sakar|AM|22|70
Alexis Claude-Maurice|AM|28|74
Mert Komur|RW|21|72
Samuel Essende|ST|28|73`,
FCU: `Frederik Ronnow|GK|34|75
Diogo Leite|CB|27|74
Leopold Querfeld|CB|22|74
Christopher Trimmel|RB|39|69
Derrick Kohn|LB|27|73
Rani Khedira|DM|32|73
Andras Schafer|CM|27|72
Janik Haberer|CM|32|71
Jeong Woo-yeong|AM|27|72
Andrej Ilic|ST|26|74
Oliver Burke|ST|29|71`,
KOE: `Marvin Schwabe|GK|31|73
Timo Hubers|CB|30|72
Joel Schmied|CB|27|71
Leart Paqarada|LB|31|71
Eric Martel|DM|24|74
Dejan Ljubicic|CM|28|72
Linton Maina|RW|27|72
Florian Kainz|LW|33|71
Said El Mala|LW|20|76|86
Ragnar Ache|ST|28|72
Luca Waldschmidt|ST|30|72`,
HSV: `Daniel Heuer Fernandes|GK|33|73
Nicolas Capaldo|CB|27|72
Jordan Torunarigha|CB|28|71
Miro Muheim|LB|28|72
Daniel Elfadli|DM|29|72
Nicolai Remberg|CM|26|72
Albert Sambi Lokonga|CM|26|74
Immanuel Pherai|AM|25|72
Jean-Luc Dompe|LW|31|72
Ransford Konigsdorffer|ST|25|73
Robert Glatzel|ST|32|71`,
S04: `Loris Karius|GK|33|70
Nikola Katic|CB|29|72
Mertcan Ayhan|CB|25|69
Ron Schallenberg|DM|27|70
Kenan Karaman|ST|32|71
Moussa Sylla|ST|27|72
Christopher Antwi-Adjei|LW|32|69`,
SVE: `Nicolas Kristof|GK|27|67
Lukasz Poreba|CM|26|69
Maurice Krattenmacher|AM|24|70
Cole Campbell|AM|20|70|82`,
SCP: `Markus Schubert|GK|28|67
Sven Michel|ST|36|66
Filip Bilbija|AM|26|68`,
PSG: `Lucas Chevalier|GK|25|85
Matvey Safonov|GK|27|78
Achraf Hakimi|RB|27|88
Marquinhos|CB|32|84
Willian Pacho|CB|24|85
Illia Zabarnyi|CB|23|82
Lucas Beraldo|CB|22|80
Nuno Mendes|LB|24|87
Lucas Digne|LB|33|76
Vitinha|CM|26|88
Joao Neves|CM|21|88|92
Warren Zaire-Emery|CM|20|81|88
Fabian Ruiz|CM|30|82
Maghnes Akliouche|AM|24|83
Khvicha Kvaratskhelia|LW|25|88
Ousmane Dembele|RW/ST|29|88
Desire Doue|RW|21|86|92
Mika Godts|LW|21|78|86
Matias Fernandez-Pardo|LW|21|79|86
Ferran Torres|ST|26|79
Senny Mayulu|CM|20|74|84`,
LEN: `Robin Risser|GK|21|76
Jonathan Gradit|CB|34|75
Malang Sarr|CB|27|76
Samson Baidoo|CB|22|75
Ruben Aguilar|RB|33|74
Deiver Machado|LB|33|72
Adrien Thomasson|CM|32|76
Mamadou Sangare|CM|24|75
Andy Diouf|CM|23|76
Florian Thauvin|RW|33|77
Wesley Said|LW|31|75
Odsonne Edouard|ST|28|75`,
LIL: `Berke Ozer|GK|26|79
Alexsandro|CB|27|78
Nathan Ngoy|CB|23|76
Aissa Mandi|CB|34|74
Romain Perraud|LB|29|74
Benjamin Andre|CM|36|74
Ngal'ayel Mukau|CM|22|77
Hakon Arnar Haraldsson|AM|24|79
Osame Sahraoui|RW|25|76
Felix Correia|RW|25|76
Hamza Igamane|ST|23|77
Olivier Giroud|ST|39|74`,
LYO: `Dominik Greif|GK|29|78
Moussa Niakhate|CB|30|78
Clinton Mata|CB|33|75
Abner Vinicius|LB|26|74
Noham Kamara|LB|19|70|82
Corentin Tolisso|CM|32|77
Tyler Morton|CM|23|77
Mads Bidstrup|CM|25|75
Pavel Sulc|AM|26|77
Tomas Karabec|AM|23|75
Julien Duranville|RW|20|76|86
Ernest Nuamah|RW|22|74
Lois Openda|ST|26|80`,
MAR: `Jeffrey de Lange|GK|28|74
Nayef Aguerd|CB|30|79
Leonardo Balerdi|CB|27|79
Benjamin Pavard|CB|30|79
Amir Murillo|RB|30|76
Emerson Palmieri|LB|32|75
Pierre-Emile Hojbjerg|DM|31|80
Geoffrey Kondogbia|CM|33|74
Arthur Vermeeren|CM|21|77|85
Bilal Nadir|AM|22|76
Timothy Weah|RW|26|77
Igor Paixao|LW|26|80
Mason Greenwood|RW|24|84
Pierre-Emerick Aubameyang|ST|37|76`,
ASM: `Philipp Kohn|GK|28|77
Radoslaw Majecki|GK|26|75
Vanderson|RB|25|79
Thilo Kehrer|CB|30|76
Mohammed Salisu|CB|27|77
Sadibou Sane|CB|21|74|83
Denis Zakaria|DM|29|80
Lamine Camara|CM|22|78|85
Paul Pogba|CM|33|75
Aleksandr Golovin|AM|30|78
Takumi Minamino|AM|31|78
Ansu Fati|LW|23|77
Mathys Detourbet|LW|19|72|86
Folarin Balogun|ST|25|80
Matthis Abline|ST|23|78
Mika Biereth|ST|23|77`,
REN: `Brice Samba|GK|32|77
Abdelhamid Ait Boudlal|CB|20|73
Anthony Rouault|CB|25|75
Lilian Brassier|CB|27|74
Przemyslaw Frankowski|RB|31|74
Quentin Merlin|LB|24|74
Glen Kamara|CM|31|75
Djaoui Cisse|CM|22|74
Ludovic Blas|AM|28|75
Mousa Al-Tamari|RW|29|76
Breel Embolo|ST|29|76
Esteban Lepaul|ST|26|77`,
NIC: `Marcin Bulka|GK|27|78
Jonathan Clauss|RB|33|74
Moise Bombito|CB|26|76
Laurent Abergel|CM|33|73
Morgan Sanson|CM|31|74
Tanguy Ndombele|CM|29|74
Jeremie Boga|LW|29|74
Terem Moffi|ST|27|75`,
STR: `Guela Doue|RB|24|75
Mamadou Sarr|CB|21|77|84
Ismael Doukoure|CB|23|74
Mathis Amougou|CM|20|74
Sebastian Nanasi|LW|24|77
Joaquin Panichelli|ST|23|76
Abdoul Ouattara|RW|20|73`,
TOU: `Guillaume Restes|GK|21|75
Rasmus Nicolaisen|CB|29|74
Charlie Cresswell|CB|23|74
Mark McKenzie|CB|27|73
Gabriel Suazo|LB|29|72
Cristian Casseres|CM|26|74
Zakaria Aboukhlal|RW|26|75
Frank Magri|ST|27|73`,
B29: `Gregoire Coudert|GK|26|73
Brendan Chardonnet|CB|32|72
Hugo Magnetti|CM|28|71
Mahdi Camara|CM|28|74
Romain Del Castillo|RW|30|74
Ludovic Ajorque|ST|32|72`,
AUX: `Donovan Leon|GK|34|72
Elisha Owusu|CM|28|72
Kevin Danois|CM|21|72
Lassine Sinayoko|RW|26|74`,
ANG: `Anthony Lopes|GK|35|72
Branco van den Boomen|CM|30|72
Amine El Ouazzani|ST|25|70`,
HAC: `Arthur Desmas|GK|32|70
Abdoulaye Toure|CM|32|71`,
LOR: `Yvon Mvogo|GK|32|72`,
PFC: `Obed Nkambadio|GK|23|71
Ilan Kebbal|AM|27|74
Moses Simon|LW|31|74
Jonathan Ikone|RW|28|72
Willem Geubbels|ST|25|72`,
TRO: `Martin Adeline|AM|23|66`,
LMA: `Theo Pellenard|LB|27|65`,
};

// Clubs from outside the five big leagues (European entrants) and English lower-league FA Cup sides.
// Their squads are generated when you play them. KEY|Name|Short|Country|strength|colour1|colour2
const LITE_CLUBS = `
SPO|Sporting CP|Sporting|POR|77|#008057|#ffffff
POR|FC Porto|Porto|POR|76|#003893|#ffffff
BEN|Benfica|Benfica|POR|77|#e30613|#ffffff
BRA|Braga|Braga|POR|71|#e2001a|#ffffff
TRR|Torreense|Torreense|POR|62|#e2001a|#1d1d1b
CLB|Club Brugge|Club Brugge|BEL|73|#0061ad|#000000
USG|Union Saint-Gilloise|Union SG|BEL|70|#ffd500|#003da5
AND|Anderlecht|Anderlecht|BEL|69|#4c2683|#ffffff
PSV|PSV Eindhoven|PSV|NED|75|#ed1c24|#ffffff
FEY|Feyenoord|Feyenoord|NED|74|#ffffff|#e2001a
AJA|Ajax|Ajax|NED|73|#ffffff|#d2122e
AZA|AZ Alkmaar|AZ|NED|71|#e2001a|#ffffff
NEC|NEC Nijmegen|NEC|NED|67|#e2001a|#00a651
TWE|FC Twente|Twente|NED|69|#e2001a|#ffffff
BOD|Bodo/Glimt|Bodo/Glimt|NOR|71|#ffd500|#000000
VIK|Viking|Viking|NOR|65|#003c7e|#ffffff
LIS|Lillestrom|Lillestrom|NOR|63|#ffd500|#000000
FEN|Fenerbahce|Fenerbahce|TUR|76|#ffed00|#002d62
GAL|Galatasaray|Galatasaray|TUR|77|#a90432|#fdb912
BJK|Besiktas|Besiktas|TUR|73|#000000|#ffffff
SHA|Shakhtar Donetsk|Shakhtar|UKR|71|#f58220|#000000
SLA|Slavia Prague|Slavia|CZE|70|#e2001a|#ffffff
SPA|Sparta Prague|Sparta|CZE|69|#8a1538|#ffffff
PLZ|Viktoria Plzen|Plzen|CZE|67|#e2001a|#005ca9
SLO|Slovan Bratislava|Slovan|SVK|66|#5aa9e6|#ffffff
AEK|AEK Athens|AEK|GRE|69|#ffd500|#000000
OLY|Olympiacos|Olympiacos|GRE|72|#e2001a|#ffffff
OFI|OFI Crete|OFI|GRE|62|#000000|#ffffff
LAS|LASK|LASK|AUT|66|#000000|#ffffff
SAL|Red Bull Salzburg|Salzburg|AUT|71|#e2001a|#ffffff
STU|Sturm Graz|Sturm|AUT|67|#000000|#ffffff
SAB|Sabah|Sabah|AZE|63|#1c3f94|#ffffff
FER|Ferencvaros|Ferencvaros|HUN|67|#00843d|#ffffff
DZG|Dinamo Zagreb|Dinamo|CRO|68|#0039a6|#ffffff
CLT|Celtic|Celtic|SCO|70|#018749|#ffffff
RAN|Rangers|Rangers|SCO|69|#1b458f|#ffffff
LPO|Lech Poznan|Lech|POL|66|#005ca9|#ffffff
JAG|Jagiellonia|Jagiellonia|POL|64|#ffd500|#e2001a
CJE|Celje|Celje|SVN|63|#ffd500|#003c7e
OMO|Omonia Nicosia|Omonia|CYP|63|#00843d|#ffffff
HBS|Hapoel Beer-Sheva|Beer-Sheva|ISR|63|#e2001a|#ffffff
LVS|Levski Sofia|Levski|BUL|63|#0039a6|#ffffff
ARA|Ararat-Armenia|Ararat|ARM|61|#e2001a|#002d62
YBO|Young Boys|Young Boys|SUI|68|#ffd500|#000000
CZV|Red Star Belgrade|Red Star|SRB|69|#e2001a|#ffffff
FCK|FC Copenhagen|Copenhagen|DEN|69|#ffffff|#0039a6
FCM|Midtjylland|Midtjylland|DEN|68|#000000|#e2001a
E_SHW|Sheffield Wednesday|Sheff Wed|ENG|63|#4b8bd4|#ffffff
E_SHU|Sheffield United|Sheff Utd|ENG|67|#ee2737|#ffffff
E_NOR|Norwich City|Norwich|ENG|66|#fff200|#00a650
E_WAT|Watford|Watford|ENG|66|#fbee23|#000000
E_BRC|Bristol City|Bristol City|ENG|66|#e21b23|#ffffff
E_MIL|Millwall|Millwall|ENG|66|#001d5e|#ffffff
E_QPR|Queens Park Rangers|QPR|ENG|65|#1d5ba4|#ffffff
E_STK|Stoke City|Stoke|ENG|65|#e03a3e|#ffffff
E_PNE|Preston North End|Preston|ENG|65|#ffffff|#001d5e
E_BLB|Blackburn Rovers|Blackburn|ENG|65|#009ee0|#ffffff
E_DER|Derby County|Derby|ENG|65|#ffffff|#000000
E_SWA|Swansea City|Swansea|ENG|65|#ffffff|#000000
E_POM|Portsmouth|Portsmouth|ENG|64|#001489|#ffffff
E_OXF|Oxford United|Oxford|ENG|63|#fff200|#001d5e
E_CHA|Charlton Athletic|Charlton|ENG|63|#d4021d|#ffffff
E_BIR|Birmingham City|Birmingham|ENG|67|#0000ff|#ffffff
E_WRX|Wrexham|Wrexham|ENG|66|#d71920|#ffffff
E_WBA|West Bromwich Albion|West Brom|ENG|66|#122f67|#ffffff
E_LUT|Luton Town|Luton|ENG|63|#f78f1e|#002d62
E_BOL|Bolton Wanderers|Bolton|ENG|62|#ffffff|#263c7e
E_HUD|Huddersfield Town|Huddersfield|ENG|62|#0073d2|#ffffff
E_BAR|Barnsley|Barnsley|ENG|60|#e2001a|#ffffff
E_STO|Stockport County|Stockport|ENG|62|#005daa|#ffffff
E_REA|Reading|Reading|ENG|61|#004494|#ffffff
E_WIG|Wigan Athletic|Wigan|ENG|61|#1d59af|#ffffff
E_PET|Peterborough United|Peterborough|ENG|60|#0b5ea8|#ffffff
E_LIN|Lincoln City|Lincoln|ENG|61|#e2001a|#ffffff
E_BRA|Bradford City|Bradford|ENG|60|#f2b035|#870f1a
E_CAR|Cardiff City|Cardiff|ENG|62|#0070b5|#ffffff
E_PLY|Plymouth Argyle|Plymouth|ENG|61|#00573f|#ffffff
E_ROT|Rotherham United|Rotherham|ENG|60|#e2001a|#ffffff
E_DON|Doncaster Rovers|Doncaster|ENG|59|#e2001a|#ffffff
E_EXE|Exeter City|Exeter|ENG|58|#e2001a|#ffffff
E_MAN|Mansfield Town|Mansfield|ENG|58|#ffd500|#005ca9
E_BPL|Blackpool|Blackpool|ENG|59|#f68712|#ffffff
E_LOR|Leyton Orient|Leyton Orient|ENG|59|#e2001a|#ffffff
E_WYC|Wycombe Wanderers|Wycombe|ENG|59|#88d1f1|#002d62
E_NOT|Notts County|Notts County|ENG|57|#000000|#ffffff
E_MKD|MK Dons|MK Dons|ENG|57|#ffffff|#000000
E_WIM|AFC Wimbledon|Wimbledon|ENG|57|#002d62|#ffd500
`;

const UCL_2026 = ["PSG", "FCB", "RMA", "LIV", "INT", "MCI", "ARS", "BAR", "ATM", "BVB", "ROM", "SPO", "AVL", "POR", "MUN", "CLB", "BET", "PSV",
  "FEY", "LIL", "BOD", "NAP", "RBL", "VIL", "FEN", "SHA", "GAL", "SLA", "SLO", "VFB", "AEK", "LAS", "COM", "LEN", "VIK", "SAB"];
const UEL_2026 = ["B04", "BEN", "JUV", "MIL", "LYO", "AZA", "OLY", "RSO", "MAR", "FER", "PLZ", "USG", "DZG", "SAL", "CLT", "SPA", "REN", "AND",
  "STU", "LPO", "CRY", "BOU", "SUN", "CJE", "JAG", "OMO", "CEL", "TSG", "BJK", "TRR", "HBS", "NEC", "OFI", "LIS", "LVS", "ARA"];
