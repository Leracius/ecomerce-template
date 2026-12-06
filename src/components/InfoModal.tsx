import { useEffect } from 'react';
import { X } from 'lucide-react';
import { FooterInfoTopic } from './NewsletterAndFooter';

interface InfoModalProps {
  topic: FooterInfoTopic | null;
  onClose: () => void;
}

const INFO_CONTENT: Record<FooterInfoTopic, { title: string; body: string[] }> = {
  shipping: {
    title: 'Envíos, Entregas y Devoluciones',
    body: [
      'Ofrecemos envío gratuito en compras iguales o superiores a $200 a todo el país con seguimiento online.',
      'Los despachos en CABA y GBA llegan dentro de las 24 a 48 horas hábiles. Para el interior del país el plazo estimado es de 3 a 5 días hábiles.',
      'Tenés hasta 30 días desde la recepción para solicitar cambio o devolución sin cargo manteniendo el empaque original.',
    ],
  },
  warranty: {
    title: 'Garantía Oficial 12 Meses',
    body: [
      'Todos nuestros equipos son originales, sellados de fábrica y cuentan con garantía oficial de 12 meses ante fallas de fabricación.',
      'Ante cualquier inconveniente técnico podés gestionar el diagnóstico directamente con nuestro laboratorio certificado en Av. Corrientes 1450.',
    ],
  },
  privacy: {
    title: 'Política de Privacidad',
    body: [
      'Protegemos tus datos personales bajo estándares estrictos de confidencialidad. Solo utilizamos tu correo y dirección para procesar pedidos y enviar novedades si te suscribiste.',
    ],
  },
  terms: {
    title: 'Términos y Condiciones',
    body: [
      'Los precios publicados incluyen IVA y pueden abonarse mediante tarjeta de crédito/débito, transferencia bancaria o efectivo contra entrega.',
      'Las promociones de Oferta Semanal son válidas hasta agotar stock o finalizar el contador vigente.',
    ],
  },
  support: {
    title: 'Soporte Técnico Especializado',
    body: [
      'Nuestro equipo de especialistas te asesora en compatibilidad de hardware, calibración de monitores, ópticas y configuraciones de audio.',
      'Atención de lunes a viernes de 9:00 a 19:00 hs por teléfono al +54 11 4820-9100 o por correo a ventas@electrotech.com.ar.',
    ],
  },
};

export function InfoModal({ topic, onClose }: InfoModalProps) {
  useEffect(() => {
    if (!topic) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [topic, onClose]);

  if (!topic) return null;

  const content = INFO_CONTENT[topic];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="info-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90vh] overflow-y-auto bg-[var(--bg-card)] text-[var(--text-main)] border border-[var(--border-color)] rounded-[var(--radius-card)] shadow-2xl p-5 sm:p-7 relative"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ventana"
          className="absolute top-3 right-3 w-10 h-10 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer rounded-[var(--radius-control)]"
        >
          <X className="w-5 h-5" />
        </button>

        <h2
          id="info-modal-title"
          className="font-display text-lg sm:text-xl font-bold text-[var(--text-main)] pr-10"
        >
          {content.title}
        </h2>

        <div className="mt-4 space-y-3 text-sm text-[var(--text-muted)] leading-relaxed">
          {content.body.map((paragraph, idx) => (
            <p key={idx}>{paragraph}</p>
          ))}
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[44px] bg-[var(--btn-dark)] hover:bg-[var(--accent)] text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 transition-colors cursor-pointer rounded-[var(--radius-control)]"
          >
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
