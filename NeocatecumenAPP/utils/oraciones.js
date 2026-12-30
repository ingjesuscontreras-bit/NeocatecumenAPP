/**
 * utils/oraciones.js
 * Textos de oraciones tradicionales de la Iglesia (uso libre).
 * Cada oración tiene "partes":
 *   { tipo: 'p', texto }      → párrafo normal
 *   { tipo: 'v', texto }      → versículo (lo dice quien guía) ℣
 *   { tipo: 'r', texto }      → respuesta (lo dicen todos) ℟
 *   { tipo: 'sub', texto }    → subtítulo
 *   { tipo: 'nota', texto }   → indicación en cursiva
 *   { tipo: 'lista', items, respuesta } → letanía (cada línea + respuesta)
 */

const p = (texto) => ({ tipo: 'p', texto });
const v = (texto) => ({ tipo: 'v', texto });
const r = (texto) => ({ tipo: 'r', texto });
const sub = (texto) => ({ tipo: 'sub', texto });
const nota = (texto) => ({ tipo: 'nota', texto });

export const TEXTO_PADRE_NUESTRO =
  'Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.';

export const TEXTO_AVE_MARIA =
  'Dios te salve, María, llena eres de gracia, el Señor es contigo. Bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.';

export const TEXTO_GLORIA =
  'Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.';

export const TEXTO_OH_JESUS =
  'Oh Jesús mío, perdona nuestros pecados, líbranos del fuego del infierno, lleva al cielo a todas las almas, especialmente a las más necesitadas de tu misericordia.';

export const TEXTO_SENAL_CRUZ =
  'Por la señal de la santa cruz, de nuestros enemigos líbranos, Señor, Dios nuestro. En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.';

export const TEXTO_CREDO_APOSTOLICO =
  'Creo en Dios, Padre todopoderoso, Creador del cielo y de la tierra. Creo en Jesucristo, su único Hijo, nuestro Señor, que fue concebido por obra y gracia del Espíritu Santo, nació de Santa María Virgen, padeció bajo el poder de Poncio Pilato, fue crucificado, muerto y sepultado, descendió a los infiernos, al tercer día resucitó de entre los muertos, subió a los cielos y está sentado a la derecha de Dios, Padre todopoderoso. Desde allí ha de venir a juzgar a vivos y muertos. Creo en el Espíritu Santo, la santa Iglesia católica, la comunión de los santos, el perdón de los pecados, la resurrección de la carne y la vida eterna. Amén.';

const PARTES_SALVE = [
  p('Dios te salve, Reina y Madre de misericordia, vida, dulzura y esperanza nuestra; Dios te salve. A ti llamamos los desterrados hijos de Eva; a ti suspiramos, gimiendo y llorando en este valle de lágrimas. Ea, pues, Señora, abogada nuestra, vuelve a nosotros esos tus ojos misericordiosos; y después de este destierro muéstranos a Jesús, fruto bendito de tu vientre. ¡Oh clementísima, oh piadosa, oh dulce Virgen María!'),
  v('Ruega por nosotros, santa Madre de Dios.'),
  r('Para que seamos dignos de alcanzar las promesas de nuestro Señor Jesucristo. Amén.'),
];

