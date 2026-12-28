import { useState } from 'react';
import { Shuffle } from 'lucide-react';

const options = ['Acak', 'Coral', 'Putih', 'Hitam'];
const variants = ['random', 'coral', 'light', 'dark'];

function Choices({ label, value, change }: {
  label: string; value: number; change: (index: number) => void;
}) {
  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-sm font-semibold text-rutin-ink">{label}</legend>
      <div className="grid grid-cols-4 gap-2">
        {options.map((name, i) => (
          <button key={name} type="button" aria-pressed={value === i} onClick={() => change(i)}
            className="flex flex-col items-center gap-1.5 rounded-2xl border border-transparent bg-rutin-surface-subtle py-2 text-xs font-medium text-rutin-body aria-pressed:border-[#FF5A36]">
            {i === 0 ? <Shuffle className="size-9 p-2" /> :
              <img alt="" className="size-9" src={'/icons/icon-' + variants[i] + '.svg'} />}
            {name}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

export function Appearance() {
  const [icon, setIcon] = useState(() => window.Rutin?.iconMode?.() ?? 0);
  const [launch, setLaunch] = useState(() => {
    try { return Math.max(0, variants.indexOf(localStorage.getItem('rutin-splash') || 'random')); }
    catch { return 0; }
  });
  const [error, setError] = useState(false);
  return (
    <div className="space-y-4 p-4">
      {window.Rutin?.iconMode && <Choices label="Ikon aplikasi" value={icon} change={i => {
        const saved = window.Rutin?.chooseIcon(i);
        if (saved) setIcon(i);
        setError(!saved);
      }} />}
      {!window.Rutin && <Choices label="Layar pembuka" value={launch} change={i => {
        try {
          localStorage.setItem('rutin-splash', variants[i]!);
          setLaunch(i);
          setError(false);
        } catch { setError(true); }
      }} />}
      <p className="text-xs leading-relaxed text-rutin-muted">
        {error ? 'Pilihan gagal disimpan. Coba lagi.' :
          window.Rutin ? (icon === 0 ? 'Ikon diacak tiap hari.' : 'Ikon pilihanmu akan tetap digunakan.') :
          (launch === 0 ? 'Layar pembuka diacak setiap aplikasi dimuat.' : 'Berlaku saat aplikasi dimuat kembali.')}
      </p>
    </div>
  );
}
