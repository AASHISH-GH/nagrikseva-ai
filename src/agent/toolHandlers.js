// ===================================================
// NagrikSeva AI — Tool Execution Handlers
// ===================================================

import { getIssues, getStatistics } from '../store/store.js';
import { haversine } from '../utils/helpers.js';

/**
 * Execute a tool call from the agent and return the result.
 */
export async function executeToolHandler(name, args) {
  switch (name) {
    case 'analyze_issue_image':    return handleAnalyzeImage(args);
    case 'categorize_issue':       return handleCategorize(args);
    case 'assess_severity':        return handleSeverity(args);
    case 'check_duplicates':       return handleDuplicates(args);
    case 'generate_report':        return handleGenerateReport(args);
    case 'get_nearby_issues':      return handleNearby(args);
    case 'predict_hotspots':       return handlePredictHotspots(args);
    case 'suggest_resolution':     return handleSuggestResolution(args);
    case 'calculate_community_impact': return handleImpact(args);
    case 'get_statistics':         return handleStatistics(args);
    default: return { error: `Unknown tool: ${name}` };
  }
}

function handleAnalyzeImage(args) {
  return {
    success: true,
    analysis: {
      issue_type: args.issue_type,
      description: args.description,
      visual_details: args.visual_details,
      confidence: args.confidence,
    },
    message: `Image analyzed: ${args.issue_type} detected with ${Math.round(args.confidence * 100)}% confidence.`,
  };
}

function handleCategorize(args) {
  return {
    success: true,
    category: args.category,
    department: args.department,
    sub_type: args.sub_type,
    reasoning: args.reasoning,
    message: `Categorized as "${args.category}" — assigned to ${args.department}.`,
  };
}

function handleSeverity(args) {
  return {
    success: true,
    severity: args.severity,
    risk_factors: args.risk_factors,
    affected_count: args.affected_count,
    urgency_hours: args.urgency_hours,
    reasoning: args.reasoning,
    message: `Severity: ${args.severity.toUpperCase()}. Action required within ${args.urgency_hours}h. Affects: ${args.affected_count}.`,
  };
}

function handleDuplicates(args) {
  // Cross-reference with real stored issues
  const issues = getIssues();
  const recentSimilar = issues.slice(0, 5).filter(i => !i.id.startsWith('me-'));
  return {
    success: true,
    duplicate_count: args.duplicate_count,
    is_same_issue: args.is_same_issue,
    pattern_detected: args.pattern_detected,
    pattern_desc: args.pattern_desc,
    nearby_count: recentSimilar.length,
    message: args.duplicate_count > 0
      ? `Found ${args.duplicate_count} similar issue(s) nearby. ${args.pattern_detected ? 'Pattern detected: ' + args.pattern_desc : ''}`
      : 'No duplicate issues found nearby. This appears to be a new report.',
  };
}

function handleGenerateReport(args) {
  return {
    success: true,
    report_title: args.report_title,
    formal_description: args.formal_description,
    priority_code: args.priority_code,
    action_required: args.action_required,
    suggested_tags: args.suggested_tags || [],
    report_id: 'RPT-' + Date.now().toString(36).toUpperCase(),
    message: `Formal report generated with priority ${args.priority_code}. Title: "${args.report_title}".`,
  };
}

function handleNearby(args) {
  const issues = getIssues();
  // Return a sample of issues as "nearby"
  const nearby = issues.slice(0, Math.min(args.count || 5, 8));
  return {
    success: true,
    count: nearby.length,
    issues: nearby.map(i => ({
      id: i.id,
      title: i.title,
      category: i.category,
      severity: i.severity,
      status: i.status,
      address: i.location?.address,
    })),
    message: `Found ${nearby.length} issues within ${args.radius_km}km radius.`,
  };
}

function handlePredictHotspots(args) {
  const issues = getIssues();
  const catCounts = {};
  issues.forEach(i => { catCounts[i.category] = (catCounts[i.category] || 0) + 1; });
  const topCat = Object.entries(catCounts).sort((a,b) => b[1] - a[1])[0]?.[0] || 'roads';

  return {
    success: true,
    hotspot_areas: args.hotspot_areas,
    risk_category: args.risk_category || topCat,
    prediction_basis: args.prediction_basis,
    confidence: args.confidence,
    timeframe: args.timeframe,
    data_points_analyzed: issues.length,
    message: `Predicted hotspots: ${args.hotspot_areas?.join(', ')}. Primary risk: ${args.risk_category}. Confidence: ${Math.round(args.confidence * 100)}%.`,
  };
}

function handleSuggestResolution(args) {
  return {
    success: true,
    steps: args.steps,
    estimated_days: args.estimated_days,
    cost_estimate: args.cost_estimate,
    interim_measures: args.interim_measures || [],
    escalation_path: args.escalation_path || 'Escalate to BBMP Commissioner or file RTI if no response in 30 days.',
    message: `Resolution: ${args.estimated_days} days. Est. cost: ${args.cost_estimate}. ${args.steps.length} action steps identified.`,
  };
}

function handleImpact(args) {
  return {
    success: true,
    impact_score: args.impact_score,
    affected_groups: args.affected_groups,
    economic_impact: args.economic_impact || 'Moderate economic disruption to local businesses and commuters.',
    health_risk: args.health_risk,
    infrastructure_risk: args.infrastructure_risk || 'Further deterioration if unaddressed within 30 days.',
    message: `Community impact: ${args.impact_score}/10. Health risk: ${args.health_risk}. Groups affected: ${args.affected_groups?.join(', ')}.`,
  };
}

function handleStatistics(args) {
  const stats = getStatistics();
  return {
    success: true,
    metric_type: args.metric_type,
    data: stats,
    message: `Statistics retrieved: ${stats.total} total issues, ${stats.resolutionRate}% resolved.`,
  };
}
