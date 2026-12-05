const json = (data, status = 200) => Response.json(data, {
    status,
    headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
});

async function manifest(request, env) {
    const result = await env.ASSETS.fetch(new Request(new URL('/site-manifest.json', request.url)));
    if (!result.ok) throw new Error('Missing manifest');
    const value = await result.json();
    if (String(value.site_id) !== String(env.SITE_ID) || String(value.tenant_id) !== String(env.TENANT_ID)) {
        throw new Error('Manifest ownership mismatch');
    }
    return value;
}

function shortText(value, max, required = false) {
    return typeof value === 'string' && value.length <= max && (!required || value.trim().length > 0);
}

export async function handleRequest(request, env, ctx, fetcher = fetch) {
    const url = new URL(request.url);
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    try {
        if (!env.DB || !env.SITE_ID || !env.TENANT_ID || !env.ALLOWED_ORIGIN) return json({ message: 'Service unavailable' }, 503);
        const site = await manifest(request, env);
        if (url.pathname === '/api/health' && request.method === 'GET') {
            await env.DB.prepare(site.forms !== undefined ? 'SELECT form_slug FROM messages LIMIT 1' : 'SELECT id FROM messages LIMIT 1').all();
            return json({ ready: Boolean(env.TURNSTILE_SECRET), release_key: site.release_key, site_id: site.site_id });
        }
        if (url.pathname === '/api/comments' && request.method === 'GET') {
            const slug = url.searchParams.get('article_slug');
            if (!site.comments_enabled || !site.articles.includes(slug)) return json({ data: [] });
            const page = Number(url.searchParams.get('page') || 1);
            if (!Number.isInteger(page) || page < 1 || page > 10000) return json({ message: 'Invalid page' }, 422);
            const rows = await env.DB.prepare("SELECT id, author_name, content, created_at FROM messages WHERE tenant_id = ? AND site_id = ? AND kind = 'comment' AND article_slug = ? AND status = 'approved' AND deleted_at IS NULL ORDER BY created_at DESC LIMIT 20 OFFSET ?")
                .bind(Number(env.TENANT_ID), Number(env.SITE_ID), slug, (page - 1) * 20).all();
            return json({ data: rows.results, page, has_more: rows.results.length === 20 });
        }
        if (url.pathname !== '/api/messages') return json({ message: 'Not found' }, 404);
        if (request.method !== 'POST') return json({ message: 'Method not allowed' }, 405);
        if (request.headers.get('Origin') !== env.ALLOWED_ORIGIN || url.origin !== env.ALLOWED_ORIGIN) return json({ message: 'Invalid origin' }, 403);
        if (!request.headers.get('Content-Type')?.startsWith('application/json')) return json({ message: 'Use JSON' }, 415);
        if (Number(request.headers.get('Content-Length') || 0) > 20000) return json({ message: 'Payload too large' }, 413);
        const reader = request.body?.getReader();
        if (!reader) return json({ message: 'Missing payload' }, 422);
        let size = 0;
        let raw = '';
        const decoder = new TextDecoder();
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            size += value.byteLength;
            if (size > 20000) { await reader.cancel(); return json({ message: 'Payload too large' }, 413); }
            raw += decoder.decode(value, { stream: true });
        }
        raw += decoder.decode();
        let data;
        try { data = JSON.parse(raw); } catch { return json({ message: 'Invalid JSON' }, 422); }
        if (!data || Array.isArray(data) || typeof data !== 'object') return json({ message: 'Invalid payload' }, 422);
        if (data.website) return json({ message: '提交成功。' }, 201);
        const kind = data.kind || 'contact';
        let formSlug = null;
        let values = null;
        let managedForm = null;
        if (kind === 'contact' && site.forms !== undefined) {
            if (typeof data.form_slug !== 'string' || !Object.hasOwn(site.forms, data.form_slug)) return json({ message: '表单不存在或未开放。' }, 422);
            managedForm = site.forms[data.form_slug];
            if (!Array.isArray(managedForm.fields) || managedForm.fields.length > 50) return json({ message: 'Invalid form configuration' }, 503);
            if (!data.data || Array.isArray(data.data) || typeof data.data !== 'object') return json({ message: '请填写表单内容。' }, 422);
            const names = new Set(managedForm.fields.map(field => field.name));
            if (Object.keys(data.data).some(name => !names.has(name))) return json({ message: '表单包含未知字段。' }, 422);
            values = Object.create(null);
            for (const field of managedForm.fields) {
                const value = data.data[field.name] ?? '';
                if (!shortText(value, field.max_length, field.required)
                    || (value && field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
                    || (value && field.type === 'select' && !field.options?.includes(value))) return json({ message: '请检查表单必填项和输入格式。' }, 422);
                values[field.name] = value.trim();
            }
            formSlug = data.form_slug;
            data.name = values.name || '访客';
            data.email = values.email || '';
            data.phone = values.phone || '';
            data.content = values.content || managedForm.fields.map(field => field.label + '：' + (values[field.name] || '')).join('\n');
        }
        if (!['contact', 'comment'].includes(kind) || !shortText(data.token, 2048, true)
            || (!managedForm && (!shortText(data.name, 100, true) || !shortText(data.content, 4000, true)
                || !shortText(data.email || '', 254) || !shortText(data.phone || '', 50)
                || (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))))) {
            return json({ message: '请检查姓名、联系方式和留言内容。' }, 422);
        }
        if (kind === 'comment' && (!site.comments_enabled || !site.articles.includes(data.article_slug))) return json({ message: '文章评论未开放。' }, 422);
        if (!env.TURNSTILE_SECRET) return json({ message: '留言服务尚未就绪。' }, 503);
        const ip = request.headers.get('CF-Connecting-IP');
        if (!ip) return json({ message: 'Missing client identity' }, 503);
        const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(ip + ':' + env.TURNSTILE_SECRET));
        const key = Array.from(new Uint8Array(hash), n => n.toString(16).padStart(2, '0')).join('');
        const window = Math.floor(Date.now() / 600000);
        const count = await env.DB.prepare('INSERT INTO message_limits (tenant_id,site_id,key,window_start,count) VALUES (?,?,?,?,1) ON CONFLICT(tenant_id,site_id,key,window_start) DO UPDATE SET count=count+1 RETURNING count')
            .bind(Number(env.TENANT_ID), Number(env.SITE_ID), key, window).first();
        if (count.count > 5) return json({ message: '提交过于频繁，请稍后再试。' }, 429);
        const verification = await fetcher('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
            method: 'POST', body: new URLSearchParams({ secret: env.TURNSTILE_SECRET, response: data.token, remoteip: ip }),
        });
        const proof = await verification.json();
        if (!verification.ok || !proof.success || proof.hostname !== new URL(env.ALLOWED_ORIGIN).hostname || proof.action !== 'message') {
            return json({ message: '验证失败，请重新完成验证。' }, 422);
        }
        const now = new Date().toISOString();
        await env.DB.prepare('INSERT INTO messages (id,tenant_id,site_id,kind,article_slug,author_name,email,phone,content,status,created_at,updated_at,form_slug,data_json) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)')
            .bind(crypto.randomUUID(), Number(env.TENANT_ID), Number(env.SITE_ID), kind, kind === 'comment' ? data.article_slug : null,
                data.name.trim(), data.email || '', data.phone || '', data.content.trim(), 'new', now, now, formSlug, values ? JSON.stringify(values) : null).run();
        ctx.waitUntil(env.DB.prepare('DELETE FROM message_limits WHERE window_start < ?').bind(window - 144).run());
        return json({ message: managedForm?.success_message || (kind === 'comment' ? '评论已提交，审核后展示。' : '留言已提交，我们会尽快处理。') }, 201);
    } catch {
        return json({ message: '留言服务暂时不可用，请稍后再试。' }, 503);
    }
}

export default { fetch: handleRequest };
