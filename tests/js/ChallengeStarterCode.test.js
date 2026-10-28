import test from 'node:test';
import assert from 'node:assert/strict';
import { getChallengeStarterCode as starter } from '../../resources/js/game/core/ChallengeStarterCode.js';

test('evaluations never provide scaffolds even at coding markers', () => {
    for (const level of [1,2,3]) for (const step of [0,1,2,3,4,5]) {
        assert.equal(starter(level,4,{step,atLocation:true,atPump:true,atFire:true,atObjective:true}),null);
    }
});
test('training scaffolds appear at coding locations, with blanks for player answers', () => {
    for (const level of [1,2,3]) assert.equal(starter(level,1,{}),null);
    for (const challenge of [1,2,3]) {
        assert.match(starter(1,challenge,{atLocation:true}).code,/\.\.\./);
        assert.match(starter(2,challenge,{atFire:true}).code,/\.\.\./);
    }
    for (const [challenge,steps] of [[1,[2,3,4]],[2,[1,3,4]],[3,[1,2]]]) {
        for (const step of steps) assert.match(starter(3,challenge,{step,atObjective:true}).code,/\.\.\./);
    }
});
test('Level 3 pumps leave PyroPad blank so the player types the assignment manually', () => {
    assert.equal(starter(3, 1, { step: 1, atPump: true, atObjective: true }), null);
    assert.equal(starter(3, 2, { step: 2, atPump: true, atObjective: true }), null);
    assert.equal(starter(3, 3, { step: 3, atPump: true, atObjective: true }), null);
});
test('Level 2 pump stays empty while fire and successive decisions receive scaffolds', () => {
    assert.equal(starter(2,1,{atPump:true}),null);
    assert.match(starter(2,1,{atFire:true}).code,/\.\.\./);
    assert.notEqual(starter(3,1,{step:3,atObjective:true}).key,starter(3,1,{step:4,atObjective:true}).key);
    assert.equal(starter(2,2,{atFire:true,fireOut:true}),null);
    assert.equal(starter(3,1,{step:5,atObjective:true}),null);
});

test('Level 3 water scaffolds return left when the tank is insufficient', () => {
    for (const step of [1, 3]) {
        const code = starter(3, 2, { step, atObjective: true }).code;
        assert.match(code, /kiri\(1\)/);
        assert.doesNotMatch(code, /bawah\(1\)/);
    }
});

test('Level 3 rescue scaffolds name the bekantan action and exact fallback step', () => {
    assert.equal(
        starter(3, 1, { step: 4, atObjective: true }).code,
        'if ...:\n    selamatkan_bekantan()\nelse:\n    bawah(1)',
    );
    assert.equal(
        starter(3, 2, { step: 4, atObjective: true }).code,
        'if ...:\n    if ...:\n        selamatkan_bekantan()\n    else:\n        kiri(1)\nelse:\n    lanjut_patroli()',
    );
    assert.match(
        starter(3, 3, { step: 2, atObjective: true }).code,
        /selamatkan_bekantan\(\)[\s\S]*kiri\(1\)/,
    );
});

test('Level 3 route scaffold follows the horizontal road on the map', () => {
    assert.equal(
        starter(3, 3, { step: 1, atObjective: true }).code,
        'if ...:\n    atas(3)\nelif ...:\n    kiri(2)\nelse:\n    bawah(1)',
    );
});

test('Level 3 habitat scaffold checks every condition before returning to one safe checkpoint', () => {
    assert.equal(starter(3, 3, { step: 2, atObjective: true }).code,
        'if ...:\n    if ...:\n        if ...:\n            selamatkan_bekantan()\n        else:\n            kiri(1)\n    else:\n        kiri(1)\nelse:\n    lanjut_patroli()');
});
