const synth = new Tone.FMSynth({

    oscillator: {
        type: "sine"
    },
    envelope: {
        attack: 0.02,
        decay: 0.08,
        sustain: 0.15,
        release: 0.08
    }
}).toDestination();

synth.volume.value = -12;

async function startAudio() {
    await Tone.start();
}

function playBit(bit) {
    const frequency = bit === 0 ? 500:800;

    synth.triggerAttackRelease(frequency, "0.08");
}

function playBinary(binary) {
    let index = 0;
    function nextBit() {
        if (index >= binary.length) return;

        playBit(Number(binary[index]));

        index++;

        setTimeout( nextBit, 300);
    }

    nextBit();
}

function textToBinary(text) {
    return text
        .split("")
        .map(character => {
            return character.charCodeAt(0)
                .toString(2)
                .padStart(8, "0");
        })
        .join("");
}

function transmitText(text) {
    const binary = textToBinary(text);

    console.log("Original Text:", text);
    console.log("Encoded Binary:", binary);

    playBinary(binary);
}

async function transmitTest() {
    await Tone.start();

    transmitText("Chirp");
}