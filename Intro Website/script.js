const textPath = document.querySelector("#flow-text");

const phrase = "011 01"
const speed = 1.5;

let offset = 0;
let loopWidth = 0;

function setupFlow() {

    const measure = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "text");

    measure.setAttribute("class", "flow-text");

        measure.textContent = phrase;
        measure.setAttribute("font-size", "17");
        measure.setAttribute("font-family", "Arial");
        measure.setAttribute("letter-spacing", "2");

        document.querySelector("svg").appendChild(measure);

        loopWidth = measure.getComputedTextLength();
        measure.remove();

        const path = document.querySelector("#chirp-path");

        const pathLength = path.getTotalLength();

    const repetitions = Math.ceil( pathLength / loopWidth) + 4;

    textPath.textContent = phrase.repeat(repetitions);

    console.log("width:", loopWidth);
    console.log("length", pathLength);
    console.log("repetitions", repetitions);

    animate();
}

function animate() {
    offset += speed;

    if(offset >= loopWidth) {
        offset -= loopWidth;
    };

    textPath.setAttribute("startOffset", `${offset - 50}px`);

    requestAnimationFrame(animate);
}

document.fonts.ready.then(setupFlow);