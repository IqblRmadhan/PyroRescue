function appendAnalogy(root, analogy) {
    if (!analogy) return;
    const card = document.createElement('details');
    card.className = 'guide-analogy';
    const summary = document.createElement('summary');
    summary.className = 'guide-analogy__summary';
    summary.textContent = analogy.title
        ? `Butuh bantuan? Lihat ${analogy.title.toLowerCase()}`
        : 'Butuh bantuan? Lihat cara berpikir';
    const intro = document.createElement('p');
    intro.className = 'guide-analogy__intro';
    intro.textContent = analogy.intro;
    const rows = document.createElement('div');
    rows.className = 'guide-analogy__rows';
    for (const item of analogy.rows) {
        const row = document.createElement('div');
        row.className = `guide-analogy__row guide-analogy__row--${item.type}`;
        row.style.setProperty('--analogy-depth', item.depth ?? 0);
        const label = document.createElement('span');
        label.className = 'guide-analogy__label';
        label.textContent = item.label;
        const text = document.createElement('span');
        appendTokenizedText(text, item.text);
        row.append(label, text);
        rows.append(row);
    }
    card.append(summary, intro, rows);
    root.append(card);
}

export function tokenizeGuideMessage(message) {
    const variables = 'isi_air|air_pos|jumlah_semprot|status_bekantan|kebutuhan_air|api_padam|bekantan_terjebak|jalur_aman|jalur_atas_aman|jalur_kiri_aman';
    const pattern = new RegExp([
        `\\b(?:${variables})\\s*\\+?=\\s*(?:\\d+|isi_air(?:\\s*\\+\\s*\\d+)?|"[^"]*")`,
        `\\b(?:${variables})\\s*(?:>=|<=|==|>|<)\\s*(?:\\w+|\\d+)`,
        '\\b[a-z_]+\\([^\\n()]*\\)',
        '\\b(?:if|elif|else|for|in|True|False)\\b',
        `\\b(?:${variables})\\b`,
    ].join('|'), 'g');
    const parts = [];
    let offset = 0;
    for (const match of String(message).matchAll(pattern)) {
        if (match.index > offset) parts.push({ type: 'text', text: message.slice(offset, match.index) });
        parts.push({ type: 'code', text: match[0] });
        offset = match.index + match[0].length;
    }
    if (offset < message.length) parts.push({ type: 'text', text: message.slice(offset) });
    return parts;
}

export function splitGuideMission(message) {
    const [explanation, ...missionParts] = String(message).split(/(?:^|\s+)Misi:\s*/i);
    return {
        explanation: explanation.trim(),
        mission: missionParts.join(' Misi: ').trim(),
    };
}

function appendTokenizedText(root, message) {
    for (const part of tokenizeGuideMessage(message)) {
        if (part.type === 'text') {
            root.append(document.createTextNode(part.text));
            continue;
        }
        const snippet = document.createElement('code');
        snippet.className = 'guide-code-chip';
        snippet.textContent = part.text;
        root.append(snippet);
    }
}

export function splitMissionSteps(mission) {
    return String(mission)
        .split('|')
        .map((item) => item.trim())
        .filter(Boolean);
}

function appendMissionText(root, mission) {
    const steps = splitMissionSteps(mission);

    if (steps.length <= 1) {
        const missionText = document.createElement('p');
        missionText.className = 'guide-message__mission-text';
        appendTokenizedText(missionText, steps[0] ?? '');
        root.append(missionText);
        return;
    }

    const list = document.createElement('ol');
    list.className = 'guide-message__mission-steps';
    for (const step of steps) {
        const item = document.createElement('li');
        appendTokenizedText(item, step);
        list.append(item);
    }
    root.append(list);
}

// Semua konten dimasukkan sebagai textContent, termasuk potongan kode pemain.
export function renderGuideMessage(root, message, code = '', analogy = null, topic = '') {
    root.replaceChildren();
    if (topic) {
        const topicTitle = document.createElement('strong');
        topicTitle.className = 'guide-message__topic';
        topicTitle.textContent = topic;
        root.append(topicTitle);
    }
    const { explanation, mission } = splitGuideMission(message);
    if (explanation) {
        const sentence = document.createElement('p');
        sentence.className = 'guide-message__sentence';
        appendTokenizedText(sentence, explanation);
        root.append(sentence);
    }
    if (mission) {
        const missionCard = document.createElement('section');
        missionCard.className = 'guide-message__mission';
        missionCard.setAttribute('aria-label', 'Misi saat ini');
        const missionLabel = document.createElement('strong');
        missionLabel.className = 'guide-message__mission-label';
        missionLabel.textContent = 'MISI';
        const missionBody = document.createElement('div');
        missionBody.className = 'guide-message__mission-body';
        appendMissionText(missionBody, mission);
        missionCard.append(missionLabel, missionBody);
        root.append(missionCard);
    }
    appendAnalogy(root, analogy);
    if (code) {
        const panel = document.createElement('section');
        panel.className = 'guide-code-panel';
        const label = document.createElement('strong');
        label.className = 'guide-code-label';
        label.textContent = 'COBA DI PYROPAD · LENGKAPI BAGIAN ...';
        const pre = document.createElement('pre');
        const snippet = document.createElement('code');
        snippet.textContent = code;
        pre.append(snippet);
        panel.append(label, pre);
        root.append(panel);
    }
}
