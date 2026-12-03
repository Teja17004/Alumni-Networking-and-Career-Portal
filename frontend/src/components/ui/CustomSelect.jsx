
import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown } from 'lucide-react'

const CustomSelect = ({
  label,
  name,
  value,
  options = [],
  placeholder = 'Select an option',
  onChange,
  required = false,
  disabled = false,
}) => {
  const [isOpen, setIsOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const containerRef = useRef(null)
  const optionRefs = useRef([])

  const selectedOption = options.find((option) => {
    const optionValue =
      typeof option === 'string' ? option : option.value

    return optionValue === value
  })

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false)
        setActiveIndex(-1)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  useEffect(() => {
    if (isOpen && activeIndex >= 0) {
      optionRefs.current[activeIndex]?.scrollIntoView({
        block: 'nearest',
      })
    }
  }, [activeIndex, isOpen])

  const getOptionValue = (option) =>
    typeof option === 'string' ? option : option.value

  const getOptionLabel = (option) =>
    typeof option === 'string' ? option : option.label

  const selectOption = (option) => {
    onChange({
      target: {
        name,
        value: getOptionValue(option),
      },
    })

    setIsOpen(false)
    setActiveIndex(-1)
  }

  const handleKeyDown = (event) => {
    if (disabled) return

    if (event.key === 'Escape') {
      setIsOpen(false)
      setActiveIndex(-1)
      return
    }

    if (event.key === 'ArrowDown') {
      event.preventDefault()

      if (!isOpen) {
        setIsOpen(true)
        setActiveIndex(
          Math.max(
            0,
            options.findIndex(
              (option) => getOptionValue(option) === value,
            ),
          ),
        )
      } else {
        setActiveIndex((current) =>
          Math.min(current + 1, options.length - 1),
        )
      }
    }

    if (event.key === 'ArrowUp') {
      event.preventDefault()

      if (!isOpen) {
        setIsOpen(true)
        setActiveIndex(
          Math.max(
            0,
            options.findIndex(
              (option) => getOptionValue(option) === value,
            ),
          ),
        )
      } else {
        setActiveIndex((current) => Math.max(current - 1, 0))
      }
    }

    if (event.key === 'Enter' && isOpen && activeIndex >= 0) {
      event.preventDefault()

      if (options[activeIndex]) {
        selectOption(options[activeIndex])
      }
    }

    if (event.key === ' ' && isOpen && activeIndex >= 0) {
      event.preventDefault()

      if (options[activeIndex]) {
        selectOption(options[activeIndex])
      }
    }
  }

  return (
    <div
      ref={containerRef}
      className="relative min-w-0"
      onKeyDown={handleKeyDown}
    >
      {label && (
        <label
          className="mb-2 block text-sm font-medium text-slate-300"
          id={`${name}-label`}
        >
          {label}
          {required && <span className="ml-1 text-indigo-300">*</span>}
        </label>
      )}

      <button
        type="button"
        disabled={disabled}
        aria-labelledby={label ? `${name}-label` : undefined}
        aria-label={!label ? placeholder : undefined}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={`${name}-options`}
        onClick={() => {
          setIsOpen((previous) => !previous)
          setActiveIndex(
            Math.max(
              0,
              options.findIndex(
                (option) => getOptionValue(option) === value,
              ),
            ),
          )
        }}
        className={`group flex w-full items-center justify-between gap-3 rounded-xl border bg-slate-900/90 px-4 py-3.5 text-left text-sm outline-none transition-all duration-300 ${
          isOpen
            ? 'border-indigo-400/70 bg-slate-900 shadow-[0_0_0_3px_rgba(129,140,248,0.10)]'
            : 'border-white/10 hover:border-white/25 hover:bg-slate-800/90'
        } ${
          disabled
            ? 'cursor-not-allowed opacity-50'
            : 'cursor-pointer'
        }`}
      >
        <span
          className={
            selectedOption ? 'text-white' : 'text-slate-500'
          }
        >
          {selectedOption
            ? getOptionLabel(selectedOption)
            : placeholder}
        </span>

        <ChevronDown
          size={18}
          className={`shrink-0 text-slate-400 transition-transform duration-300 group-hover:text-indigo-300 ${
            isOpen ? 'rotate-180 text-indigo-300' : ''
          }`}
        />
      </button>

      {required && (
        <input
          tabIndex={-1}
          aria-hidden="true"
          required
          value={value || ''}
          readOnly
          className="pointer-events-none absolute h-px w-px opacity-0"
          onInvalid={(event) => {
            event.preventDefault()
            setIsOpen(true)
          }}
        />
      )}

      <div
        className={`absolute left-0 right-0 top-full z-50 mt-2 origin-top transition-all duration-200 ${
          isOpen
            ? 'visible translate-y-0 scale-100 opacity-100'
            : 'invisible -translate-y-1 scale-[0.98] opacity-0'
        }`}
      >
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101827]/[0.98] p-1.5 shadow-2xl shadow-black/50 backdrop-blur-2xl">
          <div
            id={`${name}-options`}
            role="listbox"
            aria-label={label || placeholder}
            className="max-h-60 overflow-y-auto overscroll-contain"
          >
            {options.map((option, index) => {
              const optionValue = getOptionValue(option)
              const optionLabel = getOptionLabel(option)
              const isSelected = optionValue === value
              const isActive = index === activeIndex

              return (
                <button
                  key={optionValue}
                  ref={(element) => {
                    optionRefs.current[index] = element
                  }}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => selectOption(option)}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-3 text-left text-sm transition-colors duration-150 ${
                    isSelected
                      ? 'bg-indigo-400/15 font-medium text-indigo-200'
                      : isActive
                        ? 'bg-white/[0.07] text-white'
                        : 'text-slate-300 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <span>{optionLabel}</span>

                  {isSelected && (
                    <Check
                      size={16}
                      className="shrink-0 text-indigo-300"
                    />
                  )}
                </button>
              )
            })}

            {options.length === 0 && (
              <p className="px-3 py-4 text-center text-sm text-slate-500">
                No options available
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default CustomSelect
