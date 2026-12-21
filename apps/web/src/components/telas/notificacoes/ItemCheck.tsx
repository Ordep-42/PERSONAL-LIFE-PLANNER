type ItemCheckProps = {
  checked: boolean;
  onChange: () => void;
  /** Nome lido pelo leitor de tela. Ex.: "Lembrete feito: Reunião". */
  label: string;
};

/** Caixa de marcar de 20px dentro de uma área de toque de 44px. */
export function ItemCheck({ checked, onChange, label }: ItemCheckProps) {
  return (
    <label className="grid size-11 shrink-0 cursor-pointer place-items-center">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-label={label}
        className="accent-accent size-5 cursor-pointer"
      />
    </label>
  );
}
