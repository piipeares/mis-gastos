'use client';

import { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import Image from 'next/image';

interface OCRUploaderProps {
  onExpenseDetected: (amount: number, rawText: string) => void;
}

export function OCRUploader({ onExpenseDetected }: OCRUploaderProps) {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState('');
  const [extractedText, setExtractedText] = useState('');
  const [detectedAmount, setDetectedAmount] = useState<string>('');

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
    setExtractedText('');
    setDetectedAmount('');
  };

  const processImage = useCallback(async () => {
    if (!file) return;
    
    setLoading(true);
    setProgress('Inicializando OCR...');
    
    try {
      // Importación dinámica para evitar errores de SSR
      const Tesseract = await import('tesseract.js');
      
      setProgress('Procesando imagen...');
      
      // Tesseract v7 API: createWorker(scheduler, langs, oem)
      const worker = await Tesseract.createWorker('eng', 1, {
        logger: (m) => {
          if (m.status === 'recognizing text') {
            setProgress(`Procesando: ${Math.round(m.progress * 100)}%`);
          }
        }
      });

      const { data: { text } } = await worker.recognize(file);
      setExtractedText(text);
      
      // Lógica para encontrar el monto total (busca el número más alto o patrones "Total: XX")
      const amounts = text.match(/[\$]?\s*\d+[.,]?\d*/g);
      if (amounts && amounts.length > 0) {
        // Limpiar y convertir a número
        const cleanAmounts = amounts.map(a => 
          parseFloat(a.replace(/[\$\s]/g, '').replace(',', '.'))
        ).filter(n => !isNaN(n));
        
        if (cleanAmounts.length > 0) {
          // Buscar "Total" en el texto y tomar el número cercano
          const totalRegex = /total[:\s]*[\$]?\s*(\d+[.,]?\d*)/i;
          const totalMatch = text.match(totalRegex);
          
          if (totalMatch) {
            const total = parseFloat(totalMatch[1].replace(',', '.'));
            setDetectedAmount(total.toString());
          } else {
            // Si no hay "Total", tomar el número más alto
            const max = Math.max(...cleanAmounts);
            setDetectedAmount(max.toString());
          }
        }
      }
      
      await worker.terminate();
      setProgress('¡Listo!');
      
    } catch (error) {
      console.error('Error en OCR:', error);
      setProgress('Error al procesar la imagen');
    } finally {
      setLoading(false);
    }
  }, [file]);

  const handleConfirm = () => {
    const amount = parseFloat(detectedAmount);
    if (!isNaN(amount)) {
      onExpenseDetected(amount, extractedText);
      // Reset
      setFile(null);
      setPreview(null);
      setDetectedAmount('');
      setExtractedText('');
    }
  };

  return (
    <Card className="border-violet-500/30 bg-zinc-900">
      <CardHeader>
        <CardTitle className="text-violet-400">📸 Carga por IA (OCR)</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <Input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
            id="ocr-file-input"
          />
          <Button
            onClick={() => document.getElementById('ocr-file-input')?.click()}
            variant="outline"
            className="border-violet-500/50 text-violet-400 hover:bg-violet-500/10"
          >
            Subir Ticket / Factura
          </Button>
          
          {file && (
            <Button
              onClick={processImage}
              disabled={loading}
              className="bg-orange-600 hover:bg-orange-700"
            >
              {loading ? 'Procesando...' : 'Escanear con IA'}
            </Button>
          )}
        </div>

        {preview && (
          <div className="relative w-full max-w-xs rounded-lg overflow-hidden border border-violet-500/20">
            <Image
              src={preview}
              alt="Preview"
              width={300}
              height={200}
              className="object-contain w-full"
            />
          </div>
        )}

        {progress && (
          <p className="text-sm text-zinc-400">{progress}</p>
        )}

        {extractedText && (
          <details className="text-xs text-zinc-500 bg-zinc-800 p-2 rounded">
            <summary className="cursor-pointer text-violet-400">Ver texto extraído</summary>
            <pre className="mt-2 whitespace-pre-wrap">{extractedText}</pre>
          </details>
        )}

        {detectedAmount && (
          <div className="flex items-center gap-4 p-4 bg-zinc-800 rounded-lg border border-orange-500/30">
            <p className="text-orange-400 font-bold text-lg">
              Monto detectado: ${detectedAmount}
            </p>
            <Button
              onClick={handleConfirm}
              className="bg-orange-600 hover:bg-orange-700 ml-auto"
            >
              Confirmar Gasto
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
