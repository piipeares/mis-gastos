'use client';

import { useState, useEffect, type InputHTMLAttributes } from 'react';

interface NumberInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'type'> {
  value: number;
  onValueChange: (value: number) => void;
}

/**
 * Formatea un número para display: 100000.50 -> "100.000,50"
 * Si es entero (100000.00), muestra "100.000"
 * Si tiene decimales (100000.50), muestra "100.000,50"
 */
function formatDisplay(value: number): string {
  if (isNaN(value)) return '';
  
  // Usar 2 decimales fijos para parsear
  const fixed = value.toFixed(2);
  const parts = fixed.split('.');
  const intPart = parts[0];
  const decPart = parts[1] || '00';
  
  // Agrupar miles con punto
  const withDots = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  
  // Si la parte decimal es "00", no mostrarla (evita el ,00 molesto)
  if (decPart === '00') {
    return withDots;
  }
  
  return `${withDots},${decPart}`;
}

/**
 * Parsea un string del input a número: "100.000,50" -> 100000.50
 */
function parseInput(str: string): number {
  // Eliminar puntos (miles) y convertir coma a punto (decimal)
  const cleaned = str.replace(/\./g, '').replace(',', '.');
  const num = parseFloat(cleaned);
  return isNaN(num) ? 0 : num;
}

export function NumberInput({ value, onValueChange, placeholder, className, ...props }: NumberInputProps) {
  // Estado local para lo que ve el usuario
  const [display, setDisplay] = useState(formatDisplay(value));

  // Sincronizar si el valor externo cambia
  useEffect(() => {
    setDisplay(formatDisplay(value));
  }, [value]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let newVal = e.target.value;
    
    // Permitir solo dígitos, puntos y comas
    // y asegurar que solo haya una coma decimal
    let filtered = '';
    let hasComma = false;
    
    for (const char of newVal) {
      if (char >= '0' && char <= '9') {
        filtered += char;
      } else if (char === '.' && !filtered.endsWith('.')) {
        // Permitir punto como separador de miles (si no es consecutivo)
        filtered += char;
      } else if (char === ',' && !hasComma) {
        // Permitir una sola coma decimal
        filtered += char;
        hasComma = true;
      }
    }
    
    setDisplay(filtered); // Actualizar display inmediatamente
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      // Forzar el parseo y guardado al apretar Enter
      const num = parseInput(display);
      onValueChange(num);
      // Opcional: setDisplay(formatDisplay(num)); // Re-formatear
    }
  };

  const handleBlur = () => {
    const num = parseInput(display);
    onValueChange(num);
    setDisplay(formatDisplay(num)); // Formatear bonito al salir
  };

  return (
    <input
      type="text" // Importante: type="text" para manejar nuestro propio formato
      value={display}
      onChange={handleChange}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown} // Permitir Enter
      placeholder={placeholder}
      className={`flex h-10 w-full rounded-md border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-zinc-100 ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-zinc-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      {...props}
    />
  );
}
