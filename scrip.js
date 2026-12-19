const logo = document.querySelector('header img');

let canvas = null;
let animation = null;
let isAnimating = false;

logo.addEventListener('click', async () => {
    if (isAnimating) return;

    isAnimating = true;

    try {
        await logo.decode();

        const rect = logo.getBoundingClientRect();

        const width = logo.naturalWidth;
        const height = logo.naturalHeight;

        const source = document.createElement('canvas');
        source.width = width;
        source.height = height;

        const ctx = source.getContext('2d');
        ctx.drawImage(logo, 0, 0, width, height);

        canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;

        canvas.style.cssText = `
            position: fixed;
            left: ${rect.left}px;
            top: ${rect.top}px;
            width: ${rect.width}px;
            height: ${rect.height}px;
            pointer-events: none;
            z-index: 9999;
        `;

        document.body.appendChild(canvas);

        const c = canvas.getContext('2d');

        const size = 5;
        const particles = [];

        for (let y = 0; y < height; y += size) {
            for (let x = 0; x < width; x += size) {

                const imageData = ctx.getImageData(
                    x,
                    y,
                    Math.min(size, width - x),
                    Math.min(size, height - y)
                );

                let visible = false;

                for (let i = 3; i < imageData.data.length; i += 4) {
                    if (imageData.data[i] > 20) {
                        visible = true;
                        break;
                    }
                }

                if (!visible) continue;

                particles.push({
                    x,
                    y,
                    dx: (Math.random() - 0.5) * 300,
                    dy: Math.random() * 160 + 50,
                    rotation: (Math.random() - 0.5) * 6
                });
            }
        }

        logo.style.opacity = '0';

        const start = performance.now();
        const duration = 2200;

        function destroy(time) {
            const progress = Math.min(
                (time - start) / duration,
                1
            );

            const smooth = progress * progress * (3 - 2 * progress);

            c.clearRect(0, 0, width, height);

            particles.forEach(p => {
                const x = p.x + p.dx * smooth;
                const y = p.y + p.dy * smooth + 120 * smooth * smooth;

                c.save();

                c.globalAlpha = 1 - smooth;

                c.translate(
                    x + size / 2,
                    y + size / 2
                );

                c.rotate(p.rotation * smooth);

                c.drawImage(
                    source,
                    p.x,
                    p.y,
                    size,
                    size,
                    -size / 2,
                    -size / 2,
                    size,
                    size
                );

                c.restore();
            });

            if (progress < 1) {
                animation = requestAnimationFrame(destroy);
            } else {
                canvas.remove();
                canvas = null;

                logo.style.opacity = '1';
                isAnimating = false;
            }
        }

        animation = requestAnimationFrame(destroy);

    } catch (error) {
        console.error('Помилка анімації:', error);
        logo.style.opacity = '1';
        isAnimating = false;
    }
});

const theme = document.getElementById("theme");

theme.addEventListener("click", () => {
    document.body.classList.toggle("dark");
});


