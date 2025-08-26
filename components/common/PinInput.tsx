
import React, { useState, useRef, ChangeEvent, KeyboardEvent } from 'react';

interface PinInputProps {
    length: number;
    onComplete: (pin: string) => void;
    error?: boolean;
    disabled?: boolean;
}

const PinInput: React.FC<PinInputProps> = ({ length, onComplete, error, disabled }) => {
    const [pin, setPin] = useState<string[]>(Array(length).fill(''));
    const inputRefs = useRef<HTMLInputElement[]>([]);

    const handleChange = (e: ChangeEvent<HTMLInputElement>, index: number) => {
        const { value } = e.target;
        const newPin = [...pin];
        // Allow only one digit
        newPin[index] = value.slice(-1); 
        setPin(newPin);

        const fullPin = newPin.join('');
        if (fullPin.length === length) {
            onComplete(fullPin);
        }

        // Focus next input if a digit is entered
        if (value && index < length - 1) {
            inputRefs.current[index + 1].focus();
        }
    };

    const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>, index: number) => {
        // Move focus to previous input on backspace if current input is empty
        if (e.key === 'Backspace' && !pin[index] && index > 0) {
            inputRefs.current[index - 1].focus();
        }
    };

    const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
        e.preventDefault();
        const pasteData = e.clipboardData.getData('text').replace(/\D/g, ''); // Get only digits
        if (pasteData.length === length) {
            const newPin = pasteData.split('');
            setPin(newPin);
            onComplete(pasteData);
            inputRefs.current[length - 1].focus();
        }
    };

    return (
        <div className="flex justify-center gap-2 sm:gap-4" onPaste={handlePaste}>
            {pin.map((digit, index) => (
                <input
                    key={index}
                    ref={el => { inputRefs.current[index] = el!; }}
                    type="tel" // Use "tel" to encourage numeric keypad on mobile
                    maxLength={1}
                    value={digit}
                    onChange={e => handleChange(e, index)}
                    onKeyDown={e => handleKeyDown(e, index)}
                    disabled={disabled}
                    className={`w-14 h-16 sm:w-16 sm:h-20 bg-gray-100 dark:bg-gray-700 border-2 rounded-lg text-center text-2xl sm:text-3xl font-bold text-gray-900 dark:text-white transition-all duration-200
                        focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent
                        ${error ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'}
                        ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
                    `}
                    aria-label={`PIN digit ${index + 1}`}
                    inputMode="numeric"
                    pattern="[0-9]*"
                />
            ))}
        </div>
    );
};

export default PinInput;
