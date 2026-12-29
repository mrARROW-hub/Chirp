const synth = new Tone.Synth({

    oscillator: {
        type: "sine"
    },
    envelope: {
        attack: 0.01,
        decay: 0.01,
        sustain: 1,
        release: 0.01
    }
}).toDestination();

synth.volume.value = 0;

async function startAudio() {
    await Tone.start();
}

function playBit(bit) {
    const frequency = bit === 0 ? 600:1000;

    console.log("TRANSMITTING", frequency, "Hz");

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

    console.log("audio context:", Tone.context.state);
    console.log("audio destination:", Tone.getDestination().volume.value);
    console.log("synth frequency:", synth.frequency.value);
    console.log("synth volume:", synth.volume.value);

    synth.triggerAttackRelease(1000, 2)
}

async function startReceiver() {
    const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
            echoCancellation: false,
            noiseSuppression: false,
            autoGainControl: false
        }
    });

    console.log("Microphone connected!");


    const audioContext = new AudioContext();
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();

    source.connect(analyser);

    analyser.fftSize = 2048;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Float32Array(bufferLength);

    let lastBit = null;

    function detectFrequency() {
        analyser.getFloatFrequencyData(dataArray);

        const bin600 = Math.round(600 * analyser.fftSize / audioContext.sampleRate);
        const bin1000 = Math.round(1000 * analyser.fftSize / audioContext.sampleRate);

        console.log("600 Hz energy:", dataArray[bin600],
            "1000 Hz energy:", dataArray[bin1000]
        );

        const energy600 = dataArray[bin600];
        const energy1000 = dataArray[bin1000];

        console.log("600:", energy600, "| 1000:", energy1000);

        let detectedBit = null;

        if(energy600 > -60 && energy600 > energy1000) {
            detectedBit = 0
        }
        else if(energy1000 > -60 && energy1000 > energy600) {
            detectedBit = 1
        }

        if(detectedBit !== null && detectedBit !== lastBit) {
            console.log("DETECTED BIT:", detectedBit);

            lastBit = detectedBit;
        }

        if(detectedBit === null) {
            lastBit = null
        }

        console.log("CURRENT BIT:", detectedBit);

        console.log("audio level", Math.max(...dataArray));

        let maxIndex = 0;
        let maxVolume = -Infinity;

        for(let i = 0; i < bufferLength; i++) {
        if(dataArray[i] > maxVolume) {
            maxVolume = dataArray[i];
            maxIndex = i;
            }
        }

        const frequency = maxIndex * audioContext.sampleRate / analyser.fftSize;

        if(maxVolume < -60) {
            console.log("No Sound Detected");
            requestAnimationFrame(detectFrequency);
            return;
        }

        console.log("frequency", Math.round(frequency), "Hz");
        requestAnimationFrame(detectFrequency);
    }

    detectFrequency();

}