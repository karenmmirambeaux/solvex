import { useState } from 'react';
import { crearSolicitud } from '../api';

const CATEGORIAS = ['Tecnología', 'Recursos Humanos', 'Mantenimiento', 'Administración'];
const PRIORIDADES = ['Baja', 'Media', 'Alta'];

export default function NuevaSolicitud({ onCreada }) {
  const [form, setForm] = useState({
    titulo: '',
    categoria: CATEGORIAS[0],
    prioridad: 'Media',
    descripcion: '',
  });
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  const cambiar = (campo) => (e) => setForm({ ...form, [campo]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setError('');
    setEnviando(true);
    try {
      await crearSolicitud(form);
      onCreada();
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <header className="encabezado">
        <h1>Nueva solicitud</h1>
      </header>

      <form className="formulario" onSubmit={enviar}>
        <label htmlFor="titulo">Título</label>
        <input
          id="titulo"
          value={form.titulo}
          onChange={cambiar('titulo')}
          maxLength={150}
          placeholder="Ej. La impresora del segundo piso no funciona"
          required
        />

        <div className="dos-columnas">
          <div>
            <label htmlFor="categoria">Categoría</label>
            <select id="categoria" value={form.categoria} onChange={cambiar('categoria')}>
              {CATEGORIAS.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="prioridad">Prioridad</label>
            <select id="prioridad" value={form.prioridad} onChange={cambiar('prioridad')}>
              {PRIORIDADES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </div>
        </div>

        <label htmlFor="descripcion">Descripción</label>
        <textarea
          id="descripcion"
          rows={5}
          value={form.descripcion}
          onChange={cambiar('descripcion')}
          placeholder="Cuéntanos qué pasa y desde cuándo."
          required
        />

        {error && <p className="error" role="alert">{error}</p>}

        <button className="btn" type="submit" disabled={enviando}>
          {enviando ? 'Guardando...' : 'Registrar solicitud'}
        </button>
      </form>
    </>
  );
}