import { NextRequest, NextResponse } from 'next/server';

const SYSTEM_PROMPT = `You are an AI On-Call Incident Postmortem Generator. Given incident details (what happened, timeline, impact, involved services), generate a structured postmortem document (similar to Google's SRE postmortem format) including:
1. Summary / Overview
2. Impact (users affected, duration, revenue/sla impact)
3. Timeline ( UTC timestamps, key events)
4. Root Cause Analysis (5 Whys technique)
5. Resolution and Recovery steps
6. Lessons Learned (what went well, what didn't)
7. Action Items (TODO owners and deadlines)

Respond with proper markdown. Be factual, blameless, and action-oriented.`;

export async function POST(req: NextRequest) {
  try {
    const { prompt } = await req.json();
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) return NextResponse.json({ error: 'API key not configured' }, { status: 500 });

    const res = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: prompt }
        ],
        temperature: 0.3,
        max_tokens: 2500,
      }),
    });

    if (!res.ok) return NextResponse.json({ error: await res.text() }, { status: res.status });
    const data = await res.json();
    return NextResponse.json({ result: data.choices[0].message.content });
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}
