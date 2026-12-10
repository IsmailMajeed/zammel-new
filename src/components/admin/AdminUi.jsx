'use client';

import CustomSelect from '@/components/ui/CustomSelect';

export function AdminPageHeader({ kicker = 'Operations', title, description, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-hairline pb-5">
      <div>
        {kicker && <p className="spec-label text-burgundy mb-1">{kicker}</p>}
        <h1 className="text-2xl font-medium tracking-[-0.02em] text-ink">{title}</h1>
        {description && <p className="text-sm text-mutedForeground mt-0.5">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function AdminSurfaceCard({ children, className = '' }) {
  return (
    <div className={`bg-cardBackground border border-hairline rounded-xl ${className}`.trim()}>
      {children}
    </div>
  );
}

const withDefaultWidth = (className = '') =>
  /(?:^|\s)w-/.test(className) ? '' : 'w-full';

export function AdminInput({ className = '', ...props }) {
  return (
    <input
      className={`flex h-10 ${withDefaultWidth(className)} rounded-lg border border-hairline bg-cardBackground px-3.5 py-2 text-sm text-ink placeholder:text-mutedForeground transition-colors focus:outline-none focus:border-burgundy focus:ring-2 focus:ring-ringColor disabled:cursor-not-allowed disabled:opacity-50 ${className}`.trim()}
      {...props}
    />
  );
}

export function AdminSelect({ className = '', children, ...props }) {
  return (
    <CustomSelect className={className} {...props}>
      {children}
    </CustomSelect>
  );
}

export function AdminTextArea({ className = '', ...props }) {
  return (
    <textarea
      className={`flex w-full rounded-lg border border-hairline bg-cardBackground px-3.5 py-2.5 text-sm text-ink placeholder:text-mutedForeground transition-colors focus:outline-none focus:border-burgundy focus:ring-2 focus:ring-ringColor disabled:cursor-not-allowed disabled:opacity-50 ${className}`.trim()}
      {...props}
    />
  );
}

const BUTTON_VARIANTS = {
  primary: 'bg-primary text-cream hover:bg-primaryHover border border-transparent',
  secondary:
    'border border-hairline-strong bg-cardBackground text-ink hover:bg-secondaryBackground',
  cream: 'bg-cream text-burgundy hover:bg-cream/80 border border-burgundy/15',
  danger: 'bg-red-700 text-white hover:bg-red-800 border border-transparent',
  ghost: 'bg-transparent text-ink-secondary hover:bg-secondaryBackground hover:text-ink border border-transparent',
};

export function AdminButton({ variant = 'primary', className = '', children, ...props }) {
  const variantClass = BUTTON_VARIANTS[variant] || BUTTON_VARIANTS.primary;
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-lg px-4 h-9 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ringColor disabled:pointer-events-none disabled:opacity-50 ${variantClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}

export function AdminTable({ children, className = '', ...props }) {
  return (
    <div className="relative w-full overflow-x-auto">
      <table className={`w-full caption-bottom text-sm text-ink ${className}`.trim()} {...props}>
        {children}
      </table>
    </div>
  );
}

export function AdminTableHeader({ children, className = '', ...props }) {
  return (
    <thead className={`bg-secondaryBackground/45 border-b border-hairline ${className}`.trim()} {...props}>
      {children}
    </thead>
  );
}

export function AdminTableBody({ children, className = '', ...props }) {
  return (
    <tbody className={`divide-y divide-hairline ${className}`.trim()} {...props}>
      {children}
    </tbody>
  );
}

export function AdminTableHead({ children, className = '', ...props }) {
  return (
    <th
      className={`h-11 px-4 text-left align-middle text-xs font-medium text-mutedForeground ${className}`.trim()}
      {...props}
    >
      {children}
    </th>
  );
}

export function AdminTableRow({ children, className = '', ...props }) {
  return (
    <tr
      className={`transition-colors hover:bg-secondaryBackground/40 ${className}`.trim()}
      {...props}
    >
      {children}
    </tr>
  );
}

export function AdminTableCell({ children, className = '', ...props }) {
  return (
    <td className={`px-4 py-3.5 align-middle text-sm text-ink ${className}`.trim()} {...props}>
      {children}
    </td>
  );
}
