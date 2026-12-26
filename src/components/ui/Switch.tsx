'use client';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  ariaLabel: string;
}

export function Switch({ checked, onChange, ariaLabel }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`flex-hit-expand relative h-[31px] w-[51px] shrink-0 cursor-pointer rounded-full transition-colors duration-250 ease-out ${
        checked ? 'bg-[#30D158]' : 'bg-[#39393D]'
      }`}
    >
      <span
        aria-hidden="true"
        className={`absolute top-[2px] left-[2px] h-[27px] w-[27px] rounded-full bg-white shadow-[0_3px_8px_rgba(0,0,0,0.22),0_1px_1px_rgba(0,0,0,0.16)] transition-transform duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] ${
          checked ? 'translate-x-[20px]' : 'translate-x-0'
        }`}
      />
    </button>
  );
}
