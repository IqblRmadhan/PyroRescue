import { validateLevel3 } from '../levels/level3/Level3Validator.js';

const reservedLoopNames = new Set((
    'False None True and as assert async await break class continue def del elif else except finally '
    + 'for from global if import in is lambda nonlocal not or pass raise return try while with yield '
    + 'range semprot jumlah_semprot isi_air'
).split(' '));

export default class CodeValidator {
    validateConditional(code, requiredCount, challengeNumber = 1) {
        return validateLevel3(code, requiredCount, challengeNumber);
    }

    // Parser terbatas: gerakan, isi_air, jumlah_semprot, semprot(), dan satu tingkat for.
    // Kode pemain diterjemahkan menjadi data aksi, tidak pernah dieksekusi sebagai Python.
    validateLoop(code, requiredCount, challengeNumber = 1) {
        const result = { syntaxValid: false, conceptValid: false, missionSuccess: false, message: '', actions: null };
        const fail = (message) => ({ ...result, message });
        const lines = code.replace(/\r\n?/g, '\n').split('\n')
            .map((line) => line.split('#')[0].trimEnd())
            .filter((line) => line.trim() !== '');
        const commands = [];
        const directions = { atas: 'north', bawah: 'south', kanan: 'east', kiri: 'west' };
        let jumlahSemprot;
        let loopSprays = 0;
        let variableLoopSprays = 0;
        let sprayCount = 0;

        if (!lines.length) return fail('Tulis perintah gerak atau semprot() terlebih dahulu.');
        if (lines.length > 120) return fail('Gunakan maksimal 120 baris perintah dalam satu Run.');

        for (let index = 0; index < lines.length; index += 1) {
            const line = lines[index];
            if (/^\s/.test(line)) return fail('Indentasi hanya digunakan untuk semprot() di dalam for.');
            const movement = line.match(/^(atas|bawah|kanan|kiri)\s*\(\s*(0|[1-9]\d*)\s*\)$/);
            const assignment = line.match(/^jumlah_semprot\s*=\s*(0|[1-9]\d*)$/);
            const waterAssignment = line.match(/^isi_air\s*=\s*(0|[1-9]\d*)$/);
            const loop = line.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+range\s*\(\s*(jumlah_semprot|0|[1-9]\d*)\s*\)\s*:$/);
            const loopWithoutColon = line.match(/^for\s+([a-zA-Z_]\w*)\s+in\s+range\s*\(\s*(jumlah_semprot|0|[1-9]\d*)\s*\)\s*$/);

            if (loopWithoutColon) {
                return fail('Tambahkan tanda : setelah range() untuk membuka blok perulangan.');
            } else if (movement) {
                const count = Number(movement[2]);
                if (!Number.isSafeInteger(count) || count < 1 || commands.length + count > 120) {
                    return fail('Jumlah langkah minimal 1, dengan maksimal 120 aksi dalam satu Run.');
                }
                commands.push(...Array.from({ length: count }, () => ({ type: 'move', direction: directions[movement[1]] })));
            } else if (assignment) {
                jumlahSemprot = Number(assignment[1]);
                if (!Number.isSafeInteger(jumlahSemprot) || jumlahSemprot > 120) {
                    return fail('jumlah_semprot harus berupa bilangan bulat dari 0 sampai 120.');
                }
            } else if (waterAssignment) {
                const capacity = 6;
                const amount = Number(waterAssignment[1]);
                if (!Number.isSafeInteger(amount) || amount > capacity) {
                    return fail(`Kapasitas pompa maksimal ${capacity} unit air.`);
                }
                commands.push({ type: 'setWater', amount });
            } else if (loop) {
                if (reservedLoopNames.has(loop[1])) {
                    return fail('Gunakan nama penghitung sederhana seperti i atau j.');
                }
                const usesVariable = loop[2] === 'jumlah_semprot';
                const count = usesVariable ? jumlahSemprot : Number(loop[2]);
                if (count === undefined) return fail('Isi jumlah_semprot sebelum menggunakannya di range().');
                if (count < 1) return fail('range() harus melakukan perulangan minimal 1 kali.');
                if (!Number.isSafeInteger(count) || count > 120) return fail('Gunakan maksimal 120 aksi dalam satu Run.');
                let bodyCount = 0;
                let indentation;
                while (index + 1 < lines.length && /^\s/.test(lines[index + 1])) {
                    const body = lines[++index];
                    const spaces = body.match(/^[ \t]+/)?.[0];
                    indentation ??= spaces;
                    if (!spaces || spaces !== indentation || !/^[ \t]+semprot\s*\(\s*\)$/.test(body)
                        || (spaces.includes(' ') && spaces.includes('\t'))) {
                        return fail('Blok for hanya berisi semprot() dengan indentasi yang sama.');
                    }
                    bodyCount += 1;
                    if (bodyCount > 1) {
                        return fail('Blok for cukup berisi satu semprot(). Nilai range() menentukan berapa kali aksi itu diulang.');
                    }
                }
                if (!bodyCount) return fail('Letakkan semprot() menjorok ke kanan di bawah for.');
                const total = count * bodyCount;
                if (commands.length + total > 120) return fail('Gunakan maksimal 120 aksi dalam satu Run.');
                commands.push(...Array.from({ length: total }, () => ({ type: 'spray' })));
                sprayCount += total;
                loopSprays += total;
                if (usesVariable) variableLoopSprays += total;
            } else if (/^semprot\s*\(\s*\)$/.test(line)) {
                commands.push({ type: 'spray' });
                sprayCount += 1;
            } else {
                return fail('Periksa ejaan perintah gerak, assignment variabel, semprot(), dan sintaks for/range.');
            }
            if (commands.length > 120) return fail('Gunakan maksimal 120 aksi dalam satu Run.');
        }

