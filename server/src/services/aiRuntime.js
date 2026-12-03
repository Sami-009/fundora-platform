import { env } from '../config/env.js';

/**
 * Replaceable AI Runtime Abstraction Layer.
 * Supports DeepSeek Harness / OpenAI-compatible API when DEEPSEEK_API_KEY is configured,
 * and seamlessly falls back to a deterministic startup-context reasoning engine offline.
 */
class DeepSeekHarnessAdapter {
  constructor() {
    this.apiKey = env.deepseekApiKey;
    this.baseUrl = env.deepseekBaseUrl.replace(/\/+$/, '');
    this.model = env.deepseekModel;
  }

  isConfigured() {
    return Boolean(this.apiKey && this.apiKey.trim().length > 10);
  }

  async chatCompletion({ systemPrompt, userPrompt, temperature = 0.3 }) {
    if (!this.isConfigured()) {
      return null;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const response = await fetch(`${this.baseUrl}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          temperature,
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt },
          ],
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        const errText = await response.text().catch(() => '');
        console.warn(`[DeepSeek Adapter] HTTP ${response.status}: ${errText.slice(0, 200)}`);
        return null;
      }

      const data = await response.json();
      const text = data?.choices?.[0]?.message?.content?.trim();
      return text ? { text, provider: 'deepseek-harness-api' } : null;
    } catch (err) {
      console.warn('[DeepSeek Adapter] Falling back to local harness engine:', err.message);
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
}

const deepseekAdapter = new DeepSeekHarnessAdapter();

export const aiRuntime = {
  getProviderStatus() {
    return {
      configuredRuntime: env.agentRuntime,
      externalApiConfigured: deepseekAdapter.isConfigured(),
      activeProvider: deepseekAdapter.isConfigured() ? 'deepseek-harness-api' : 'local-harness-engine',
      model: deepseekAdapter.isConfigured() ? env.deepseekModel : 'deterministic-context-v1',
    };
  },

  async explainInvestorMatch(startup, investor, breakdown) {
    const prompt = `Explain concisely in 2 sentences why ${investor.name} at ${investor.firm} (${breakdown.total}% match) fits startup ${startup.name} (${startup.industry}, ${startup.stage}, raising $${startup.target_raise}, geography ${startup.geography}). Investor thesis: ${investor.thesis}. Breakdown: industry=${breakdown.industryScore}/35, stage=${breakdown.stageScore}/25, check=${breakdown.checkScore}/25, geo=${breakdown.geoScore}/15.`;

    const remote = await deepseekAdapter.chatCompletion({
      systemPrompt: 'You are Fundora Investor Match AI. Explain compatibility transparently using only the provided facts.',
      userPrompt: prompt,
      temperature: 0.2,
    });

    if (remote) {
      return { explanation: remote.text, provider: remote.provider };
    }

    const reasons = [];
    if (breakdown.industryScore >= 25) reasons.push(`aligned on ${startup.industry}`);
    if (breakdown.stageScore >= 20) reasons.push(`actively leads ${startup.stage} rounds`);
    if (breakdown.checkScore >= 18) reasons.push(`check size ($${Math.round(investor.min_check / 1000)}K–$${Math.round(investor.max_check / 1000000 * 10) / 10}M) fits your $${Math.round(startup.target_raise / 100000) / 10}M target`);
    if (breakdown.geoScore >= 10) reasons.push(`active in ${investor.geography}`);

    const summary = reasons.length > 0
      ? `${investor.firm} matches ${breakdown.total}% because they are ${reasons.join(', ')}.`
      : `${investor.firm} shows partial compatibility (${breakdown.total}%) based on generalist venture mandate and check capacity.`;

    return {
      explanation: `${summary} Thesis focus: "${investor.thesis.slice(0, 120)}${investor.thesis.length > 120 ? '...' : ''}"`,
      provider: 'local-harness-engine',
    };
  },

  async draftInvestorOutreach(startup, investor, founderName) {
    const prompt = `Draft a concise, high-conviction founder outreach email from ${founderName} (${startup.name}, ${startup.stage} ${startup.industry}, raising $${startup.target_raise}, traction: ${startup.traction_summary}) to ${investor.name} at ${investor.firm} (thesis: ${investor.thesis}, portfolio: ${(investor.portfolio_companies || []).join(', ')}). Return JSON with keys "subject" and "body".`;

    const remote = await deepseekAdapter.chatCompletion({
      systemPrompt: 'You are Fundora Outreach Agent. Return valid JSON {"subject":"...","body":"..."}. Never fabricate metrics.',
      userPrompt: prompt,
      temperature: 0.4,
    });

    if (remote) {
      try {
        const cleaned = remote.text.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
        const parsed = JSON.parse(cleaned);
        if (parsed.subject && parsed.body) {
          return { subject: parsed.subject, body: parsed.body, provider: remote.provider };
        }
      } catch {
        // Use clean fallback if model output isn't strict JSON
      }
    }

    const raiseMillions = (Number(startup.target_raise || 1500000) / 1000000).toFixed(1);
    const portfolioRef =
      investor.portfolio_companies && investor.portfolio_companies.length > 0
        ? ` and your backing of ${investor.portfolio_companies.slice(0, 2).join(' & ')}`
        : '';

    const subject = `${startup.name} ($${raiseMillions}M ${startup.stage}) — ${startup.industry}`;
    const body = [
      `Hi ${investor.name.split(' ')[0]},`,
      '',
      `I noticed ${investor.firm}'s focus on ${investor.industries?.slice(0, 2).join(' and ') || startup.industry}${portfolioRef}.`,
      '',
      `At ${startup.name}, ${startup.tagline || `we are scaling our ${startup.industry} platform`}. ${
        startup.traction_summary ? `Key traction: ${startup.traction_summary}.` : ''
      }`,
      '',
      `We are raising a $${raiseMillions}M ${startup.stage} round and would appreciate sharing a concise overview ahead of your next partner sync.`,
      '',
      `Best regards,`,
      `${founderName}`,
      `${startup.name}`,
    ].join('\n');

    return { subject, body, provider: 'local-harness-engine' };
  },

  async analyzePitchContent(startup, fileName, extractedText) {
    const remote = await deepseekAdapter.chatCompletion({
      systemPrompt:
        'You are Fundora Pitch Pilot. Analyze startup pitch material and return strict JSON with keys: readinessScore (number 0-100), categoryScores ({problemMarket, businessModel, tractionTeam, defensibility}), strengths (string[]), weaknesses (string[]), missingInfo (string[]), suggestions (string[]), generatedPitch (string).',
      userPrompt: `Startup: ${startup.name} (${startup.industry}, ${startup.stage}, target $${startup.target_raise}). File: ${fileName}. Pitch content:\n${extractedText.slice(0, 6000)}`,
      temperature: 0.25,
    });

    if (remote) {
      try {
        const cleaned = remote.text.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
        const parsed = JSON.parse(cleaned);
        if (typeof parsed.readinessScore === 'number') {
          return { ...parsed, provider: remote.provider };
        }
      } catch {
        // Fallback to deterministic analyzer below
      }
    }

    const text = `${extractedText} ${startup.pitch_summary} ${startup.traction_summary}`.toLowerCase();
    const hasProblem = /(problem|pain|friction|gap|inefficien|challenge)/.test(text);
    const hasMarket = /(tam|sam|market|billion|million|cagr|segment)/.test(text);
    const hasTraction = /(mrr|arr|revenue|growth|customers|users|retention|pilot|signed)/.test(text);
    const hasModel = /(pricing|saas|subscription|margin|ltv|cac|unit economics|acv)/.test(text);
    const hasTeam = /(founder|ceo|cto|engineer|experience|team)/.test(text);
    const hasAsk = /(raise|raising|runway|allocation|use of funds|valuation|round)/.test(text);

    const problemMarket = Math.min(98, 68 + (hasProblem ? 14 : 0) + (hasMarket ? 12 : 0));
    const businessModel = Math.min(97, 65 + (hasModel ? 24 : 8));
    const tractionTeam = Math.min(98, 64 + (hasTraction ? 18 : 4) + (hasTeam ? 12 : 4));
    const defensibility = Math.min(95, 68 + (extractedText.length > 250 ? 18 : 6));
    const readinessScore = Math.round((problemMarket + businessModel + tractionTeam + defensibility) / 4);

    const strengths = [];
    const weaknesses = [];
    const missingInfo = [];
    const suggestions = [];

    if (hasProblem && hasMarket) strengths.push('Clear problem framing paired with addressable market sizing.');
    else missingInfo.push('Explicit bottom-up TAM/SAM market calculation.');

    if (hasTraction) strengths.push('Quantifiable traction or customer validation signals detected.');
    else weaknesses.push('Limited quantitative revenue, retention, or pilot metrics.');

    if (hasModel) strengths.push('Revenue model and monetization mechanics are articulated.');
    else missingInfo.push('Unit economics breakdown (CAC, LTV, gross margin).');

    if (hasAsk) strengths.push('Capital raise parameters and round context are defined.');
    else missingInfo.push('Clear 18-month use-of-funds allocation breakdown.');

    if (strengths.length === 0) {
      strengths.push(`${startup.stage} positioning in ${startup.industry} is clearly defined.`);
    }
    if (weaknesses.length === 0) {
      weaknesses.push('Competitive moat comparison can be sharper against incumbent workflows.');
    }

    suggestions.push('Place your strongest traction metric in the opening 3 slides to hook partner attention.');
    suggestions.push('Add a dedicated slide showing 18-month milestone targets tied to this capital raise.');
    if (!hasModel) {
      suggestions.push('Include ACV, payback period, and gross margin targets in the business model slide.');
    }

    const raiseM = (Number(startup.target_raise || 1500000) / 1000000).toFixed(1);
    const generatedPitch = `${startup.name} is building ${startup.tagline || `next-generation ${startup.industry} software`}. Operating with a ${startup.business_model} model in ${startup.geography}, we have achieved ${startup.traction_summary || 'early commercial validation'} and are raising $${raiseM}M (${startup.stage}) to accelerate enterprise distribution and product scale.`;

    return {
      readinessScore,
      categoryScores: { problemMarket, businessModel, tractionTeam, defensibility },
      strengths,
      weaknesses,
      missingInfo,
      suggestions,
      generatedPitch,
      provider: 'local-harness-engine',
    };
  },

  async answerCopilotQuery({ startup, investors, deals, dataroomDocs, history, question }) {
    const contextSummary = startup
      ? `Startup: ${startup.name} (${startup.industry}, ${startup.stage}), Target Raise: $${startup.target_raise}, Committed: $${startup.committed_amount}, Valuation: $${startup.pre_money_valuation}, Traction: ${startup.traction_summary}. Active CRM Deals: ${deals.length}. Available Investors: ${investors.length}. DataRoom Docs: ${dataroomDocs.map((d) => d.file_name).join(', ') || 'none'}.`
      : 'No startup profile created yet.';

    const remote = await deepseekAdapter.chatCompletion({
      systemPrompt: `You are Fundora Fundraising Copilot. Give practical, concise, founder-oriented fundraising guidance grounded in the startup context below. Never invent nonexistent metrics.\nContext: ${contextSummary}`,
      userPrompt: `Recent messages:\n${history.slice(-6).map((m) => `${m.sender}: ${m.content}`).join('\n')}\n\nFounder question: ${question}`,
      temperature: 0.35,
    });

    if (remote) {
      return { reply: remote.text, provider: remote.provider };
    }

    const q = question.toLowerCase();
    if (!startup) {
      return {
        reply: 'Start by creating your Startup Profile in the Startup Management module so I can analyze matching investors, tailor outreach drafts, and track your raise.',
        provider: 'local-harness-engine',
      };
    }

    const raiseM = (Number(startup.target_raise) / 1000000).toFixed(2);
    const committedM = (Number(startup.committed_amount) / 1000000).toFixed(2);
    const pct = startup.target_raise > 0 ? Math.round((startup.committed_amount / startup.target_raise) * 100) : 0;

    if (q.includes('email') || q.includes('outreach') || q.includes('draft')) {
      const topInv = investors[0];
      return {
        reply: topInv
          ? `Suggested outreach for ${topInv.name} (${topInv.firm}):\n\nSubject: ${startup.name} ($${raiseM}M ${startup.stage}) — ${startup.industry}\n\nHi ${topInv.name.split(' ')[0]}, given ${topInv.firm}'s focus on ${topInv.industries?.[0] || startup.industry}, I wanted to share how ${startup.name} has reached ${startup.traction_summary || 'strong early traction'}. Happy to send over our deck before your next partner meeting.\n\nTip: Queue this via Investor Match AI or Autonomous Factory so you can inspect and approve before sending.`
          : `We can prepare personalized outreach once matching investors are discovered in Investor Match AI.`,
        provider: 'local-harness-engine',
      };
    }

    if (q.includes('follow') || q.includes('crm') || q.includes('pipeline')) {
      const pendingDeals = deals.filter((d) => ['discovery', 'outreach', 'meeting'].includes(d.stage));
      return {
        reply: `You currently have ${deals.length} active investor deals ($${committedM}M committed / ${pct}% of your $${raiseM}M goal). Priority follow-up recommendation: check in on ${
          pendingDeals.slice(0, 2).map((d) => `${d.investor_name} (${d.firm} - ${d.stage})`).join(' and ') || 'your active outreach stage investors'
        } with a concise 2-bullet traction update.`,
        provider: 'local-harness-engine',
      };
    }

    if (q.includes('valuation') || q.includes('dilution') || q.includes('term')) {
      const postMoney = Number(startup.pre_money_valuation) + Number(startup.target_raise);
      const dilution = postMoney > 0 ? ((Number(startup.target_raise) / postMoney) * 100).toFixed(1) : '0';
      return {
        reply: `Based on your current profile ($${(startup.pre_money_valuation / 1000000).toFixed(1)}M pre-money and $${raiseM}M raise), implied post-money valuation is $${(postMoney / 1000000).toFixed(2)}M with ~${dilution}% investor dilution. Run multiple scenarios inside the Simulation Lab to compare option pool impacts (simulation estimates only, not legal/financial advice).`,
        provider: 'local-harness-engine',
      };
    }

    if (q.includes('pitch') || q.includes('deck') || q.includes('dataroom')) {
      return {
        reply: `You have ${dataroomDocs.length} document(s) indexed in DataRoom AI. For your ${startup.stage} raise in ${startup.industry}, ensure your deck emphasizes: (1) ${startup.traction_summary || 'clear traction velocity'}, (2) ${startup.business_model} unit economics, and (3) exact 18-month milestones for the $${raiseM}M round.`,
        provider: 'local-harness-engine',
      };
    }

    return {
      reply: `For ${startup.name} (${startup.stage} • ${startup.industry}), you have $${committedM}M committed toward your $${raiseM}M target (${pct}%) across ${deals.length} pipeline deals and ${investors.length} indexed investors. Ask me to draft investor outreach, suggest CRM follow-ups, review pitch strategy, or model round dilution.`,
      provider: 'local-harness-engine',
    };
  },

  async summarizeDocument(fileName, extractedText, category) {
    const remote = await deepseekAdapter.chatCompletion({
      systemPrompt: 'Summarize this startup fundraising document in 2 concise sentences highlighting key facts.',
      userPrompt: `Category: ${category}\nFilename: ${fileName}\nContent:\n${extractedText.slice(0, 5000)}`,
      temperature: 0.2,
    });

    if (remote) {
      return { summary: remote.text, provider: remote.provider };
    }

    const snippet = extractedText.trim().slice(0, 220);
    return {
      summary: snippet
        ? `${category} document "${fileName}": ${snippet}${extractedText.length > 220 ? '...' : ''}`
        : `${category} document "${fileName}" uploaded and indexed in DataRoom AI.`,
      provider: 'local-harness-engine',
    };
  },

  async answerDataRoomQuestion(question, docs) {
    const corpus = docs
      .map((d) => `[Doc #${d.id}: ${d.file_name} (${d.category})]\n${d.extracted_text || d.summary}`)
      .join('\n\n');

    const remote = await deepseekAdapter.chatCompletion({
      systemPrompt:
        'Answer the investor/founder question strictly using the provided DataRoom documents. Cite the document filename(s) used. If missing, say what is missing.',
      userPrompt: `Question: ${question}\n\nDocuments:\n${corpus.slice(0, 7500)}`,
      temperature: 0.2,
    });

    if (remote) {
      return {
        answer: remote.text,
        references: docs.map((d) => ({ id: d.id, fileName: d.file_name, category: d.category })),
        provider: remote.provider,
      };
    }

    const terms = question
      .toLowerCase()
      .split(/\W+/)
      .filter((w) => w.length > 3);

    const scored = docs
      .map((doc) => {
        const hay = `${doc.file_name} ${doc.category} ${doc.summary} ${doc.extracted_text}`.toLowerCase();
        const hits = terms.reduce((acc, t) => acc + (hay.includes(t) ? 1 : 0), 0);
        return { doc, hits };
      })
      .sort((a, b) => b.hits - a.hits);

    const top = scored.filter((s) => s.hits > 0).slice(0, 2);
    const chosen = top.length > 0 ? top.map((t) => t.doc) : docs.slice(0, 2);

    if (chosen.length === 0) {
      return {
        answer: 'No documents are uploaded to your DataRoom yet. Upload a pitch deck, financial model, or cap table to run AI Q&A.',
        references: [],
        provider: 'local-harness-engine',
      };
    }

    const excerpts = chosen
      .map((d) => {
        const content = (d.extracted_text || d.summary || '').trim();
        return `From ${d.file_name} (${d.category}): ${content.slice(0, 260) || 'Document indexed.'}`;
      })
      .join(' | ');

    return {
      answer: `Based on your DataRoom documents: ${excerpts}`,
      references: chosen.map((d) => ({ id: d.id, fileName: d.file_name, category: d.category })),
      provider: 'local-harness-engine',
    };
  },
};
