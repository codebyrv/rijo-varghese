/* =========================
   MOBILE MENU
========================= */

const menuBtn =
document.getElementById("menuBtn");

const mobileMenu =
document.getElementById("mobileMenu");

menuBtn.addEventListener("click", () => {

    mobileMenu.classList.toggle("open");

});


mobileMenu
.querySelectorAll("a")
.forEach(link => {

    link.addEventListener("click", () => {

        mobileMenu.classList.remove("open");

    });

});



/* =========================
   SCROLL PROGRESS
========================= */

const progress =
document.getElementById("progress");

let scrollFrame = 0;

function updateScrollMotion() {
    scrollFrame = 0;
    const max =
        document.documentElement.scrollHeight -
        window.innerHeight;

    const value =
        max > 0 ? window.scrollY / max : 0;

    progress.style.transform =
        `scaleX(${value})`;

    const y = window.scrollY;
    const blobs =
        document.querySelectorAll(".blob");

    blobs.forEach((blob, index) => {
        blob.style.setProperty(
            "--blob-x",
            `${Math.sin(y * .002 + index) * 14}px`
        );
        blob.style.setProperty(
            "--blob-y",
            `${y * (index ? -.035 : .02)}px`
        );
    });
}

window.addEventListener("scroll", () => {
    if (!scrollFrame) {
        scrollFrame =
            window.requestAnimationFrame(updateScrollMotion);
    }
}, { passive: true });

updateScrollMotion();



/* =========================
   REVEAL ANIMATION
========================= */

const revealObserver =
new IntersectionObserver(
(entries, observer) => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            entry.target.classList.add("show");

            observer.unobserve(entry.target);

        }

    });

},
{
    threshold: .12
});


document
.querySelectorAll(".reveal")
.forEach((element, index) => {
    element.style.setProperty("--reveal-delay", `${Math.min(index * .04, .16)}s`);
    revealObserver.observe(element);
});

document
.querySelectorAll(".project-grid .project")
.forEach((card, index) => {

    card.style.transitionDelay =
        `${Math.min(index * 0.1, 0.3)}s`;

});


/* =========================
   SPLIT TEXT REVEALS
========================= */

if (window.gsap && window.ScrollTrigger && window.SplitText) {
    gsap.registerPlugin(ScrollTrigger, SplitText);

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const revealGroups = [
            {
                selector: "#heroTitle, .section-head h2, .contact h2",
                duration: 0.85,
                stagger: 0.045,
                start: "top 88%"
            },
            {
                selector: ".job h3, .project h3, .project-category-head h3, .skill-card h3",
                duration: 0.68,
                stagger: 0.028,
                start: "top 90%"
            },
            {
                selector: ".hero-copy, .section-intro, .about-text p, .big-quote, .job p, .project > p, .contact .container > p",
                duration: 0.72,
                stagger: 0.014,
                start: "top 92%"
            },
            {
                selector: ".kicker, .eyebrow, .job-date, .job-company, .project-no",
                duration: 0.48,
                stagger: 0.022,
                start: "top 94%"
            }
        ];

        const splitTexts = [];
        const revealContext = gsap.context(() => {
            revealGroups.forEach(group => {
                document.querySelectorAll(group.selector).forEach(element => {
                    const split = SplitText.create(element, {
                        type: "words",
                        mask: "words",
                        autoSplit: true,
                        aria: "auto",
                        onSplit: instance => gsap.fromTo(
                            instance.words,
                            {
                                yPercent: 110,
                                opacity: 0
                            },
                            {
                                yPercent: 0,
                                opacity: 1,
                                duration: group.duration,
                                stagger: group.stagger,
                                ease: "power3.out",
                                scrollTrigger: {
                                    trigger: element,
                                    start: group.start,
                                    once: true
                                }
                            }
                        )
                    });

                    splitTexts.push(split);
                });
            });
        });

        window.addEventListener("pagehide", () => {
            revealContext.revert();
            splitTexts.forEach(split => split.revert());
        }, { once: true });

        if (document.fonts && document.fonts.ready) {
            document.fonts.ready.then(() => ScrollTrigger.refresh());
        }
    }
}



