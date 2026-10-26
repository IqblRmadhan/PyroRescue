<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" focusable="false">
    @if($kind === 'water')
        <path d="M10 10h28v28H10zM10 17h28M16 23h7m-7 6h16m-16 5h10"/><path d="M15 14h.1m4 0h.1"/>
    @elseif($kind === 'post')
        <path d="M7 24h13m-6-6v12m13-9h14m-14 7h14"/>
    @elseif($kind === 'spark')
        <path d="M17 11h-5v26h5m14-26h5v26h-5M23 19c-3 2-4 5-4 6s1 4 4 6m2-12c3 2 4 5 4 6s-1 4-4 6"/>
    @elseif($kind === 'supply')
        <path d="M19 8c-5 0-7 2-7 7v5c0 3-2 4-5 4 3 0 5 1 5 4v5c0 5 2 7 7 7m10-32c5 0 7 2 7 7v5c0 3 2 4 5 4-3 0-5 1-5 4v5c0 5-2 7-7 7M21 21h6m-6 6h6"/>
    @elseif($kind === 'loop')
        <path d="M39 20A16 16 0 0 0 12 12l-5 5M7 7v10h10M9 28a16 16 0 0 0 27 8l5-5M41 41V31H31"/><path d="m21 19-5 5 5 5m6-10 5 5-5 5"/>
    @elseif($kind === 'shield')
        <path d="M10 9h28v30H10zM10 17h28M16 23h6m-6 7h6m9-8 4 4-4 4m-4-8-4 4 4 4"/>
    @elseif($kind === 'rescue')
        <path d="M8 10h32v28H8zM8 17h32M16 25l-4 4 4 4m16-8 4 4-4 4m-11 0 6-9"/>
    @elseif($kind === 'habitat')
        <path d="m24 6 14 14-14 14-14-14L24 6Zm0 28v9m-9 0h18M19 20h10"/>
    @elseif($kind === 'branch')
        <path d="M9 9h11v8H9zM28 9h11v8H28zM19 31h11v8H19zM14 17v8h10v6m10-14v8H24"/>
    @else
        <path d="M24 5 8 11v13c0 10 16 19 16 19s16-9 16-19V11Z"/><path d="m17 24 5 5 10-11"/>
    @endif
</svg>
