const Card = ({
  children,
  className = '',
  hover = false,
}) => {
  return (
    <div
      className={`glass rounded-2xl ${
        hover ? 'glass-hover' : ''
      } ${className}`}
    >
      {children}
    </div>
  )
}

export default Card