import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Clipboard, Calculator, TrendingUp, Download } from 'lucide-react';

export default function RendimientosCalculator() {
    const [inputText, setInputText] = useState('');
    const [results, setResults] = useState(null);
    const [error, setError] = useState('');
    const [fileName, setFileName] = useState('');

    const parseRendimientos = (text) => {
        try {
            // MercadoPago pega las líneas separadas por \r (carriage return), no \n,
            // así que normalizamos cualquier combinación de saltos de línea.
            const rawLines = text
                .split(/\r\n|\r|\n/)
                .map((l) => l.trim())
                .filter((l) => l.length > 0);

            const dateRegex = /^(\d{1,2})\s+de\s+(\p{L}+)/iu;
            const fechas = rawLines.filter((l) => dateRegex.test(l));

            // Las fechas pegadas no siempre vienen en orden cronológico dentro del texto
            // (MercadoPago las agrupa por movimiento, no por fecha), así que las ordenamos
            // por día. Asumimos que todas pertenecen al mismo mes, como indicó el usuario.
            const fechasOrdenadas = [...fechas].sort((a, b) => {
                const diaA = parseInt(a.match(dateRegex)[1], 10);
                const diaB = parseInt(b.match(dateRegex)[1], 10);
                return diaA - diaB;
            });

            const rendimientos = [];
            let total = 0;

            let i = 0;
            while (i < rawLines.length) {
                const line = rawLines[i];

                if (line === 'Rendimientos') {
                    let j = i + 1;
                    // El título y la descripción del movimiento se repiten ("Rendimientos" x2)
                    while (j < rawLines.length && rawLines[j] === 'Rendimientos') j++;

                    if (rawLines[j] === '+') j++;

                    if (rawLines[j] === '$') {
                        j++;
                        const integerPart = rawLines[j];
                        let valorStr = integerPart ? integerPart.replace(/\./g, '') : null;
                        j++;

                        if (rawLines[j] === ',') {
                            j++;
                            const decimalPart = rawLines[j];
                            if (decimalPart && /^\d+$/.test(decimalPart)) {
                                valorStr += '.' + decimalPart;
                                j++;
                            }
                        }

                        const valor = parseFloat(valorStr);
                        if (!isNaN(valor)) {
                            rendimientos.push(valor);
                            total += valor;
                        }
                    }

                    // Saltamos todo el bloque para no reprocesar la línea repetida
                    i = j;
                } else {
                    i++;
                }
            }

            if (rendimientos.length === 0) {
                throw new Error(
                    'No se encontraron rendimientos en el texto. Verificá que el contenido pegado incluya bloques "Rendimientos" con su monto.'
                );
            }

            const fechaInicio = fechasOrdenadas.length > 0 ? fechasOrdenadas[0] : null;
            const fechaFin = fechasOrdenadas.length > 0 ? fechasOrdenadas[fechasOrdenadas.length - 1] : null;

            if (fechaInicio && fechaFin) {
                const inicioSimple = fechaInicio.replace(/\s+de\s+/, '-').replace(/\s+/g, '');
                const finSimple = fechaFin.replace(/\s+de\s+/, '-').replace(/\s+/g, '');
                setFileName(`intereses-mp-${inicioSimple}-${finSimple}.txt`);
            }

            return {
                rendimientos,
                total: Math.round(total * 100) / 100,
                count: rendimientos.length,
                fechaInicio,
                fechaFin
            };
        } catch (err) {
            throw new Error(err.message || 'Error al procesar los datos');
        }
    };

    const handlePaste = async () => {
        try {
            const text = await navigator.clipboard.readText();
            setInputText(text);
            setError('');

            const result = parseRendimientos(text);
            setResults(result);
        } catch (err) {
            setError(err.message || 'No se pudo acceder al portapapeles. Por favor, pega el texto manualmente.');
            setResults(null);
        }
    };

    const handleCalculate = () => {
        try {
            setError('');
            const result = parseRendimientos(inputText);
            setResults(result);
        } catch (err) {
            setError(err.message);
            setResults(null);
        }
    };

    const handleClear = () => {
        setInputText('');
        setResults(null);
        setError('');
        setFileName('');
    };

    const handleDownload = () => {
        if (!inputText) return;

        const blob = new Blob([inputText], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = fileName || 'rendimientos.txt';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    return (
        <div className="min-h-screen bg-background/30 p-4 md:p-8">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="text-center space-y-2">
                    <h1 className="text-4xl font-bold text-gray-900 dark:text-white flex items-center justify-center gap-3">
                        <TrendingUp className="w-10 h-10 text-indigo-600 dark:text-indigo-400" />
                        Calculadora de Rendimientos
                    </h1>
                    <p className="text-gray-600 dark:text-gray-300">Pega tus datos de rendimientos y obtén el total calculado</p>
                </div>

                <Card className="shadow-lg">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <Clipboard className="w-5 h-5" />
                            Datos de Entrada
                        </CardTitle>
                        <CardDescription>
                            Pega el contenido desde el portapapeles o escribe manualmente
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <Textarea
                            value={inputText}
                            onChange={(e) => setInputText(e.target.value)}
                            placeholder="Pega aquí el contenido con los rendimientos..."
                            className="min-h-[200px] font-mono text-sm"
                        />

                        <div className="flex flex-wrap gap-2">
                            <Button onClick={handlePaste} variant="outline" className="flex items-center gap-2">
                                <Clipboard className="w-4 h-4" />
                                Pegar desde portapapeles
                            </Button>
                            <Button onClick={handleCalculate} className="flex items-center gap-2">
                                <Calculator className="w-4 h-4" />
                                Calcular
                            </Button>
                            <Button onClick={handleClear} variant="destructive">
                                Limpiar
                            </Button>
                        </div>

                        {inputText && (
                            <div className="space-y-3 pt-4 border-t">
                                <div className="space-y-2">
                                    <Label htmlFor="filename">Nombre del archivo</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            id="filename"
                                            value={fileName}
                                            onChange={(e) => setFileName(e.target.value)}
                                            placeholder="intereses-mp.txt"
                                            className="flex-1"
                                        />
                                        <Button onClick={handleDownload} variant="outline" className="flex items-center gap-2">
                                            <Download className="w-4 h-4" />
                                            Descargar
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {error && (
                            <Alert variant="destructive">
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                </Card>

                {results && (
                    <Card className="shadow-lg border-2 border-indigo-200 dark:border-indigo-800 bg-gradient-to-br from-white to-indigo-50 dark:from-gray-800 dark:to-gray-900">
                        <CardHeader>
                            <CardTitle className="text-2xl text-indigo-900 dark:text-indigo-300">Resultados</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            {results.fechaInicio && results.fechaFin && (
                                <div className="bg-indigo-100 dark:bg-indigo-950 p-4 rounded-lg border border-indigo-200 dark:border-indigo-800">
                                    <p className="text-sm font-semibold text-indigo-900 dark:text-indigo-300 mb-2">Período</p>
                                    <p className="text-lg text-indigo-700 dark:text-indigo-400">
                                        <span className="font-semibold">{results.fechaInicio}</span>
                                        {' → '}
                                        <span className="font-semibold">{results.fechaFin}</span>
                                    </p>
                                </div>
                            )}

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border border-indigo-100 dark:border-indigo-900">
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Total de Rendimientos</p>
                                    <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">{results.count}</p>
                                </div>

                                <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border border-indigo-100 dark:border-indigo-900">
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">Promedio por Día</p>
                                    <p className="text-3xl font-bold text-green-600 dark:text-green-400">
                                        ${results.count > 0 ? (results.total / results.count).toFixed(2) : '0.00'}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 dark:from-indigo-700 dark:to-purple-700 p-8 rounded-lg shadow-xl">
                                <p className="text-white text-lg mb-2">Suma Total de Rendimientos</p>
                                <p className="text-5xl font-bold text-white">
                                    ${results.total.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </p>
                            </div>

                            <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
                                <p className="text-sm font-semibold text-gray-700 dark:text-gray-300 mb-3">Detalle de Rendimientos</p>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-60 overflow-y-auto">
                                    {results.rendimientos.map((valor, index) => (
                                        <div key={index} className="text-sm bg-gray-50 dark:bg-gray-700 p-2 rounded">
                                            <span className="text-gray-500 dark:text-gray-400">#{index + 1}:</span>{' '}
                                            <span className="font-semibold text-gray-900 dark:text-gray-100">
                                                ${valor.toFixed(2)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                )}
            </div>
        </div>
    );
}