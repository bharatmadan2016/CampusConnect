import React from 'react';

export function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

export const Badge = ({ children, variant = 'default', className = '' }) => {
  const variants = {
    default: 'bg-slate-100 text-slate-800 border-slate-200',
    primary: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    warning: 'bg-amber-50 text-amber-700 border-amber-200',
    danger: 'bg-rose-50 text-rose-700 border-rose-200',
    info: 'bg-sky-50 text-sky-700 border-sky-200',
    purple: 'bg-purple-50 text-purple-700 border-purple-200',
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
        variants[variant] || variants.default
      } ${className}`}
    >
      {children}
    </span>
  );
};

export const StatusBadge = ({ status }) => {
  const getVariant = (s) => {
    switch (s) {
      case 'Submitted':
        return 'info';
      case 'Assigned':
        return 'primary';
      case 'In Progress':
        return 'warning';
      case 'On Hold':
        return 'default';
      case 'Resolved':
        return 'success';
      case 'Closed':
        return 'default';
      case 'Reopened':
        return 'danger';
      case 'Rejected':
        return 'danger';
      default:
        return 'default';
    }
  };

  return <Badge variant={getVariant(status)}>{status}</Badge>;
};

export const PriorityBadge = ({ priority }) => {
  let badgeStyle = 'bg-slate-50 text-slate-600 border-slate-200';
  let dotStyle = 'bg-slate-400';

  if (priority === 'Critical') {
    badgeStyle = 'bg-rose-50 text-rose-700 border-rose-200 animate-pulse';
    dotStyle = 'bg-rose-500';
  } else if (priority === 'High') {
    badgeStyle = 'bg-orange-50 text-orange-700 border-orange-200';
    dotStyle = 'bg-orange-500';
  } else if (priority === 'Medium') {
    badgeStyle = 'bg-blue-50 text-blue-700 border-blue-200';
    dotStyle = 'bg-blue-500';
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeStyle}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${dotStyle}`} />
      {priority}
    </span>
  );
};

export const Button = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  isLoading = false,
  disabled = false,
  ...props
}) => {
  const variants = {
    primary: 'bg-indigo-600 text-white hover:bg-indigo-700 focus:ring-indigo-500 shadow-sm',
    secondary: 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200 focus:ring-indigo-500 shadow-sm',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 focus:ring-rose-500 shadow-sm',
    ghost: 'text-slate-600 hover:bg-slate-100 hover:text-slate-900',
    outline: 'border border-indigo-600 text-indigo-600 hover:bg-indigo-50 focus:ring-indigo-500'
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-5 py-2.5 text-base',
  };

  return (
    <button
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed ${
        variants[variant] || variants.primary
      } ${sizes[size] || sizes.md} ${className}`}
      {...props}
    >
      {isLoading && (
        <svg
          className="animate-spin -ml-1 mr-2 h-4 w-4 text-current"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      )}
      {children}
    </button>
  );
};

export const Card = ({ children, className = '', ...props }) => (
  <div
    className={`bg-white rounded-xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow duration-200 p-6 ${className}`}
    {...props}
  >
    {children}
  </div>
);
