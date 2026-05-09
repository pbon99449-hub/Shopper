function BaseIcon({ children, className = "h-5 w-5", strokeWidth = 1.8 }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth={strokeWidth}
      className={className}
      aria-hidden="true"
    >
      {children}
    </svg>
  );
}

export function LogoMark({ className = "h-10 w-10" }) {
  return (
    <div
      className={`inline-flex items-center justify-center rounded-full bg-ink text-pearl shadow-soft ${className}`}
    >
      <svg viewBox="0 0 32 32" fill="none" className="h-6 w-6">
        <path
          d="M8 16L16 8L24 16L16 24L8 16Z"
          fill="currentColor"
          className="text-pearl"
        />
        <circle cx="16" cy="16" r="3.5" fill="#ad6f46" />
      </svg>
    </div>
  );
}

export function SearchIcon(props) {
  return (
    <BaseIcon {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16L21 21" />
    </BaseIcon>
  );
}

export function UserIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M12 12a4 4 0 1 0 0-8a4 4 0 0 0 0 8Z" />
      <path d="M4.5 20a7.5 7.5 0 0 1 15 0" />
    </BaseIcon>
  );
}

export function HeartIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M12 20s-6.5-4-8.2-8.1C2.5 8.7 4.1 5 7.9 5c1.8 0 3.2.8 4.1 2.1C12.9 5.8 14.3 5 16.1 5c3.8 0 5.4 3.7 4.1 6.9C18.5 16 12 20 12 20Z" />
    </BaseIcon>
  );
}

export function CartIcon(props) {
  return (
    <BaseIcon {...props}>
      <circle cx="9" cy="19" r="1.6" />
      <circle cx="18" cy="19" r="1.6" />
      <path d="M3 4h2.5l2.2 10.2a1 1 0 0 0 1 .8h9.8a1 1 0 0 0 1-.8L21 8H8" />
    </BaseIcon>
  );
}

export function MenuIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M4 7h16" />
      <path d="M4 12h16" />
      <path d="M4 17h16" />
    </BaseIcon>
  );
}

export function CloseIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M6 6L18 18" />
      <path d="M18 6L6 18" />
    </BaseIcon>
  );
}

export function ShippingIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M2 7h11v8H2z" />
      <path d="M13 10h4l3 3v2h-7" />
      <circle cx="7" cy="18" r="1.6" />
      <circle cx="18" cy="18" r="1.6" />
    </BaseIcon>
  );
}

export function WalletIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M4 7.5h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-9Z" />
      <path d="M4 9V7a2 2 0 0 1 2-2h10" />
      <path d="M16 13h4" />
    </BaseIcon>
  );
}

export function SupportIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M4 13a8 8 0 1 1 16 0" />
      <path d="M4 13v3a2 2 0 0 0 2 2h1v-6H6a2 2 0 0 0-2 2Z" />
      <path d="M20 13v3a2 2 0 0 1-2 2h-1v-6h1a2 2 0 0 1 2 2Z" />
      <path d="M12 21h2" />
    </BaseIcon>
  );
}

export function ShieldIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M12 3l7 3v6c0 4.4-2.6 7.8-7 9c-4.4-1.2-7-4.6-7-9V6l7-3Z" />
      <path d="M9.5 12.5l1.8 1.8l3.8-4" />
    </BaseIcon>
  );
}

export function ArrowRightIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M5 12h14" />
      <path d="M13 6l6 6l-6 6" />
    </BaseIcon>
  );
}

export function MinusIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M5 12h14" />
    </BaseIcon>
  );
}

export function PlusIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M12 5v14" />
      <path d="M5 12h14" />
    </BaseIcon>
  );
}

export function MailIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M4 7h16v10H4z" />
      <path d="m5 8 7 5 7-5" />
    </BaseIcon>
  );
}

export function PhoneIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M8.4 4.8c.4-.4 1-.5 1.6-.2l2 1c.6.3.9 1 .7 1.7l-.6 2.2a2 2 0 0 0 .5 1.9l1.4 1.4a2 2 0 0 0 1.9.5l2.2-.6c.7-.2 1.4.1 1.7.7l1 2c.3.6.2 1.2-.2 1.6l-1.4 1.4c-.8.8-1.9 1.2-3 1-3.1-.5-6-2-8.3-4.3S4.6 12.4 4 9.3c-.2-1.1.2-2.2 1-3l1.4-1.5Z" />
    </BaseIcon>
  );
}

export function MapPinIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M12 21s6-5.4 6-11a6 6 0 1 0-12 0c0 5.6 6 11 6 11Z" />
      <circle cx="12" cy="10" r="2.2" />
    </BaseIcon>
  );
}

export function ClockIcon(props) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="8" />
      <path d="M12 8v4.5l3 2" />
    </BaseIcon>
  );
}

export function GlobeIcon(props) {
  return (
    <BaseIcon {...props}>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18" />
      <path d="M12 3a14 14 0 0 1 0 18" />
      <path d="M12 3a14 14 0 0 0 0 18" />
    </BaseIcon>
  );
}

export function TrashIcon(props) {
  return (
    <BaseIcon {...props}>
      <path d="M4 7h16" />
      <path d="M9 7V5h6v2" />
      <path d="M7 7l1 12h8l1-12" />
      <path d="M10 11v4" />
      <path d="M14 11v4" />
    </BaseIcon>
  );
}

export function StarIcon({ className = "h-4 w-4", filled = false }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill={filled ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path d="M12 3.8l2.6 5.3l5.8.8l-4.2 4.1l1 5.8L12 17l-5.2 2.8l1-5.8L3.6 10l5.8-.8L12 3.8Z" />
    </svg>
  );
}
