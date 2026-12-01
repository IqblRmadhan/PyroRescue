export function initCertificateCheckout() {
    const nameInput = document.querySelector('input[name="recipient_name"]');
    const previewName = document.querySelector('[data-certificate-name]');

    if (!nameInput || !previewName) return;

    const updatePreview = () => {
        previewName.textContent = nameInput.value.trim() || 'Nama Lengkapmu';
    };

    nameInput.addEventListener('input', updatePreview);
    updatePreview();
}
