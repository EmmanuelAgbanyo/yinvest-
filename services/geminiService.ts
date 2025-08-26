

import { GoogleGenAI, Type } from "@google/genai";
import type { FinancialData, HoldingsDataPoint, AnalysisResult, Investor, PlatformAnalysisResult, WhatIfAnalysisResult, SpendingAnalysisResult, Transaction, ExtractedInvestor } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const genericErrorMessage = "An error occurred while generating AI content. Please ensure your API key is configured correctly and try again.";

export const getFinancialAnalysis = async (data: FinancialData): Promise<AnalysisResult> => {
  const { investorName, holdingsHistory } = data;

  const holdingsTrend = (holdingsHistory && holdingsHistory.length > 1)
    ? (holdingsHistory[holdingsHistory.length - 1].value > holdingsHistory[0].value ? 'an upward' : 'a downward')
    : 'a stable';

  const prompt = `
    Act as a senior financial analyst. Provide a concise, professional analysis for an investor named ${investorName}.
    Investor's Financial Snapshot:
    - Current Total Holdings: GH₵${(holdingsHistory && holdingsHistory.length > 0) ? holdingsHistory[holdingsHistory.length - 1].value.toLocaleString() : 0}
    - Holdings Trend: The investor's total holdings have shown ${holdingsTrend} trend over the last year.
    
    Your analysis should be in a JSON object with four keys: "summary", "strength", "risk", and "conclusion".
    - "summary": A brief, one-sentence summary of their financial health based on their holdings.
    - "strength": One key strength of their current financial position.
    - "risk": One potential risk or area for improvement based on their transactions and holdings growth.
    - "conclusion": A concluding sentence with a positive and forward-looking tone.

    The content for each key should be a single, well-written string. Return only the raw JSON object.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            strength: { type: Type.STRING },
            risk: { type: Type.STRING },
            conclusion: { type: Type.STRING },
          },
          required: ["summary", "strength", "risk", "conclusion"],
        },
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating financial analysis:", error);
    throw new Error(genericErrorMessage);
  }
};


export const getHoldingsForecast = async (holdingsHistory: HoldingsDataPoint[]): Promise<HoldingsDataPoint[]> => {
    if (holdingsHistory.length < 2) {
        return []; // Not enough data to forecast
    }
    const historyString = holdingsHistory.map(p => `{date: "${p.date}", value: ${p.value}}`).join(', ');
    const lastDate = holdingsHistory[holdingsHistory.length - 1].date;

    const prompt = `
        Based on the following historical investment holdings data: [${historyString}].
        Project the holdings for the next 4 quarters. The last data point is from ${lastDate}. The next projected date should follow quarterly (e.g., if last is 'Mar 24', next is 'Jun 24').
        Your projection should be a realistic continuation of the observed trend.
        Provide the output as a JSON array of 4 objects. Each object must have a "date" (string, e.g., "Jun 24") and a "value" (numeric, rounded to the nearest integer) key.
        Return only the JSON array.
    `;

    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            date: { type: Type.STRING, description: "The forecast quarter, e.g., 'Jun 24'" },
                            value: { type: Type.NUMBER, description: "The projected holdings value as a number." },
                        },
                        required: ["date", "value"],
                    },
                },
            },
        });

        const jsonText = response.text.trim();
        const forecast = JSON.parse(jsonText);
        return forecast;
    } catch (error) {
        console.error("Error generating holdings forecast:", error);
        throw new Error(genericErrorMessage);
    }
};

export const getPlatformAnalysis = async (investors: Investor[], financialData: Record<string, FinancialData>): Promise<PlatformAnalysisResult> => {
    const aggregatedData = {
        totalInvestors: investors.length,
        totalPlatformHoldings: Object.values(financialData).reduce((sum, data) => {
            const history = data.holdingsHistory || [];
            const latestHolding = history.length > 0 ? (history[history.length - 1]?.value || 0) : 0;
            return sum + latestHolding;
        }, 0),
        investorsWithGoals: Object.values(financialData).filter(d => (d.investmentGoal || 0) > 0).length,
        goalDistribution: Object.values(financialData).reduce((acc, data) => {
            if (data.investmentGoal) {
                const goal = data.investmentGoal;
                acc[goal] = (acc[goal] || 0) + 1;
            }
            return acc;
        }, {} as Record<number, number>)
    };

    const prompt = `
        Act as a Business Intelligence analyst for a FinTech investment platform called "Y-Invest Tracker".
        Analyze the following aggregated platform data and provide a strategic report. The currency is Ghana Cedis (GH₵).

        Platform Snapshot:
        - Total Investors: ${aggregatedData.totalInvestors}
        - Total Platform Holdings: GH₵${aggregatedData.totalPlatformHoldings.toLocaleString()}
        - Number of Investors with a Set Investment Goal: ${aggregatedData.investorsWithGoals}
        - Distribution of Investment Goals: ${JSON.stringify(aggregatedData.goalDistribution)}

        Your analysis must be a JSON object with four keys: "executiveSummary", "investorEngagement", "growthOpportunities", and "potentialRisks".
        - "executiveSummary": A one-paragraph summary of the platform's current state and health.
        - "investorEngagement": Analyze investor engagement based on goal-setting behavior. Are investors actively setting goals?
        - "growthOpportunities": Identify one or two key opportunities for platform growth. Suggest features or marketing strategies.
        - "potentialRisks": Identify one or two potential risks based on the data. For example, are there too few investors with goals?
        
        The content for each key should be a well-written, insightful string. Return only the raw JSON object.
    `;
    
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        executiveSummary: { type: Type.STRING, description: "A one-paragraph summary of the platform's current state and health." },
                        investorEngagement: { type: Type.STRING, description: "Analysis of investor engagement based on goal-setting." },
                        growthOpportunities: { type: Type.STRING, description: "Key opportunities for platform growth." },
                        potentialRisks: { type: Type.STRING, description: "Potential risks based on the data." },
                    },
                    required: ["executiveSummary", "investorEngagement", "growthOpportunities", "potentialRisks"],
                },
            },
        });
        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error generating platform analysis:", error);
        throw new Error(genericErrorMessage);
    }
};

export const getWhatIfAnalysis = async (query: string, data: FinancialData): Promise<WhatIfAnalysisResult> => {
  const { investorName, holdingsHistory, investmentGoal } = data;
  const currentHoldings = (holdingsHistory && holdingsHistory.length > 0) ? holdingsHistory[holdingsHistory.length - 1].value : 0;

  const prompt = `
    As a senior financial analyst for a Ghanaian investor named ${investorName}, analyze a "what-if" scenario.
    Current Financial State:
    - Current Total Holdings: GHS ${currentHoldings.toLocaleString()}
    - Investment Goal: GHS ${investmentGoal ? investmentGoal.toLocaleString() : 'Not set'}
    - Holdings History (last 6 points): ${holdingsHistory.slice(-6).map(p => `${p.date}: GHS ${p.value}`).join(', ')}

    The investor's query is: "${query}"

    Based on this, provide a concise analysis. Your response MUST be a raw JSON object following this specific schema:
    {
      "scenarioTitle": "A short, descriptive title for the scenario based on the user's query.",
      "projectedImpact": "A one or two-sentence summary of the most likely financial impact. Include a projected portfolio value if possible (e.g., 'This could increase your portfolio to approximately GHS... in the next year.').",
      "positivePoints": [
        "A string for the first key positive outcome or benefit.",
        "A string for a second key positive outcome or benefit."
      ],
      "risksToConsider": [
        "A string for the primary risk or downside to consider.",
        "A string for a secondary consideration or trade-off."
      ]
    }
    Focus on realistic, short-term (1-2 year) impacts. Keep the language professional, encouraging, and specific to the Ghanaian context where applicable.
  `;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            scenarioTitle: { type: Type.STRING, description: "A short, descriptive title for the scenario." },
            projectedImpact: { type: Type.STRING, description: "Summary of the financial impact with projected values." },
            positivePoints: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of positive outcomes." },
            risksToConsider: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of risks or considerations." },
          },
          required: ["scenarioTitle", "projectedImpact", "positivePoints", "risksToConsider"],
        },
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating what-if analysis:", error);
    throw new Error(genericErrorMessage);
  }
};

export const getSpendingAnalysis = async (transactions: Transaction[]): Promise<SpendingAnalysisResult> => {
  const recentTransactions = transactions.slice(-20); // Analyze the last 20 transactions
  const transactionString = recentTransactions.map(t => `${t.type} of GHS ${t.amount} for '${t.description}' on ${t.date}`).join('; ');

  const prompt = `
    Act as a personal finance coach for a Ghanaian user. Analyze the following list of recent transactions and provide a concise, helpful spending analysis.
    The currency is Ghanaian Cedis (GHS).

    Recent Transactions: ${transactionString}

    Your analysis MUST be a raw JSON object with three keys: "summary", "keyObservation", and "suggestion".
    - "summary": A one-sentence summary of the user's recent financial activity (e.g., "Your income slightly outpaced your expenses this period.").
    - "keyObservation": A single, insightful observation. This could be about their largest expense category, frequency of spending, or a notable income source.
    - "suggestion": A single, actionable suggestion for improving their financial health, tailored to their spending. For example, if they spend a lot on 'food delivery', suggest cooking more.

    The content for each key should be a single, well-written string.
  `;
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            keyObservation: { type: Type.STRING },
            suggestion: { type: Type.STRING },
          },
          required: ["summary", "keyObservation", "suggestion"],
        },
      },
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  } catch (error) {
    console.error("Error generating spending analysis:", error);
    throw new Error(genericErrorMessage);
  }
};

export const extractInvestorsFromFile = async (file: File): Promise<ExtractedInvestor[]> => {
    const prompt = `
        You are a sophisticated data extraction expert. Analyze the provided document to extract investor information.
        The content could be unstructured text, a list, a CSV, or a PDF. Your task is to identify the full name, email address, and current holding amount for each investor.
        - For 'name', extract the full name.
        - For 'email', extract the valid email address if it exists. This field is optional.
        - For 'holdings', extract the numerical value of their investment. Ignore any currency symbols (like GHS, $, etc.), commas, and text. If no holding amount is found for an investor, use 0.

        Return a JSON array of objects. Each object must contain "name" and "holdings". The "email" key is optional.
        Ignore any records that do not contain at least a valid name.

        Return ONLY the JSON array.
    `;

    const fileToGenerativePart = async (file: File) => {
        const base64EncodedData = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = (error) => reject(error);
            reader.readAsDataURL(file);
        });
        return {
            inlineData: {
                mimeType: file.type,
                data: base64EncodedData,
            },
        };
    };
    
    try {
        const filePart = await fileToGenerativePart(file);

        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: { parts: [{ text: prompt }, filePart] },
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.ARRAY,
                    items: {
                        type: Type.OBJECT,
                        properties: {
                            name: { type: Type.STRING, description: "The full name of the investor." },
                            email: { type: Type.STRING, description: "The optional email address of the investor." },
                            holdings: { type: Type.NUMBER, description: "The numerical value of the investor's holdings." }
                        },
                        required: ["name", "holdings"],
                    },
                },
            },
        });

        const jsonText = response.text.trim();
        return JSON.parse(jsonText);
    } catch (error) {
        console.error("Error extracting investors from file:", error);
        throw new Error("AI failed to process the document. Please ensure it's a clear text, CSV, or PDF file with names, emails, and optionally holdings.");
    }
};