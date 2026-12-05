document.querySelectorAll('[data-message-widget]').forEach(widget => {
    if (widget.dataset.bound) return;
    widget.dataset.bound = '1';
    const ja = widget.dataset.locale === 'ja';
    const form = widget.querySelector('form');
    const feedback = widget.querySelector('[role="status"]');
    const button = form.querySelector('button[type="submit"]');
    const article = widget.dataset.article;
    form.addEventListener('submit', async event => {
        event.preventDefault();
        const fields = new FormData(form);
        const managed = widget.dataset.formSlug;
        const values = Object.fromEntries([...fields.entries()].filter(([key])=>!['website','cf-turnstile-response'].includes(key)));
        const token = fields.get('cf-turnstile-response');
        if (!token) { feedback.textContent = ja ? '認証を完了してください。' : '请先完成验证。'; return; }
        button.disabled = true;
        feedback.textContent = ja ? '送信しています…' : '正在提交…';
        try {
            const response = await fetch('/api/messages', {
                method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ form_slug: managed || undefined, data: managed ? values : undefined, name: fields.get('name'), email: fields.get('email') || '', phone: fields.get('phone') || '', content: fields.get('content'), website: fields.get('website'), token, kind: article ? 'comment' : 'contact', article_slug: article || null }),
            });
            const result = await response.json();
            feedback.textContent = response.ok && managed ? widget.dataset.successMessage : ja ? (response.ok ? (article ? 'コメントを受け付けました。確認後に公開されます。' : 'お問い合わせを受け付けました。') : (response.status === 429 ? '送信回数が多すぎます。しばらくしてから再試行してください。' : '送信できませんでした。入力内容と認証を確認し、時間をおいて再試行してください。')) : (result.message || '提交失败，请稍后重试。');
            feedback.classList.toggle('error', !response.ok);
            if (response.ok) form.reset();
        } catch { feedback.textContent = ja ? '接続できませんでした。時間をおいて再試行してください。' : '网络连接失败，请稍后重试。'; }
        finally { button.disabled = false; window.turnstile?.reset(); }
    });
    if (article) {
        let page = 1;
        const more = widget.querySelector('[data-comments-more]');
        const load = async () => {
            more.disabled = true;
            try {
                const response = await fetch('/api/comments?article_slug=' + encodeURIComponent(article) + '&page=' + page);
                if (!response.ok) throw new Error('Comments unavailable');
                const value = await response.json();
                for (const item of value.data) {
                    const row = document.createElement('article'); row.className = 'public-comment';
                    const name = document.createElement('strong'); name.textContent = item.author_name;
                    const content = document.createElement('p'); content.textContent = item.content;
                    row.append(name, content); widget.querySelector('[data-comments]').append(row);
                }
                page += 1; more.hidden = !value.has_more;
            } catch { more.hidden = false; more.textContent = ja ? 'コメントの読み込みを再試行' : '重试加载评论'; }
            finally { more.disabled = false; }
        };
        more.addEventListener('click', load); load();
    }
});
