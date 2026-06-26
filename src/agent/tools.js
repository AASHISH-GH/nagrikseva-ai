// ===================================================
// NagrikSeva AI — 10 Tool/Function Declarations
// ===================================================

export const toolDeclarations = [
  {
    name: 'analyze_issue_image',
    description: 'Analyzes a civic issue image to identify the type of problem, its physical characteristics, and visible context. Use this first when an image is provided.',
    parameters: {
      type: 'object',
      properties: {
        issue_type:   { type: 'string', description: 'The specific type of civic issue identified (e.g., "Large Pothole", "Water Main Burst", "Garbage Overflow")' },
        description:  { type: 'string', description: 'Detailed description of what is visible in the image including dimensions, conditions, and context' },
        visual_details: { type: 'string', description: 'Specific visual details: material type, approximate size, signs of damage progression, surrounding environment' },
        confidence:   { type: 'number', description: 'Confidence score 0-1 for the identification' },
      },
      required: ['issue_type', 'description', 'visual_details', 'confidence'],
    },
  },
  {
    name: 'categorize_issue',
    description: 'Categorizes a civic issue into the correct department category and identifies the responsible government department.',
    parameters: {
      type: 'object',
      properties: {
        category:   { type: 'string', enum: ['roads', 'water', 'sanitation', 'electrical', 'safety', 'other'], description: 'The primary category of the issue' },
        department: { type: 'string', description: 'The specific government department responsible (e.g., "Public Works – Roads Division", "BWSSB", "BESCOM")' },
        sub_type:   { type: 'string', description: 'More specific classification within the category' },
        reasoning:  { type: 'string', description: 'Brief reasoning for this categorization' },
      },
      required: ['category', 'department', 'reasoning'],
    },
  },
  {
    name: 'assess_severity',
    description: 'Assesses the severity level of a civic issue based on safety risk, number of people affected, and urgency of repair needed.',
    parameters: {
      type: 'object',
      properties: {
        severity:         { type: 'string', enum: ['critical', 'high', 'medium', 'low'], description: 'The severity level' },
        risk_factors:     { type: 'array', items: { type: 'string' }, description: 'List of specific risk factors (e.g., "vehicle damage risk", "pedestrian injury risk")' },
        affected_count:   { type: 'string', description: 'Estimated number of people affected (e.g., "~500 daily commuters", "entire neighborhood of 2000 residents")' },
        urgency_hours:    { type: 'number', description: 'Recommended maximum hours before action should be taken' },
        reasoning:        { type: 'string', description: 'Detailed reasoning for the severity assessment' },
      },
      required: ['severity', 'risk_factors', 'affected_count', 'urgency_hours', 'reasoning'],
    },
  },
  {
    name: 'check_duplicates',
    description: 'Checks if similar issues have been reported nearby to avoid duplicate reports and identify pattern areas.',
    parameters: {
      type: 'object',
      properties: {
        duplicate_count:    { type: 'number', description: 'Number of similar issues found nearby' },
        nearest_issue_desc: { type: 'string', description: 'Description of the nearest similar issue if any' },
        nearest_distance_m: { type: 'number', description: 'Distance in meters to nearest similar issue' },
        is_same_issue:      { type: 'boolean', description: 'Whether this appears to be the exact same issue as an existing report' },
        pattern_detected:   { type: 'boolean', description: 'Whether multiple issues in this area suggest a systemic problem' },
        pattern_desc:       { type: 'string', description: 'Description of the systemic pattern if detected' },
      },
      required: ['duplicate_count', 'is_same_issue', 'pattern_detected'],
    },
  },
  {
    name: 'generate_report',
    description: 'Generates a formal civic complaint report with all details compiled in an official format suitable for submission to government departments.',
    parameters: {
      type: 'object',
      properties: {
        report_title:   { type: 'string', description: 'Concise, official title for the issue (max 80 chars)' },
        formal_description: { type: 'string', description: 'Formal description suitable for official complaint letter (2-3 sentences)' },
        priority_code:  { type: 'string', description: 'Priority code: P1 (critical), P2 (high), P3 (medium), P4 (low)' },
        action_required: { type: 'string', description: 'Specific action required from the department' },
        suggested_tags: { type: 'array', items: { type: 'string' }, description: 'Tags for categorization (e.g., ["pothole", "road-damage", "mg-road"])' },
      },
      required: ['report_title', 'formal_description', 'priority_code', 'action_required'],
    },
  },
  {
    name: 'get_nearby_issues',
    description: 'Retrieves issues reported in the nearby area to provide spatial context.',
    parameters: {
      type: 'object',
      properties: {
        radius_km:    { type: 'number', description: 'Search radius in kilometers' },
        count:        { type: 'number', description: 'Number of nearby issues to return' },
        same_category_only: { type: 'boolean', description: 'Whether to filter to same category only' },
      },
      required: ['radius_km'],
    },
  },
  {
    name: 'predict_hotspots',
    description: 'Analyzes historical issue data to predict areas likely to have future civic problems, enabling proactive maintenance.',
    parameters: {
      type: 'object',
      properties: {
        hotspot_areas:    { type: 'array', items: { type: 'string' }, description: 'Areas predicted to have civic issues soon' },
        risk_category:    { type: 'string', description: 'The category most at risk in predicted hotspots' },
        prediction_basis: { type: 'string', description: 'What data patterns led to this prediction' },
        confidence:       { type: 'number', description: 'Prediction confidence 0-1' },
        timeframe:        { type: 'string', description: 'Expected timeframe for issues to emerge (e.g., "within 2 weeks", "next monsoon season")' },
      },
      required: ['hotspot_areas', 'risk_category', 'prediction_basis', 'confidence', 'timeframe'],
    },
  },
  {
    name: 'suggest_resolution',
    description: 'Suggests detailed resolution steps and estimated timeline for fixing the issue based on issue type and severity.',
    parameters: {
      type: 'object',
      properties: {
        steps:          { type: 'array', items: { type: 'string' }, description: 'Ordered list of steps to resolve the issue' },
        estimated_days: { type: 'number', description: 'Estimated days to resolve if department acts promptly' },
        cost_estimate:  { type: 'string', description: 'Estimated repair cost in INR (e.g., "₹45,000–₹80,000")' },
        interim_measures: { type: 'array', items: { type: 'string' }, description: 'Immediate safety measures while permanent fix is arranged' },
        escalation_path: { type: 'string', description: 'Who to escalate to if department does not respond in time' },
      },
      required: ['steps', 'estimated_days', 'cost_estimate'],
    },
  },
  {
    name: 'calculate_community_impact',
    description: 'Calculates the community impact score of the issue considering affected population, economic impact, and safety risks.',
    parameters: {
      type: 'object',
      properties: {
        impact_score:     { type: 'number', description: 'Impact score from 1-10 (10 being highest impact)' },
        affected_groups:  { type: 'array', items: { type: 'string' }, description: 'Specific groups affected (e.g., "school children", "daily commuters", "senior citizens")' },
        economic_impact:  { type: 'string', description: 'Estimated economic impact on the community' },
        health_risk:      { type: 'string', enum: ['none', 'low', 'medium', 'high', 'critical'], description: 'Health risk level' },
        infrastructure_risk: { type: 'string', description: 'Risk to surrounding infrastructure if left unrepaired' },
      },
      required: ['impact_score', 'affected_groups', 'health_risk'],
    },
  },
  {
    name: 'get_statistics',
    description: 'Retrieves aggregated statistics about civic issues for dashboard analytics and insights.',
    parameters: {
      type: 'object',
      properties: {
        metric_type:  { type: 'string', enum: ['overview', 'category', 'severity', 'trend', 'hotspot', 'department'], description: 'Type of statistics to retrieve' },
        time_range:   { type: 'string', enum: ['7d', '30d', '90d', 'all'], description: 'Time range for statistics' },
        filter_by:    { type: 'string', description: 'Optional filter (e.g., specific category or area)' },
      },
      required: ['metric_type'],
    },
  },
];
