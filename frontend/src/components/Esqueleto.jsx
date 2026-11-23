export const Bloque = ({ ancho = '100%', alto = 14, radio = 8, style }) => (
  <span className="esq" style={{ width: ancho, height: alto, borderRadius: radio, ...style }} />
);

const Cargando = ({ children, className = '' }) => (
  <div className={`esqueleto ${className}`} role="status" aria-busy="true">
    <span className="solo-lector">Cargando…</span>
    {children}
  </div>
);

export function EsqLista({ filas = 6 }) {
  return (
    <Cargando className="lista">
      {Array.from({ length: filas }, (_, i) => (
        <div className="fila esq-fila" key={i}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <Bloque ancho={`${55 + ((i * 17) % 30)}%`} alto={16} />
            <div style={{ display: 'flex', gap: 10 }}><Bloque ancho={90} alto={12} /><Bloque ancho={140} alto={12} /><Bloque ancho={70} alto={12} /></div>
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}><Bloque ancho={58} alto={22} radio={999} /><Bloque ancho={74} alto={22} radio={999} /></div>
        </div>
      ))}
    </Cargando>
  );
}

export function EsqKpis({ n = 4 }) {
  return (
    <div className="rejilla kpis">
      {Array.from({ length: n }, (_, i) => (
        <div className="kpi" key={i}>
          <Bloque ancho={36} alto={36} radio={10} />
          <Bloque ancho="55%" alto={12} style={{ marginTop: 12 }} />
          <Bloque ancho="40%" alto={26} style={{ marginTop: 8 }} />
        </div>
      ))}
    </div>
  );
}

export function EsqInicio() {
  return (
    <Cargando>
      <div className="cabecera"><div><Bloque ancho={260} alto={28} /><Bloque ancho={320} alto={14} style={{ marginTop: 10 }} /></div></div>
      <EsqKpis n={5} />
      <div className="rejilla dos">
        {Array.from({ length: 4 }, (_, i) => (
          <div className="tarjeta" key={i}>
            <Bloque ancho="40%" alto={16} style={{ marginBottom: 18 }} />
            {Array.from({ length: 4 }, (__, j) => <Bloque key={j} ancho={`${90 - j * 15}%`} alto={12} style={{ marginBottom: 12 }} />)}
          </div>
        ))}
      </div>
    </Cargando>
  );
}

export function EsqDetalle() {
  return (
    <Cargando>
      <Bloque ancho={84} alto={30} radio={10} style={{ marginBottom: 16 }} />
      <div className="cabecera"><div><Bloque ancho={380} alto={28} /><Bloque ancho={240} alto={14} style={{ marginTop: 10 }} /></div></div>
      <Bloque alto={64} radio={14} style={{ marginBottom: 16 }} />
      <div className="detalle">
        <div className="principal">
          <div className="tarjeta"><Bloque ancho="30%" alto={16} style={{ marginBottom: 14 }} /><Bloque alto={12} /><Bloque ancho="92%" alto={12} style={{ marginTop: 8 }} /><Bloque ancho="70%" alto={12} style={{ marginTop: 8 }} /></div>
          <div className="tarjeta">
            <Bloque ancho="35%" alto={16} style={{ marginBottom: 14 }} />
            {[0, 1, 2].map((i) => (
              <div key={i} style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
                <Bloque ancho={30} alto={30} radio={999} />
                <div style={{ flex: 1 }}><Bloque ancho="40%" alto={12} /><Bloque ancho="85%" alto={12} style={{ marginTop: 8 }} /></div>
              </div>
            ))}
          </div>
        </div>
        <div className="lateral-d">
          {[0, 1].map((i) => (
            <div className="tarjeta" key={i}><Bloque ancho="40%" alto={16} style={{ marginBottom: 14 }} />{[0, 1, 2, 3].map((j) => <Bloque key={j} ancho={`${80 - j * 10}%`} alto={12} style={{ marginBottom: 10 }} />)}</div>
          ))}
        </div>
      </div>
    </Cargando>
  );
}

export function EsqTabla({ filas = 6, columnas = 4 }) {
  return (
    <Cargando className="tarjeta tabla-scroll">
      <table>
        <thead><tr>{Array.from({ length: columnas }, (_, i) => <th key={i}><Bloque ancho={70} alto={10} /></th>)}</tr></thead>
        <tbody>
          {Array.from({ length: filas }, (_, i) => (
            <tr key={i}>{Array.from({ length: columnas }, (__, j) => <td key={j}><Bloque ancho={`${j === columnas - 1 ? 50 : 60 + ((i + j) * 13) % 35}%`} alto={12} /></td>)}</tr>
          ))}
        </tbody>
      </table>
    </Cargando>
  );
}

export function EsqTablero() {
  return (
    <Cargando className="tablero">
      {Array.from({ length: 5 }, (_, i) => (
        <section className="columna" key={i}>
          <Bloque ancho="50%" alto={14} style={{ margin: '4px 4px 14px' }} />
          {Array.from({ length: 3 - (i % 2) }, (__, j) => (
            <div className="tarjeta-k" key={j} style={{ marginBottom: 8 }}><Bloque ancho="30%" alto={10} /><Bloque ancho="90%" alto={14} /><Bloque ancho="50%" alto={10} /></div>
          ))}
        </section>
      ))}
    </Cargando>
  );
}

export function EsqFormulario() {
  return (
    <Cargando className="tarjeta" >
      <Bloque ancho="35%" alto={16} style={{ marginBottom: 18 }} />
      {[0, 1, 2].map((i) => <div key={i} style={{ marginBottom: 16 }}><Bloque ancho="25%" alto={12} /><Bloque alto={40} radio={10} style={{ marginTop: 8 }} /></div>)}
      <Bloque ancho={130} alto={40} radio={10} />
    </Cargando>
  );
}
