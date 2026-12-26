const streams = [
    document.querySelector("#stream-one"),
    document.querySelector("#stream-two")
];

const speed = 0.2;
let offset = 0;

function animateChirp() {
    offset += speed;

    if (offset >= 100) {
        offset = 0;
    }

    streams[0].parentElement.setAttribute(
        "startOffset",
        `${offset}%`
    );

    streams[1].parentElement.setAttribute(
        "startOffset",
        `${(offset + 50) % 100}%`
    );

    requestAnimationFrame(animateChirp);
}

animateChirp();