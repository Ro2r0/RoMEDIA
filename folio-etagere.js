/* RoMEDIA : l'étagère visuelle du folio, affichée dans index.html.
   Utilise GSAP, Tailwind et Font Awesome déjà chargés par la page. */
(function () {
    /* ===== ZONE À MODIFIER : un bloc = un livre. Vidéos : "videos/nom.mp4" ===== */
    const BOOKS = [
        { titre: "Magazine", cover: "images/IMG_7811-1.jpg",
          medias: ["images/58668_03.jpg", "images/RNP_5116.jpg", "images/RNoP_2597.jpg", "images/IMG_7811-1.jpg", "images/loop-AI.jpg"] },
        { titre: "Scholaire", cover: "images/RNP_6697-1.jpg",
          medias: ["images/RNP_6697-1.jpg", "images/RNP_6805-1.jpg"] },
        { titre: "Produits", cover: "images/RNP_7307.jpg",
          medias: ["images/RNP_7307.jpg"] },
        { titre: "Événement portrait", cover: "images/RNP_4322-1.jpg",
          medias: ["images/IMG_4834-1.jpg", "images/IMG_4910-1.jpg", "images/RNP_4690-1.jpg", "images/RNP_4322-1.jpg", "images/RNP_8954-1.jpg", "images/RNP_4768-1.jpg", "images/RNP_8961-1.jpg"] },
        { titre: "Infographie", cover: "images/restaurant-window-mockup.jpg",
          medias: ["images/Props1.png", "images/restaurant-window-mockup.jpg"] },
        { titre: "Visage Bébé", cover: "images/IMG_4375.jpg",
          medias: ["images/IMG_4375.jpg"] },
        { titre: "Événement Déroulement", cover: "images/IMG_4581-1.jpg",
          medias: ["images/RNP_4132-1.jpg", "images/IMG_8811-1.jpg", "images/RNP_4252-1.jpg", "images/IMG_4652.jpg", "images/RNP_4267-1.jpg", "images/IMG_4699-1.jpg"] },
        { titre: "Comestible", cover: "images/IMG_4869-1.jpg",
          medias: ["images/IMG_4575-1.jpg", "images/IMG_4581-1.jpg", "images/IMG_4563.jpg", "images/IMG_4650-1.jpg", "images/IMG_4652.jpg", "images/IMG_4699-1.jpg"] },
        { titre: "Artistique", cover: "images/RNP_3396-1.jpg",
          medias: ["images/RNP_3396-1.jpg"] }
    ];
    /* ===== FIN DE LA ZONE À MODIFIER ===== */

    const root = document.getElementById("folio-etagere");
    if (!root) return;

    document.head.insertAdjacentHTML("beforeend", `<style>
        .shelf-scroll::-webkit-scrollbar { display: none; }
        .shelf-scroll { scrollbar-width: none; overflow-y: hidden; }
        .book { position: relative; display: block; height: 100%; width: 24px; overflow: hidden; border-radius: 2px;
            border: 1px solid rgba(255,255,255,.1); opacity: .45; cursor: pointer;
            transition: width .6s cubic-bezier(.22,1,.36,1), opacity .4s, box-shadow .4s, border-color .4s; }
        .book .cover { width: 100%; height: 100%; background-size: cover; background-position: center; filter: grayscale(1); transition: filter .5s; }
        .book .info { position: absolute; inset: 0; padding: 8px; display: flex; flex-direction: column; justify-content: flex-end;
            text-align: left; opacity: 0; background: linear-gradient(to top, #0a0a0c, transparent 60%); transition: opacity .4s; }
        .book:hover, .book:focus-visible { width: 90px; opacity: 1; border-color: #e26137; box-shadow: 0 0 25px rgba(226,97,55,.6); outline: none; }
        .book:hover .cover, .book:focus-visible .cover { filter: none; }
        .book:hover .info, .book:focus-visible .info { opacity: 1; }
        @media (min-width: 640px) { .book { width: 28px; } .book:hover, .book:focus-visible { width: 120px; } }
        @media (min-width: 768px) { .book { width: 34px; } .book:hover, .book:focus-visible { width: 160px; } }
        #viewport { cursor: grab; touch-action: pan-y; user-select: none; -webkit-user-select: none; }
        #viewport:active { cursor: grabbing; }
        @media (prefers-reduced-motion: reduce) { .book, .book * { transition: none !important; } }
    </style>`);

    root.innerHTML = `
        <div class="text-center mb-10">
            <span class="text-brandPrimary uppercase tracking-widest font-extrabold text-xs block mb-2">Nos Réalisations</span>
            <h2 class="text-3xl md:text-5xl font-editorial text-white">L'Étagère Visuelle</h2>
            <p class="text-gray-400 max-w-md mx-auto mt-2 text-sm">Chaque livre est une catégorie. Choisissez-en un et cliquez pour l'ouvrir.</p>
        </div>
        <div class="border-b-4 border-brandLight/40">
            <div id="library-shelf" class="shelf-scroll flex items-end overflow-x-auto px-4 h-[350px] md:h-[420px]"></div>
        </div>`;

    document.body.insertAdjacentHTML("beforeend", `
        <div id="carousel-modal" class="hidden fixed inset-0 z-[60] bg-brandDark/95 backdrop-blur-md flex-col items-center justify-center p-4" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button type="button" id="close-btn" class="absolute top-6 right-6 text-white bg-white/10 hover:bg-brandPrimary px-5 py-2.5 rounded-full text-xs uppercase font-bold z-50"><i class="fas fa-times mr-2"></i> Fermer</button>
            <div class="text-center mb-8">
                <h2 id="modal-title" class="text-2xl md:text-4xl font-editorial text-brandLight italic"></h2>
                <p class="text-gray-400 text-xs mt-2">Glissez pour parcourir · Passez la souris pour ralentir</p>
            </div>
            <div id="viewport" class="relative w-full overflow-hidden py-4"><div id="carousel-track" class="flex w-max items-center"></div></div>
        </div>`);

    const $ = id => document.getElementById(id);
    const shelf = $("library-shelf"), modal = $("carousel-modal"), track = $("carousel-track"), viewport = $("viewport");
    const isVideo = s => /\.(mp4|webm|mov|m4v)$/i.test(s);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const HEIGHTS = ["h-[85%]", "h-[92%]", "h-[88%]", "h-[95%]", "h-[90%]"];

    shelf.innerHTML = BOOKS.map((b, i) => `
        <div class="book-wrap flex-none ${HEIGHTS[i % 5]} mx-[2px] md:mx-1">
            <button type="button" class="book" data-id="${i}" aria-label="Ouvrir la catégorie ${b.titre}">
                <div class="cover" style="background-image:url('${b.cover || b.medias[0]}')"></div>
                <div class="info">
                    <span class="block text-[8px] text-brandPrimary font-bold uppercase truncate">${b.medias.length} média${b.medias.length > 1 ? "s" : ""}</span>
                    <span class="block text-[10px] md:text-xs font-bold text-white truncate">${b.titre}</span>
                </div>
            </button>
        </div>`).join("");
    shelf.firstElementChild.style.marginLeft = "auto";
    shelf.lastElementChild.style.marginRight = "auto";

    /* Les livres montent quand la section arrive à l'écran */
    const books = shelf.querySelectorAll(".book-wrap");
    gsap.set(books, { y: 90, opacity: 0 });
    const seen = new IntersectionObserver(entries => {
        if (!entries.some(e => e.isIntersecting)) return;
        seen.disconnect();
        gsap.to(books, { y: 0, opacity: 1, duration: reduce ? 0.01 : 1, stagger: 0.12, ease: "power3.out", clearProps: "transform,opacity" });
    }, { threshold: 0.3 });
    seen.observe(shelf);

    /* Carrousel */
    let x = 0, period = 0, speed = 1, dragging = false, lastX = 0, token = 0, opener = null;

    function tick(_, delta) {
        if (!period) return;
        if (!dragging && !reduce) x -= 55 * speed * Math.min(delta, 50) / 1000;
        x %= period;
        if (x > 0) x -= period;
        track.style.transform = `translate3d(${x}px,0,0)`;
    }

    const ready = el => new Promise(res => {
        if (el.complete || el.readyState >= 1) return res();
        el.addEventListener(el.tagName === "IMG" ? "load" : "loadedmetadata", res, { once: true });
        el.addEventListener("error", res, { once: true });
        setTimeout(res, 5000);
    });

    async function open(b) {
        const mine = ++token;
        const html = b.medias.map(src => `<div class="flex-none mr-6 h-[58vh] md:h-[66vh] rounded-xl overflow-hidden border border-white/10">${
            isVideo(src)
                ? `<video src="${src}" muted loop autoplay playsinline class="h-full w-auto max-w-none"></video>`
                : `<img src="${src}" alt="${b.titre}" draggable="false" class="h-full w-auto max-w-none">`}</div>`).join("");
        $("modal-title").textContent = b.titre;
        track.innerHTML = html;
        x = 0; period = 0; speed = 1;
        track.style.transform = "none";
        modal.classList.replace("hidden", "flex");
        document.body.style.overflow = "hidden";
        gsap.fromTo(modal, { opacity: 0 }, { opacity: 1, duration: 0.5 });
        $("close-btn").focus({ preventScroll: true });

        await Promise.all([...track.querySelectorAll("img, video")].map(ready));
        if (mine !== token) return;
        period = track.getBoundingClientRect().width;
        for (let i = 0; i < 12 && track.getBoundingClientRect().width < period + viewport.clientWidth + 100; i++) {
            track.insertAdjacentHTML("beforeend", html);
        }
        gsap.ticker.add(tick);
    }

    function close() {
        if (modal.classList.contains("hidden")) return;
        token++;
        period = 0;
        gsap.ticker.remove(tick);
        gsap.killTweensOf(modal);
        modal.classList.replace("flex", "hidden");
        track.innerHTML = "";
        document.body.style.overflow = "";
        if (opener) opener.focus({ preventScroll: true });
    }

    shelf.addEventListener("click", e => {
        const btn = e.target.closest(".book");
        if (btn) { opener = btn; open(BOOKS[btn.dataset.id]); }
    });
    $("close-btn").addEventListener("click", close);
    modal.addEventListener("click", e => { if (e.target === modal) close(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });

    viewport.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") speed = 0.25; });
    viewport.addEventListener("pointerleave", () => { speed = 1; });
    viewport.addEventListener("pointerdown", e => { dragging = true; lastX = e.clientX; viewport.setPointerCapture(e.pointerId); });
    viewport.addEventListener("pointermove", e => { if (dragging) { x += e.clientX - lastX; lastX = e.clientX; } });
    ["pointerup", "pointercancel"].forEach(t => viewport.addEventListener(t, () => { dragging = false; }));
})();