const PARTES_LETANIA = [
  nota('Quien guía dice cada invocación y todos responden.'),
  {
    tipo: 'pares',
    items: [
      ['Señor, ten piedad.', 'Señor, ten piedad.'],
      ['Cristo, ten piedad.', 'Cristo, ten piedad.'],
      ['Señor, ten piedad.', 'Señor, ten piedad.'],
      ['Cristo, óyenos.', 'Cristo, óyenos.'],
      ['Cristo, escúchanos.', 'Cristo, escúchanos.'],
    ],
  },
  {
    tipo: 'lista',
    respuesta: 'ten piedad de nosotros.',
    items: [
      'Dios, Padre celestial,',
      'Dios Hijo, Redentor del mundo,',
      'Dios Espíritu Santo,',
      'Santísima Trinidad, un solo Dios,',
    ],
  },
  {
    tipo: 'lista',
    respuesta: 'ruega por nosotros.',
    items: [
      'Santa María,',
      'Santa Madre de Dios,',
      'Santa Virgen de las vírgenes,',
      'Madre de Cristo,',
      'Madre de la Iglesia,',
      'Madre de la misericordia,',
      'Madre de la divina gracia,',
      'Madre de la esperanza,',
      'Madre purísima,',
      'Madre castísima,',
      'Madre siempre virgen,',
      'Madre inmaculada,',
      'Madre amable,',
      'Madre admirable,',
      'Madre del buen consejo,',
      'Madre del Creador,',
      'Madre del Salvador,',
      'Virgen prudentísima,',
      'Virgen digna de veneración,',
      'Virgen digna de alabanza,',
      'Virgen poderosa,',
      'Virgen clemente,',
      'Virgen fiel,',
      'Espejo de justicia,',
      'Trono de la sabiduría,',
      'Causa de nuestra alegría,',
      'Vaso espiritual,',
      'Vaso digno de honor,',
      'Vaso de insigne devoción,',
      'Rosa mística,',
      'Torre de David,',
      'Torre de marfil,',
      'Casa de oro,',
      'Arca de la alianza,',
      'Puerta del cielo,',
      'Estrella de la mañana,',
      'Salud de los enfermos,',
      'Refugio de los pecadores,',
      'Consuelo de los migrantes,',
      'Consuelo de los afligidos,',
      'Auxilio de los cristianos,',
      'Reina de los ángeles,',
      'Reina de los patriarcas,',
      'Reina de los profetas,',
      'Reina de los apóstoles,',
      'Reina de los mártires,',
      'Reina de los confesores,',
      'Reina de las vírgenes,',
      'Reina de todos los santos,',
      'Reina concebida sin pecado original,',
      'Reina asunta a los cielos,',
      'Reina del santísimo Rosario,',
      'Reina de la familia,',
      'Reina de la paz,',
    ],
  },
  {
    tipo: 'pares',
    items: [
      ['Cordero de Dios, que quitas el pecado del mundo,', 'perdónanos, Señor.'],
      ['Cordero de Dios, que quitas el pecado del mundo,', 'escúchanos, Señor.'],
      ['Cordero de Dios, que quitas el pecado del mundo,', 'ten misericordia de nosotros.'],
    ],
  },
  v('Ruega por nosotros, santa Madre de Dios.'),
  r('Para que seamos dignos de alcanzar las promesas de nuestro Señor Jesucristo.'),
  sub('Oremos'),
  p('Te rogamos, Señor Dios nuestro, que concedas a tus siervos gozar de perpetua salud de alma y cuerpo, y, por la gloriosa intercesión de la bienaventurada siempre Virgen María, seamos librados de las tristezas presentes y gocemos de la eterna alegría. Por Cristo nuestro Señor. Amén.'),
];

export const ORACION_FINAL_ROSARIO =
  'Oh Dios, cuyo Hijo unigénito, con su vida, muerte y resurrección, nos alcanzó el premio de la vida eterna, concédenos que, venerando estos misterios en el santo Rosario de la bienaventurada Virgen María, imitemos lo que contienen y alcancemos lo que prometen. Por el mismo Cristo nuestro Señor. Amén.';

