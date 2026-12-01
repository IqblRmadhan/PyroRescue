<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\View\View;

class LoginController extends Controller
{
    public function create(): View|RedirectResponse
    {
        if (Auth::check()) {
            return redirect()->route('main-menu');
        }

        return view('auth.login');
    }

    public function store(Request $request): RedirectResponse
    {
        $credentials = $request->validate([
            'email' => ['required', 'email'],
            'password' => ['required'],
        ]);

        // Ingat perangkat ini agar pemain tidak perlu masuk lagi setelah sesi biasa berakhir.
        if (! Auth::attempt($credentials, true)) {
            return back()
                ->withInput($request->only('email'))
                ->withErrors(['email' => 'Email atau kata sandi belum tepat.']);
        }

        $request->session()->regenerate();
        $request->session()->forget('guest_player');

        return redirect()->intended(route('main-menu'));
    }

    public function guest(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->regenerate();
        $request->session()->put('guest_player', true);

        return redirect()->intended(route('main-menu'));
    }

    public function register(): View
    {
        return view('auth.register');
    }

    public function storeRegistration(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'email' => ['required', 'email', 'max:255', 'not_in:admin@admin.com', 'unique:users,email'],
            'password' => ['required', 'confirmed', 'min:8'],
        ]);

        $user = User::create($data);

        Auth::login($user, true);
        $request->session()->regenerate();
        $request->session()->forget('guest_player');

        return redirect()->route('main-menu');
    }

    public function logout(Request $request): RedirectResponse
    {
        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('home');
    }
}
