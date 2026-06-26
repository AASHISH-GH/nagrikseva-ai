// ===================================================
// NagrikSeva AI — Main AI Agent (Autonomous Loop)
// ===================================================

import { getAI, GEMINI_MODEL } from './gemini.js';
import { toolDeclarations } from './tools.js';
import { executeToolHandler } from './toolHandlers.js';
import { CIVIC_AGENT_PROMPT, IMAGE_ANALYSIS_PROMPT, CHAT_SYSTEM_PROMPT } from './prompts.js';

/**
 * Run the civic agent with full agentic tool-use loop.
 * @param {string} userMessage - Text prompt from user
 * @param {string|null} imageBase64 - Optional base64 image (no data: prefix)
 * @param {function} onProgress - Callback(toolName, result) called after each tool use
 * @param {string|null} systemOverride - Override system prompt (for chat mode)
 */
export async function runAgent(userMessage, imageBase64 = null, onProgress = null, systemOverride = null) {
  const ai = getAI();

  // Build initial content
  const parts = [];
  if (imageBase64) {
    parts.push({ inlineData: { mimeType: 'image/jpeg', data: imageBase64 } });
    parts.push({ text: IMAGE_ANALYSIS_PROMPT(userMessage) });
  } else {
    parts.push({ text: userMessage });
  }

  const contents = [{ role: 'user', parts }];

  const config = {
    tools: [{ functionDeclarations: toolDeclarations }],
    systemInstruction: systemOverride || CIVIC_AGENT_PROMPT,
    thinkingConfig: { thinkingBudget: 0 }, // Fast mode for UI responsiveness
  };

  let response = await ai.models.generateContent({
    model: GEMINI_MODEL,
    contents,
    config,
  });

  const toolCallHistory = [];

  // ── Agentic Loop ──────────────────────────────────
  let loopCount = 0;
  while (response.functionCalls && response.functionCalls.length > 0 && loopCount < 10) {
    loopCount++;
    const toolResults = [];

    for (const call of response.functionCalls) {
      let result;
      try {
        result = await executeToolHandler(call.name, call.args);
      } catch (err) {
        result = { error: err.message };
      }

      toolCallHistory.push({ name: call.name, args: call.args, result });
      toolResults.push({ functionResponse: { name: call.name, response: result } });

      // Notify UI of tool progress
      if (onProgress) onProgress(call.name, result);
    }

    // Build next turn: model's tool calls + tool results
    const modelParts = response.functionCalls.map(fc => ({ functionCall: fc }));
    const toolParts   = toolResults.map(tr => ({ functionResponse: tr.functionResponse }));

    contents.push({ role: 'model', parts: modelParts });
    contents.push({ role: 'user',  parts: toolParts });

    response = await ai.models.generateContent({
      model: GEMINI_MODEL,
      contents,
      config,
    });
  }

  return {
    text: response.text || '',
    toolCalls: toolCallHistory,
    toolCount: toolCallHistory.length,
  };
}

/**
 * Run just image analysis (quick mode — used for report step 2)
 * Returns structured extracted data from tool calls.
 */
export async function analyzeIssueImage(imageBase64, description, onStep) {
  const result = await runAgent(
    `Analyze this civic issue image. ${description ? 'Reporter says: ' + description : ''} Please:
    1. Call analyze_issue_image to identify what you see
    2. Call categorize_issue to assign the right category and department  
    3. Call assess_severity to determine urgency
    4. Call check_duplicates to check for similar nearby issues
    5. Call calculate_community_impact to assess the impact
    6. Call generate_report to create a formal report title and description
    Finally, give a brief 2-3 sentence summary of your findings for the citizen.`,
    imageBase64,
    onStep,
  );

  // Extract structured data from tool calls
  const extracted = {};
  for (const tc of result.toolCalls) {
    if (tc.name === 'analyze_issue_image')       extracted.imageAnalysis = tc.args;
    if (tc.name === 'categorize_issue')          extracted.category      = tc.args;
    if (tc.name === 'assess_severity')           extracted.severity      = tc.args;
    if (tc.name === 'check_duplicates')          extracted.duplicates    = tc.args;
    if (tc.name === 'calculate_community_impact') extracted.impact       = tc.args;
    if (tc.name === 'generate_report')           extracted.report        = tc.args;
  }

  return { text: result.text, extracted, toolCount: result.toolCount };
}

/**
 * Chat about a specific issue — context-aware AI assistant
 */
export async function chatAboutIssue(issue, userMessage) {
  return runAgent(userMessage, null, null, CHAT_SYSTEM_PROMPT(issue));
}

/**
 * Generate AI-powered dashboard insights
 */
export async function generateDashboardInsights(stats) {
  const prompt = `As a civic data analyst, analyze these city statistics and provide 3 key insights and predictions:
  
Total Issues: ${stats.total}
Resolved: ${stats.resolved} (${stats.resolutionRate}%)  
In Progress: ${stats.inProgress}
Category breakdown: ${JSON.stringify(stats.categoryBreakdown)}
Severity breakdown: ${JSON.stringify(stats.severityBreakdown)}
Monthly trend: ${JSON.stringify(stats.monthlyTrend)}

Call predict_hotspots based on this data, then provide 3 actionable insights for the city administration. Keep each insight to 1-2 sentences.`;

  return runAgent(prompt, null, null, CIVIC_AGENT_PROMPT);
}