// ---------- Lista de oraciones ----------
export const ORACIONES = [
  // Básicas
  { id: 'senal', grupo: 'basicas', titulo: 'Señal de la Cruz', icono: 'add-outline', partes: [p(TEXTO_SENAL_CRUZ)] },
  { id: 'padrenuestro', grupo: 'basicas', titulo: 'Padre Nuestro', icono: 'sunny-outline', partes: [p(TEXTO_PADRE_NUESTRO)] },
  { id: 'avemaria', grupo: 'basicas', titulo: 'Ave María', icono: 'rose-outline', partes: [p(TEXTO_AVE_MARIA)] },
  { id: 'gloria', grupo: 'basicas', titulo: 'Gloria', icono: 'star-outline', partes: [p(TEXTO_GLORIA)] },
  { id: 'credoapostolico', grupo: 'basicas', titulo: 'Credo de los Apóstoles', icono: 'book-outline', partes: [p(TEXTO_CREDO_APOSTOLICO)] },
  {
    id: 'credoniceno',
    grupo: 'basicas',
    titulo: 'Credo Niceno-Constantinopolitano',
    icono: 'book-outline',
    partes: [
      nota('Es el Credo que se reza en la Misa del domingo.'),
      p('Creo en un solo Dios, Padre todopoderoso, Creador del cielo y de la tierra, de todo lo visible y lo invisible.'),
      p('Creo en un solo Señor, Jesucristo, Hijo único de Dios, nacido del Padre antes de todos los siglos: Dios de Dios, Luz de Luz, Dios verdadero de Dios verdadero, engendrado, no creado, de la misma naturaleza del Padre, por quien todo fue hecho; que por nosotros, los hombres, y por nuestra salvación bajó del cielo, y por obra del Espíritu Santo se encarnó de María, la Virgen, y se hizo hombre; y por nuestra causa fue crucificado en tiempos de Poncio Pilato; padeció y fue sepultado, y resucitó al tercer día, según las Escrituras, y subió al cielo, y está sentado a la derecha del Padre; y de nuevo vendrá con gloria para juzgar a vivos y muertos, y su reino no tendrá fin.'),
      p('Creo en el Espíritu Santo, Señor y dador de vida, que procede del Padre y del Hijo, que con el Padre y el Hijo recibe una misma adoración y gloria, y que habló por los profetas.'),
      p('Creo en la Iglesia, que es una, santa, católica y apostólica. Confieso que hay un solo bautismo para el perdón de los pecados. Espero la resurrección de los muertos y la vida del mundo futuro. Amén.'),
    ],
  },

  // A la Virgen María
  { id: 'salve', grupo: 'maria', titulo: 'Salve', icono: 'heart-outline', partes: PARTES_SALVE },
  {
    id: 'angelus',
    grupo: 'maria',
    titulo: 'Ángelus',
    icono: 'notifications-outline',
    partes: [
      nota('Se reza al mediodía (y tradicionalmente también a las 6 de la mañana y a las 6 de la tarde). En el tiempo de Pascua se reza en su lugar el Regina Coeli.'),
      v('El ángel del Señor anunció a María.'),
      r('Y concibió por obra del Espíritu Santo.'),
      p(TEXTO_AVE_MARIA),
      v('He aquí la esclava del Señor.'),
      r('Hágase en mí según tu palabra.'),
      p(TEXTO_AVE_MARIA),
      v('Y el Verbo se hizo carne.'),
      r('Y habitó entre nosotros.'),
      p(TEXTO_AVE_MARIA),
      v('Ruega por nosotros, santa Madre de Dios.'),
      r('Para que seamos dignos de alcanzar las promesas de nuestro Señor Jesucristo.'),
      sub('Oremos'),
      p('Derrama, Señor, tu gracia en nuestros corazones, para que los que, por el anuncio del ángel, hemos conocido la encarnación de Cristo, tu Hijo, por su pasión y su cruz seamos llevados a la gloria de la resurrección. Por Jesucristo nuestro Señor. Amén.'),
    ],
  },
  {
    id: 'reginacoeli',
    grupo: 'maria',
    titulo: 'Regina Coeli',
    icono: 'sparkles-outline',
    partes: [
      nota('Se reza en lugar del Ángelus durante el tiempo de Pascua.'),
      v('Reina del cielo, alégrate; aleluya.'),
      r('Porque el que mereciste llevar en tu seno; aleluya.'),
      v('Ha resucitado, según predijo; aleluya.'),
      r('Ruega por nosotros a Dios; aleluya.'),
      v('Gózate y alégrate, Virgen María; aleluya.'),
      r('Porque en verdad ha resucitado el Señor; aleluya.'),
      sub('Oremos'),
      p('Oh Dios, que por la resurrección de tu Hijo, nuestro Señor Jesucristo, te has dignado dar la alegría al mundo, concédenos que, por su Madre, la Virgen María, alcancemos los gozos de la vida eterna. Por Cristo nuestro Señor. Amén.'),
    ],
  },
  {
    id: 'magnificat',
    grupo: 'maria',
    titulo: 'Magnificat',
    icono: 'musical-notes-outline',
    partes: [
      nota('Cántico de la Virgen María (Lucas 1, 46-55).'),
      p('Proclama mi alma la grandeza del Señor, se alegra mi espíritu en Dios, mi salvador; porque ha mirado la humildad de su esclava.'),
      p('Desde ahora me felicitarán todas las generaciones, porque el Poderoso ha hecho obras grandes por mí: su nombre es santo, y su misericordia llega a sus fieles de generación en generación.'),
      p('Él hace proezas con su brazo: dispersa a los soberbios de corazón, derriba del trono a los poderosos y enaltece a los humildes, a los hambrientos los colma de bienes y a los ricos los despide vacíos.'),
      p('Auxilia a Israel, su siervo, acordándose de la misericordia —como lo había prometido a nuestros padres— en favor de Abrahán y su descendencia por siempre.'),
      p(TEXTO_GLORIA),
    ],
  },
  {
    id: 'bajotuamparo',
    grupo: 'maria',
    titulo: 'Bajo tu amparo',
    icono: 'shield-outline',
    partes: [
      p('Bajo tu amparo nos acogemos, santa Madre de Dios; no deseches las súplicas que te dirigimos en nuestras necesidades, antes bien, líbranos de todo peligro, ¡oh Virgen gloriosa y bendita!'),
    ],
  },
  {
    id: 'acordaos',
    grupo: 'maria',
    titulo: 'Acordaos',
    icono: 'hand-left-outline',
    partes: [
      p('Acordaos, oh piadosísima Virgen María, que jamás se ha oído decir que ninguno de los que han acudido a vuestra protección, implorando vuestra asistencia y reclamando vuestro socorro, haya sido abandonado de vos. Animado con esta confianza, a vos también acudo, oh Madre, Virgen de las vírgenes, y aunque gimiendo bajo el peso de mis pecados, me atrevo a comparecer ante vuestra presencia soberana. No desechéis, oh Madre de Dios, mis humildes súplicas; antes bien, escuchadlas y acogedlas benignamente. Amén.'),
    ],
  },
  { id: 'letania', grupo: 'maria', titulo: 'Letanía de la Virgen', icono: 'list-outline', partes: PARTES_LETANIA },

  // Perdón y misericordia
  {
    id: 'yoconfieso',
    grupo: 'perdon',
    titulo: 'Yo confieso',
    icono: 'person-outline',
    partes: [
      p('Yo confieso ante Dios todopoderoso y ante ustedes, hermanos, que he pecado mucho de pensamiento, palabra, obra y omisión. Por mi culpa, por mi culpa, por mi gran culpa. Por eso ruego a santa María, siempre Virgen, a los ángeles, a los santos y a ustedes, hermanos, que intercedan por mí ante Dios, nuestro Señor. Amén.'),
    ],
  },
  {
    id: 'actocontricion',
    grupo: 'perdon',
    titulo: 'Acto de contrición',
    icono: 'water-outline',
    partes: [
      nota('Se reza antes o durante la confesión, y también cada noche al examinar el día.'),
      p('Señor mío Jesucristo, Dios y Hombre verdadero, Creador, Padre y Redentor mío; por ser Tú quien eres, Bondad infinita, y porque te amo sobre todas las cosas, me pesa de todo corazón haberte ofendido; también me pesa porque puedes castigarme con las penas del infierno. Ayudado de tu divina gracia, propongo firmemente nunca más pecar, confesarme y cumplir la penitencia que me fuere impuesta. Amén.'),
    ],
  },
  {
    id: 'coronilla',
    grupo: 'perdon',
    titulo: 'Coronilla de la Divina Misericordia',
    icono: 'heart-circle-outline',
    guiado: 'coronilla', // se abre guiada paso a paso, como el Rosario
    partes: [],
  },

  // Eucaristía
  {
    id: 'adoracion',
    grupo: 'eucaristia',
    titulo: 'Adoración eucarística',
    icono: 'sunny-outline',
    partes: [
      nota('Para rezar ante el Santísimo Sacramento.'),
      v('Bendito y alabado sea el Santísimo Sacramento del Altar.'),
      r('Sea por siempre bendito y alabado.'),
      sub('Oración del Ángel de Fátima'),
      p('Dios mío, yo creo, adoro, espero y te amo. Te pido perdón por los que no creen, no adoran, no esperan y no te aman.'),
      sub('Tantum ergo'),
      p('Tantum ergo Sacramentum\nveneremur cernui:\net antiquum documentum\nnovo cedat ritui:\npraestet fides supplementum\nsensuum defectui.'),
      p('Genitori, Genitoque\nlaus et iubilatio,\nsalus, honor, virtus quoque\nsit et benedictio:\nprocedenti ab utroque\ncompar sit laudatio. Amen.'),
    ],
  },
  {
    id: 'adorote',
    grupo: 'eucaristia',
    titulo: 'Adoro te devote (latín)',
    icono: 'musical-notes-outline',
    partes: [
      nota('Himno de Santo Tomás de Aquino a la Eucaristía.'),
      p('Adoro te devote, latens Deitas,\nquae sub his figuris vere latitas:\ntibi se cor meum totum subicit,\nquia te contemplans totum deficit.'),
      p('Visus, tactus, gustus in te fallitur,\nsed auditu solo tuto creditur;\ncredo quidquid dixit Dei Filius:\nnil hoc verbo Veritatis verius.'),
      p('In cruce latebat sola Deitas,\nat hic latet simul et humanitas;\nambo tamen credens atque confitens,\npeto quod petivit latro paenitens.'),
      p('Plagas, sicut Thomas, non intueor;\nDeum tamen meum te confiteor;\nfac me tibi semper magis credere,\nin te spem habere, te diligere.'),
      p('O memoriale mortis Domini!\npanis vivus, vitam praestans homini!\npraesta meae menti de te vivere\net te illi semper dulce sapere.'),
      p('Pie pellicane, Iesu Domine,\nme immundum munda tuo sanguine.\nCuius una stilla salvum facere\ntotum mundum quit ab omni scelere.'),
      p('Iesu, quem velatum nunc aspicio,\noro fiat illud quod tam sitio;\nut te revelata cernens facie,\nvisu sim beatus tuae gloriae. Amen.'),
    ],
  },
  {
    id: 'laudasion',
    grupo: 'eucaristia',
    titulo: 'Lauda Sion (latín)',
    icono: 'musical-notes-outline',
    partes: [
      nota('Secuencia de la solemnidad del Corpus Christi, de Santo Tomás de Aquino.'),
      p("Lauda Sion Salvatorem,\nlauda ducem et pastorem,\nin hymnis et canticis."),
      p("Quantum potes, tantum aude:\nquia maior omni laude,\nnec laudare sufficis."),
      p("Laudis thema specialis,\npanis vivus et vitalis\nhodie proponitur."),
      p("Quem in sacrae mensa cenae,\nturbae fratrum duodenae\ndatum non ambigitur."),
      p("Sit laus plena, sit sonora,\nsit iucunda, sit decora\nmentis iubilatio."),
      p("Dies enim solemnis agitur,\nin qua mensae prima recolitur\nhuius institutio."),
      p("In hac mensa novi Regis,\nnovum Pascha novae legis,\nphase vetus terminat."),
      p("Vetustatem novitas,\numbram fugat veritas,\nnoctem lux eliminat."),
      p("Quod in cena Christus gessit,\nfaciendum hoc expressit\nin sui memoriam."),
      p("Docti sacris institutis,\npanem, vinum in salutis\nconsecramus hostiam."),
      p("Dogma datur christianis,\nquod in carnem transit panis,\net vinum in sanguinem."),
      p("Quod non capis, quod non vides,\nanimosa firmat fides,\npraeter rerum ordinem."),
      p("Sub diversis speciebus,\nsignis tantum, et non rebus,\nlatent res eximiae."),
      p("Caro cibus, sanguis potus:\nmanet tamen Christus totus\nsub utraque specie."),
      p("A sumente non concisus,\nnon confractus, non divisus:\ninteger accipitur."),
      p("Sumit unus, sumunt mille:\nquantum isti, tantum ille:\nnec sumptus consumitur."),
      p("Sumunt boni, sumunt mali:\nsorte tamen inaequali,\nvitae vel interitus."),
      p("Mors est malis, vita bonis:\nvide paris sumptionis\nquam sit dispar exitus."),
      p("Fracto demum Sacramento,\nne vacilles, sed memento,\ntantum esse sub fragmento,\nquantum toto tegitur."),
      p("Nulla rei fit scissura:\nsigni tantum fit fractura:\nqua nec status nec statura\nsignati minuitur."),
      p("Ecce panis angelorum,\nfactus cibus viatorum:\nvere panis filiorum,\nnon mittendus canibus."),
      p("In figuris praesignatur,\ncum Isaac immolatur:\nagnus paschae deputatur,\ndatur manna patribus."),
      p("Bone pastor, panis vere,\nIesu, nostri miserere:\ntu nos pasce, nos tuere:\ntu nos bona fac videre\nin terra viventium."),
      p("Tu, qui cuncta scis et vales:\nqui nos pascis hic mortales:\ntuos ibi commensales,\ncoheredes et sodales\nfac sanctorum civium.\nAmen. Alleluia."),
    ],
  },
  {
    id: 'comunionespiritual1',
    grupo: 'eucaristia',
    titulo: 'Comunión espiritual (1)',
    icono: 'heart-outline',
    partes: [
      nota('Para cuando no se puede comulgar. Atribuida a San Alfonso María de Ligorio.'),
      p('Creo, Jesús mío, que estás realmente presente en el Santísimo Sacramento del Altar. Te amo sobre todas las cosas y deseo recibirte en mi alma. Pero como ahora no puedo recibirte sacramentalmente, ven al menos espiritualmente a mi corazón. Como si ya te hubiese recibido, te abrazo y me uno del todo a ti. No permitas, Señor, que jamás me separe de ti. Amén.'),
    ],
  },
  {
    id: 'comunionespiritual2',
    grupo: 'eucaristia',
    titulo: 'Comunión espiritual (2)',
    icono: 'heart-outline',
    partes: [
      nota('Oración tradicional, breve.'),
      p('Yo quisiera, Señor, recibiros con aquella pureza, humildad y devoción con que os recibió vuestra santísima Madre, con el espíritu y fervor de los santos.'),
    ],
  },
  {
    id: 'almadecristo',
    grupo: 'eucaristia',
    titulo: 'Alma de Cristo',
    icono: 'flame-outline',
    partes: [
      p('Alma de Cristo, santifícame.\nCuerpo de Cristo, sálvame.\nSangre de Cristo, embriágame.\nAgua del costado de Cristo, lávame.\nPasión de Cristo, confórtame.\n¡Oh buen Jesús!, óyeme.\nDentro de tus llagas, escóndeme.\nNo permitas que me aparte de ti.\nDel maligno enemigo, defiéndeme.\nEn la hora de mi muerte, llámame.\nY mándame ir a ti,\npara que con tus santos te alabe,\npor los siglos de los siglos. Amén.'),
    ],
  },

  // A la Virgen (añadida)
  {
    id: 'benditasea',
    grupo: 'maria',
    titulo: 'Bendita sea tu pureza',
    icono: 'flower-outline',
    partes: [
      p('Bendita sea tu pureza\ny eternamente lo sea,\npues todo un Dios se recrea\nen tan graciosa belleza.\nA ti, celestial princesa,\nVirgen sagrada María,\nyo te ofrezco en este día\nalma, vida y corazón.\nMírame con compasión,\nno me dejes, Madre mía. Amén.'),
    ],
  },

  // Al Espíritu Santo (añadida)
  {
    id: 'venicreator',
    grupo: 'otras',
    titulo: 'Himno «Veni Creator»',
    icono: 'flame-outline',
    partes: [
      nota('Himno al Espíritu Santo (siglo IX). Primero en latín y después en español.'),
      sub('En latín'),
      p('Veni, Creator Spiritus,\nmentes tuorum visita,\nimple superna gratia,\nquae tu creasti pectora.'),
      p('Qui diceris Paraclitus,\naltissimi donum Dei,\nfons vivus, ignis, caritas,\net spiritalis unctio.'),
      p('Tu septiformis munere,\ndigitus paternae dexterae,\ntu rite promissum Patris,\nsermone ditans guttura.'),
      p('Accende lumen sensibus,\ninfunde amorem cordibus,\ninfirma nostri corporis\nvirtute firmans perpeti.'),
      p('Hostem repellas longius\npacemque dones protinus;\nductore sic te praevio\nvitemus omne noxium.'),
      p('Per te sciamus da Patrem,\nnoscamus atque Filium;\nteque utriusque Spiritum\ncredamus omni tempore.'),
      p('Deo Patri sit gloria,\net Filio, qui a mortuis\nsurrexit, ac Paraclito,\nin saeculorum saecula. Amen.'),
      sub('En español'),
      p('Ven, Espíritu Creador, visita las almas de los tuyos y llena de la gracia de lo alto los corazones que tú creaste.'),
      p('Tú, a quien llamamos Consolador, don del Dios altísimo, fuente viva, fuego, amor y unción espiritual.'),
      p('Tú, que derramas tus siete dones, dedo de la diestra del Padre, promesa del Padre, que pones palabras en nuestros labios.'),
      p('Enciende tu luz en nuestros sentidos, infunde tu amor en nuestros corazones y fortalece con tu poder la debilidad de nuestro cuerpo.'),
      p('Aleja de nosotros al enemigo, danos pronto la paz; que, guiados por ti, evitemos todo mal.'),
      p('Por ti conozcamos al Padre y también al Hijo, y que en ti, Espíritu de ambos, creamos en todo tiempo.'),
      p('Gloria a Dios Padre, y al Hijo, que resucitó de entre los muertos, y al Espíritu Consolador, por los siglos de los siglos. Amén.'),
    ],
  },

  // Otras
  {
    id: 'venespiritu',
    grupo: 'otras',
    titulo: 'Ven, Espíritu Santo',
    icono: 'flame-outline',
    partes: [
      p('Ven, Espíritu Santo, llena los corazones de tus fieles y enciende en ellos el fuego de tu amor.'),
      v('Envía tu Espíritu y serán creadas todas las cosas.'),
      r('Y renovarás la faz de la tierra.'),
      sub('Oremos'),
      p('Oh Dios, que has iluminado los corazones de tus fieles con la luz del Espíritu Santo, concédenos que, guiados por el mismo Espíritu, sintamos rectamente y gocemos siempre de su consuelo. Por Cristo nuestro Señor. Amén.'),
    ],
  },
  {
    id: 'angelguarda',
    grupo: 'otras',
    titulo: 'Ángel de la Guarda',
    icono: 'happy-outline',
    partes: [
      p('Ángel de mi guarda, dulce compañía, no me desampares ni de noche ni de día, hasta que me pongas en paz y alegría con todos los santos, Jesús, José y María. Amén.'),
    ],
  },
  {
    id: 'sanmiguel',
    grupo: 'otras',
    titulo: 'Oración a San Miguel Arcángel',
    icono: 'shield-checkmark-outline',
    partes: [
      p('San Miguel Arcángel, defiéndenos en la lucha. Sé nuestro amparo contra la perversidad y asechanzas del demonio. Reprímale Dios, pedimos suplicantes, y tú, Príncipe de la milicia celestial, arroja al infierno con el divino poder a Satanás y a los otros espíritus malignos que andan dispersos por el mundo para la perdición de las almas. Amén.'),
    ],
  },
];

