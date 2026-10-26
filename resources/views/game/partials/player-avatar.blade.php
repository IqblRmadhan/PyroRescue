@php
    $avatarCharacter = array_key_exists($player?->avatar_character ?? '', \App\Support\PlayerAvatar::CHARACTERS)
        ? $player->avatar_character : 'pyro';
@endphp
<span class="player-avatar {{ $class ?? '' }}" role="img" aria-label="Avatar {{ \App\Support\PlayerAvatar::CHARACTERS[$avatarCharacter] }}">
    <span class="player-avatar__art player-avatar__art--{{ $avatarCharacter }}" aria-hidden="true"></span>
</span>
