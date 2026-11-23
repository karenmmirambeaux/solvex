export default function Contador({ valor, max }) {
  const n = valor.length;
  const nivel = n >= max ? 'limite' : n >= max * 0.8 ? 'cerca' : '';
  return <small className={`contador ${nivel}`}>{n}/{max}</small>;
}