export const GRUPOS = [
  { id: 'basicas', titulo: 'Oraciones básicas' },
  { id: 'maria', titulo: 'A la Virgen María' },
  { id: 'perdon', titulo: 'Perdón y misericordia' },
  { id: 'eucaristia', titulo: 'Eucaristía' },
  { id: 'otras', titulo: 'Otras oraciones' },
];

export const oracionPorId = (id) => ORACIONES.find((o) => o.id === id);

// ---------- Santo Rosario ----------
export const MISTERIOS = {
  gozosos: {
    nombre: 'Misterios Gozosos',
    dias: 'Lunes y sábado',
    singular: 'gozoso',
    lista: [
      { titulo: 'La Anunciación del ángel a María', cita: 'Lucas 1, 26-38' },
      { titulo: 'La Visitación de María a su prima Isabel', cita: 'Lucas 1, 39-56' },
      { titulo: 'El Nacimiento del Hijo de Dios en Belén', cita: 'Lucas 2, 1-20' },
      { titulo: 'La Presentación de Jesús en el Templo', cita: 'Lucas 2, 22-38' },
      { titulo: 'El Niño Jesús perdido y hallado en el Templo', cita: 'Lucas 2, 41-52' },
    ],
  },
  luminosos: {
    nombre: 'Misterios Luminosos',
    dias: 'Jueves',
    singular: 'luminoso',
    lista: [
      { titulo: 'El Bautismo de Jesús en el Jordán', cita: 'Mateo 3, 13-17' },
      { titulo: 'Jesús en las bodas de Caná', cita: 'Juan 2, 1-12' },
      { titulo: 'El anuncio del Reino de Dios invitando a la conversión', cita: 'Marcos 1, 14-15' },
      { titulo: 'La Transfiguración del Señor', cita: 'Lucas 9, 28-36' },
      { titulo: 'La institución de la Eucaristía', cita: 'Mateo 26, 26-29' },
    ],
  },
  dolorosos: {
    nombre: 'Misterios Dolorosos',
    dias: 'Martes y viernes',
    singular: 'doloroso',
    lista: [
      { titulo: 'La oración de Jesús en el Huerto', cita: 'Mateo 26, 36-46' },
      { titulo: 'La flagelación del Señor', cita: 'Juan 19, 1' },
      { titulo: 'La coronación de espinas', cita: 'Mateo 27, 27-31' },
      { titulo: 'Jesús con la cruz a cuestas camino del Calvario', cita: 'Lucas 23, 26-32' },
      { titulo: 'La crucifixión y muerte de Jesús', cita: 'Lucas 23, 33-46' },
    ],
  },
  gloriosos: {
    nombre: 'Misterios Gloriosos',
    dias: 'Miércoles y domingo',
    singular: 'glorioso',
    lista: [
      { titulo: 'La Resurrección del Señor', cita: 'Lucas 24, 1-12' },
      { titulo: 'La Ascensión del Señor al cielo', cita: 'Hechos 1, 6-11' },
      { titulo: 'La venida del Espíritu Santo', cita: 'Hechos 2, 1-13' },
      { titulo: 'La Asunción de María al cielo', cita: 'Lucas 1, 48-49' },
      { titulo: 'La Coronación de María como Reina del cielo y de la tierra', cita: 'Apocalipsis 12, 1' },
    ],
  },
};