/* =========================
   ACTIVE NAV
========================= */

const sections =
document.querySelectorAll(
"main section[id]"
);

const navLinks =
document.querySelectorAll(
".navlinks a"
);


const navObserver =
new IntersectionObserver(
entries => {

    entries.forEach(entry => {

        if (!entry.isIntersecting)
            return;

        navLinks.forEach(link =>
            link.classList.remove("active")
        );

        const link =
            document.querySelector(
                `.navlinks a[href="#${entry.target.id}"]`
            );

        if (link)
            link.classList.add("active");

    });

},
{
    rootMargin:
        "-35% 0px -55% 0px"
});


sections.forEach(section =>
    navObserver.observe(section)
);



/* =========================
   CURSOR GLOW
========================= */

if (
    window.matchMedia(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    ).matches
) {
    const cursorGlow =
        document.createElement("div");
    cursorGlow.className = "cursor-glow";
    document.body.appendChild(cursorGlow);

    let cursorX = window.innerWidth / 2;
    let cursorY = window.innerHeight / 2;
    let glowX = cursorX;
    let glowY = cursorY;

    window.addEventListener("pointermove", event => {
        cursorX = event.clientX;
        cursorY = event.clientY;
        cursorGlow.classList.add("visible");
    }, { passive: true });

    window.addEventListener("pointerleave", () => {
        cursorGlow.classList.remove("visible");
    });

    function animateCursorGlow() {
        glowX += (cursorX - glowX) * .14;
        glowY += (cursorY - glowY) * .14;
        cursorGlow.style.transform =
            `translate3d(${glowX}px, ${glowY}px, 0)`;
        window.requestAnimationFrame(animateCursorGlow);
    }

    animateCursorGlow();
}



/* =========================
   MUSIC
========================= */

const musicPlayer =
document.getElementById("musicPlayer");

const bgAudio =
document.getElementById("bgAudio");

const musicBtn =
document.getElementById("musicBtn");

const prevMusic =
document.getElementById("prevMusic");

const nextMusic =
document.getElementById("nextMusic");

const themeButtons = [
    document.getElementById("themeBtn"),
    document.getElementById("navThemeBtn")
].filter(Boolean);

const themeAnnouncement =
    document.getElementById("themeAnnouncement");

const musicClose =
document.getElementById("musicClose");

const musicTitle =
document.getElementById("musicTitle");

const musicProgress =
document.getElementById("musicProgress");

const musicTracks = [
    "Chub1na.ge ჩუბინა.mp3",
    "houseoftherisingsun.mp3",
    "jvke_golden_hour.mp3",
    "River Flows In You  Loveable (MobilesRingtones.com).mp3",
    "violin.mp3",
    "Bee_Gees_-_Stayn_Alive.mp3"
];

let playing = false;
let userPaused = false;
let currentTrackIndex = -1;
let mutedAutoplay = true;

function updateThemeButtons() {
    const pythonThemeEnabled =
        document.body.classList.contains("python-theme");
    const label = pythonThemeEnabled
        ? "Switch to the original color theme"
        : "Switch to Python blue and yellow theme";

    themeButtons.forEach(button => {
        button.setAttribute("aria-pressed", String(pythonThemeEnabled));
        button.setAttribute("aria-label", label);
        button.title = label;
    });
}

themeButtons.forEach(button => {
    button.addEventListener("click", event => {
        event.stopPropagation();
        const pythonThemeEnabled =
            document.body.classList.toggle("python-theme");
        updateThemeButtons();

        if (pythonThemeEnabled) {
            themeAnnouncement.classList.remove("is-visible");
            themeAnnouncement.setAttribute("aria-hidden", "false");
            void themeAnnouncement.offsetWidth;
            themeAnnouncement.classList.add("is-visible");
        } else {
            themeAnnouncement.classList.remove("is-visible");
            themeAnnouncement.setAttribute("aria-hidden", "true");
        }
    });
});

themeAnnouncement.addEventListener("animationend", () => {
    themeAnnouncement.classList.remove("is-visible");
    themeAnnouncement.setAttribute("aria-hidden", "true");
});

