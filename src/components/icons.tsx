const base = { width: 22, height: 22, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.8, strokeLinecap: "round", strokeLinejoin: "round", "aria-hidden": true } as const;

export const SearchIcon = () => <svg {...base}><circle cx="10.5" cy="10.5" r="6.5" /><path d="m15.5 15.5 5 5" /></svg>;
export const BagIcon = () => <svg {...base}><path d="M5 8h14l1 12.5H4L5 8Z" /><path d="M8.5 10.5V7a3.5 3.5 0 0 1 7 0v3.5" /></svg>;
export const CloseIcon = () => <svg {...base}><path d="m5 5 14 14M19 5 5 19" /></svg>;
export const MinusIcon = () => <svg {...base} width={18} height={18}><path d="M5 12h14" /></svg>;
export const PlusIcon = () => <svg {...base} width={18} height={18}><path d="M5 12h14M12 5v14" /></svg>;
