<?php

namespace Tests\Feature;

use App\Models\CertificatePurchase;
use App\Models\Level;
use App\Models\User;
use App\Models\UserLevelProgress;
use App\Services\MidtransService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class CertificateTest extends TestCase
{
    use RefreshDatabase;

    public function test_certificates_have_a_dedicated_page_and_are_not_embedded_in_profile(): void
    {
        $this->seed();
        $player = User::factory()->create();

        $this->actingAs($player)->get(route('certificates.index'))
            ->assertOk()
            ->assertSee('Sertifikat PyroRescue')
            ->assertSee('Pilih sertifikat level')
            ->assertSee('Selesaikan Level 1');

        $this->get(route('profile'))
            ->assertOk()
            ->assertDontSee('id="sertifikat"', false)
            ->assertDontSee('Sertifikat Level');
    }

    public function test_regular_player_must_complete_a_level_before_buying_its_certificate(): void
    {
        $this->seed();
        $player = User::factory()->create();

        $this->actingAs($player)->get(route('certificates.checkout', 1))->assertForbidden();

        $level = Level::where('level_number', 1)->firstOrFail();
        UserLevelProgress::create([
            'user_id' => $player->id,
            'level_id' => $level->id,
            'status' => 'completed',
            'completed_at' => now(),
            'completed_challenges' => 4,
            'score' => 90,
            'stars' => 2,
        ]);

        $this->get(route('certificates.checkout', 1))
            ->assertOk()
            ->assertSee('Sertifikat Level 1')
            ->assertSee('90%');
    }

    public function test_debug_admin_can_open_every_certificate_without_saving_research_progress(): void
    {
        $this->seed();
        $admin = User::where('email', 'admin@admin.com')->firstOrFail();
        $this->actingAs($admin);

        foreach ([1, 2, 3] as $number) {
            $this->get(route('certificates.checkout', $number))
                ->assertOk()
                ->assertDontSee('Mode admin debug')
                ->assertSee('100%');
        }

        $this->assertDatabaseMissing('user_level_progress', ['user_id' => $admin->id]);
    }

    public function test_paid_debug_purchase_issues_a_downloadable_verified_certificate(): void
    {
        $this->seed();
        $admin = User::where('email', 'admin@admin.com')->firstOrFail();
        $level = Level::where('level_number', 1)->firstOrFail();
        $purchase = CertificatePurchase::create([
            'user_id' => $admin->id,
            'level_id' => $level->id,
            'order_id' => 'PYRO-TEST-001',
            'recipient_name' => 'Iqbal Tester',
            'amount' => 5000,
            'snapshot_score' => 100,
            'snapshot_stars' => 3,
            'level_completed_at' => now(),
            'is_debug' => true,
        ]);

        $paid = (new MidtransService())->applyStatus([
            'order_id' => $purchase->order_id,
            'gross_amount' => '5000.00',
            'transaction_status' => 'settlement',
            'payment_type' => 'qris',
        ]);
        $certificate = $paid->certificate;

        $this->assertNotNull($certificate);
        $this->assertTrue($certificate->is_debug);
        $this->actingAs($admin)->get(route('certificates.download', $certificate))
            ->assertOk()
            ->assertHeader('content-type', 'application/pdf');
        $this->get(route('certificates.verify', $certificate->verification_code))
            ->assertOk()
            ->assertSee('Sertifikat PyroRescue Terverifikasi')
            ->assertDontSee('mode pengujian');
    }
}
