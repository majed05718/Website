'use client'

import { forwardRef, useState } from 'react'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface PhoneInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'type' | 'onChange' | 'value'> {
    value?: string
    onChange?: (value: string) => void
    error?: string
}

/**
 * Phone Input Component with fixed +966 prefix
 * - Validates Saudi phone numbers (9 digits, starts with 5)
 * - Format: +966 5XX XXX XXX
 * - User can only edit the 9-digit part
 */
export const PhoneInput = forwardRef<HTMLInputElement, PhoneInputProps>(
    ({ value = '', onChange, error, className, disabled, ...props }, ref) => {
        const PREFIX = '+966'

        // Extract digits from value (remove +966 and spaces)
        const getDigits = (val: string): string => {
            if (!val) return ''
            return val.replace(PREFIX, '').replace(/\\s/g, '').trim()
        }

        // Format digits with spaces: 5XX XXX XXX
        const formatDigits = (digits: string): string => {
            if (!digits) return ''
            // Remove non-digits
            const cleaned = digits.replace(/\\D/g, '')
            // Format: 5XX XXX XXX
            if (cleaned.length <= 3) return cleaned
            if (cleaned.length <= 6) return `${cleaned.slice(0, 3)} ${cleaned.slice(3)}`
            return `${cleaned.slice(0, 3)} ${cleaned.slice(3, 6)} ${cleaned.slice(6, 9)}`
        }

        const [digits, setDigits] = useState(getDigits(value))
        const [isFocused, setIsFocused] = useState(false)

        const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
            const inputValue = e.target.value
            // Extract only the digits part (after +966)
            const newDigits = inputValue.replace(PREFIX, '').replace(/\\s/g, '').replace(/\\D/g, '')

            // Limit to 9 digits
            const limited = newDigits.slice(0, 9)

            // Must start with 5
            if (limited.length > 0 && !limited.startsWith('5')) {
                return // Don't update if first digit is not 5
            }

            setDigits(limited)

            // Call onChange with full format +966XXXXXXXXX
            if (onChange) {
                onChange(limited ? `${PREFIX}${limited}` : '')
            }
        }

        const handleFocus = () => {
            setIsFocused(true)
        }

        const handleBlur = () => {
            setIsFocused(false)
        }

        // Display value: +966 followed by formatted digits
        const displayValue = digits ? `${PREFIX} ${formatDigits(digits)}` : PREFIX

        return (
            <div className="relative">
                <Input
                    ref={ref}
                    type="text"
                    value={displayValue}
                    onChange={handleInputChange}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    disabled={disabled}
                    dir="ltr"
                    className={cn(
                        'text-left pr-3',
                        error && 'border-red-500 focus-visible:ring-red-500',
                        className
                    )}
                    {...props}
                />
                {/* Helper text */}
                <p className="mt-1 text-xs text-gray-500">
                    مثال: +966 512 345 678
                </p>
                {/* Error message */}
                {error && (
                    <p className="mt-1 text-xs text-red-600">{error}</p>
                )}
                {/* Validation hint */}
                {isFocused && digits.length > 0 && (
                    <div className="absolute left-0 top-full mt-1 text-xs">
                        {digits.length < 9 ? (
                            <span className="text-amber-600">
                                {9 - digits.length} رقم متبقي
                            </span>
                        ) : (
                            <span className="text-green-600">✓ رقم صحيح</span>
                        )}
                    </div>
                )}
            </div>
        )
    }
)

PhoneInput.displayName = 'PhoneInput'
