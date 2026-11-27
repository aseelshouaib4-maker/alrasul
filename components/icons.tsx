/**
 * Icons from Flaticon UIcons — Bold Rounded (`fi-br-*`), loaded as an icon font
 * in app/[locale]/layout.tsx. Browse names at flaticon.com/uicons.
 */
type P = { size?: number; className?: string };

export function Fi({ name, size, className }: P & { name: string }) {
  return (
    <i
      className={`fi fi-br-${name} ${className ?? ""}`}
      style={size ? { fontSize: size } : undefined}
      aria-hidden
    />
  );
}

export const Stethoscope = (p: P) => <Fi name="stethoscope" size={22} {...p} />;
export const Bed = (p: P) => <Fi name="bed" size={22} {...p} />;
export const Flask = (p: P) => <Fi name="flask" size={22} {...p} />;
export const Pills = (p: P) => <Fi name="capsules" size={22} {...p} />;
export const Ambulance = (p: P) => <Fi name="ambulance" size={22} {...p} />;
export const Calendar = (p: P) => <Fi name="calendar" size={18} {...p} />;
export const Search = (p: P) => <Fi name="search" size={18} {...p} />;
export const Chevron = (p: P) => <Fi name="angle-small-down" size={14} {...p} />;
export const Close = (p: P) => <Fi name="cross-small" size={20} {...p} />;
export const Burger = (p: P) => <Fi name="menu-burger" size={18} {...p} />;