updateThemeButtons();

function loadTrack(index) {
    currentTrackIndex =
        (index + musicTracks.length) % musicTracks.length;
    const currentTrack =
        musicTracks[currentTrackIndex];

    bgAudio.src = `audio/${encodeURIComponent(currentTrack)}`;
    musicTitle.textContent = currentTrack;
    bgAudio.load();

}

function updateMusicUi() {

    playing = !bgAudio.paused;

    musicPlayer.classList.toggle(
        "playing",
        playing
    );

    musicBtn.textContent =
        playing ? "Ⅱ" : "▶";

}


function updateMusicProgress() {

    const value =
        bgAudio.duration
            ? bgAudio.currentTime / bgAudio.duration * 100
            : 0;

    musicProgress.style.width =
        `${value}%`;

}


function startMusic() {

    return bgAudio.play()
        .then(() => {

            updateMusicUi();

            musicSubtitle.textContent =
                "Rijo's portfolio · ambient";

            return true;

        })
        .catch(() => {

            updateMusicUi();

            musicSubtitle.textContent =
                "Press play to start music";

            return false;

        });

}


function enableAudibleMusic() {

    if (!mutedAutoplay || userPaused)
        return;

    mutedAutoplay = false;
    bgAudio.muted = false;

    startMusic().then(started => {

        if (!started) {
            mutedAutoplay = true;
            bgAudio.muted = true;
        }

    });

}


function stopMusic() {

    userPaused = true;

    bgAudio.pause();

    updateMusicUi();

}



/* TOGGLE */

function toggleMusic() {

    if (mutedAutoplay) {
        enableAudibleMusic();
        return;
    }

    if (playing) {

        stopMusic();

    } else {

        userPaused = false;

        startMusic();

    }

}



/* NEXT / PREVIOUS */

function changeTrack(direction) {

    loadTrack(currentTrackIndex + direction);
    userPaused = false;

    startMusic();

}



/* PROJECT CAROUSELS */

const projectCarousels = {
    live: document.getElementById("live-projects"),
    academic: document.getElementById("academic-projects")
};

function updateCarouselButtons(carouselName) {

    const grid = projectCarousels[carouselName];

    if (!grid)
        return;

    const buttons =
        document.querySelectorAll(
            `[data-carousel="${carouselName}"]`
        );

    const canScrollLeft = grid.scrollLeft > 5;
    const canScrollRight =
        grid.scrollLeft + grid.clientWidth <
        grid.scrollWidth - 5;

    buttons.forEach(button => {
        const direction =
            Number(button.dataset.direction);

        button.disabled =
            direction < 0
                ? !canScrollLeft
                : !canScrollRight;
    });

}

document
.querySelectorAll(".carousel-btn")
.forEach(button => {

    button.addEventListener("click", () => {

        const grid =
            projectCarousels[button.dataset.carousel];

        if (!grid)
            return;

        const card = grid.querySelector(".project");
        const gap = 20;
        const distance =
            card ? card.getBoundingClientRect().width + gap : grid.clientWidth;

        grid.scrollBy({
            left:
                distance *
                Number(button.dataset.direction),
            behavior: "smooth"
        });

    });

});

Object.keys(projectCarousels).forEach(name => {

    const grid = projectCarousels[name];

    if (!grid)
        return;

    grid.addEventListener("scroll", () =>
        updateCarouselButtons(name),
    { passive: true });

    grid.addEventListener("mouseenter", () =>
        updateCarouselButtons(name));

    updateCarouselButtons(name);

});

window.addEventListener("resize", () => {
    Object.keys(projectCarousels).forEach(name =>
        updateCarouselButtons(name)
    );
});



/* PROJECT CARD SPOTLIGHT */

const canHover =
    window.matchMedia(
        "(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)"
    );

