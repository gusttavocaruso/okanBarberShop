import * as React from 'react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'

export const DateTimePicker = React.forwardRef(function DateTimePicker(
  { label, error, className, dateValue, timeValue, onDateChange, onTimeChange, minDate, ...props },
  ref
) {
  return (
    <div className={cn('space-y-2', className)}>
      {label && <Label>{label}</Label>}
      <div className="flex gap-2">
        <Input
          type="date"
          value={dateValue || ''}
          onChange={(e) => onDateChange?.(e.target.value)}
          min={minDate}
          className="flex-1"
          ref={ref}
          {...props}
        />
        <Input
          type="time"
          value={timeValue || ''}
          onChange={(e) => onTimeChange?.(e.target.value)}
          className="w-32"
          step="1800"
        />
      </div>
      {error && <p className="text-sm text-red-500">{error}</p>}
    </div>
  )
})
