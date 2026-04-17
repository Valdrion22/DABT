'use client'

import { REASON_LABELS } from '../../_constants'
import { MIN_TAP_TARGET_PX } from '../../_constants'
import type { RequestReason } from '../../_types'

interface ReasonToggleGroupProps {
  selected: RequestReason | null
  onSelect: (reason: RequestReason) => void
  showOtherInput?: boolean
  otherValue?: string
  onOtherChange?: (value: string) => void
}

const REASONS: RequestReason[] = ['test', 'counseling', 'admin', 'library', 'other']

export function ReasonToggleGroup({
  selected,
  onSelect,
  showOtherInput,
  otherValue,
  onOtherChange,
}: ReasonToggleGroupProps) {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2" role="radiogroup" aria-label="Request reason">
        {REASONS.map((reason) => {
          const isSelected = selected === reason
          const label = REASON_LABELS[reason]

          return (
            <button
              key={reason}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(reason)}
              className={`
                px-3 py-2.5 rounded-lg border-[0.5px]
                flex flex-col items-center justify-center gap-0.5
                transition-all duration-150
                active:scale-[0.97]
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500
                ${isSelected
                  ? 'bg-blue-50 border-blue-400 border'
                  : 'bg-white border-zinc-200 hover:border-zinc-300'
                }
              `}
              style={{ minHeight: MIN_TAP_TARGET_PX }}
            >
              <span
                className={`text-sm font-medium ${
                  isSelected ? 'text-blue-700' : 'text-zinc-800'
                }`}
              >
                {label.en}
              </span>
              <span
                className={`text-xs ${
                  isSelected ? 'text-blue-600' : 'text-zinc-500'
                }`}
              >
                {label.ar}
              </span>
            </button>
          )
        })}
      </div>

      {/* "Other" custom text area */}
      {showOtherInput && (
        <textarea
          value={otherValue ?? ''}
          onChange={(e) => onOtherChange?.(e.target.value)}
          placeholder="اكتب السبب..."
          rows={2}
          aria-label="Custom reason"
          className="
            w-full px-3 py-2.5 rounded-lg border-[0.5px] border-zinc-200
            bg-white text-sm text-zinc-900
            placeholder:text-zinc-400
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
            resize-none
          "
          style={{ fontSize: '16px' }}
        />
      )}
    </div>
  )
}
