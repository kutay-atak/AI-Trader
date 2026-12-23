import { AgentMessage, Portfolio } from "../types";

// The Gemini calls and the API key live on the server, in api/ai.ts
async function callApi(body: object) {
  const response = await fetch("/api/ai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body)
  });
  if (!response.ok) throw new Error(`AI request failed (${response.status})`);
  return response.json();
}

export async function getMarketInsights(symbols: string[]) {
  return callApi({ action: "insights", symbols });
}

export async function runAgentDebate(
  portfolio: Portfolio,
  marketData: any
): Promise<{ messages: AgentMessage[], decision?: any }> {
  // only the latest trades, to keep the request small
  const recent = { ...portfolio, history: portfolio.history.slice(0, 50) };
  return callApi({ action: "debate", portfolio: recent, marketData });
}

export async function getLivePrices(symbols: string[]): Promise<Record<string, number>> {
  return callApi({ action: "prices", symbols });
}
