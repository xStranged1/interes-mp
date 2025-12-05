import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Clipboard, Calculator, TrendingUp } from 'lucide-react';

export default function RendimientosCalculator() {
    const [inputText, setInputText] = useState('');
    const [results, setResults] = useState(null);
    const [error, setError] = useState('');

    const parseRendimientos = (text) => {
        try {
            // Limpiar el texto
            const cleanText = text.replace(/\n/g, '');

            // Dividir por "Rendimientos"
            const sections = cleanText.split('Rendimientos');

            let total = 0;
            const rendimientos = [];

            for (const section of sections) {
                if (section.startsWith('$')) {
                    // Extraer el valor
                    const parts = section.split(',');
                    if (parts.length >= 2) {
                        const decimal = parts[1].substring(0, 2);
                        const rendimiento = parts[0].replace(/\./g, '') + '.' + decimal;
                        const valor = parseFloat(rendimiento.substring(1));

                        if (!isNaN(valor)) {
                            rendimientos.push(valor);
                            total += valor;
                        }
                    }
                }
            }

            return {
                rendimientos,
                total: Math.round(total * 100) / 100,
                count: rendimientos.length
            };
        } catch (err) {
            throw new Error('Error al procesar los datos');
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
            setError('No se pudo acceder al portapapeles. Por favor, pega el texto manualmente.');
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
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
            <div className="max-w-4xl mx-auto space-y-6">
                <div className="text-center space-y-2">
                    <h1 className="text-4xl font-bold text-gray-900 flex items-center justify-center gap-3">
                        <TrendingUp className="w-10 h-10 text-indigo-600" />
                        Calculadora de Rendimientos
                    </h1>
                    <p className="text-gray-600">Pega tus datos de rendimientos y obtén el total calculado</p>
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

                        {error && (
                            <Alert variant="destructive">
                                <AlertDescription>{error}</AlertDescription>
                            </Alert>
                        )}
                    </CardContent>
                </Card>

                {results && (
                    <Card className="shadow-lg border-2 border-indigo-200 bg-gradient-to-br from-white to-indigo-50">
                        <CardHeader>
                            <CardTitle className="text-2xl text-indigo-900">Resultados</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-white p-6 rounded-lg shadow-md border border-indigo-100">
                                    <p className="text-sm text-gray-600 mb-1">Total de Rendimientos</p>
                                    <p className="text-3xl font-bold text-indigo-600">{results.count}</p>
                                </div>

                                <div className="bg-white p-6 rounded-lg shadow-md border border-indigo-100">
                                    <p className="text-sm text-gray-600 mb-1">Promedio por Día</p>
                                    <p className="text-3xl font-bold text-green-600">
                                        ${(results.total / results.count).toFixed(2)}
                                    </p>
                                </div>
                            </div>

                            <div className="bg-gradient-to-r from-indigo-600 to-purple-600 p-8 rounded-lg shadow-xl">
                                <p className="text-white text-lg mb-2">Suma Total de Rendimientos</p>
                                <p className="text-5xl font-bold text-white">
                                    ${results.total.toLocaleString('es-AR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                                </p>
                            </div>

                            <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
                                <p className="text-sm font-semibold text-gray-700 mb-3">Detalle de Rendimientos</p>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-2 max-h-60 overflow-y-auto">
                                    {results.rendimientos.map((valor, index) => (
                                        <div key={index} className="text-sm bg-gray-50 p-2 rounded">
                                            <span className="text-gray-500">#{index + 1}:</span>{' '}
                                            <span className="font-semibold text-gray-900">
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