export const ORDEN_MISTERIOS = ['gozosos', 'luminosos', 'dolorosos', 'gloriosos'];

// 0 = domingo ... 6 = sábado
const POR_DIA = ['gloriosos', 'gozosos', 'dolorosos', 'gloriosos', 'luminosos', 'dolorosos', 'gozosos'];
export const misteriosDeHoy = (fecha = new Date()) => POR_DIA[fecha.getDay()];

const ORDINALES = ['Primer', 'Segundo', 'Tercer', 'Cuarto', 'Quinto'];

export const COMO_REZAR_ROSARIO = [
  'Se empieza con la Señal de la Cruz, el Credo, un Padre Nuestro, tres Ave María (por la fe, la esperanza y la caridad) y un Gloria.',
  'Luego se rezan cinco misterios. En cada uno se anuncia el misterio, se puede leer el pasaje de la Biblia y se reza un Padre Nuestro, diez Ave María, un Gloria y la jaculatoria "Oh Jesús mío".',
  'Al terminar los cinco misterios se reza la Salve, la Letanía de la Virgen y la oración final.',
  'Los misterios cambian según el día: Gozosos (lunes y sábado), Dolorosos (martes y viernes), Gloriosos (miércoles y domingo) y Luminosos (jueves).',
];

/**
 * Pasos del Rosario guiado para un conjunto de misterios.
 * Cada paso: { titulo, subtitulo?, cita?, partes, cuentas? }
 * "cuentas" muestra el contador de Ave María (3 o 10).
 */