        result.syntaxValid = true;
        result.conceptValid = sprayCount === 0 || challengeNumber === 1
            || (challengeNumber === 2 ? loopSprays === sprayCount : variableLoopSprays === sprayCount);
        result.missionSuccess = result.conceptValid && sprayCount === requiredCount;
        result.actions = { commands, sprayCount };
        if (result.conceptValid) {
            result.message = 'Kode valid. Pemadam akan menjalankan gerakan dan semprotan sesuai urutan.';
        } else if (challengeNumber === 4) {
            result.message = 'Evaluasi meminta jumlah perulangan disimpan pada variabel jumlah_semprot, lalu dibaca oleh range().';
        } else if (challengeNumber === 2) {
            result.message = 'Gunakan for dan range() untuk mengulang semprot(), bukan menulisnya satu per satu.';
        } else {
            result.message = 'Simpan jumlah_semprot, lalu gunakan for i in range(jumlah_semprot):.';
        }
        return result;
    }

    validateVariable(code, requiredWater, challengeNumber = 1) {
        const result = {
            syntaxValid: false,
            conceptValid: false,
            missionSuccess: false,
            message: '',
            actions: null,
            exceededWaterTarget: false,
        };
        const lines = code.replace(/\r\n?/g, '\n').split('\n')
            .map((line) => line.split('#')[0].trimEnd())
            .filter((line) => line.trim() !== '');

        if (lines.length === 0) {
            result.message = 'Tulis perintah seperti atas(2), kanan(2), atau assignment variabel yang diminta.';
            return result;
        }

        if (lines.length > 120) {
            result.message = 'Terlalu banyak perintah. Gunakan maksimal 120 perintah dalam satu kali Run.';
            return result;
        }

        const movementDirections = {
            atas: 'north',
            bawah: 'south',
            kanan: 'east',
            kiri: 'west',
        };
        const commands = [];
        let hasWaterAssignment = false;
        let hasAddition = false;
        let hasPostAssignment = false;
        let hasPostInitialization = false;
        let hasPostAddition = false;
        let hasClearedWater = false;
        let water = 0;

        for (const line of lines) {
            if (/^\s/.test(line)) {
                result.message = 'Perintah Level 1 ditulis tanpa indentasi di awal baris.';
                return result;
            }
            if (commands.length >= 120) {
                result.message = 'Gunakan maksimal 120 aksi dalam satu kali Run.';
                return result;
            }
            const waterAssignment = line.match(/^isi_air[ \t]*=[ \t]*(0|[1-9][0-9]*)$/);
            const waterAddition = line.match(/^isi_air[ \t]*=[ \t]*isi_air[ \t]*\+[ \t]*(0|[1-9][0-9]*)$/);
            const compoundAddition = line.match(/^isi_air[ \t]*\+=[ \t]*(0|[1-9][0-9]*)$/);
            const movementMatch = line.match(/^(atas|bawah|kanan|kiri)[ \t]*\([ \t]*(0|[1-9][0-9]*)[ \t]*\)$/);

            if (waterAddition || compoundAddition) {
                const addedWater = Number((waterAddition || compoundAddition)[1]);
                if (challengeNumber === 2 && hasAddition) {
                    result.exceededWaterTarget = true;
                    result.message = 'Pos 1 cukup menambah air satu kali. Tangki sudah mencapai kapasitas 5 unit; tambahan lagi mengurangi nilai.';
                    return result;
                }
                if (challengeNumber === 2 && addedWater > 2) {
                    result.exceededWaterTarget = true;
                    result.message = 'Pos 1 hanya menambah 2 unit ke tangki berisi 3. Tangki maksimal 5 unit; tambahan berlebih mengurangi nilai.';
                    return result;
                }
                if (challengeNumber !== 2 || addedWater !== 2) {
                    result.message = 'Di Pos 1, tambahkan tepat 2 unit dengan isi_air += 2.';
                    return result;
                }
                hasAddition = true;
                commands.push({ type: 'addWater', amount: 2 });
                continue;
            }

            if (waterAssignment) {
                if (challengeNumber === 3 && Number(waterAssignment[1]) === 0
                    && (hasPostAssignment || hasPostAddition) && !hasClearedWater) {
                    hasClearedWater = true;
                    commands.push({ type: 'clearWater' });
                    continue;
                }
                if (challengeNumber >= 2) {
                    result.message = challengeNumber === 4
                        ? 'Pada evaluasi, gunakan perintah gerak menuju FINISH.'
                        : challengeNumber === 2
                            ? 'Gunakan isi_air += 2 agar nilai lama dibaca sebelum ditambah.'
                            : 'Di Pos 2, mulai dengan air_pos = 0, tambahkan isi_air, lalu kosongkan tangki dengan isi_air = 0.';
                    return result;
                }

                water = Number(waterAssignment[1]);

                if (water > requiredWater) {
                    result.exceededWaterTarget = true;
                    result.message = `Di pompa, ambil tepat ${requiredWater} unit air. Tangki maksimal 5 unit; mengambil lebih dari target mengurangi nilai.`;
                    return result;
                }
                if (!Number.isSafeInteger(water)) {
                    result.message = 'Jumlah air terlalu besar. Gunakan bilangan bulat yang lebih kecil.';
                    return result;
                }

                hasWaterAssignment = true;
                commands.push({ type: 'setWater', amount: water });
                continue;
            }

            if (/^air_pos[ \t]*=[ \t]*isi_air$/.test(line)) {
                if (challengeNumber !== 3) {
                    result.message = 'air_pos = isi_air baru digunakan pada Challenge 3.';
                    return result;
                }

                if (hasPostAssignment || hasPostInitialization || hasPostAddition || hasClearedWater) {
                    result.message = 'Di Pos 2, tulis air_pos = 0, air_pos += isi_air, lalu isi_air = 0.';
                    return result;
                }

                hasPostAssignment = true;
                commands.push({ type: 'transferWater' });
                continue;
            }

            if (/^air_pos[ \t]*=[ \t]*0$/.test(line)) {
                if (challengeNumber === 4) {
                    result.message = 'Air sudah diserahkan di Pos 2. Gunakan perintah gerak menuju FINISH.';
                    return result;
                }
                if (challengeNumber !== 3 || hasPostInitialization || hasPostAssignment || hasPostAddition || hasClearedWater) {
                    result.message = 'Inisialisasi air_pos = 0 sekali, sebelum air_pos += isi_air di Pos 2.';
                    return result;
                }
                hasPostInitialization = true;
                commands.push({ type: 'initializePostWater' });
                continue;
            }

            if (/^air_pos[ \t]*\+=[ \t]*isi_air$/.test(line)) {
                if (challengeNumber === 4) {
                    result.message = 'Air sudah diserahkan di Pos 2. Gunakan perintah gerak menuju FINISH.';
                    return result;
                }
                if (challengeNumber !== 3 || !hasPostInitialization || hasPostAddition || hasPostAssignment || hasClearedWater) {
                    result.message = 'Di Pos 2, tulis air_pos = 0 sebelum air_pos += isi_air, lalu isi_air = 0.';
                    return result;
                }
                hasPostAddition = true;
                commands.push({ type: 'addPostWater' });
                continue;
            }

            if (movementMatch) {
                const direction = movementDirections[movementMatch[1]];
                const stepCount = Number(movementMatch[2]);

                if (!Number.isSafeInteger(stepCount) || stepCount < 1) {
                    result.message = 'Jumlah langkah harus berupa bilangan bulat minimal 1.';
                    return result;
                }

                if (commands.length + stepCount > 120) {
                    result.message = 'Terlalu banyak gerakan. Gunakan maksimal 120 langkah dalam satu kali Run.';
                    return result;
                }

                commands.push(...Array.from(
                    { length: stepCount },
                    () => ({ type: 'move', direction }),
                ));
                continue;
            }

            result.message = challengeNumber === 4
                ? 'Pada evaluasi, gunakan perintah gerak untuk mencapai FINISH.'
                : challengeNumber === 3
                    ? 'Di Pos 2, tulis air_pos = 0, air_pos += isi_air, lalu isi_air = 0.'
                    : challengeNumber === 2
                        ? 'Gunakan perintah gerak, lalu isi_air += 2 di Pos 1.'
                        : 'Gunakan hanya perintah gerak dan isi_air = angka.';
            return result;
        }

        const hasPostTransfer = hasPostAssignment || hasPostAddition;
        if (challengeNumber === 3 && ((hasPostInitialization && !hasPostAddition) || hasPostTransfer !== hasClearedWater)) {
            result.message = 'Di Pos 2, jalankan tiga baris berurutan: air_pos = 0, air_pos += isi_air, lalu isi_air = 0.';
            return result;
        }

        result.syntaxValid = true;
        result.conceptValid = true;
        result.missionSuccess = challengeNumber === 4 ? commands.length > 0 : challengeNumber === 3
            ? hasPostTransfer && hasClearedWater
            : challengeNumber === 2 ? hasAddition : hasWaterAssignment && water === requiredWater;
        result.actions = { water, commands };

        if (challengeNumber === 4) {
            result.message = 'Kode valid. Ikuti jalan sampai petak FINISH.';
        } else if (challengeNumber === 3) {
            result.message = hasPostAssignment
                ? 'Kode valid. Nilai isi_air disalin ke air_pos, lalu isi_air dikosongkan.'
                : hasPostAddition
                    ? 'Kode valid. Nilai isi_air ditambahkan ke air_pos yang semula 0, lalu isi_air dikosongkan.'
                    : 'Kode valid. Bergeraklah ke Pos 2, lalu serahkan isi_air dan kosongkan tangki.';
        } else if (challengeNumber === 2) {
            result.message = hasAddition
                ? 'Kode valid. Tambahkan 2 unit ke nilai isi_air yang sudah tersimpan.'
                : 'Kode valid. Di Pos 1, tulis isi_air += 2.';
        } else if (!hasWaterAssignment) {
            result.message = 'Kode valid. Pemadam menjalankan urutan gerakanmu.';
        } else if (result.missionSuccess) {
            result.message = `Kode valid. Nilai isi_air akan diubah menjadi ${requiredWater}.`;
        } else {
            result.message = `Isi variabel isi_air dengan tepat ${requiredWater} unit.`;
        }

        return result;
    }
}
