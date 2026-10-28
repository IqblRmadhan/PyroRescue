<footer class="site-footer">
    <div class="site-footer__content">
        <div class="site-footer__brand">
            <a href="{{ route('home') }}" aria-label="PyroRescue, ke beranda">
                <img src="{{ asset('assets/ui/logo-pyrorescue.webp') }}" alt="PyroRescue" width="180" height="52">
            </a>
            <p>Belajar Python sambil menjaga hutan Kalimantan.</p>
        </div>
        <nav aria-label="Navigasi footer">
            <a href="{{ route('home') }}">Beranda</a>
            <a href="{{ route('home') }}#tentang">Tentang</a>
            <a href="{{ route('home') }}#materi">Materi</a>
            <a href="{{ route('developers') }}">Pengembang</a>
        </nav>
    </div>
    <div class="site-footer__bottom">
        <small>© {{ date('Y') }} PyroRescue · Iqbal &amp; Indra</small>
        <span>Belajar · Bertindak · Menjaga</span>
    </div>
</footer>