document.addEventListener("DOMContentLoaded", async () => {
    const bulb = document.querySelector('.sec1-div img[alt="lampa"]');
    const girl = document.querySelector('.dive1-img img');

    if (!bulb || !girl) return;

    await Promise.all([bulb, girl].map(img =>
        img.decode ? img.decode().catch(() => {}) : Promise.resolve()
    ));

    const HEAD_X = 0.52;
    const HEAD_Y = 0.16;
    const TILT_ANGLE = -45;
    const CROWN_OFFSET = 15;

    const crownSVG = `
        <svg viewBox="0 0 120 80">
            <defs>
                <linearGradient id="goldCrown" x1="0" y1="0" x2="0.8" y2="1">
                    <stop offset="0%" stop-color="#FFF4B5"/>
                    <stop offset="45%" stop-color="#FFD75E"/>
                    <stop offset="100%" stop-color="#E8A928"/>
                </linearGradient>
            </defs>
            <path d="M17 59 L9 22 L39 43 L60 8 L81 43 L111 22 L103 59 Z"
                fill="url(#goldCrown)"
                stroke="#D99C20"
                stroke-width="3"
                stroke-linejoin="round"/>
            <path d="M17 59 H103 L96 72 H24 Z"
                fill="#F5BD35"
                stroke="#D99C20"
                stroke-width="3"/>
            <circle cx="9" cy="19" r="5" fill="#FFF8CD"/>
            <circle cx="60" cy="7" r="5" fill="#FFF8CD"/>
            <circle cx="111" cy="19" r="5" fill="#FFF8CD"/>
            <circle cx="42" cy="51" r="3" fill="#FFFFFF"/>
            <circle cx="78" cy="51" r="3" fill="#FFFFFF"/>
        </svg>
    `;

    const style = document.createElement("style");

    style.textContent = `
        .bulb-walker {
            position: fixed;
            z-index: 99999;
            pointer-events: none;
            will-change: transform;
            transform-origin: center bottom;
        }

        .bulb-image-wrap {
            position: absolute;
            z-index: 1;
            transform-origin: center center;
            will-change: translate;
        }

        .bulb-body {
            display: block;
            width: 100%;
            height: 100%;
            object-fit: contain;
            max-width: none;
            transform-origin: center center;
            filter: brightness(1.25)
                drop-shadow(0 0 9px #FFE18A)
                drop-shadow(0 0 20px #FFCF40);
        }

        .bulb-walker.is-walking .bulb-image-wrap {
            animation: bulbBodyBob .48s ease-in-out infinite alternate;
        }

        .bulb-walker svg {
            position: absolute;
            inset: 0;
            z-index: 4;
            width: 100%;
            height: 100%;
            overflow: visible;
            pointer-events: none;
        }

        .bulb-walker .limb {
            fill: none;
            stroke: #263238;
            stroke-width: 4.5;
            stroke-linecap: round;
            stroke-linejoin: round;
            transform-box: view-box;
        }

        .bulb-walker .hand {
            fill: #263238;
            stroke: #263238;
            stroke-width: 1.5;
        }

        .bulb-walker .shoe {
            fill: #263238;
            stroke: none;
        }

        .bulb-walker .bw-arm-left {
            transform-origin: 30% 35%;
        }

        .bulb-walker .bw-arm-right {
            transform-origin: 70% 35%;
        }

        .bulb-walker .bw-leg-left {
            transform-origin: 42% 70%;
        }

        .bulb-walker .bw-leg-right {
            transform-origin: 58% 70%;
        }

        .bulb-walker.is-walking .bw-leg-left {
            animation: bulbLegLeft .46s ease-in-out infinite alternate;
        }

        .bulb-walker.is-walking .bw-leg-right {
            animation: bulbLegRight .46s ease-in-out infinite alternate;
        }

        .bulb-walker.is-walking .bw-arm-left {
            animation: bulbArmLeft .46s ease-in-out infinite alternate;
        }

        .bulb-walker.is-walking .bw-arm-right {
            animation: bulbArmRight .46s ease-in-out infinite alternate;
        }

        .bulb-walker.is-carrying .bw-arm-left {
            animation: bulbHoldLeft 1.1s ease-in-out infinite alternate;
        }

        .bulb-walker.is-carrying .bw-arm-right {
            animation: bulbHoldRight 1.1s ease-in-out infinite alternate;
        }

        .bulb-crown-carry {
            position: absolute;
            z-index: 3;
            pointer-events: none;
            transform-origin: center bottom;
            filter: drop-shadow(0 0 8px rgba(255,215,90,.65));
        }

        .bulb-crown-carry svg,
        .bulb-crown-permanent svg {
            display: block;
            width: 100%;
            height: 100%;
        }

        .bulb-crown-permanent {
            position: fixed;
            z-index: 99998;
            pointer-events: none;
            filter: drop-shadow(0 0 9px #FFDF70);
            animation: crownGlow 2.8s ease-in-out infinite alternate;
            transform-origin: center;
        }

        @keyframes bulbLegLeft {
            from { transform: rotate(-25deg); }
            to { transform: rotate(25deg); }
        }

        @keyframes bulbLegRight {
            from { transform: rotate(25deg); }
            to { transform: rotate(-25deg); }
        }

        @keyframes bulbArmLeft {
            from { transform: rotate(-8deg); }
            to { transform: rotate(8deg); }
        }

        @keyframes bulbArmRight {
            from { transform: rotate(8deg); }
            to { transform: rotate(-8deg); }
        }

        @keyframes bulbHoldLeft {
            from { transform: rotate(-2deg); }
            to { transform: rotate(2deg); }
        }

        @keyframes bulbHoldRight {
            from { transform: rotate(2deg); }
            to { transform: rotate(-2deg); }
        }

        @keyframes bulbBodyBob {
            from { translate: 0 0; }
            to { translate: 0 -3px; }
        }

        @keyframes crownGlow {
            from { filter: drop-shadow(0 0 7px #FFDF70); }
            to { filter: drop-shadow(0 0 17px #FFBD35); }
        }
    `;

    document.head.appendChild(style);

    let busy = false;
    let completed = false;
    let permanentCrown = null;
    let crownWidth = 0;
    let crownHeight = 0;

    function updateCrownPosition() {
        if (!permanentCrown || !girl.isConnected) return;

        const rect = girl.getBoundingClientRect();

        permanentCrown.style.left =
            `${rect.left + rect.width * HEAD_X - crownWidth / 2}px`;

        permanentCrown.style.top =
            `${rect.top + rect.height * HEAD_Y - crownHeight * 0.78 + CROWN_OFFSET}px`;
    }

    window.addEventListener("resize", updateCrownPosition);

    window.addEventListener("scroll", updateCrownPosition, {
        passive: true
    });

    function createPathFrames(dx, dy, reverse = false) {
        const frames = [];
        const count = 80;

        for (let i = 0; i <= count; i++) {
            const t = i / count;
            const p = reverse ? 1 - t : t;

            const eased = p * p * (3 - 2 * p);

            const x = dx * eased;
            const y = dy * eased - Math.sin(p * Math.PI) * 22;
            const bounce = Math.sin(p * Math.PI * 12) * 1.1;

            frames.push({
                offset: t,
                transform: `translate3d(${x}px,${y + bounce}px,0)${reverse ? " scaleX(-1)" : ""}`
            });
        }

        return frames;
    }

    async function animateBulb() {
        if (busy || completed) return;

        busy = true;

        let actor = null;
        const oldVisibility = bulb.style.visibility;

        try {
            const start = bulb.getBoundingClientRect();
            const girlRect = girl.getBoundingClientRect();

            if (!start.width || !start.height || !girlRect.width) return;

            const actorWidth = start.width * 1.45;
            const actorHeight = start.height * 1.55;
            const bodyLeft = (actorWidth - start.width) / 2;

            crownWidth = actorWidth * 0.4;
            crownHeight = crownWidth * 0.66;

            const crownLeft = (actorWidth - crownWidth) / 2;
            const crownTop = -crownHeight * 0.12;

            const headX = girlRect.left + girlRect.width * HEAD_X;
            const headY = girlRect.top + girlRect.height * HEAD_Y;

            const targetTop = headY - actorHeight * 0.55;
            const targetLeft = headX - actorWidth / 2;

            const dx = targetLeft - (start.left - bodyLeft);
            const dy = targetTop - start.top;

            const placeTop = headY - crownHeight * 0.78 + CROWN_OFFSET;
            const crownDrop = placeTop - (targetTop + crownTop);

            actor = document.createElement("div");
            actor.className = "bulb-walker";
            actor.style.left = `${start.left - bodyLeft}px`;
            actor.style.top = `${start.top}px`;
            actor.style.width = `${actorWidth}px`;
            actor.style.height = `${actorHeight}px`;

            const imageWrap = document.createElement("div");
            imageWrap.className = "bulb-image-wrap";
            imageWrap.style.left = `${bodyLeft}px`;
            imageWrap.style.top = "0";
            imageWrap.style.width = `${start.width}px`;
            imageWrap.style.height = `${start.height}px`;

            const image = bulb.cloneNode(true);
            image.removeAttribute("id");
            image.removeAttribute("class");
            image.alt = "";
            image.draggable = false;
            image.className = "bulb-body";
            image.style.transform = "rotate(0deg)";

            imageWrap.appendChild(image);
            actor.appendChild(imageWrap);

            const carry = document.createElement("div");
            carry.className = "bulb-crown-carry";
            carry.style.width = `${crownWidth}px`;
            carry.style.height = `${crownHeight}px`;
            carry.style.left = `${crownLeft}px`;
            carry.style.top = `${crownTop}px`;
            carry.innerHTML = crownSVG;

            actor.appendChild(carry);

            actor.insertAdjacentHTML("beforeend", `
                <svg viewBox="0 0 120 160" preserveAspectRatio="none">
                    <g class="limb bw-arm-left">
                        <path d="M34 57 C28 46 34 34 45 27"/>
                        <path d="M45 27 Q48 22 50 26"/>
                        <circle class="hand" cx="46" cy="27" r="4"/>
                    </g>

                    <g class="limb bw-arm-right">
                        <path d="M86 57 C92 46 86 34 75 27"/>
                        <path d="M75 27 Q72 22 70 26"/>
                        <circle class="hand" cx="74" cy="27" r="4"/>
                    </g>

                    <g class="limb bw-leg-left">
                        <path d="M51 108 C45 118 40 127 34 137 C31 141 27 142 23 140"/>
                        <path class="shoe" d="M24 136 Q15 135 14 140 Q15 145 26 144 L33 141 Q33 138 24 136Z"/>
                    </g>

                    <g class="limb bw-leg-right">
                        <path d="M69 108 C75 118 80 127 86 137 C89 141 93 142 97 140"/>
                        <path class="shoe" d="M96 136 Q105 135 106 140 Q105 145 94 144 L87 141 Q87 138 96 136Z"/>
                    </g>
                </svg>
            `);

            document.body.appendChild(actor);
            bulb.style.visibility = "hidden";

            actor.classList.add("is-lit", "is-carrying");

            const turn = image.animate([
                { transform: "rotate(0deg)" },
                { transform: `rotate(${TILT_ANGLE}deg)` }
            ], {
                duration: 850,
                easing: "cubic-bezier(.22,.61,.36,1)",
                fill: "forwards"
            });

            await turn.finished;

            image.style.transform = `rotate(${TILT_ANGLE}deg)`;
            turn.cancel();

            actor.classList.add("is-walking");

            const go = actor.animate(createPathFrames(dx, dy), {
                duration: 4700,
                easing: "linear",
                fill: "forwards"
            });

            await go.finished;

            actor.style.transform = `translate3d(${dx}px,${dy}px,0)`;
            go.cancel();

            actor.classList.remove("is-walking");
            actor.classList.add("is-placing");

            const leftArm = actor.querySelector(".bw-arm-left");
            const rightArm = actor.querySelector(".bw-arm-right");

            const carryMove = carry.animate([
                {
                    transform: "translate3d(0,0,0) rotate(0deg) scale(1)"
                },
                {
                    transform: `translate3d(0,${crownDrop * 0.48}px,0) rotate(-6deg) scale(1.06)`,
                    offset: 0.48
                },
                {
                    transform: `translate3d(0,${crownDrop * 1.04}px,0) rotate(2deg) scale(1.02)`,
                    offset: 0.86
                },
                {
                    transform: `translate3d(0,${crownDrop}px,0) rotate(0deg) scale(1)`
                }
            ], {
                duration: 1650,
                easing: "cubic-bezier(.34,1.2,.64,1)",
                fill: "forwards"
            });

            const leftArmMove = leftArm.animate([
                { transform: "rotate(0deg)" },
                { transform: "rotate(12deg)", offset: 0.55 },
                { transform: "rotate(24deg)" }
            ], {
                duration: 1550,
                easing: "cubic-bezier(.22,.61,.36,1)",
                fill: "forwards"
            });

            const rightArmMove = rightArm.animate([
                { transform: "rotate(0deg)" },
                { transform: "rotate(-12deg)", offset: 0.55 },
                { transform: "rotate(-24deg)" }
            ], {
                duration: 1550,
                easing: "cubic-bezier(.22,.61,.36,1)",
                fill: "forwards"
            });

            await Promise.all([
                carryMove.finished,
                leftArmMove.finished,
                rightArmMove.finished
            ]);

            const placedRect = carry.getBoundingClientRect();

            permanentCrown = document.createElement("div");
            permanentCrown.className = "bulb-crown-permanent";
            permanentCrown.style.width = `${crownWidth}px`;
            permanentCrown.style.height = `${crownHeight}px`;
            permanentCrown.style.left = `${placedRect.left}px`;
            permanentCrown.style.top = `${placedRect.top}px`;
            permanentCrown.style.opacity = "0";
            permanentCrown.innerHTML = crownSVG;

            document.body.appendChild(permanentCrown);

            permanentCrown.animate([
                { opacity: 0, transform: "scale(.92)" },
                { opacity: 1, transform: "scale(1)" }
            ], {
                duration: 500,
                easing: "cubic-bezier(.22,.61,.36,1)",
                fill: "forwards"
            });

            carry.remove();

            carryMove.cancel();
            leftArmMove.cancel();
            rightArmMove.cancel();

            leftArm.style.transform = "rotate(24deg)";
            rightArm.style.transform = "rotate(-24deg)";

            const releaseLeft = leftArm.animate([
                { transform: "rotate(24deg)" },
                { transform: "rotate(55deg)" },
                { transform: "rotate(0deg)" }
            ], {
                duration: 650,
                easing: "cubic-bezier(.22,.61,.36,1)",
                fill: "forwards"
            });

            const releaseRight = rightArm.animate([
                { transform: "rotate(-24deg)" },
                { transform: "rotate(-55deg)" },
                { transform: "rotate(0deg)" }
            ], {
                duration: 650,
                easing: "cubic-bezier(.22,.61,.36,1)",
                fill: "forwards"
            });

            await Promise.all([
                releaseLeft.finished,
                releaseRight.finished
            ]);

            leftArm.style.transform = "none";
            rightArm.style.transform = "none";

            releaseLeft.cancel();
            releaseRight.cancel();

            actor.classList.remove("is-placing");
            actor.classList.add("is-walking");

            const turnBack = actor.animate([
                {
                    transform: `translate3d(${dx}px,${dy}px,0) scaleX(1)`
                },
                {
                    transform: `translate3d(${dx}px,${dy}px,0) scaleX(-1)`
                }
            ], {
                duration: 650,
                easing: "cubic-bezier(.22,.61,.36,1)",
                fill: "forwards"
            });

            await turnBack.finished;

            actor.style.transform = `translate3d(${dx}px,${dy}px,0) scaleX(-1)`;
            turnBack.cancel();

            const back = actor.animate(createPathFrames(dx, dy, true), {
                duration: 4700,
                easing: "linear",
                fill: "forwards"
            });

            await back.finished;

            actor.style.transform = "translate3d(0,0,0) scaleX(-1)";
            back.cancel();

            actor.classList.remove("is-walking");

            const returnPosition = image.animate([
                { transform: `rotate(${TILT_ANGLE}deg)` },
                { transform: "rotate(0deg)" }
            ], {
                duration: 850,
                easing: "cubic-bezier(.22,.61,.36,1)",
                fill: "forwards"
            });

            await returnPosition.finished;

            image.style.transform = "rotate(0deg)";
            returnPosition.cancel();

            actor.remove();

            updateCrownPosition();
            completed = true;
        } finally {
            if (actor) actor.remove();
            bulb.style.visibility = oldVisibility;
            busy = false;
        }
    }

    bulb.style.cursor = "pointer";
    bulb.addEventListener("pointerenter", animateBulb);
});

