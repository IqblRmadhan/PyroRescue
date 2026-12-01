export default class GameActivitySync {
    constructor({ url, token, level, fetcher = (...args) => fetch(...args) }) {
        Object.assign(this, { url, token, level, fetcher });
        this.pending = { active_seconds: 0, run_attempts: 0, mistakes: 0, hints: 0 };
        this.running = null;
    }

    addActiveSeconds(seconds) {
        this.pending.active_seconds += Math.max(0, Math.floor(seconds));
    }

    recordRun() { this.pending.run_attempts += 1; }
    recordMistake() { this.pending.mistakes += 1; }
    recordHint() { this.pending.hints += 1; }

    hasPending() {
        return Object.values(this.pending).some((value) => value > 0);
    }

    flush({ keepalive = false } = {}) {
        if (this.running) return this.running;
        if (!this.hasPending()) return Promise.resolve(true);
        this.running = this.sendPending(keepalive).finally(() => { this.running = null; });
        return this.running;
    }

    async sendPending(keepalive) {
        while (this.hasPending()) {
            const snapshot = { ...this.pending };
            try {
                const response = await this.fetcher(this.url, {
                    method: 'POST',
                    keepalive,
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'application/json',
                        'X-CSRF-TOKEN': this.token,
                    },
                    body: JSON.stringify({ level: this.level, ...snapshot }),
                });
                if (!response.ok) return false;
            } catch {
                return false;
            }
            for (const key of Object.keys(snapshot)) {
                this.pending[key] = Math.max(0, this.pending[key] - snapshot[key]);
            }
        }
        return true;
    }
}
