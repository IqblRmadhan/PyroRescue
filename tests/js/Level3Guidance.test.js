import test from 'node:test';
import assert from 'node:assert/strict';
import { getLevel3Guidance } from '../../resources/js/game/levels/level3/Level3Guidance.js';
import { getPumpAnimationCycleCount } from '../../resources/js/game/levels/level2/Level2Challenges.js';
test('travel guidance names the upcoming variables without revealing the code answer', () => {
 const travel = getLevel3Guidance(2, {step:1, atObjective:false});
 assert.match(travel.message,/pergi/i); assert.equal(travel.code,'');
 assert.match(travel.message,/Misi:/);
 assert.match(travel.message,/unit air.*kebutuhan air/i);
 assert.doesNotMatch(travel.message,/>=|if\s|range\(|semprot\(/);
 const arrived = getLevel3Guidance(2,{step:1,atObjective:true});
 assert.match(arrived.message,/Kamu sudah/); assert.equal(arrived.code,'');
 assert.match(arrived.message,/Misi:/);
 assert.equal(arrived.analogy.rows[2].text,'Apakah isi_air >= kebutuhan_air?');
 assert.notEqual(travel.message,arrived.message);
});

test('first route decision connects the visible fog with jalur_aman', () => {
    const guide = getLevel3Guidance(1, { step: 2, atObjective: true });
    assert.match(guide.message, /kabut tebal/i);
    assert.match(guide.message, /jalur_aman/);
    assert.match(guide.message, /jika kondisinya benar \(True\).*atas\(3\)/i);
    assert.match(guide.message, /jika kondisinya salah \(False\).*else.*kanan\(2\)/i);
});

test('arriving at the first marker introduces the evacuation post before the pump', () => {
    const guide = getLevel3Guidance(1, { step: 1, atObjective: false });

    assert.match(guide.message, /Kamu sudah tiba di Pos Evakuasi/i);
    assert.match(guide.message, /tempat aman.*mengantar setiap bekantan/i);
    assert.match(guide.message, /bawa mereka kembali ke pos ini/i);
    assert.match(guide.message, /Misi: pergi ke titik biru pompa/i);
});
test('water guidance distinguishes final amount from added water', () => {
 const guide=getLevel3Guidance(2,{step:2,atPump:true,water:3});
 assert.match(guide.message,/dari 3 menjadi 5 unit/); assert.equal(guide.code,'');
 assert.match(guide.message,/ubah isi_air.*5 unit/i);
 assert.match(guide.message,/Tanda = menyimpan nilai baru/i);
 assert.doesNotMatch(guide.message,/isi_air\s*=/i);
 assert.equal(guide.analogy,null);
 assert.equal(getPumpAnimationCycleCount(5,3),2);
 assert.equal(getPumpAnimationCycleCount(5,5),0);
 assert.equal(getPumpAnimationCycleCount(3,5),0);
});

test('tower observation reveals the second fire before asking for the water check', () => {
    const guide = getLevel3Guidance(2, { step: 1, atObjective: false });
    assert.match(guide.message, /Dari menara terlihat asap tebal/i);
    assert.match(guide.message, /kebakaran dan bekantan/i);
    assert.match(guide.message, /memeriksa apakah air masih cukup/i);
});
test('rescue guidance explains if and else as an everyday safety decision',()=>{
 const guide=getLevel3Guidance(1,{step:4,atObjective:true});
 assert.match(guide.message,/Misi:/);
 assert.match(guide.analogy.intro,/gerbang keselamatan/);
 assert.deepEqual(guide.analogy.rows.map((row)=>[row.label,row.text]),[
  ['Pertanyaan','Apakah api sudah padam?'],
  ['Jika benar (if)','Api padam: kode selamatkan_bekantan() dijalankan.'],
  ['Jika salah (else)','Api masih menyala: kode bawah(1) dijalankan.'],
 ]);
 assert.match(guide.message,/api_padam.*bawah\(1\)/i);
});
test('second rescue returns left when the fire is still active',()=>{
 const guide=getLevel3Guidance(2,{step:4,atObjective:true});
 assert.match(guide.message,/api_padam.*kiri\(1\)/i);
 assert.match(guide.analogy.rows[4].text,/kiri\(1\).*jalan aman/i);
 assert.doesNotMatch(guide.message,/bawah\(1\)/i);
});
test('habitat guidance points left when the fire is still active',()=>{
 const guide=getLevel3Guidance(3,{step:2,atObjective:true});
 assert.match(guide.message,/bekantan_terjebak.*jalur_aman.*api_padam/i);
 assert.ok(guide.analogy.rows.length<=4);
 assert.match(guide.analogy.rows[1].text,/jalur_aman.*kiri\(1\)/i);
 assert.match(guide.analogy.rows[2].text,/api_padam.*kiri\(1\)/i);
});
test('horizontal route guidance explains the three route branches',()=>{
 const guide=getLevel3Guidance(3,{step:1,atObjective:true});
 assert.match(guide.message,/jalur_atas_aman.*jalur_kiri_aman/i);
 assert.deepEqual(guide.analogy.rows.map((row)=>row.text),[
  'Apakah jalur_atas_aman menunjukkan jalan atas aman?',
  'Kode atas(3) dijalankan.',
  'Jika jalur atas tidak aman, apakah jalur_kiri_aman menunjukkan jalan kiri aman?',
  'Kode kiri(2) dijalankan.',
  'Kode bawah(1) dijalankan menuju titik aman.',
 ]);
 assert.equal(guide.code,'');
});
test('water guidance explains the variables and greater-than-or-equal operator',()=>{
 const guide=getLevel3Guidance(2,{step:1,atObjective:true});
 assert.match(guide.message,/isi_air/);
 assert.match(guide.message,/kebutuhan_air/);
 assert.match(guide.message,/range\(2\) atau range\(3\)/);
 assert.match(guide.message,/range\(kebutuhan_air\)/);
 assert.match(guide.analogy.intro,/lebih besar atau sama dengan/i);
 assert.equal(guide.analogy.rows[0].text,'kebutuhan_air = 3');
 assert.match(guide.analogy.rows[1].text,/range\(kebutuhan_air\)/);
 assert.match(guide.analogy.rows[2].text,/isi_air >= kebutuhan_air/);
 assert.match(guide.analogy.rows[4].text,/kiri\(1\)/);
 assert.match(guide.message,/else.*kiri\(1\)/i);
});
test('evaluation explains the simple if-elif loop without giving starter code',()=>{
 const guide=getLevel3Guidance(4,{step:1,atObjective:true});
 assert.equal(guide.code,'');
 assert.match(guide.message,/Misi:/);
 assert.match(guide.message,/api_padam.*isi_air >= kebutuhan_air/i);
 assert.match(guide.message,/isi_air >= kebutuhan_air/i);
 assert.doesNotMatch(guide.message,/lima variabel keadaan/i);
 assert.match(guide.message,/for/i);
 assert.equal(guide.analogy.rows.length,3);
 assert.match(guide.analogy.rows[1].text,/semprot.*for/i);
});
