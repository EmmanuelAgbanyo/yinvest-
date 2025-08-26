

import React, { useState, useCallback } from 'react';
import { extractInvestorsFromFile } from '../../services/geminiService';
import type { ExtractedInvestor } from '../../types';
import Spinner from '../common/Spinner';
import CheckIcon from '../icons/CheckIcon';
import WarningIcon from '../icons/WarningIcon';

interface InvestorImportModalProps {
    onImport: (investors: ExtractedInvestor[]) => Promise<void>;
    onClose: () => void;
}

type Stage = 'upload' | 'parsing' | 'review' | 'importing' | 'done' | 'error';

const InvestorImportModal: React.FC<InvestorImportModalProps> = ({ onImport, onClose }) => {
    const [stage, setStage] = useState<Stage>('upload');
    const [file, setFile] = useState<File | null>(null);
    const [extractedInvestors, setExtractedInvestors] = useState<ExtractedInvestor[]>([]);
    const [selectedInvestors, setSelectedInvestors] = useState<Record<string, boolean>>({});
    const [error, setError] = useState('');
    const [isDragging, setIsDragging] = useState(false);

    const handleFileChange = (selectedFile: File | null) => {
        if (selectedFile) {
            const allowedTypes = ['text/csv', 'text/plain', 'application/pdf'];
            const allowedExtensions = ['.csv', '.txt', '.pdf'];
            const fileExtension = '.' + selectedFile.name.split('.').pop()?.toLowerCase();

            if (!allowedTypes.includes(selectedFile.type) && !allowedExtensions.includes(fileExtension)) {
                setError('Invalid file type. Please upload a .csv, .txt, or .pdf file.');
                return;
            }
            setError('');
            setFile(selectedFile);
        }
    };

    const handleFileUpload = async () => {
        if (!file) {
            setError('Please select a file first.');
            return;
        }

        setStage('parsing');
        setError('');

        try {
            const results = await extractInvestorsFromFile(file);
            if (results.length === 0) {
                setError('No valid investor data found in the file. Please check the content and try again.');
                setStage('upload');
                setFile(null);
                return;
            }
            setExtractedInvestors(results);
            // Pre-select all by default
            const initialSelection = results.reduce((acc, investor, index) => {
                acc[index] = true;
                return acc;
            }, {} as Record<string, boolean>);
            setSelectedInvestors(initialSelection);
            setStage('review');
        } catch (err) {
            const message = err instanceof Error ? err.message : 'An unknown error occurred.';
            setError(message);
            setStage('error');
        }
    };

    const handleSelectionChange = (index: number) => {
        setSelectedInvestors(prev => ({ ...prev, [index]: !prev[index] }));
    };
    
    const handleSelectAll = (isChecked: boolean) => {
         const newSelection = extractedInvestors.reduce((acc, investor, index) => {
                acc[index] = isChecked;
                return acc;
            }, {} as Record<string, boolean>);
        setSelectedInvestors(newSelection);
    };

    const handleImport = async () => {
        const investorsToImport = extractedInvestors.filter((_, index) => selectedInvestors[index]);
        if (investorsToImport.length === 0) {
            setError('No investors selected to import.');
            return;
        }

        setStage('importing');
        try {
            await onImport(investorsToImport);
            setStage('done');
        } catch (err) {
            const message = err instanceof Error ? err.message : 'An unknown error occurred during import.';
            setError(message);
            setStage('error');
        }
    };

    const handleDragEnter = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            handleFileChange(e.dataTransfer.files[0]);
            e.dataTransfer.clearData();
        }
    };

    const reset = () => {
        setStage('upload');
        setFile(null);
        setError('');
        setExtractedInvestors([]);
        setSelectedInvestors({});
    };
    
    const allSelected = extractedInvestors.length > 0 && Object.values(selectedInvestors).every(Boolean);
    const numSelected = Object.values(selectedInvestors).filter(Boolean).length;


    const renderContent = () => {
        switch (stage) {
            case 'upload':
                return (
                    <>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Import Investors with AI</h3>
                        <p className="text-gray-500 dark:text-gray-400 mt-2">Upload a .txt, .csv, or .pdf file containing investor names, emails, and holdings. The AI analyser will intelligently extract the data for you.</p>
                        <div
                            onDragEnter={handleDragEnter}
                            onDragLeave={handleDragLeave}
                            onDragOver={handleDragEnter}
                            onDrop={handleDrop}
                            className={`mt-6 p-8 border-2 border-dashed rounded-lg text-center cursor-pointer transition-colors ${isDragging ? 'border-blue-500 bg-blue-500/10' : 'border-gray-300 dark:border-gray-600 hover:border-blue-400 dark:hover:border-blue-500'}`}
                            onClick={() => document.getElementById('file-input')?.click()}
                        >
                            <input
                                type="file"
                                id="file-input"
                                className="hidden"
                                accept=".csv,.txt,.pdf"
                                onChange={(e) => handleFileChange(e.target.files ? e.target.files[0] : null)}
                            />
                            <svg xmlns="http://www.w3.org/2000/svg" className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                            <p className="mt-2 font-semibold text-lg text-gray-700 dark:text-gray-300">
                                {file ? `Selected: ${file.name}` : 'Drag & drop a file here or click'}
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">TXT, CSV, or PDF up to 5MB</p>
                        </div>
                        {error && <p className="mt-4 text-red-500 text-sm text-center">{error}</p>}
                        <div className="flex justify-end gap-4 pt-6">
                            <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 rounded-lg text-gray-800 dark:text-white font-semibold transition-colors">Cancel</button>
                            <button type="button" onClick={handleFileUpload} disabled={!file} className="py-2 px-4 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold transition-colors disabled:opacity-50">Upload & Analyze</button>
                        </div>
                    </>
                );
            case 'parsing':
            case 'importing':
                return (
                    <div className="flex flex-col items-center justify-center p-10 space-y-4">
                        <Spinner />
                        <h3 className="text-xl font-semibold text-gray-800 dark:text-white">
                            {stage === 'parsing' ? 'AI is analyzing your file...' : 'Importing new investors...'}
                        </h3>
                        <p className="text-gray-500 dark:text-gray-400">This may take a moment.</p>
                    </div>
                );
            case 'review':
                return (
                     <>
                        <h3 className="text-2xl font-bold text-gray-900 dark:text-white">AI Analysis &amp; Review</h3>
                        <p className="text-gray-500 dark:text-gray-400 mt-2">The AI analyser extracted {extractedInvestors.length} investors. Review and confirm the data before final import.</p>
                        <div className="mt-4 max-h-80 overflow-y-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                            <table className="w-full text-sm text-left text-gray-600 dark:text-gray-300">
                                <thead className="text-xs text-gray-500 dark:text-gray-400 uppercase bg-gray-100 dark:bg-gray-700/50 sticky top-0">
                                    <tr>
                                        <th scope="col" className="p-4">
                                            <input type="checkbox" checked={allSelected} onChange={(e) => handleSelectAll(e.target.checked)} className="rounded border-gray-300 dark:border-gray-500 text-blue-600 focus:ring-blue-500 bg-gray-100 dark:bg-gray-600"/>
                                        </th>
                                        <th scope="col" className="px-6 py-3">Name</th>
                                        <th scope="col" className="px-6 py-3">Email</th>
                                        <th scope="col" className="px-6 py-3 text-right">
                                            <span className="flex items-center justify-end gap-1.5">
                                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>
                                                Holdings
                                            </span>
                                        </th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                    {extractedInvestors.map((investor, index) => (
                                        <tr key={index} className="hover:bg-gray-100/50 dark:hover:bg-gray-700/50">
                                            <td className="p-4">
                                                <input type="checkbox" checked={selectedInvestors[index] || false} onChange={() => handleSelectionChange(index)} className="rounded border-gray-300 dark:border-gray-500 text-blue-600 focus:ring-blue-500 bg-gray-100 dark:bg-gray-600"/>
                                            </td>
                                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{investor.name}</td>
                                            <td className="px-6 py-4">
                                                {investor.email ? investor.email : <span className="text-gray-400 dark:text-gray-500 italic">No email</span>}
                                            </td>
                                            <td className="px-6 py-4 font-mono text-right text-green-600 dark:text-green-400 font-semibold">
                                                 {investor.holdings > 0 ? `GH₵${investor.holdings.toLocaleString()}` : <span className="text-gray-400 dark:text-gray-500">-</span>}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                         <div className="flex justify-between items-center pt-6">
                             <span className="text-sm text-gray-500 dark:text-gray-400 self-center">
                                {numSelected} of {extractedInvestors.length} selected
                            </span>
                            <div className="flex gap-4">
                                <button type="button" onClick={onClose} className="py-2 px-4 bg-gray-200 dark:bg-gray-600 hover:bg-gray-300 dark:hover:bg-gray-500 rounded-lg text-gray-800 dark:text-white font-semibold transition-colors">Cancel</button>
                                <button type="button" onClick={handleImport} disabled={numSelected === 0} className="py-2 px-4 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold transition-colors disabled:opacity-50">
                                    Import Selected
                                </button>
                            </div>
                        </div>
                    </>
                );
            case 'done':
                 return (
                    <div className="flex flex-col items-center justify-center p-10 space-y-4 text-center">
                        <div className="w-16 h-16 bg-green-100 dark:bg-green-500/20 rounded-full flex items-center justify-center">
                            <CheckIcon className="h-8 w-8 text-green-500 dark:text-green-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-800 dark:text-white">Import Successful!</h3>
                        <p className="text-gray-500 dark:text-gray-400">{numSelected} new investors have been added to the platform.</p>
                        <button type="button" onClick={onClose} className="mt-4 py-2 px-6 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold transition-colors">Done</button>
                    </div>
                );
            case 'error':
                 return (
                    <div className="flex flex-col items-center justify-center p-10 space-y-4 text-center">
                        <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 rounded-full flex items-center justify-center">
                            <WarningIcon className="h-8 w-8 text-red-500 dark:text-red-400" />
                        </div>
                        <h3 className="text-xl font-semibold text-gray-800 dark:text-white">An Error Occurred</h3>
                        <p className="text-red-500 dark:text-red-400">{error}</p>
                        <button type="button" onClick={reset} className="mt-4 py-2 px-6 bg-blue-600 hover:bg-blue-700 rounded-lg text-white font-semibold transition-colors">Try Again</button>
                    </div>
                );
        }
    };


    return (
        <div className="fixed inset-0 bg-black bg-opacity-70 z-50 flex justify-center items-center p-4">
            <div className="bg-gray-100 dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-3xl overflow-y-auto fade-in p-8">
                {renderContent()}
            </div>
        </div>
    );
};

export default InvestorImportModal;