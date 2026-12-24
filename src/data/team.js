// Datos del equipo. Sustituye los marcadores por la información real de cada persona:
//   name, role, bio  -> textos definitivos (la bio, 1–3 frases).
//   photo            -> ruta dentro de /public, p. ej. '/img/team/nombre.jpg' (retrato vertical, fondo neutro).
//   photoAlt         -> descripción breve de la foto para lectores de pantalla.
//   photoPosition    -> encuadre del recorte (CSS object-position), p. ej. '50% 20%'.
// El orden y el color siguen las seis caras del cubo; cada persona conserva su color.
const PENDING = {
  name: 'Nombre pendiente',
  role: 'Cargo pendiente',
  bio: 'Descripción pendiente. Aquí irá un texto breve sobre su perspectiva y lo que aporta al equipo.',
  photo: null,
  photoAlt: '',
  photoPosition: '50% 25%'
};

export const TEAM = [
  { ...PENDING, id: 'miembro-1', color: 'orange', face: 'Cara naranja' },
  { ...PENDING, id: 'miembro-2', color: 'yellow', face: 'Cara amarilla' },
  { ...PENDING, id: 'miembro-3', color: 'red', face: 'Cara roja' },
  { ...PENDING, id: 'miembro-4', color: 'blue', face: 'Cara azul' },
  { ...PENDING, id: 'miembro-5', color: 'green', face: 'Cara verde' },
  { ...PENDING, id: 'miembro-6', color: 'purple', face: 'Cara morada' }
];
