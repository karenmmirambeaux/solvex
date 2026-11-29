import {
  AlertCircle, AlertTriangle, ArrowLeft, BarChart3, Bell, CheckCircle2, ChevronDown, Check, ClipboardList, Clock,
  Download, Eye, EyeOff, FileText, Filter, FolderOpen, History, Image, Inbox, Info, Kanban, Keyboard, LayoutDashboard,
  Lock, LogOut, Mail, Menu, MessageSquare, Moon, Paperclip, Pencil, Play, Plus, Printer, RefreshCw, RotateCcw, Search,
  SearchX, Send, ShieldCheck, Star, Sun, Tag, Tags, Timer, Upload, UserCircle, UserPlus, Users, UserX, X, XCircle,
} from 'lucide-react';

const ICONOS = {
  AlertCircle, AlertTriangle, ArrowLeft, BarChart3, Bell, CheckCircle2, ChevronDown, Check, ClipboardList, Clock,
  Download, Eye, EyeOff, FileText, Filter, FolderOpen, History, Image, Inbox, Info, Kanban, Keyboard, LayoutDashboard,
  Lock, LogOut, Mail, Menu, MessageSquare, Moon, Paperclip, Pencil, Play, Plus, Printer, RefreshCw, RotateCcw, Search,
  SearchX, Send, ShieldCheck, Star, Sun, Tag, Tags, Timer, Upload, UserCircle, UserPlus, Users, UserX, X, XCircle,
};

/**
 * Ícono del sistema (lucide-react) con estilo unificado.
 * - nombre: nombre del ícono de lucide (p. ej. "LayoutDashboard").
 * - tamano: 18 en botones y menús, 22 en tarjetas de indicadores.
 * - etiqueta: solo si el ícono va sin texto visible; si no, queda oculto a lectores de pantalla.
 */
export default function Icono({ nombre, tamano = 18, etiqueta, ...resto }) {
  const Componente = ICONOS[nombre];
  if (!Componente) return null;
  const accesible = etiqueta ? { role: 'img', 'aria-label': etiqueta } : { 'aria-hidden': 'true' };
  return <Componente size={tamano} strokeWidth={1.75} color="currentColor" focusable="false" {...accesible} {...resto} />;
}