export function pasosRosario(clave) {
  const m = MISTERIOS[clave];
  const inicio = {
    titulo: 'Inicio',
    subtitulo: m.nombre,
    partes: [
      sub('Señal de la Cruz'),
      p(TEXTO_SENAL_CRUZ),
      sub('Credo'),
      p(TEXTO_CREDO_APOSTOLICO),
      sub('Padre Nuestro'),
      p(TEXTO_PADRE_NUESTRO),
      sub('Tres Ave María'),
      nota('Por la fe, la esperanza y la caridad.'),
      p(TEXTO_AVE_MARIA),
    ],
    cuentas: 3,
    despues: [sub('Gloria'), p(TEXTO_GLORIA)],
  };

  const misterios = m.lista.map((mi, i) => ({
    titulo: `${ORDINALES[i]} misterio ${m.singular}`,
    subtitulo: mi.titulo,
    cita: mi.cita,
    partes: [sub('Padre Nuestro'), p(TEXTO_PADRE_NUESTRO), sub('Diez Ave María'), p(TEXTO_AVE_MARIA)],
    cuentas: 10,
    despues: [sub('Gloria'), p(TEXTO_GLORIA), sub('Jaculatoria'), p(TEXTO_OH_JESUS)],
  }));

  const salve = { titulo: 'Salve', partes: PARTES_SALVE };
  const letania = { titulo: 'Letanía de la Virgen', partes: PARTES_LETANIA };
  const final = {
    titulo: 'Oración final',
    partes: [p(ORACION_FINAL_ROSARIO), sub('Señal de la Cruz'), p('En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.')],
  };

  return [inicio, ...misterios, salve, letania, final];
}