if (canHover.matches) {

    document
    .querySelectorAll(".project")
    .forEach(card => {

        card.addEventListener("pointermove", event => {

            const bounds =
                card.getBoundingClientRect();

            const x =
                ((event.clientX - bounds.left) / bounds.width) * 100;

            const y =
                ((event.clientY - bounds.top) / bounds.height) * 100;

            const rotateY =
                ((x - 50) / 50) * 3;

            const rotateX =
                ((50 - y) / 50) * 3;

            card.style.setProperty("--pointer-x", `${x}%`);
            card.style.setProperty("--pointer-y", `${y}%`);
            card.style.setProperty("--tilt-x", `${rotateY}deg`);
            card.style.setProperty("--tilt-y", `${rotateX}deg`);
            card.classList.add("tilt-active");

        });

        card.addEventListener("pointerleave", () => {
            card.classList.remove("tilt-active");
        });

    });

}

/* CLICK BANNER */

musicPlayer.addEventListener(
    "click",
    event => {

        if (
            event.target.closest(
                ".music-control,.music-close"
            )
        )
            return;


        toggleMusic();

    }
);



/* PLAY BUTTON */

musicBtn.addEventListener(
    "click",
    event => {

        event.stopPropagation();

        toggleMusic();

    }
);



/* PREVIOUS */

prevMusic.addEventListener(
    "click",
    event => {

        event.stopPropagation();

        changeTrack(-1);

    }
);



/* NEXT */

nextMusic.addEventListener(
    "click",
    event => {

        event.stopPropagation();

        changeTrack(1);

    }
);



/* COLLAPSE */

musicClose.addEventListener(
    "click",
    event => {

        event.stopPropagation();

        musicPlayer.classList.toggle(
            "collapsed"
        );

        musicClose.setAttribute(
            "aria-expanded",
            String(!musicPlayer.classList.contains("collapsed"))
        );

    }
);


const terminal =
document.querySelector(".terminal");

if (
    terminal &&
    !window.matchMedia("(prefers-reduced-motion: reduce)").matches &&
    window.matchMedia("(pointer: fine)").matches
) {
    terminal.addEventListener("pointermove", event => {

        const bounds =
            terminal.getBoundingClientRect();

        const x =
            (event.clientX - bounds.left) / bounds.width - .5;

        const y =
            (event.clientY - bounds.top) / bounds.height - .5;

        terminal.style.transform =
            `perspective(900px) rotateY(${x * 8}deg) rotateX(${y * -6}deg)`;

    });

    terminal.addEventListener("pointerleave", () => {
        terminal.style.transform = "";
    });
}



const interactionEvents = [
    "click",
    "touchstart",
    "keydown",
    "wheel",
    "scroll"
];


function removeMusicUnlockListeners() {

    interactionEvents.forEach(event => {

        window.removeEventListener(
            event,
            unlockMusic
        );

    });

}


function unlockMusic() {

    if (mutedAutoplay) {
        enableAudibleMusic();
        return;
    }

    if (playing) {
        removeMusicUnlockListeners();
        return;
    }

    if (userPaused)
        return;

    startMusic()
        .then(started => {

            if (started)
                removeMusicUnlockListeners();

        });

}


interactionEvents.forEach(event => {

    window.addEventListener(
        event,
        unlockMusic,
        { passive: true }
    );

});


bgAudio.addEventListener(
    "play",
    updateMusicUi
);

bgAudio.addEventListener(
    "pause",
    updateMusicUi
);

bgAudio.addEventListener(
    "timeupdate",
    updateMusicProgress
);

bgAudio.addEventListener(
    "ended",
    () => {

        changeTrack(1);

    }
);

bgAudio.addEventListener(
    "error",
    () => {

        musicSubtitle.textContent =
            "Audio could not be loaded";

        updateMusicUi();

    }
);

bgAudio.addEventListener(
    "loadeddata",
    () => {

        if (!playing && !userPaused)
            startMusic();

    }
);

window.addEventListener(
    "pageshow",
    () => {

        if (!playing && !userPaused)
            startMusic();

    }
);

document.addEventListener(
    "visibilitychange",
    () => {

        if (
            document.visibilityState === "visible" &&
            !playing &&
            !userPaused
        )
            startMusic();

    }
);

const musicSubtitle =
document.querySelector(".music-subtitle");

bgAudio.muted = true;
loadTrack(0);
startMusic();
