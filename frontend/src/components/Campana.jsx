import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { api, fechaHora } from '../api';
import Icono from './Icono';
import Avatar from './Avatar';
import Vacio from './Vacio';

const ICONOS = { asignada: 'UserPlus', reasignada: 'RefreshCw', resuelta: 'CheckCircle2', cerrada: 'Lock', reabierta: 'RotateCcw', cancelada: 'XCircle', vencida: 'AlertTriangle', comentario: 'MessageSquare' };
const ANCHO = 380;
const MARGEN = 10;

const autor = (x) => (['comentario', 'mencion'].includes(x.tipo) ? x.mensaje.match(/^(.+?) (?:comentó|te mencionó) /)?.[1] : null);

function calcularPosicion(boton) {
  const b = boton.getBoundingClientRect();
  const alto = window.innerHeight;
  if (window.innerWidth < 900) {
    const top = b.bottom + 8;
    return { top, left: 8, right: 8, maxHeight: Math.min(alto * 0.7, alto - top - 12) };
  }
  const lateral = boton.closest('.lateral')?.getBoundingClientRect();
  const left = Math.max(8, Math.min((lateral ? lateral.right : b.right) + MARGEN, window.innerWidth - ANCHO - 8));
  const top = Math.max(8, b.top);
  return { top, left, width: ANCHO, maxHeight: Math.min(alto * 0.7, alto - top - 12) };
}

export default function Campana({ ir, clave }) {
  const [n, setN] = useState({ datos: [], no_leidas: 0 });
  const [abierta, setAbierta] = useState(false);
  const [posicion, setPosicion] = useState(null);
  const [claveVista, setClaveVista] = useState(clave);
  const caja = useRef();
  const boton = useRef();
  const panel = useRef();

  if (claveVista !== clave) {
    setClaveVista(clave);
    if (abierta) setAbierta(false);
  }

  const cargar = useCallback(() => { api.get('/notificaciones').then(setN).catch(() => {}); }, []);

  useEffect(() => {
    cargar();
    const t = setInterval(cargar, 30000);
    return () => clearInterval(t);
  }, [cargar]);

  useEffect(() => {
    if (!abierta) return;
    const fuera = (e) => {
      if (caja.current?.contains(e.target) || panel.current?.contains(e.target)) return;
      setAbierta(false);
    };
    const tecla = (e) => { if (e.key === 'Escape') { setAbierta(false); boton.current?.focus(); } };
    const recolocar = () => setPosicion(calcularPosicion(boton.current));
    document.addEventListener('mousedown', fuera);
    document.addEventListener('keydown', tecla);
    window.addEventListener('resize', recolocar);
    window.addEventListener('scroll', recolocar, true);
    return () => {
      document.removeEventListener('mousedown', fuera);
      document.removeEventListener('keydown', tecla);
      window.removeEventListener('resize', recolocar);
      window.removeEventListener('scroll', recolocar, true);
    };
  }, [abierta]);

  const alternar = () => {
    if (!abierta) { cargar(); setPosicion(calcularPosicion(boton.current)); }
    setAbierta(!abierta);
  };

  const abrir = async (x) => {
    setAbierta(false);
    if (!x.leida) await api.patch(`/notificaciones/${x.id}/leida`).catch(() => {});
    cargar();
    if (x.solicitud_id) ir('detalle', x.solicitud_id);
  };

  const leerTodas = () => api.patch('/notificaciones/leer-todas').then(cargar).catch(() => {});

  return (
    <div className="campana" ref={caja}>
      <button type="button" ref={boton} className="campana-btn" onClick={alternar} aria-label={`Notificaciones${n.no_leidas ? `, ${n.no_leidas} sin leer` : ''}`} aria-expanded={abierta} aria-haspopup="dialog">
        <Icono nombre="Bell" tamano={18} />
        {n.no_leidas > 0 && <span className="campana-contador">{n.no_leidas > 99 ? '99+' : n.no_leidas}</span>}
      </button>
      {abierta && posicion && createPortal(
        <div className="campana-panel desplegable" ref={panel} style={posicion} role="dialog" aria-label="Notificaciones">
          <header>
            <strong>Notificaciones</strong>
            {n.no_leidas > 0 && <button type="button" className="enlace" onClick={leerTodas}>Marcar todas como leídas</button>}
          </header>
          {n.datos.length ? (
            <ul>
              {n.datos.map((x) => {
                const quien = autor(x);
                return (
                  <li key={x.id}>
                    <button type="button" className={x.leida ? '' : 'no-leida'} onClick={() => abrir(x)}>
                      {quien ? <Avatar nombre={quien} tamano={30} /> : <span className={`notif-icono tipo-${x.tipo}`}><Icono nombre={ICONOS[x.tipo] || 'Bell'} tamano={16} /></span>}
                      <span className="notif-texto">
                        <span>{x.mensaje}</span>
                        <small>{fechaHora(x.creado_en)}</small>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : <Vacio tipo="campana" compacto titulo="Todo al día" texto="No tienes notificaciones por ahora." />}
        </div>,
        document.body,
      )}
    </div>
  );
}
