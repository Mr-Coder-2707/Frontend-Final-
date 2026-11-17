import { db } from "@/lib/db";
import { withSession } from "@/lib/auth/session";
import { computeKpis, computeSources, computeInsights, type MonthlyRecordRow } from "@/lib/emissions";
import { ensureSeeded } from "@/lib/seed";

/**
 * AI Assistant chat endpoint.
 * When the backend has an AI model available (z-ai SDK), replies are generated
 * from the company's real dataset context. If the model call fails, a
 * rule-based summary computed from the same dataset is returned instead —
 * no fabricated numbers either way.
 */
export async function POST(req: Request) {
  return withSession(async (user) => {
    await ensureSeeded();
    const body = (await req.json().catch(() => null)) as { conversationId?: string; message?: string } | null;
    const message = body?.message?.trim();
    if (!message) return Response.json({ error: "MISSING_FIELDS" }, { status: 400 });

    let conversationId = body?.conversationId;
    let conversationTitle = message.slice(0, 60);
    if (conversationId) {
      const existing = await db.conversation.findFirst({
        where: { id: conversationId, userId: user.id },
        include: { messages: { orderBy: { createdAt: "asc" } } },
      });
      if (existing) conversationTitle = existing.title;
    } else {
      const created = await db.conversation.create({
        data: { userId: user.id, title: conversationTitle },
      });
      conversationId = created.id;
    }

    await db.message.create({
      data: { conversationId, role: "user", content: message },
    });

    // Build the real data context for the assistant.
    const records = await db.monthlyRecord.findMany({
      where: { companyId: user.companyId },
      orderBy: { month: "asc" },
    });
    const rows: MonthlyRecordRow[] = records.map((r) => ({
      month: r.month,
      fuel: r.fuel,
      process: r.process,
      electricity: r.electricity,
      transport: r.transport,
      rawMaterials: r.rawMaterials,
      waste: r.waste,
      energy: r.energy,
      output: r.output,
    }));
    const kpis = computeKpis(rows);
    const sources = computeSources(rows);
    const insights = computeInsights(rows, kpis, sources);

    const dataContext = [
      `Company: ${user.company.name} (${user.company.industry}, ${user.company.location})`,
      `Dataset: ${rows.length} monthly records (${rows[0]?.month ?? "n/a"} – ${rows[rows.length - 1]?.month ?? "n/a"})`,
      `Total emissions: ${kpis.totalCo2.toLocaleString("en-US")} tCO2e (S1 ${kpis.scope1.toLocaleString("en-US")}, S2 ${kpis.scope2.toLocaleString("en-US")}, S3 ${kpis.scope3.toLocaleString("en-US")})`,
      `Reduction: ${kpis.reductionPct}% recent vs earlier months`,
      `Energy: ${kpis.energy.toLocaleString("en-US")} MWh; Production: ${kpis.output.toLocaleString("en-US")} t; Intensity: ${kpis.intensity} tCO2e/t`,
      `Sources: ${sources.map((s) => `${s.key} ${s.value.toLocaleString("en-US")} tCO2e (${s.pct}%)`).join("; ")}`,
    ].join("\n");

    const reply = await generateReply(message, dataContext);

    const assistantMessage = await db.message.create({
      data: { conversationId: conversationId!, role: "assistant", content: reply },
    });
    await db.conversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return Response.json({ conversationId, title: conversationTitle, reply: assistantMessage.content });
  });
}

async function generateReply(message: string, dataContext: string): Promise<string> {
  try {
    const { default: ZAI } = await import("z-ai-web-dev-sdk");
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        {
          role: "assistant",
          content:
            "You are CARBONA's carbon-intelligence assistant for an industrial company. Answer using ONLY the provided dataset summary — never invent numbers. Be concise, structured (short paragraphs or dash bullet lists), and actionable. Do NOT use markdown symbols such as asterisks or hashes; plain text only. When asked for calculations, show the arithmetic. If information is missing from the context, say so and suggest which records to upload.",
        },
        { role: "assistant", content: `Dataset context:\n${dataContext}` },
        { role: "user", content: message },
      ],
      thinking: { type: "disabled" },
    });
    const text = completion.choices[0]?.message?.content?.trim();
    if (text) return text;
  } catch (error) {
    console.error("[ai/chat] model unavailable, falling back to rule-based reply", error);
  }
  return ruleBasedReply(message, dataContext);
}

/** Deterministic fallback so the assistant stays useful without a model. */
function ruleBasedReply(message: string, dataContext: string): string {
  const lines = dataContext.split("\n");
  const lower = message.toLowerCase();
  if (lower.includes("regulation") || lower.includes("law")) {
    return [
      "Egyptian regulatory snapshot:",
      "- Environmental Law 4/1994 (amended by 9/2015) requires industrial facilities to monitor and report emissions and to operate within their Environmental Compliance approvals.",
      "- Annual environmental reports benefit from Scope 1/2 breakdowns and documented methodology — exactly what the Reports module generates.",
      "- Keep evidence of emission factors and activity data (bills, meter logs) ready for inspection.",
      "",
      "From your dataset, the report-ready breakdown is available under Reports → Create Report → Regulatory Compliance Summary (Egypt).",
    ].join("\n");
  }
  if (lower.includes("report")) {
    return [
      "You can generate a stakeholder-ready report in a few clicks:",
      "1. Open Reports → Create Report.",
      "2. Choose the type, period and scopes.",
      "3. Generate, then Download PDF from the preview.",
      "",
      "Your current dataset covers the periods listed under Records → All Records, so reports will reflect verified monthly figures.",
    ].join("\n");
  }
  if (lower.includes("energy") || lower.includes("optimize")) {
    return [
      "Energy overview from your dataset:",
      lines.find((l) => l.startsWith("Energy:")) ?? "",
      "",
      "Typical optimization levers for cement producers:",
      "- Shift grid consumption to renewables (on-site PV + PPA).",
      "- Raise thermal substitution with alternative fuels in the kiln.",
      "- Recover waste heat from clinker production.",
      "",
      "Estimated annual savings per lever are shown on the Dashboard under AI Recommendations.",
    ]
      .filter(Boolean)
      .join("\n");
  }
  if (lower.includes("production")) {
    return [
      "Production monitoring is available under Production Line, with per-line energy, CO₂, output and efficiency.",
      lines.find((l) => l.startsWith("Sources:")) ?? "",
      "",
      "Lines below the 85% efficiency target appear in the Alerts panel — Line 1 (Kiln & Clinker) is the usual first suspect when intensity rises.",
    ]
      .filter(Boolean)
      .join("\n");
  }
  return [
    "Here is the current footprint summary from your dataset:",
    lines.find((l) => l.startsWith("Total emissions:")) ?? "",
    lines.find((l) => l.startsWith("Reduction:")) ?? "",
    lines.find((l) => l.startsWith("Energy:")) ?? "",
    "",
    "Ask me to calculate, analyze emissions, draft a report, or explain Egyptian regulations.",
  ]
    .filter(Boolean)
    .join("\n");
}
