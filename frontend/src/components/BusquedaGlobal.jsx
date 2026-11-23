import { useEffect, useRef, useState } from 'react';
import { api, aQuery } from '../api';
import Icono from './Icono';
import { BadgeEstado, BadgeRol } from './Badges';
import Avatar from './Avatar';
import Vacio from './Vacio';

export default function BusquedaGlobal({ usuario, ir }) {
  const [q, setQ] = useState('');
  const [res, setRes] = useState(null);
  const [abierto, setAbierto] = useState(false);
  const [activo, setActivo] = useState(0);
  const entrada = useRef();
  const caja = useRef();
  const texto = q.trim();
  const admin = usuario.rol === 'administrador';

  useEffect(() => {
    const atajo = (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        entrada.current?.focus();
        entrada.current?.select();
        setAbierto(true);
      }
    };
    document.addEventListener('keydown', atajo);
    return () => document.removeEventListener('keydown', atajo);
  }, []);

  useEffect(() => {
    if (!abierto) return;
    const fuera = (e) => { if (!caja.current?.contains(e.target)) setAbierto(false); };
    document.addEventListener('mousedown', fuera);
    return () => document.removeEventListener('mousedown', fuera);
  }, [abierto]);

  useEffect(() => {
    if (texto.length < 2) return;
    let vigente = true;
    const t = setTimeout(() => {
      api.get(`/buscar?${aQuery({ q: texto })}`)
        .then((r) => { if (vigente) { setRes({ ...r, q: texto }); setActivo(0); } })
        .catch(() => { if (vigente) setRes({ solicitudes: [], usuarios: [], q: texto }); });
    }, 300);
    return () => { vigente = false; clearTimeout(t); };
  }, [texto]);

  const visibles = texto.length >= 2 && res ? res : null;
  const elegibles = visibles
    ? [...visibles.solicitudes.map((s) => ({ tipo: 'solicitud', ...s })), ...(admin ? visibles.usuarios.map((u) => ({ tipo: 'usuario', ...u })) : [])]
    : [];

  const cerrar = () => { setAbierto(false); setQ(''); setRes(null); entrada.current?.blur(); };

  const elegir = (it) => {
    cerrar();
    if (it.tipo === 'solicitud') ir('detalle', it.id);
    else ir('usuarios', it.id);
  };

  const tecla = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); cerrar(); return; }
    if (!elegibles.length) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setAbierto(true); setActivo((activo + 1) % elegibles.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActivo((activo - 1 + elegibles.length) % elegibles.length); }
    else if (e.key === 'Enter') { e.preventDefault(); elegir(elegibles[activo] || elegibles[0]); }
  };

  const indice = (tipo, id) => elegibles.findIndex((x) => x.tipo === tipo && x.id === id);
  const mostrar = abierto && texto.length >= 2;
  const esperando = !visibles || visibles.q !== texto;

  return (
    <div className="busqueda-global" ref={caja}>
      <div className="busqueda-campo">
        <Icono nombre="buscar" tamano={18} />
        <input ref={entrada} value={q} placeholder="Buscar solicitudes y usuarios…" maxLength={100}
          role="combobox" aria-expanded={mostrar} aria-controls="busqueda-resultados" aria-autocomplete="list"
          aria-activedescendant={mostrar && elegibles[activo] ? `res-${elegibles[activo].tipo}-${elegibles[activo].id}` : undefined}
          onChange={(e) => { setQ(e.target.value); setAbierto(true); }} onFocus={() => setAbierto(true)} onKeyDown={tecla} />
        <kbd>Ctrl K</kbd>
      </div>
      {mostrar && (
        <div className="busqueda-panel desplegable" id="busqueda-resultados" role="listbox">
          {esperando && !visibles && <p className="sub busqueda-vacia">Buscando…</p>}
          {visibles && !visibles.solicitudes.length && !visibles.usuarios.length && (
            <Vacio tipo="busqueda" compacto titulo="Sin resultados" texto={`No encontramos nada para "${visibles.q}".`} />
          )}
          {visibles && (visibles.solicitudes.length > 0 || visibles.usuarios.length > 0) && (
            <>
              <div className="busqueda-grupo">Solicitudes</div>
              {visibles.solicitudes.map((s) => {
                const i = indice('solicitud', s.id);
                return (
                  <button type="button" key={`s${s.id}`} id={`res-solicitud-${s.id}`} role="option" aria-selected={i === activo}
                    className={`busqueda-item ${i === activo ? 'activo' : ''}`} onMouseEnter={() => setActivo(i)} onClick={() => elegir({ tipo: 'solicitud', ...s })}>
                    <small>#{s.id}</small><span>{s.titulo}</span><BadgeEstado estado={s.estado} />
                  </button>
                );
              })}
              {!visibles.solicitudes.length && <p className="sub busqueda-vacia">Sin solicitudes que coincidan.</p>}
              {['encargado', 'administrador'].includes(usuario.rol) && (
                <>
                  <div className="busqueda-grupo">Usuarios</div>
                  {visibles.usuarios.map((u) => {
                    if (!admin) {
                      return (
                        <div key={`u${u.id}`} className="busqueda-item fijo">
                          <Avatar nombre={u.nombre} tamano={24} /><span>{u.nombre} <small>{u.email}</small></span><BadgeRol rol={u.rol} />
                        </div>
                      );
                    }
                    const i = indice('usuario', u.id);
                    return (
                      <button type="button" key={`u${u.id}`} id={`res-usuario-${u.id}`} role="option" aria-selected={i === activo}
                        className={`busqueda-item ${i === activo ? 'activo' : ''}`} onMouseEnter={() => setActivo(i)} onClick={() => elegir({ tipo: 'usuario', ...u })}>
                        <Avatar nombre={u.nombre} tamano={24} /><span>{u.nombre} <small>{u.email}</small></span><BadgeRol rol={u.rol} />
                      </button>
                    );
                  })}
                  {!visibles.usuarios.length && <p className="sub busqueda-vacia">Sin usuarios que coincidan.</p>}
                </>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
