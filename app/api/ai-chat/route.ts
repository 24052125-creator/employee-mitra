import { NextResponse } from 'next/server';
import https from 'https';
import http from 'http';

export const runtime = 'nodejs';

/* ---------------- LOCAL FALLBACK ---------------- */

function getLocalFallback(query: string) {
    const q = query.toLowerCase();

    // Finance / Reports
    if (
        q.includes('report') ||
        q.includes('annual') ||
        q.includes('hcl') ||
        q.includes('revenue') ||
        q.includes('growth') ||
        q.includes('profit') ||
        q.includes('financial')
    ) {
        return {
            answer:
                "Based on recent HCLTech disclosures, the company continues to grow across Digital, Engineering, and Cloud services with steady revenue growth driven by enterprise modernization and AI-led solutions. (Local fallback mode — AI access blocked by firewall)",
            confidence: 0.75,
            intent: "finance_query",
            response_type: "fallback"
        };
    }

    // Meetings
    if (q.includes('meeting') || q.includes('schedule') || q.includes('calendar')) {
        return {
            answer:
                "I can help you schedule meetings. Say: 'Schedule a meeting tomorrow at 2 PM'. (Local fallback mode — AI access blocked)",
            confidence: 0.9,
            intent: "meeting",
            response_type: "fallback"
        };
    }

    // Leave / HR
    if (q.includes('leave') || q.includes('vacation') || q.includes('holiday')) {
        return {
            answer:
                "To apply for leave, use the HR portal or say: 'Apply leave from Monday to Wednesday'. (Local fallback mode — AI access blocked)",
            confidence: 0.85,
            intent: "leave",
            response_type: "fallback"
        };
    }

    // Generic
    return {
        answer:
            "AI services are currently blocked by the corporate firewall. I can still help with meetings, leave requests, and basic HCLTech financial information.",
        confidence: 0.5,
        intent: "restricted",
        response_type: "fallback"
    };
}

/* ---------------- API HANDLER ---------------- */

export async function POST(req: Request) {
    try {
        const ML_API_URL =
            process.env.ML_MODEL_URL ||
            'https://uncavalierly-premonitory-alfonso.ngrok-free.dev/chat';

        console.log('[AI-PROXY] Target:', ML_API_URL);

        let body: any;
        try {
            body = await req.json();
        } catch {
            return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
        }

        const { query } = body;

        if (!query || typeof query !== 'string') {
            return NextResponse.json({ error: 'Query is required' }, { status: 400 });
        }

        return new Promise((resolve) => {
            let settled = false;

            const safeResolve = (val: any) => {
                if (!settled) {
                    settled = true;
                    resolve(val);
                }
            };

            const urlObj = new URL(ML_API_URL);
            const requestData = JSON.stringify({ query });

            const isHttps = urlObj.protocol === 'https:';
            const transport = isHttps ? https : http;

            const options: any = {
                hostname: urlObj.hostname,
                port: urlObj.port || (isHttps ? 443 : 80),
                path: `${urlObj.pathname}${urlObj.search}`,
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                    'User-Agent': 'Mozilla/5.0',
                    'ngrok-skip-browser-warning': 'true',
                    'X-Requested-With': 'XMLHttpRequest',
                    'Content-Length': Buffer.byteLength(requestData),
                },
                timeout: 10000,
            };

            // ⚠ Allow only if explicitly enabled
            if (isHttps && process.env.ALLOW_INSECURE_SSL === 'true') {
                options.rejectUnauthorized = false;
            }

            const modelReq = transport.request(options, (res) => {
                let data = '';

                res.on('data', (chunk) => (data += chunk));

                res.on('end', () => {
                    const firewallDetected =
                        res.statusCode === 403 ||
                        res.statusCode === 451 ||
                        /fortinet|web page blocked|access denied|web filter|zscaler/i.test(
                            data.toLowerCase()
                        );

                    if (res.statusCode && (res.statusCode < 200 || res.statusCode >= 300)) {
                        console.error('[AI-PROXY] ML Error:', res.statusCode);

                        if (firewallDetected) {
                            console.warn('[AI-PROXY] Firewall detected → fallback');
                            return safeResolve(NextResponse.json(getLocalFallback(query)));
                        }

                        // Specific handling for Validation Error (422)
                        if (res.statusCode === 422) {
                            try {
                                const errorData = JSON.parse(data);
                                console.error('[AI-PROXY] Validation Error Detail:', JSON.stringify(errorData.detail));
                            } catch {
                                console.error('[AI-PROXY] Could not parse 422 error body');
                            }
                        }

                        return safeResolve(
                            NextResponse.json(
                                { error: `ML service unavailable (${res.statusCode})` },
                                { status: res.statusCode }
                            )
                        );
                    }

                    try {
                        const jsonData = JSON.parse(data);
                        return safeResolve(NextResponse.json(jsonData));
                    } catch (err) {
                        console.error('[AI-PROXY] Invalid JSON → fallback');
                        return safeResolve(NextResponse.json(getLocalFallback(query)));
                    }
                });
            });

            modelReq.on('error', (e: any) => {
                console.error('[AI-PROXY] Connection error → fallback:', e.message);
                safeResolve(NextResponse.json(getLocalFallback(query)));
            });

            modelReq.on('timeout', () => {
                modelReq.destroy();
                console.error('[AI-PROXY] Timeout → fallback');
                safeResolve(NextResponse.json(getLocalFallback(query)));
            });

            modelReq.write(requestData);
            modelReq.end();
        });
    } catch (err) {
        console.error('[AI-PROXY] Fatal error:', err);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}