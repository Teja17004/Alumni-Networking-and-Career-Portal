const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  className = '',
  disabled = false,
  onClick,
  ...props
}) => {
  const baseStyles =
    'group inline-flex items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-950 disabled:cursor-not-allowed disabled:opacity-50'

  const variants = {
    primary:
      'bg-white text-slate-950 shadow-lg shadow-indigo-950/20 hover:-translate-y-0.5 hover:bg-slate-100 hover:shadow-xl focus:ring-white',

    secondary:
      'border border-white/15 bg-white/5 text-white backdrop-blur-md hover:-translate-y-0.5 hover:border-white/25 hover:bg-white/10 focus:ring-white/30',

    ghost:
      'text-slate-300 hover:bg-white/5 hover:text-white focus:ring-white/20',
  }

  return (
    <button
      type={type}
      className={`${baseStyles} ${variants[variant]} ${className}`}
      disabled={disabled}
      onClick={onClick}
      {...props}
    >
      {children}
    </button>
  )
}

export default Button