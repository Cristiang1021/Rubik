// Datos del equipo: es el único archivo que hay que editar para cambiar personas, textos o fotos.
//   name, short, role -> nombre completo, nombre corto (etiqueta vertical) y cargo.
//   bio               -> descripción breve (1–3 frases).
//   photo             -> ruta dentro de /public. Las originales están en src/team/ y `npm run images`
//                        las optimiza en public/img/team/.
//   photoAlt          -> descripción de la foto para lectores de pantalla.
//   photoPosition     -> encuadre del recorte (CSS object-position), para mantener el rostro visible.
// El orden y el color siguen las seis caras del cubo; cada persona conserva su color.
const PENDING_BIO = 'Descripción pendiente. Aquí irá un texto breve sobre su perspectiva y lo que aporta al equipo.';

export const TEAM = [
  {
    id: 'alejandro', color: 'orange', face: 'Cara naranja',
    name: 'Alejandro Hidalgo', short: 'Alejandro', role: 'Diseñador Gráfico', bio: PENDING_BIO,
    photo: '/img/team/alejo.webp', photoAlt: 'Retrato de Alejandro Hidalgo, diseñador gráfico, con gafas oscuras y la chaqueta de Rubik', photoPosition: '58% 50%'
  },
  {
    id: 'becky', color: 'yellow', face: 'Cara amarilla',
    name: 'Becky Silva', short: 'Becky', role: 'Community Manager', bio: PENDING_BIO,
    photo: '/img/team/becky.webp', photoAlt: 'Retrato de Becky Silva, community manager, con la chaqueta de Rubik', photoPosition: '62% 50%'
  },
  {
    id: 'dalton', color: 'red', face: 'Cara roja',
    name: 'Dalton Guachagmira', short: 'Dalton', role: 'Productor Audiovisual', bio: PENDING_BIO,
    photo: '/img/team/dalton.webp', photoAlt: 'Retrato de Dalton Guachagmira, productor audiovisual, con gafas oscuras y la chaqueta de Rubik', photoPosition: '52% 50%'
  },
  {
    id: 'eduardo', color: 'blue', face: 'Cara azul',
    name: 'Eduardo Armas', short: 'Eduardo', role: 'Productor Audiovisual', bio: PENDING_BIO,
    photo: '/img/team/eduardo.webp', photoAlt: 'Retrato de Eduardo Armas, productor audiovisual, apoyado en una pared con la chaqueta de Rubik', photoPosition: '42% 50%'
  },
  {
    id: 'juan', color: 'green', face: 'Cara verde',
    name: 'Juan Cartagena', short: 'Juan', role: 'Diseñador Gráfico', bio: PENDING_BIO,
    photo: '/img/team/juan.webp', photoAlt: 'Retrato de Juan Cartagena, diseñador gráfico, con gafas oscuras y la chaqueta de Rubik', photoPosition: '56% 50%'
  },
  {
    // Sin fotografía todavía: se muestra un marcador hasta completar estos datos.
    id: 'miembro-6', color: 'purple', face: 'Cara morada',
    name: 'Nombre pendiente', short: 'Pendiente', role: 'Cargo pendiente', bio: PENDING_BIO,
    photo: null, photoAlt: '', photoPosition: '50% 50%'
  }
];
