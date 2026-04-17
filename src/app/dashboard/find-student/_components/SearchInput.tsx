'use client'

import { useEffect, useRef, forwardRef, useImperativeHandle, useState } from 'react'
import { Search, X } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'

interface SearchInputProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
}

export interface SearchInputHandle {
  focus: () => void
}

export const SearchInput = forwardRef<SearchInputHandle, SearchInputProps>(
  function SearchInput({ value, onChange, placeholder }, ref) {
    const inputRef = useRef<HTMLInputElement>(null)
    const [isFocused, setIsFocused] = useState(false)

    useImperativeHandle(ref, () => ({
      focus: () => inputRef.current?.focus(),
    }))

    // Autofocus on mount
    useEffect(() => {
      inputRef.current?.focus()
    }, [])

    const handleClear = () => {
      onChange('')
      inputRef.current?.focus()
      // Haptic feedback
      if ('vibrate' in navigator) {
        navigator.vibrate(10)
      }
    }

    return (
      <motion.div 
        className="relative"
        initial={{ scale: 0.98, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {/* Premium Search Icon with Glow */}
        <div className="absolute top-1/2 -translate-y-1/2 rtl:right-4 ltr:left-4 pointer-events-none">
          <motion.div
            animate={isFocused ? { scale: 1.1 } : { scale: 1 }}
            transition={{ duration: 0.2 }}
          >
            <Search
              aria-hidden="true"
              className={`transition-colors duration-200 ${
                isFocused ? 'text-blue-600' : 'text-zinc-400'
              }`}
              size={18}
            />
          </motion.div>
        </div>

        {/* Premium Input with Shadow */}
        <input
          ref={inputRef}
          type="search"
          inputMode="search"
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          placeholder={placeholder ?? 'ابحث عن طالب...'}
          aria-label="Search students"
          className={`
            w-full h-14 rounded-2xl border-[1.5px]
            bg-white
            rtl:pr-12 rtl:pl-12
            ltr:pl-12 ltr:pr-12
            text-base text-zinc-900 font-medium
            placeholder:text-zinc-400 placeholder:font-normal
            focus:outline-none
            transition-all duration-200
            ${
              isFocused
                ? 'border-blue-500 shadow-lg shadow-blue-500/20 ring-4 ring-blue-500/10'
                : 'border-zinc-200 shadow-sm hover:border-zinc-300'
            }
          `}
          // 16px minimum prevents iOS keyboard zoom
          style={{ fontSize: '16px' }}
        />

        {/* Premium Clear Button with Animation */}
        <AnimatePresence>
          {value.length > 0 && (
            <motion.button
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ duration: 0.15, type: 'spring', stiffness: 400, damping: 25 }}
              type="button"
              onClick={handleClear}
              aria-label="Clear search"
              className="
                absolute top-1/2 -translate-y-1/2
                rtl:left-3 ltr:right-3
                w-7 h-7 rounded-full
                bg-zinc-200 hover:bg-zinc-300
                flex items-center justify-center
                text-zinc-600 hover:text-zinc-900
                transition-colors duration-150
                active:scale-90
              "
            >
              <X size={14} strokeWidth={2.5} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* Premium Focus Ring Animation */}
        {isFocused && (
          <motion.div
            layoutId="search-focus"
            className="absolute inset-0 rounded-2xl border-2 border-blue-500 pointer-events-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}
      </motion.div>
    )
  }
)
