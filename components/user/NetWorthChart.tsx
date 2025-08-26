
import React, { useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import type { HoldingsDataPoint } from '../../types';
import { useTheme } from '../../contexts/ThemeContext';

interface HoldingsChartProps {
    data: HoldingsDataPoint[];
    forecastData?: HoldingsDataPoint[] | null;
}

const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
        const historyValue = payload.find((p: any) => p.dataKey === 'value');
        const forecastValue = payload.find((p: any) => p.dataKey === 'forecast');

        return (
            <div className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm p-3 border border-gray-200 dark:border-gray-600 rounded-lg shadow-lg">
                <p className="label text-gray-900 dark:text-white font-bold mb-1">{label}</p>
                {historyValue && <p className="text-blue-500 dark:text-blue-400">{`Holdings: GH₵${historyValue.value.toLocaleString()}`}</p>}
                {forecastValue && <p className="text-green-500 dark:text-green-400">{`Forecast: GH₵${forecastValue.value.toLocaleString()}`}</p>}
            </div>
        );
    }
    return null;
};

const HoldingsChart: React.FC<HoldingsChartProps> = ({ data, forecastData }) => {
    const { theme } = useTheme();
    const axisColor = theme === 'dark' ? '#9ca3af' : '#6b7280'; // gray-400 vs gray-500
    const gridColor = theme === 'dark' ? '#374151' : '#e5e7eb'; // gray-700 vs gray-200

    const chartData = useMemo(() => {
        const allPoints: Array<{ date: string; value?: number; forecast?: number }> = data.map(d => ({ date: d.date, value: d.value }));
        
        if (forecastData && forecastData.length > 0) {
            const lastHistoryPoint = allPoints[allPoints.length - 1];

            // Create a bridge point for the forecast line to connect smoothly
            const bridgePoint = lastHistoryPoint ? {
                date: lastHistoryPoint.date,
                forecast: lastHistoryPoint.value,
            } : null;

            const forecastPoints = forecastData.map(d => ({ date: d.date, forecast: d.value }));

            const allForecastPoints = bridgePoint ? [bridgePoint, ...forecastPoints] : forecastPoints;
            
            allForecastPoints.forEach(fp => {
                const existingPoint = allPoints.find(p => p.date === fp.date);
                if (existingPoint) {
                    existingPoint.forecast = fp.forecast;
                } else {
                    allPoints.push(fp);
                }
            });
        }
        return allPoints;
    }, [data, forecastData]);

    return (
        <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
                <LineChart
                    data={chartData}
                    margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                    <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                    <XAxis dataKey="date" stroke={axisColor} tick={{ fill: axisColor }} />
                    <YAxis stroke={axisColor} tickFormatter={(value: number) => `GH₵${(value / 1000)}k`} tick={{ fill: axisColor }} />
                    <Tooltip content={<CustomTooltip />} />
                    <Legend wrapperStyle={{ color: axisColor }} />
                    <Line type="monotone" dataKey="value" name="Total Holdings" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} connectNulls />
                    {forecastData && forecastData.length > 0 && (
                         <Line type="monotone" dataKey="forecast" name="Forecast" stroke="#22c55e" strokeWidth={3} strokeDasharray="5 5" dot={{ r: 4 }} activeDot={{ r: 8 }} connectNulls/>
                    )}
                </LineChart>
            </ResponsiveContainer>
        </div>
    );
};

export default HoldingsChart;