(() => {
    const logo = document.querySelector('footer img');

    let canvas = null;
    let animation = null;
    let isAnimating = false;

    if (!logo) return;

    logo.addEventListener('click', async () => {
        if (isAnimating) return;

        isAnimating = true;

        try {
            await logo.decode();

            const rect = logo.getBoundingClientRect();
            const width = logo.naturalWidth;
            const height = logo.naturalHeight;

            const source = document.createElement('canvas');
            source.width = width;
            source.height = height;

            const ctx = source.getContext('2d');
            ctx.drawImage(logo, 0, 0, width, height);

            canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;

            canvas.style.cssText = `
                position: fixed;
                left: ${rect.left}px;
                top: ${rect.top}px;
                width: ${rect.width}px;
                height: ${rect.height}px;
                pointer-events: none;
                z-index: 9999;
            `;

            document.body.appendChild(canvas);

            const c = canvas.getContext('2d');
            const size = 5;
            const particles = [];

            for (let y = 0; y < height; y += size) {
                for (let x = 0; x < width; x += size) {

                    const imageData = ctx.getImageData(
                        x, y,
                        Math.min(size, width - x),
                        Math.min(size, height - y)
                    );

                    let visible = false;

                    for (let i = 3; i < imageData.data.length; i += 4) {
                        if (imageData.data[i] > 20) {
                            visible = true;
                            break;
                        }
                    }

                    if (!visible) continue;

                    particles.push({
                        x,
                        y,
                        dx: (Math.random() - 0.5) * 300,
                        dy: Math.random() * 160 + 50,
                        rotation: (Math.random() - 0.5) * 6
                    });
                }
            }

            logo.style.opacity = '0';

            const start = performance.now();
            const duration = 2200;

            function destroy(time) {
                const progress = Math.min(
                    (time - start) / duration,
                    1
                );

                const smooth = progress * progress * (3 - 2 * progress);

                c.clearRect(0, 0, width, height);

                particles.forEach(p => {
                    const x = p.x + p.dx * smooth;
                    const y = p.y + p.dy * smooth + 120 * smooth * smooth;

                    c.save();
                    c.globalAlpha = 1 - smooth;

                    c.translate(
                        x + size / 2,
                        y + size / 2
                    );

                    c.rotate(p.rotation * smooth);

                    c.drawImage(
                        source,
                        p.x, p.y,
                        size, size,
                        -size / 2,
                        -size / 2,
                        size, size
                    );

                    c.restore();
                });

                if (progress < 1) {
                    animation = requestAnimationFrame(destroy);
                } else {
                    canvas.remove();
                    canvas = null;
                    logo.style.opacity = '1';
                    isAnimating = false;
                }
            }

            animation = requestAnimationFrame(destroy);

        } catch (error) {
            console.error('Помилка анімації:', error);
            logo.style.opacity = '1';
            isAnimating = false;
        }
    });
})();