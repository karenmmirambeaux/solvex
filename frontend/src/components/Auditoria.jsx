import { useEffect, useState } from 'react';
import { api, aQuery, fechaHora } from '../api';
import Icono from './Icono';
import Mensaje from './Mensaje';
import Avatar from './Avatar';
import Vacio from './Vacio';
import { EsqTabla } from './Esqueleto';
import { useAvisos } from './Avisos';

const ACCIONES = {
  crear_usuario: 'Crear usuario',
  cambiar_rol: 'Cambiar rol',
  activar_usuario: 'Activar usuario',
  desactivar_usuario: 'Desactivar usuario',
  cambiar_contrasena: 'Cambiar contraseña',
  cambiar_clave_propia: 'Cambiar contraseña propia',
  crear_categoria: 'Crear categoría',
  renombrar_categoria: 'Renombrar categoría',
  eliminar_categoria: 'Eliminar categoría',
  cambiar_tiempos: 'Cambiar tiempos objetivo',
};

export default function Auditoria() {
  const avisos = useAvisos();
  const [pagina, setPagina] = useState(1);
  const [res, setRes] = useState(null);
  const [error, setError] = useState('');
  const [rango, setRango] = useState({ desde: '', hasta: '' });
  const [exportando, setExportando] = useState(false);

  useEffect(() => {
    api.get(`/auditoria?pagina=${pagina}`).then((d) => { setRes(d); setError(''); }).catch((e) => setError(e.message));
  }, [pagina]);

  const exportar = async (e) => {
    e.preventDefault();
    if (rango.desde && rango.hasta && rango.desde > rango.hasta) return avisos.error('La fecha "desde" no puede ser posterior a "hasta"');
    setExportando(true);
    try {
      await api.descargar(`/auditoria/exportar.csv?${aQuery(rango)}`, 'solvex_auditoria.csv');
      avisos.exito('Auditoría exportada');
    } catch (err) { avisos.error(err.message); }
    finally { setExportando(false); }
  };

  return (
    <>
      <div className="cabecera">
        <div><h1>Auditoría</h1><p className="sub">Registro de las acciones administrativas sobre usuarios, categorías y tiempos objetivo.</p></div>
      </div>
      <form className="tarjeta" style={{ marginBottom: 16 }} onSubmit={exportar}>
        <h2>Exportar a CSV (Excel)</h2>
        <div className="formulario-fila">
          <label>Desde<input type="date" value={rango.desde} max={rango.hasta || undefined} onChange={(e) => setRango({ ...rango, desde: e.target.value })} /></label>
          <label>Hasta<input type="date" value={rango.hasta} min={rango.desde || undefined} onChange={(e) => setRango({ ...rango, hasta: e.target.value })} /></label>
          <button className="btn" disabled={exportando}><Icono nombre="Download" tamano={18} /> {exportando ? 'Exportando…' : 'Exportar CSV'}</button>
        </div>
      </form>
      {error && <Mensaje tipo="error" style={{ marginBottom: 14 }}>{error}</Mensaje>}
      {!res && !error && <EsqTabla columnas={4} filas={8} />}
      {res && !res.datos.length && (
        <div className="tarjeta"><Vacio tipo="registro" titulo="Sin acciones registradas" texto="Aquí aparecerán los cambios que hagan los administradores sobre usuarios, categorías y tiempos objetivo." /></div>
      )}
      {res && res.datos.length > 0 && (
        <div className="tarjeta tabla-scroll">
          <table>
            <thead><tr><th>Fecha</th><th>Quién</th><th>Acción</th><th>Detalle</th></tr></thead>
            <tbody>
              {res.datos.map((a) => (
                <tr key={a.id}>
                  <td style={{ whiteSpace: 'nowrap' }}>{fechaHora(a.creado_en)}</td>
                  <td><span className="con-avatar"><Avatar nombre={a.usuario} tamano={26} /><strong>{a.usuario}</strong></span></td>
                  <td style={{ whiteSpace: 'nowrap' }}>{ACCIONES[a.accion] || a.accion}</td>
                  <td>{a.detalle}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {res && res.paginas > 1 && (
        <div className="paginacion">
          <button className="btn sec chico" disabled={pagina <= 1} onClick={() => setPagina(pagina - 1)}>Anterior</button>
          Página {res.pagina} de {res.paginas}
          <button className="btn sec chico" disabled={pagina >= res.paginas} onClick={() => setPagina(pagina + 1)}>Siguiente</button>
        </div>
      )}
    </>
  );
}
