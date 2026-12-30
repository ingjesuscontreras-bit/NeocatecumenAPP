/**
 * utils/ritos.js
 * Guías de los Ritos en estilo de libro litúrgico: partes, orden de cada momento
 * e indicaciones (en rojo, como las rúbricas). La redacción es propia de la app;
 * solo se citan las fórmulas esenciales breves que recoge el Catecismo.
 * Los textos oficiales completos están en el Ritual de cada conferencia episcopal.
 *
 * Cada rito: { id, titulo, subtitulo, icono, intro, secciones, preparar, catecismo }
 * Cada paso: { n: nombre, r: indicación (rúbrica), f: fórmula (opcional),
 *              v: versículo ℣ (opcional), rr: respuesta ℟ (opcional), citas (opcional) }
 */

const CATECISMO = 'https://www.vatican.va/archive/catechism_sp/';

export const RITOS = [
  // ---------------------------------------------------------------- Bautismo fuera de la Misa
  {
    id: 'bautismo',
    titulo: 'Rito del Bautismo de niños',
    subtitulo: 'Celebración fuera de la Misa',
    icono: 'water-outline',
    intro:
      'Por el Bautismo el niño nace a la vida de hijo de Dios, queda libre del pecado original y entra a formar parte de la Iglesia. Los padres y padrinos piden la fe para él y se comprometen a educarlo en ella.',
    secciones: [
      {
        titulo: 'I. Rito de acogida',
        pasos: [
          {
            n: 'Recibimiento',
            r: 'El celebrante, revestido, recibe a los padres, padrinos y al niño a la puerta de la iglesia, y los saluda con alegría.',
          },
          {
            n: 'Diálogo con los padres',
            r: 'El celebrante pregunta a los padres qué nombre han elegido para el niño y qué piden a la Iglesia de Dios para él. Los padres responden: «El Bautismo».',
          },
          {
            n: 'Compromiso de padres y padrinos',
            r: 'Pregunta a los padres si saben que se comprometen a educarlo en la fe, y a los padrinos si están dispuestos a ayudarles. Cada uno responde afirmativamente.',
          },
          {
            n: 'Signación',
            r: 'El celebrante dice que la comunidad cristiana recibe al niño con gran alegría y, en su nombre, lo marca con la señal de la cruz en la frente. Después invita a los padres y padrinos a hacer lo mismo.',
          },
        ],
      },
      {
        titulo: 'II. Liturgia de la Palabra',
        pasos: [
          { n: 'Procesión', r: 'Todos se trasladan al lugar de la proclamación de la Palabra, mientras se entona un canto.' },
          {
            n: 'Lecturas',
            r: 'Se proclaman una o dos lecturas y el Evangelio. Lecturas que se suelen usar:',
            citas: ['Ezequiel 36, 24-28', 'Romanos 6, 3-5', 'Salmo 22 (23)', 'Mateo 28, 18-20', 'Marcos 1, 9-11', 'Marcos 10, 13-16', 'Juan 3, 1-6'],
          },
          { n: 'Homilía', r: 'El celebrante explica brevemente lo que se ha leído y el misterio del Bautismo.' },
          {
            n: 'Oración de los fieles',
            r: 'Se ora por el niño, por sus padres y padrinos y por toda la Iglesia. Se invoca a los santos con unas breves letanías.',
          },
          {
            n: 'Oración de exorcismo y unción prebautismal',
            r: 'El celebrante pide a Dios que libre al niño del pecado y del poder del mal. Después lo unge en el pecho con el óleo de los catecúmenos, o le impone la mano en silencio.',
          },
        ],
      },
      {
        titulo: 'III. Celebración del sacramento',
        pasos: [
          { n: 'Procesión a la fuente bautismal', r: 'Todos se acercan al bautisterio.' },
          {
            n: 'Bendición del agua',
            r: 'El celebrante bendice el agua recordando las maravillas de Dios: las aguas de la creación, el diluvio, el paso del Mar Rojo, el Jordán y el agua del costado de Cristo.',
          },
          {
            n: 'Renuncia al pecado',
            r: 'El celebrante pregunta a los padres y padrinos si renuncian a Satanás, a sus obras y a sus seducciones.',
            v: '¿Renunciáis…?',
            rr: 'Sí, renuncio.',
          },
          {
            n: 'Profesión de fe',
            r: 'Pregunta si creen en Dios Padre, en Jesucristo y en el Espíritu Santo, la Iglesia, la comunión de los santos, el perdón de los pecados y la vida eterna. Todos asienten a la fe de la Iglesia.',
            v: '¿Creéis…?',
            rr: 'Sí, creo.',
          },
          {
            n: 'Bautismo',
            r: 'El celebrante sumerge al niño tres veces en el agua, o derrama agua tres veces sobre su cabeza, mientras dice:',
            f: 'N., yo te bautizo en el nombre del Padre, y del Hijo, y del Espíritu Santo.',
          },
        ],
      },
      {
        titulo: 'IV. Ritos explicativos',
        pasos: [
          {
            n: 'Unción con el santo crisma',
            r: 'El celebrante unge al niño en la coronilla con el santo crisma: ya es cristiano, ungido como Cristo sacerdote, profeta y rey.',
          },
          {
            n: 'Vestidura blanca',
            r: 'Se le pone la vestidura blanca, signo de que se ha revestido de Cristo y de la dignidad que debe conservar.',
          },
          {
            n: 'Entrega de la luz',
            r: 'El padre o el padrino enciende la vela en el cirio pascual. El celebrante pide que el niño camine siempre como hijo de la luz.',
          },
          {
            n: 'Effetá (opcional)',
            r: 'El celebrante toca con el pulgar los oídos y la boca del niño, pidiendo que pronto pueda escuchar la Palabra y proclamar la fe.',
          },
        ],
      },
      {
        titulo: 'V. Rito de conclusión',
        pasos: [
          { n: 'Procesión al altar', r: 'Se va hacia el altar llevando las velas encendidas.' },
          { n: 'Padre Nuestro', r: 'Todos rezan juntos el Padre Nuestro, en nombre del niño que un día podrá llamar Padre a Dios en la Eucaristía.' },
          { n: 'Bendición', r: 'El celebrante bendice a la madre, al padre y a todos los presentes, y los despide en paz.' },
        ],
      },
    ],
    preparar: [
      'Avisar a la parroquia con tiempo y acordar la fecha.',
      'Partida o acta de nacimiento del niño.',
      'Padrinos: al menos uno, católico, confirmado, mayor de 16 años y que lleve una vida de fe.',
      'Charla prebautismal para padres y padrinos (la pide la mayoría de las parroquias).',
      'Vestidura blanca y una vela para el niño.',
    ],
    catecismo: `${CATECISMO}p2s2c1a1_sp.html`,
  },

  // ---------------------------------------------------------------- Bautismo dentro de la Misa
  {
    id: 'bautismoMisa',
    titulo: 'Rito del Bautismo de niños',
    subtitulo: 'Celebración dentro de la Misa',
    icono: 'water',
    intro:
      'Suele celebrarse en la Misa del domingo, para que toda la comunidad acoja a los nuevos hijos de Dios. El rito es el mismo, pero repartido dentro de la Misa.',
    secciones: [
      {
        titulo: 'I. Ritos iniciales',
        pasos: [
          {
            n: 'Acogida',
            r: 'La Misa comienza con el rito de acogida a la puerta: diálogo con los padres, compromiso de padres y padrinos y signación del niño. Esto sustituye al saludo y al acto penitencial.',
          },
          { n: 'Gloria y oración colecta', r: 'Si corresponde, se canta el Gloria. Sigue la oración colecta de la Misa.' },
        ],
      },
      {
        titulo: 'II. Liturgia de la Palabra',
        pasos: [
          { n: 'Lecturas del día', r: 'Se proclaman las lecturas del domingo (o, si se permite, las propias del Bautismo).' },
          { n: 'Homilía', r: 'El celebrante explica la Palabra y el sacramento que se va a celebrar.' },
          {
            n: 'Oración de los fieles, exorcismo y unción',
            r: 'Se ora por los niños y por la comunidad. Sigue la oración de exorcismo y la unción con el óleo de los catecúmenos.',
          },
        ],
      },
      {
        titulo: 'III. Liturgia del Bautismo',
        pasos: [
          {
            n: 'Bendición del agua, renuncia y profesión de fe',
            r: 'Como en el rito fuera de la Misa. La profesión de fe bautismal sustituye al Credo de la Misa.',
          },
          {
            n: 'Bautismo',
            r: 'El celebrante bautiza a cada niño diciendo:',
            f: 'N., yo te bautizo en el nombre del Padre, y del Hijo, y del Espíritu Santo.',
          },
          { n: 'Ritos explicativos', r: 'Unción con el crisma, vestidura blanca, entrega de la luz y, si se hace, el Effetá.' },
        ],
      },
      {
        titulo: 'IV. Liturgia eucarística',
        pasos: [
          { n: 'Presentación de los dones', r: 'Pueden llevar las ofrendas los padres y padrinos.' },
          { n: 'Plegaria eucarística y Padre Nuestro', r: 'La Misa sigue como de costumbre; en la plegaria se puede recordar a los recién bautizados.' },
          { n: 'Comunión', r: 'Los fieles comulgan como en cualquier Misa.' },
        ],
      },
      {
        titulo: 'V. Rito de conclusión',
        pasos: [{ n: 'Bendición', r: 'El celebrante usa la bendición propia del Bautismo, sobre las madres, los padres y todo el pueblo.' }],
      },
    ],
    preparar: [
      'Lo mismo que para el Bautismo fuera de la Misa.',
      'Confirmar con la parroquia en qué Misa se celebrará y llegar antes para el rito de acogida.',
    ],
    catecismo: `${CATECISMO}p2s2c1a1_sp.html`,
  },

  // ---------------------------------------------------------------- Matrimonio con Misa
  {
    id: 'matrimonio',
    titulo: 'Rito del Matrimonio',
    subtitulo: 'Celebración dentro de la Misa',
    icono: 'heart-circle-outline',
    intro:
      'Los esposos son los ministros del sacramento: se lo dan el uno al otro al expresar su consentimiento ante la Iglesia. El sacerdote o diácono lo recibe en nombre de la Iglesia y bendice la nueva familia.',
    secciones: [
      {
        titulo: 'I. Ritos iniciales',
        pasos: [
          {
            n: 'Acogida y procesión de entrada',
            r: 'El celebrante recibe a los novios a la puerta de la iglesia o junto al altar. Se hace la procesión de entrada con un canto.',
          },
          { n: 'Saludo', r: 'El celebrante saluda a los novios y a la asamblea y explica brevemente lo que se va a celebrar.' },
          { n: 'Gloria y oración colecta', r: 'Se canta o se reza el Gloria y sigue la oración colecta por los novios.' },
        ],
      },
      {
        titulo: 'II. Liturgia de la Palabra',
        pasos: [
          {
            n: 'Primera lectura',
            r: 'Lecturas que se suelen usar:',
            citas: ['Génesis 1, 26-28. 31a', 'Génesis 2, 18-24', 'Tobías 8, 4b-8', 'Cantar de los Cantares 8, 6-7a'],
          },
          { n: 'Salmo responsorial', r: 'Se suele usar:', citas: ['Salmo 127 (128)', 'Salmo 32 (33)', 'Salmo 102 (103)'] },
          {
            n: 'Segunda lectura',
            r: 'Se suele usar:',
            citas: ['1 Corintios 12, 31 – 13, 8a', 'Efesios 5, 2a. 21-33', 'Colosenses 3, 12-17', '1 Juan 4, 7-12'],
          },
          {
            n: 'Aclamación y Evangelio',
            r: 'Se aclama el Evangelio con el Aleluya y se proclama. Se suele usar:',
            citas: ['Mateo 5, 1-12a', 'Mateo 19, 3-6', 'Juan 2, 1-11', 'Juan 15, 9-12'],
          },
          { n: 'Homilía', r: 'El celebrante explica el misterio del matrimonio cristiano a partir de la Palabra.' },
        ],
      },
      {
        titulo: 'III. Celebración del Matrimonio',
        pasos: [
          {
            n: 'Diálogo antes del consentimiento',
            r: 'Los novios se ponen de pie ante el celebrante. Él les pregunta si vienen libremente, si están dispuestos a amarse y respetarse toda la vida y a recibir los hijos que Dios les dé. Cada uno responde que sí.',
          },
          {
            n: 'Consentimiento',
            r: 'Los novios se toman de la mano derecha. Cada uno, diciendo su nombre, recibe al otro como esposo o esposa y le promete fidelidad en la prosperidad y en la adversidad, en la salud y en la enfermedad, para amarlo y respetarlo todos los días de su vida.',
          },
          {
            n: 'Aceptación del consentimiento',
            r: 'El celebrante recibe el consentimiento en nombre de la Iglesia, pide a Dios que lo confirme y bendiga, y recuerda las palabras del Señor: lo que Dios ha unido, que no lo separe el hombre.',
          },
          { n: 'Aclamación', r: 'La asamblea puede aclamar con un canto de alabanza.' },
          {
            n: 'Bendición y entrega de los anillos',
            r: 'El celebrante bendice los anillos. Cada esposo pone el anillo al otro, como signo de amor y fidelidad, en el nombre del Padre, y del Hijo, y del Espíritu Santo.',
          },
          {
            n: 'Bendición y entrega de las arras',
            r: 'Donde es costumbre, se bendicen las arras y los esposos se las entregan, como signo de los bienes que van a compartir.',
          },
          {
            n: 'Lazo (donde es costumbre)',
            r: 'En algunos países se coloca el lazo sobre los esposos, signo de la unión que los ata en adelante.',
          },
          { n: 'Oración de los fieles', r: 'Se ora por los esposos, por sus familias y por toda la Iglesia. Si es domingo o solemnidad, se dice también el Credo.' },
        ],
      },
      {
        titulo: 'IV. Liturgia eucarística',
        pasos: [
          { n: 'Presentación de los dones', r: 'Los esposos pueden llevar el pan y el vino al altar.' },
          { n: 'Plegaria eucarística', r: 'En la plegaria se recuerda a los esposos.' },
          { n: 'Padre Nuestro', r: 'Todos rezan juntos el Padre Nuestro.' },
          {
            n: 'Bendición nupcial',
            r: 'Después del Padre Nuestro, el celebrante se vuelve hacia los esposos arrodillados y pronuncia sobre ellos la gran bendición nupcial, pidiendo para ellos el amor, la fidelidad y el don de los hijos.',
          },
          { n: 'Rito de la paz y comunión', r: 'Los esposos se dan la paz. Pueden comulgar bajo las dos especies.' },
        ],
      },
      {
        titulo: 'V. Rito de conclusión',
        pasos: [
          { n: 'Bendición solemne', r: 'El celebrante bendice solemnemente a los esposos y a toda la asamblea.' },
          { n: 'Firma del acta', r: 'Los esposos, los testigos y el celebrante firman el acta matrimonial.' },
          { n: 'Salida', r: 'Los esposos salen juntos, mientras se entona un canto de acción de gracias.' },
        ],
      },
    ],
    preparar: [
      'Curso o charlas prematrimoniales.',
      'Expediente matrimonial en la parroquia de la novia o del novio, con tiempo (varios meses antes).',
      'Partidas de bautismo recientes y de confirmación; documentos de identidad.',
      'Dos testigos mayores de edad. Padrinos de anillos, arras y lazo, si se usan.',
      'Confesarse antes de la boda.',
    ],
    catecismo: `${CATECISMO}p2s2c3a7_sp.html`,
  },

  // ---------------------------------------------------------------- Unción de los enfermos
  {
    id: 'uncion',
    titulo: 'Rito de la Unción de los enfermos',
    subtitulo: 'Celebración fuera de la Misa',
    icono: 'medkit-outline',
    intro:
      'La Iglesia encomienda al enfermo al Señor para que lo alivie y lo salve. Se puede recibir cuando alguien empieza a estar en peligro por enfermedad o por vejez, y se puede repetir si la enfermedad se agrava.',
    secciones: [
      {
        titulo: 'I. Ritos iniciales',
        pasos: [
          { n: 'Saludo', r: 'El sacerdote saluda al enfermo y a los presentes con la paz del Señor.' },
          { n: 'Aspersión (opcional)', r: 'Puede rociar con agua bendita al enfermo y la habitación, recordando el Bautismo.' },
          { n: 'Monición', r: 'Recuerda con palabras sencillas la enseñanza del apóstol Santiago sobre la oración por los enfermos.', citas: ['Santiago 5, 14-15'] },
          {
            n: 'Acto penitencial',
            r: 'Se hace un acto penitencial. Si el enfermo desea confesarse, el sacerdote lo escucha antes, a solas.',
          },
        ],
      },
      {
        titulo: 'II. Liturgia de la Palabra',
        pasos: [
          {
            n: 'Lectura',
            r: 'Se lee un texto breve de la Escritura y, si conviene, se explica. Se suele usar:',
            citas: ['Santiago 5, 13-16', 'Mateo 8, 5-10. 13', 'Marcos 6, 7. 12-13', 'Lucas 7, 19-23'],
          },
        ],
      },
      {
        titulo: 'III. Liturgia del sacramento',
        pasos: [
          { n: 'Preces', r: 'Se ora brevemente por el enfermo y por quienes lo cuidan.' },
          { n: 'Imposición de manos', r: 'El sacerdote impone las manos sobre la cabeza del enfermo, en silencio.' },
          { n: 'Óleo de los enfermos', r: 'Da gracias a Dios sobre el óleo bendecido por el obispo, o lo bendice si es necesario.' },
          {
            n: 'Santa unción',
            r: 'El sacerdote unge al enfermo en la frente y en las manos, diciendo una sola vez:',
            f: 'Por esta santa unción y por su bondadosa misericordia, te ayude el Señor con la gracia del Espíritu Santo. ℟. Amén. Para que, libre de tus pecados, te conceda la salvación y te conforte en tu enfermedad. ℟. Amén.',
          },
          { n: 'Oración después de la unción', r: 'Pide a Dios alivio, fortaleza y paz para el enfermo.' },
        ],
      },
      {
        titulo: 'IV. Rito de conclusión',
        pasos: [
          { n: 'Padre Nuestro', r: 'Todos rezan juntos el Padre Nuestro.' },
          { n: 'Comunión (si procede)', r: 'Si el enfermo va a comulgar, se hace aquí, como en el rito de la Comunión a los enfermos.' },
          { n: 'Bendición', r: 'El sacerdote bendice al enfermo y a los presentes.' },
        ],
      },
    ],
    preparar: [
      'Llamar al sacerdote de la parroquia sin esperar al último momento.',
      'Una mesa con mantel blanco, un crucifijo y una vela encendida.',
      'Agua bendita (si hay), un vaso de agua y un poco de algodón.',
      'Silencio y recogimiento en la habitación; la familia puede acompañar y rezar.',
    ],
    catecismo: `${CATECISMO}p2s2c2a5_sp.html`,
  },

  // ---------------------------------------------------------------- Comunión y Viático
  {
    id: 'viatico',
    titulo: 'La Comunión y el Viático a los enfermos',
    subtitulo: 'Fuera de la Misa',
    icono: 'sunny-outline',
    intro:
      'La Comunión lleva el Cuerpo de Cristo al enfermo que no puede ir a Misa. El Viático es la Comunión que se recibe al acercarse la muerte: el alimento para el último camino, el paso de este mundo al Padre.',
    secciones: [
      {
        titulo: 'I. Ritos iniciales',
        pasos: [
          { n: 'Saludo', r: 'El sacerdote o ministro entra con la Eucaristía, saluda con la paz y deja el Santísimo sobre la mesa preparada. Todos lo adoran.' },
          { n: 'Aspersión (opcional)', r: 'Puede rociar con agua bendita al enfermo y la habitación.' },
          { n: 'Acto penitencial', r: 'Se hace un acto penitencial. Si el enfermo desea confesarse, se hace antes, a solas.' },
        ],
      },
      {
        titulo: 'II. Liturgia de la Palabra',
        pasos: [
          {
            n: 'Lectura breve',
            r: 'Se lee un texto breve de la Escritura. Se suele usar:',
            citas: ['Juan 6, 54-55', 'Juan 14, 6', 'Juan 15, 5', '1 Juan 4, 16'],
          },
        ],
      },
      {
        titulo: 'III. Sagrada Comunión',
        pasos: [
          {
            n: 'Renovación de la fe (solo en el Viático)',
            r: 'El enfermo renueva la profesión de fe de su Bautismo, respondiendo a las preguntas del sacerdote.',
            v: '¿Crees…?',
            rr: 'Sí, creo.',
          },
          { n: 'Padre Nuestro', r: 'Todos rezan juntos el Padre Nuestro.' },
          {
            n: 'Presentación del Santísimo',
            r: 'El ministro muestra la Hostia al enfermo y dice: «Este es el Cordero de Dios…». Todos responden con las palabras del centurión:',
            rr: 'Señor, no soy digno de que entres en mi casa, pero una palabra tuya bastará para sanarme.',
          },
          {
            n: 'Comunión',
            r: 'El enfermo comulga. En el Viático, el ministro añade una oración pidiendo que Cristo lo guarde y lo lleve a la vida eterna.',
          },
          { n: 'Silencio', r: 'Se guarda un momento de silencio y oración.' },
        ],
      },
      {
        titulo: 'IV. Rito de conclusión',
        pasos: [
          { n: 'Oración final', r: 'El ministro reza una oración después de la Comunión.' },
          { n: 'Bendición', r: 'Si es sacerdote o diácono, bendice al enfermo. Si es ministro laico, pide la bendición de Dios y todos se santiguan.' },
        ],
      },
    ],
    preparar: [
      'Avisar a la parroquia o al ministro extraordinario de la Comunión.',
      'Una mesa con mantel blanco, un crucifijo y una vela encendida.',
      'Recibir al ministro en silencio, con respeto; quienes estén presentes pueden comulgar también.',
    ],
    catecismo: `${CATECISMO}p2s2c1a3_sp.html`,
  },
];

export const ritoPorId = (id) => RITOS.find((r) => r.id === id);
