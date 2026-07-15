import { GoogleGenAI } from '@google/genai';

let aiClient: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY') {
      try {
        aiClient = new GoogleGenAI({
          apiKey: key,
          httpOptions: {
            headers: {
              'User-Agent': 'aistudio-build',
            }
          }
        });
        console.log('Gemini API client initialized successfully on SentinelX server.');
      } catch (err) {
        console.error('Failed to initialize Gemini API client:', err);
      }
    }
  }
  return aiClient;
}

export interface SecurityReport {
  summary: string;
  threatAssessment: string;
  actions: string[];
  complianceImpact: string;
}

export async function generateSecurityRecommendations(
  employeeName: string,
  department: string,
  designation: string,
  riskScore: number,
  activities: string[],
  files: string[],
  system: string
): Promise<SecurityReport> {
  const ai = getGeminiClient();
  
  if (!ai) {
    // Elegant enterprise fallback when API key is not configured yet
    return getFallbackRecommendations(employeeName, department, designation, riskScore, activities, files, system);
  }

  try {
    const prompt = `
You are a Senior Lead Cybersecurity Threat Hunter & Chief CISO Advisor at a major national bank.
Analyze the following active employee session log and trigger a detailed, professional investigative report.

EMPLOYEE INFORMATION:
- Name: ${employeeName}
- Department: ${department}
- Designation: ${designation}
- System/Host: ${system}
- Calculated Behaviour Risk Score: ${riskScore}/100

LOGGED ACTIVITIES & COMMANDS EXECUTED:
${activities.map(a => `- ${a}`).join('\n') || 'None'}

SENSITIVE FILES ACCESSED/COPIED:
${files.map(f => `- ${f}`).join('\n') || 'None'}

INSTRUCTIONS:
1. Analyze if this represents a high-probability malicious insider threat, accidental administrative error, or credentials compromise.
2. Formulate 4 concrete, actionable mitigation recommendations that the Security Operations Center (SOC) should implement.
3. Assess compliance impact regarding PCI-DSS, ISO 27001, and RBI Security Controls for banks.
4. Output your response as a strict JSON object with this exact typescript schema:
{
  "summary": "Brief executive behavioral summary (2-3 sentences)",
  "threatAssessment": "Detailed threat correlation analysis pointing to anomalies",
  "actions": ["Mitigation action 1", "Mitigation action 2", "Mitigation action 3", "Mitigation action 4"],
  "complianceImpact": "A concise paragraph detailing banking policy breaches"
}

IMPORTANT CONSTRAINTS:
- DO NOT use any artificial intelligence keywords (e.g. AI, machine learning, generative model, LLM, prompt, GPT).
- Speak strictly with highly technical, humble, authoritative enterprise cybersecurity and digital forensics jargon.
- Do not output backticks or markdown wrap. Return the raw JSON block only.
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.2
      }
    });

    const responseText = response.text || '';
    return JSON.parse(responseText.trim()) as SecurityReport;
  } catch (err) {
    console.error('Error generating recommendations via Gemini API, falling back:', err);
    return getFallbackRecommendations(employeeName, department, designation, riskScore, activities, files, system);
  }
}

function getFallbackRecommendations(
  employeeName: string,
  department: string,
  designation: string,
  riskScore: number,
  activities: string[],
  files: string[],
  system: string
): SecurityReport {
  // Return pre-crafted, professional security responses depending on risk score
  if (riskScore >= 80) {
    return {
      summary: `Critical insider threat indicators triggered for ${employeeName} (${designation}) on host ${system}. Behaviour shows anomalous data staging, direct audit trace deletion attempts, and unapproved terminal shell creations outside routine banking operational baseline hours.`,
      threatAssessment: `The activity sequence correlates highly with active data exfiltration patterns. The combination of unauthorized direct DB access, bulk ledger queries (${files.join(', ') || 'sensitive documents'}), and log cleaning commands (rm -rf /var/log/audit.log) suggests high-probability insider credential misuse or active hostile intrusion.`,
      actions: [
        'Terminate all active SSH, DB, and Web portal sessions on target hosts immediately.',
        'Impose temporary Active Directory Account Suspension to disable enterprise authentication.',
        'Revoke VPN access tokens and blacklist the source remote IP address at the firewall gateway.',
        'Dispatch an immediate forensic image-pull request to secure local host volatile memory.'
      ],
      complianceImpact: 'Direct violations of PCI-DSS Requirement 10 (Logging & Tracking Access), RBI Security Controls Annexure-I regarding privileged user monitoring, and ISO 27001:2022 Control A.8.12 (Data Leakage Prevention).'
    };
  } else if (riskScore >= 40) {
    return {
      summary: `Moderate risk rating calculated for ${employeeName} inside the ${department} division. Session logged multiple anomalous working hours VPN registrations and logins from non-corporate endpoints.`,
      threatAssessment: `Credential compromise risk identified. While commands remain within standard operational bounds, physical location discrepancy (impossible physical travel check) and login window deviations exceed standard baseline deviation tolerances by 150%.`,
      actions: [
        'Deploy an automated out-of-band MFA push notification challenge to the employee mobile device.',
        'Require immediate video-based identity verification from the Branch Operations Manager.',
        'Enable enhanced Real-Time keystroke/activity log recording for the remainder of the session.',
        'Audit access permissions to ensure compliance with the Principle of Least Privilege.'
      ],
      complianceImpact: 'Violates ISO 27001 Access Control policies (A.9.1) and RBI Information Security guidelines on Multi-Factor Authentication enforcement for remote administrative bank portals.'
    };
  } else {
    return {
      summary: `Standard behavioral baseline recorded for ${employeeName}. Access and transaction telemetry aligns with standard administrative protocols for ${department} staff operations.`,
      threatAssessment: `Calculated threat correlation score is within low risk thresholds. Activity signatures match expected routine database maintenance and customer ledger reviews during approved banking hours.`,
      actions: [
        'Maintain default SentinelX passive behavior analytics monitoring schedule.',
        'Schedule routine bi-weekly privileged account access review as mandated by compliance.',
        'No immediate mitigation or containment actions required.',
        'Archive current session logs to secure SOC cold storage.'
      ],
      complianceImpact: 'Fully compliant with standard Basel III operational security guidelines and RBI cyber security frameworks.'
    };
  }
}
