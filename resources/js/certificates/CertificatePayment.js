export function initCertificatePayment() {
    const body = document.body;
    const button = document.querySelector('[data-pay-button]');
    const status = document.querySelector('[data-payment-status]');
    if (!button || !body.dataset.snapToken) return;

    const setStatus = (message, state = '') => {
        status.textContent = message;
        status.dataset.state = state;
    };

    const verifyPayment = async () => {
        button.disabled = true;
        setStatus('Memverifikasi pembayaran ke Midtrans…', 'loading');
        try {
            const response = await fetch(body.dataset.confirmUrl, {
                method: 'POST',
                headers: {
                    'Accept': 'application/json',
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]').content,
                },
                body: '{}',
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Verifikasi belum berhasil.');
            if (result.status === 'paid') {
                setStatus('Pembayaran berhasil. Membuka sertifikatmu…', 'success');
                window.location.assign(result.redirect);
                return;
            }
            setStatus('Pembayaran masih diproses. Periksa kembali beberapa saat lagi.', 'pending');
            button.disabled = false;
            button.textContent = 'Periksa status pembayaran';
            button.dataset.mode = 'verify';
        } catch (error) {
            setStatus(error.message || 'Status pembayaran belum dapat diverifikasi.', 'error');
            button.disabled = false;
            button.textContent = 'Coba verifikasi lagi';
            button.dataset.mode = 'verify';
        }
    };

    button.addEventListener('click', () => {
        if (button.dataset.mode === 'verify') {
            verifyPayment();
            return;
        }
        if (!window.snap) {
            setStatus('Panel Midtrans belum termuat. Periksa koneksi lalu muat ulang halaman.', 'error');
            return;
        }
        window.snap.pay(body.dataset.snapToken, {
            onSuccess: verifyPayment,
            onPending: verifyPayment,
            onError: () => setStatus('Pembayaran gagal. Silakan coba kembali.', 'error'),
            onClose: () => setStatus('Panel pembayaran ditutup. Transaksi belum selesai.', 'pending'),
        });
    });
}