// ---------- Coronilla de la Divina Misericordia ----------
const TEXTO_PADRE_ETERNO =
  'Padre Eterno, te ofrezco el Cuerpo y la Sangre, el Alma y la Divinidad de tu amadísimo Hijo, nuestro Señor Jesucristo, como propiciación de nuestros pecados y los del mundo entero.';
const TEXTO_POR_SU_PASION = 'Por su dolorosa Pasión, ten misericordia de nosotros y del mundo entero.';
const TEXTO_SANTO_DIOS = 'Santo Dios, Santo Fuerte, Santo Inmortal, ten piedad de nosotros y del mundo entero.';

export const COMO_REZAR_CORONILLA = [
  'Se reza con un rosario común. Es tradición rezarla a las 3 de la tarde, la hora de la muerte de Jesús.',
  'Al inicio: Señal de la Cruz, Padre Nuestro, Ave María y Credo.',
  'En cada una de las cinco decenas: en la cuenta grande, "Padre Eterno…"; en las diez cuentas pequeñas, "Por su dolorosa Pasión…".',
  'Al final, tres veces: "Santo Dios, Santo Fuerte, Santo Inmortal…", y se termina con "Jesús, en ti confío".',
];

const ORDINALES_F = ['Primera', 'Segunda', 'Tercera', 'Cuarta', 'Quinta'];

