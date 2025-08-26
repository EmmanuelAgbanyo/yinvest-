
import React from 'react';
import Card from '../common/Card';
import type { AuditLog } from '../../types';

interface AuditLogViewProps {
    logs: AuditLog[];
}

const AuditLogView: React.FC<AuditLogViewProps> = ({ logs }) => {

    const formatTimestamp = (isoString: string) => {
        const date = new Date(isoString);
        return date.toLocaleString('en-US', { 
            month: 'short', 
            day: 'numeric', 
            year: 'numeric', 
            hour: 'numeric', 
            minute: '2-digit',
            hour12: true 
        });
    }

    return (
        <Card className="fade-in">
             <div className="mb-4">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">Platform Audit Log</h3>
                <p className="text-gray-500 dark:text-gray-400 mt-1">A record of all significant actions taken by administrators.</p>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-sm text-left text-gray-600 dark:text-gray-300">
                    <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-100 dark:bg-gray-700/50">
                        <tr>
                            <th scope="col" className="px-6 py-3">Timestamp</th>
                            <th scope="col" className="px-6 py-3">Actor</th>
                            <th scope="col" className="px-6 py-3">Action</th>
                            <th scope="col" className="px-6 py-3">Details</th>
                        </tr>
                    </thead>
                    <tbody>
                        {logs.map(log => (
                            <tr key={log.id} className="border-b border-gray-200 dark:border-gray-700 last:border-b-0 hover:bg-gray-100 dark:hover:bg-gray-700/30 transition-colors">
                                <td className="px-6 py-4 whitespace-nowrap">{formatTimestamp(log.timestamp)}</td>
                                <td className="px-6 py-4">
                                    <div className="font-medium text-gray-900 dark:text-white">{log.actorName}</div>
                                    <div className="text-xs text-gray-400 dark:text-gray-500 font-mono">{log.actorId}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className="px-2 py-1 font-mono text-xs font-semibold bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-200 rounded-md">
                                        {log.action}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-gray-700 dark:text-gray-300">{log.details}</td>
                            </tr>
                        ))}
                         {logs.length === 0 && (
                            <tr className="border-b border-gray-200 dark:border-gray-700">
                                <td colSpan={4} className="text-center py-8 text-gray-500">No audit logs found.</td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </Card>
    );
};

export default AuditLogView;