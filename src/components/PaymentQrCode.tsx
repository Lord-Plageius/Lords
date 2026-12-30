import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { QrCode, Copy, Check, Download, Phone, Smartphone, MessageSquare } from 'lucide-react';
import { APP_CONTACT } from '../types';
import { sound } from '../utils/soundEffects';

interface PaymentQrCodeProps {
  amount?: number;
  purpose?: string;
  userEmail?: string;
  className?: string;
}

export const PaymentQrCode: React.FC<PaymentQrCodeProps> = ({
  amount = APP_CONTACT.priceKes,
  purpose = 'DARTH SYSTEM Paid Version',
  userEmail,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    // Pochi la Biashara standard payload for scanners
    const payload = `POCHI LA BIASHARA PAYMENT\nRecipient: ${APP_CONTACT.phone}\nName: ${APP_CONTACT.pochiRecipient}\nAmount: Ksh ${amount}\nReference: ${userEmail || 'DARTH SYSTEM'}`;
    if (canvasRef.current) {
      QRCode.toCanvas(
        canvasRef.current,
        payload,
        {
          width: 170,
          margin: 1.5,
          color: {
            dark: '#050b14', // Deep obsidian navy for ultra-crisp scanner contrast
            light: '#ffffff', // Pure white background for maximum camera recognition
          },
          errorCorrectionLevel: 'M',
        },
        (err) => {
          if (!err && canvasRef.current) {
            setQrDataUrl(canvasRef.current.toDataURL('image/png'));
          }
        }
      );
    }
  }, [amount, purpose, userEmail]);

  const handleCopy = () => {
    sound.play('uiClick');
    navigator.clipboard.writeText(APP_CONTACT.phone);
    setCopied(true);
    setTimeout(() => setCopied(false), 2200);
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl) return;
    sound.play('uiClick');
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `pochi-0181267642-ksh${amount}.png`;
    link.click();
  };

  return (
    <div className={`p-4 rounded-2xl bg-slate-950/90 border border-amber-500/30 text-white shadow-xl ${className}`}>
      {/* Header Tag */}
      <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="p-1 rounded-lg bg-amber-500/20 text-amber-400">
            <QrCode className="w-4 h-4" />
          </span>
          <div>
            <div className="text-[10px] font-mono tracking-wider uppercase text-amber-400 font-bold">
              PAYMENT QR CODE
            </div>
            <div className="text-xs font-display font-bold text-white">
              Pochi la Biashara: <span className="text-amber-300 font-mono">0181267642</span>
            </div>
          </div>
        </div>

        <div className="text-right">
          <div className="text-amber-400 font-mono text-sm font-black">Ksh {amount}</div>
          <div className="text-[10px] font-mono text-slate-400">Scan or Tap</div>
        </div>
      </div>

      {/* QR Code Canvas Frame */}
      <div className="flex flex-col sm:flex-row items-center gap-3 sm:gap-4 my-3">
        <div className="relative group p-2 rounded-xl bg-white shadow-lg shadow-amber-500/10 border-2 border-amber-400/50 shrink-0">
          <canvas ref={canvasRef} className="block rounded-lg" width={170} height={170} />
          {/* Subtle watermark badge in center of frame */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-10">
            <span className="font-mono text-3xl font-black text-slate-950">DARTH</span>
          </div>
        </div>

        {/* Instructions right beside the QR Code */}
        <div className="flex-1 space-y-2 text-xs">
          <div className="p-2 sm:p-2.5 rounded-xl bg-slate-900/90 border border-slate-800 space-y-1">
            <div className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold flex items-center gap-1.5">
              <Smartphone className="w-3 h-3 text-amber-400" />
              <span>How to Complete Payment:</span>
            </div>
            <ol className="list-decimal list-inside text-slate-300 text-[10px] sm:text-[11px] space-y-0.5 font-sans">
              <li>Open your mobile payment menu</li>
              <li>
                Select <strong className="text-amber-300">Pochi la Biashara</strong>
              </li>
              <li>
                Enter Phone:{' '}
                <strong className="text-white font-mono text-xs">{APP_CONTACT.phoneFormatted}</strong>
              </li>
              <li>
                Amount: <strong className="text-amber-300">Ksh {amount}</strong> & confirm
              </li>
            </ol>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-[11px] font-bold flex items-center gap-1.5 border border-slate-700 transition-colors"
            >
              {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3 text-amber-400" />}
              <span>{copied ? 'Copied 0181267642!' : 'Copy 0181 267 642'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadQr}
              className="py-1.5 px-2.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 font-mono text-[11px] flex items-center gap-1 border border-slate-700 transition-colors"
              title="Save QR Code image to device"
            >
              <Download className="w-3 h-3 text-slate-400" />
              <span>Save QR</span>
            </button>

            <a
              href={`tel:${APP_CONTACT.phone}`}
              className="py-1.5 px-2.5 rounded-lg bg-indigo-600/30 hover:bg-indigo-600/50 text-indigo-300 font-mono text-[11px] flex items-center gap-1 border border-indigo-500/30 transition-colors"
            >
              <Phone className="w-3 h-3" />
              <span>Call</span>
            </a>
          </div>
        </div>
      </div>

      <div className="mt-2.5 pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono text-slate-400">
        <span>Payment Method: <strong>Pochi la Biashara</strong></span>
        <span className="text-emerald-400 font-medium">Recipient: 0181267642</span>
      </div>
    </div>
  );
};