export function pasosCoronilla() {
  const inicio = {
    titulo: 'Inicio',
    subtitulo: 'Coronilla de la Divina Misericordia',
    partes: [
      nota(COMO_REZAR_CORONILLA[0]),
      sub('Señal de la Cruz'),
      p('En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.'),
      sub('Padre Nuestro'),
      p(TEXTO_PADRE_NUESTRO),
      sub('Ave María'),
      p(TEXTO_AVE_MARIA),
      sub('Credo'),
      p(TEXTO_CREDO_APOSTOLICO),
    ],
  };
  const decenas = ORDINALES_F.map((o) => ({
    titulo: `${o} decena`,
    subtitulo: 'Por su dolorosa Pasión',
    partes: [
      sub('En la cuenta grande'),
      p(TEXTO_PADRE_ETERNO),
      sub('En las diez cuentas pequeñas'),
      p(TEXTO_POR_SU_PASION),
    ],
    cuentas: 10,
    nombreCuenta: 'Por su dolorosa Pasión',
  }));
  const final = {
    titulo: 'Final',
    subtitulo: 'Tres veces',
    partes: [p(TEXTO_SANTO_DIOS)],
    cuentas: 3,
    nombreCuenta: 'Santo Dios',
    despues: [sub('Para terminar'), p('Jesús, en ti confío.'), p('En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.')],
  };
  return [inicio, ...decenas, final];
}
