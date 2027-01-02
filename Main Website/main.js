let receivedBinary = "";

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

function playBit(bit) {
    const frequency = bit === 0 ? 600:1000;

    console.log("TRANSMITTING", frequency, "Hz");

    synth.triggerAttackRelease(frequency, "0.08");
}

function playPreamble() {
    synth.triggerAttackRelease(1400, "1.5");
}

function playBinary(binary) {
    let index = 0;
    function nextBit() {
        if (index >= binary.length) return;

        playBit(Number(binary[index]));

        index++;

        setTimeout( nextBit, 600);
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

    console.log("PREAMBLE: TRANSMISSION STARTING..........")

    playPreamble();

    setTimeout(() => {
        playBinary(binary)
    }, 1600);
}

async function transmitTest() {
    await Tone.start();

    transmitText("Fjording It!!");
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
    console.log("Initital Audio State:", audioContext.state);
    const source = audioContext.createMediaStreamSource(stream);
    const analyser = audioContext.createAnalyser();

    source.connect(analyser);

    analyser.fftSize = 2048;

    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Float32Array(bufferLength);

    let bitDetected = false;

    let stableFrames = 0;

    let candidateBit = null;

    let preambleDetected = false;

    let recieving = false;

    let silenceTimer;

    function detectFrequency() {
        analyser.getFloatFrequencyData(dataArray);
        if(audioContext.state !== "running") {
            console.log("AUDIO CONTEXT:", audioContext.state);
        }

        const bin600 = Math.round(600 * analyser.fftSize / audioContext.sampleRate);
        const bin1000 = Math.round(1000 * analyser.fftSize / audioContext.sampleRate);
        const bin1400 = Math.round(1400 * analyser.fftSize / audioContext.sampleRate);

        const energy600 = dataArray[bin600];
        const energy1000 = dataArray[bin1000];
        const energy1400 = dataArray[bin1400];

        if(Math.random() < 0.02) {
            console.log("energy600:", energy600,
                "energy1000:", energy1000,
                "energy1400:", energy1400
            )
        }



        let detectedBit = null;

        if(energy600 > -60 && energy600 > energy1000) {
            detectedBit = 0
        }
        else if(energy1000 > -60 && energy1000 > energy600) {
            detectedBit = 1
        }
        if(energy1400 > -60 && !preambleDetected) {
            console.log("PREAMBLE DETECTED");
            preambleDetected = true;
            recieving = true;
            receivedBinary = "";
        }
        if(energy1400 <= -60) {
            preambleDetected = false;
        }


        if(detectedBit !== null && recieving) {

            if(detectedBit === candidateBit) {
                stableFrames++;
            }
            else {
                candidateBit = detectedBit;
                stableFrames = 1;
            }
            if(stableFrames >= 5 && !bitDetected) {
                console.log("BIT:", detectedBit);

                receivedBinary += detectedBit;

                console.log("RECIEVED BIT:", detectedBit);

                bitDetected = true;
            }
            
            
        }

        if(detectedBit === null) {
            bitDetected = false
            stableFrames = 0;
            candidateBit = null;
        }

        if(detectedBit !== null) {
            clearTimeout(silenceTimer);
            silenceTimer = null;
        } else if (recieving && receivedBinary.length > 0 && silenceTimer === null) {
            silenceTimer = setTimeout(() => {
                console.log("TRANSMISSION COMPLETE!!");
                showReceivedBinary();
                recieving = false;
                silenceTimer = null;
            }, 5000);
        }


        requestAnimationFrame(detectFrequency);


    }

    detectFrequency();

}

function showReceivedBinary() {
    console.log("Complete Binary:", receivedBinary);

    const originalText = binaryToText(receivedBinary);

    console.log("RECIEVED MESSEGE:", originalText);
}

function binaryToText(binary) {

    if (binary.length % 8 !== 0) {
        console.log("LOL INCOMPLETE BYTES RECIEVED");
        return null;
    }
    let text = "";

    for(let i = 0; i < binary.length; i += 8) {
        const byte = binary.slice(i, i + 8);

        const character = String.fromCharCode(
            parseInt(byte, 2)
        );
        text += character;
    }
    return text;
}