document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll("a[href]").forEach((link) => {
    if (link.protocol.startsWith("http") && link.hostname !== window.location.hostname) {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
    if (link.target === "_blank" && !link.querySelector(".sr-only")) {
      const note = document.createElement("span");
      note.className = "sr-only";
      note.textContent = " (nouvel onglet)";
      link.appendChild(note);
    }
  });

  const toggle = document.getElementById("menu-toggle");
  const nav = document.getElementById("primary-nav");

  if (toggle && nav) {
    const closeMenu = () => {
      nav.classList.remove("is-open");
      toggle.classList.remove("is-active");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const isOpen = nav.classList.toggle("is-open");
      toggle.classList.toggle("is-active", isOpen);
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    document.addEventListener("click", (event) => {
      if (!nav.contains(event.target) && !toggle.contains(event.target)) {
        closeMenu();
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    });
  }

  const revealElements = document.querySelectorAll(".reveal");
  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (revealElements.length > 0) {
    if (prefersReducedMotion) {
      revealElements.forEach((el) => el.classList.add("is-visible"));
    } else {
      const observer = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.15 }
      );

      revealElements.forEach((el) => observer.observe(el));
    }
  }

  const categoryTabs = document.querySelectorAll(".category-tab");
  const realisationsGrid = document.querySelector(".realisations-grid");
  const realisationsCards = document.querySelectorAll(".realisations-grid .feature-card");
  const filterEmpty = document.querySelector(".filter-empty");

  if (categoryTabs.length > 0 && realisationsGrid && realisationsCards.length > 0) {
    const applyFilter = (filter) => {
      let visibleCount = 0;
      realisationsCards.forEach((card) => {
        const categories = (card.dataset.categories || "").split(" ");
        const matches = filter === "all" || categories.includes(filter);
        card.hidden = !matches;
        if (matches) visibleCount += 1;
      });
      if (filterEmpty) {
        filterEmpty.classList.toggle("is-visible", visibleCount === 0);
      }
      const annonce = document.getElementById("filtre-annonce");
      if (annonce) {
        annonce.textContent = visibleCount + (visibleCount > 1 ? " projets affichés" : " projet affiché");
      }
    };

    categoryTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        if (tab.classList.contains("is-active")) return;
        const filter = tab.dataset.filter;
        categoryTabs.forEach((t) => {
          t.classList.toggle("is-active", t === tab);
          t.setAttribute("aria-pressed", String(t === tab));
        });

        try {
          sessionStorage.setItem("portfolio-filtre", filter);
          history.replaceState(null, "", filter === "all" ? window.location.pathname : "#" + filter);
        } catch (e) {}

        if (prefersReducedMotion) {
          applyFilter(filter);
        } else {
          realisationsGrid.classList.add("is-filtering");
          setTimeout(() => {
            applyFilter(filter);
            requestAnimationFrame(() => {
              realisationsGrid.classList.remove("is-filtering");
            });
          }, 300);
        }
      });
    });
  }

  if (categoryTabs.length > 0 && window.location.hash) {
    const wanted = document.querySelector('.category-tab[data-filter="' + window.location.hash.slice(1) + '"]');
    if (wanted) wanted.click();
  }

  const getStore = (key) => { try { return sessionStorage.getItem(key); } catch (e) { return null; } };
  const setStore = (key, value) => { try { sessionStorage.setItem(key, value); } catch (e) {} };

  const noterOrigine = () => {
    if (document.querySelector(".hero-band")) setStore("portfolio-origine", "accueil");
    if (document.querySelector(".realisations-grid")) setStore("portfolio-origine", "realisations");
  };
  noterOrigine();
  // Une page rendue par le bouton Précédent ne relance pas ce script : on remet l'origine à jour.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) noterOrigine();
  });

  const backLinks = document.querySelectorAll('.back-link[href$="realisations.html"]');
  if (backLinks.length > 0) {
    const origin = getStore("portfolio-origine");
    const saved = getStore("portfolio-filtre");
    backLinks.forEach((link) => {
      if (origin === "accueil") {
        link.href = "./index.html#projets";
        const label = link.querySelector("span:last-child");
        if (label) label.textContent = "Retour à l'accueil";
      } else if (saved && saved !== "all") {
        // On ne revient au filtre que si ce projet en fait partie ; sinon, on revient à « Tous ».
        const categories = (link.dataset.categories || "").split(" ");
        if (categories.includes(saved)) link.href = "./realisations.html#" + saved;
      }
    });
  }

  document.querySelectorAll(".copy-btn").forEach((btn) => {
    const statut = btn.parentElement.querySelector(".copy-statut");
    btn.addEventListener("click", async () => {
      const texte = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(texte);
        if (statut) statut.textContent = "Adresse copiée";
      } catch (e) {
        const lien = btn.parentElement.querySelector("a");
        if (lien) {
          const range = document.createRange();
          range.selectNodeContents(lien);
          const sel = window.getSelection();
          sel.removeAllRanges();
          sel.addRange(range);
        }
        if (statut) statut.textContent = "Adresse sélectionnée : Ctrl+C pour la copier";
      }
      setTimeout(() => { if (statut) statut.textContent = ""; }, 4000);
    });
  });

  const heroVideo = document.getElementById("hero-video");
  const heroPause = document.getElementById("hero-pause");

  if (heroVideo && heroPause) {
    const majPause = () => {
      const enPause = heroVideo.paused;
      heroPause.textContent = enPause ? "Lecture" : "Pause";
      heroPause.setAttribute("aria-label", enPause ? "Lancer la vidéo" : "Mettre la vidéo en pause");
      heroPause.setAttribute("aria-pressed", String(enPause));
    };

    heroVideo.addEventListener("play", majPause);
    heroVideo.addEventListener("pause", majPause);
    heroPause.addEventListener("click", () => {
      if (heroVideo.paused) {
        heroVideo.play().catch(majPause);
      } else {
        heroVideo.pause();
      }
    });

    if (prefersReducedMotion) {
      heroVideo.removeAttribute("autoplay");
      heroVideo.pause();
    }
    majPause();

    const heroPleinEcran = document.getElementById("hero-plein-ecran");
    if (heroPleinEcran) {
      heroPleinEcran.addEventListener("click", () => {
        if (heroVideo.requestFullscreen) {
          heroVideo.requestFullscreen().catch(() => {});
        } else if (heroVideo.webkitEnterFullscreen) {
          heroVideo.webkitEnterFullscreen();
        }
      });
      document.addEventListener("fullscreenchange", () => {
        heroVideo.controls = document.fullscreenElement === heroVideo;
      });
    }
  }

  // Timeline de la bande démo : la tête de lecture suit la vidéo, un extrait choisi y fait sauter la vidéo.
  const demoTimeline = document.querySelector(".demo-timeline");
  if (heroVideo && demoTimeline) {
    const clips = Array.from(demoTimeline.querySelectorAll(".demo-clip"));
    const demoLien = document.querySelector(".demo-lien");
    const dureeDemo = 30;
    let clipCourant = null;
    let boucleDemo = 0;

    const majDemo = () => {
      const t = Math.min(heroVideo.currentTime || 0, dureeDemo);
      demoTimeline.style.setProperty("--t", t.toFixed(3));
      const clip = clips.find((c) => t >= Number(c.dataset.debut) && t < Number(c.dataset.debut) + Number(c.dataset.duree)) || clips[clips.length - 1];
      if (clip && clip !== clipCourant) {
        if (clipCourant) clipCourant.classList.remove("is-actif");
        clip.classList.add("is-actif");
        clipCourant = clip;
        if (demoLien) {
          demoLien.textContent = clip.dataset.titre;
          demoLien.href = clip.dataset.lien;
        }
      }
    };
    const suivreDemo = () => {
      majDemo();
      boucleDemo = requestAnimationFrame(suivreDemo);
    };

    heroVideo.addEventListener("play", () => {
      cancelAnimationFrame(boucleDemo);
      suivreDemo();
    });
    heroVideo.addEventListener("pause", () => {
      cancelAnimationFrame(boucleDemo);
      majDemo();
    });
    heroVideo.addEventListener("seeked", majDemo);
    clips.forEach((clip) => {
      clip.addEventListener("click", () => {
        heroVideo.currentTime = Number(clip.dataset.debut) + 0.05;
        majDemo();
      });
    });
    if (!heroVideo.paused) suivreDemo();
    majDemo();
  }

  const zoomableImages = document.querySelectorAll(
    ".browser-frame img, .ui-mosaic-screen img, .ui-screen img, .process-photo img, .coulisses-photo img"
  );

  if (zoomableImages.length > 0) {
    const overlay = document.createElement("div");
    overlay.className = "lightbox-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.setAttribute("aria-label", "Image agrandie");
    overlay.innerHTML =
      '<button type="button" class="lightbox-close" aria-label="Fermer">&times;</button>' +
      '<button type="button" class="lightbox-nav lightbox-nav--prev" aria-label="Image précédente" hidden>&#8592;</button>' +
      '<img src="" alt="">' +
      '<button type="button" class="lightbox-nav lightbox-nav--next" aria-label="Image suivante" hidden>&#8594;</button>' +
      '<p class="lightbox-compte" aria-live="polite" hidden></p>';
    document.body.appendChild(overlay);

    let dernierDeclencheur = null;
    const overlayImg = overlay.querySelector("img");
    const closeBtn = overlay.querySelector(".lightbox-close");
    const prevBtn = overlay.querySelector(".lightbox-nav--prev");
    const nextBtn = overlay.querySelector(".lightbox-nav--next");
    const compte = overlay.querySelector(".lightbox-compte");
    let groupe = [];
    let position = 0;

    // Les images d'une même grille forment un groupe qu'on peut parcourir.
    const groupeDe = (img) => {
      const parent = img.closest(".coulisses-grille, .process-grille");
      if (!parent) return [img];
      return Array.from(zoomableImages).filter((autre) => parent.contains(autre));
    };

    const afficher = (index) => {
      position = (index + groupe.length) % groupe.length;
      const img = groupe[position];
      overlayImg.src = img.currentSrc || img.src;
      overlayImg.alt = img.alt || "";
      const plusieurs = groupe.length > 1;
      prevBtn.hidden = !plusieurs;
      nextBtn.hidden = !plusieurs;
      compte.hidden = !plusieurs;
      compte.textContent = plusieurs ? (position + 1) + " / " + groupe.length : "";
    };

    const openLightbox = (img) => {
      groupe = groupeDe(img);
      afficher(groupe.indexOf(img));
      overlay.classList.add("is-open");
      document.body.style.overflow = "hidden";
      closeBtn.focus();
    };

    const closeLightbox = () => {
      overlay.classList.remove("is-open");
      document.body.style.overflow = "";
      if (dernierDeclencheur) dernierDeclencheur.focus();
    };

    zoomableImages.forEach((img) => {
      img.addEventListener("click", () => {
        dernierDeclencheur = img;
        openLightbox(img);
      });
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", "Agrandir : " + (img.alt || "image"));
      img.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          dernierDeclencheur = img;
          openLightbox(img);
        }
      });
    });

    overlay.addEventListener("click", (event) => {
      if (event.target === overlay) closeLightbox();
    });

    closeBtn.addEventListener("click", closeLightbox);
    prevBtn.addEventListener("click", () => afficher(position - 1));
    nextBtn.addEventListener("click", () => afficher(position + 1));

    document.addEventListener("keydown", (event) => {
      if (!overlay.classList.contains("is-open")) return;
      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowLeft" && groupe.length > 1) {
        afficher(position - 1);
      } else if (event.key === "ArrowRight" && groupe.length > 1) {
        afficher(position + 1);
      } else if (event.key === "Tab") {
        // Le clavier reste dans la visionneuse : Fermer, Précédent, Suivant.
        event.preventDefault();
        const boutons = [closeBtn, prevBtn, nextBtn].filter((b) => !b.hidden);
        const i = boutons.indexOf(document.activeElement);
        const suivant = event.shiftKey ? i - 1 : i + 1;
        boutons[(suivant + boutons.length) % boutons.length].focus();
      }
    });
  }

  // Vrai quand le focus vient du clavier, et pas d'un clic.
  const focusClavier = (el) => {
    try {
      return el.matches(":focus-visible");
    } catch (e) {
      return true;
    }
  };

  // Accueil : la pellicule des projets choisis. Pendant qu'on descend, la section reste à l'écran et la bande défile de côté.
  // Le plan arrivé au centre s'allume ; pour une vidéo, il lance un aperçu muet tiré de la bande démo.
  // Sans JavaScript, en mouvement réduit ou sur un écran trop bas, la bande se fait simplement glisser de côté.
  const pellicule = document.querySelector(".pellicule");
  if (pellicule) {
    const scene = pellicule.querySelector(".pellicule-scene");
    const cadre = pellicule.querySelector(".pellicule-cadre");
    const bande = pellicule.querySelector(".pellicule-bande");
    const plans = Array.from(bande.querySelectorAll(".pellicule-plan"));
    const compteur = pellicule.querySelector(".pellicule-compteur");
    const numero = pellicule.querySelector(".pellicule-numero");
    const total = pellicule.querySelector(".pellicule-total");
    const mouvementPermis = window.matchMedia("(prefers-reduced-motion: no-preference)");
    const economieDonnees = Boolean(navigator.connection && navigator.connection.saveData);
    let depart = 0;
    let course = 0;
    let centres = [];
    let actif = -1;
    let enVue = false;
    let image = 0;

    if (total) total.textContent = String(plans.length).padStart(2, "0");

    // Les aperçus sont ajoutés ici : sans JavaScript, la page n'a que les images.
    plans.forEach((plan) => {
      const ecran = plan.querySelector(".media-frame");
      if (!plan.dataset.apercu || !ecran || economieDonnees) return;
      const video = document.createElement("video");
      video.className = "pellicule-apercu";
      video.muted = true;
      video.defaultMuted = true;
      // Une seule lecture : l'aperçu s'arrête de lui-même et l'image du projet revient.
      video.playsInline = true;
      video.preload = "none";
      video.setAttribute("aria-hidden", "true");
      const badge = document.createElement("span");
      badge.className = "pellicule-badge";
      badge.setAttribute("aria-hidden", "true");
      badge.textContent = "Aperçu muet";
      const progres = document.createElement("span");
      progres.className = "pellicule-progres";
      progres.setAttribute("aria-hidden", "true");
      ecran.append(video, badge, progres);
      let suivi = 0;
      const avancer = () => {
        if (video.duration) progres.style.transform = `scaleX(${(video.currentTime / video.duration).toFixed(4)})`;
        suivi = requestAnimationFrame(avancer);
      };
      video.addEventListener("playing", () => {
        ecran.classList.add("en-lecture");
        cancelAnimationFrame(suivi);
        avancer();
      });
      video.addEventListener("pause", () => {
        ecran.classList.remove("en-lecture");
        cancelAnimationFrame(suivi);
      });
    });

    const defilante = () => pellicule.classList.contains("is-defilante");
    const lancer = (plan) => {
      const video = plan.querySelector(".pellicule-apercu");
      if (!video || !enVue || !defilante()) return;
      if (!video.getAttribute("src")) video.src = plan.dataset.apercu;
      const essai = video.play();
      if (essai) essai.catch(() => {});
    };
    const arreter = (plan) => {
      const video = plan.querySelector(".pellicule-apercu");
      if (video && !video.paused) video.pause();
    };
    const choisir = (index) => {
      if (index === actif) return;
      if (actif >= 0) {
        plans[actif].classList.remove("is-actif");
        arreter(plans[actif]);
      }
      actif = index;
      if (actif < 0) return;
      plans[actif].classList.add("is-actif");
      if (numero) numero.textContent = String(actif + 1).padStart(2, "0");
      lancer(plans[actif]);
    };

    // Où la scène se fixe sous l'en-tête. Relu à chaque fois : le haut de page peut changer de hauteur après coup
    // (polices chargées en retard, par exemple), et une valeur gardée de côté décalerait la bande.
    const calculerDepart = () => {
      const haut = pellicule.getBoundingClientRect().top + window.scrollY;
      depart = haut + pellicule.clientTop - (parseFloat(getComputedStyle(scene).top) || 0);
    };

    // La bande suit le défilement au pixel près ; chaque plan recule (plus petit, plus pâle) en s'éloignant du centre.
    const placer = () => {
      image = 0;
      if (!defilante()) return;
      calculerDepart();
      // Sans « overflow: clip » (anciens Safari), le navigateur peut décaler le cadre de lui-même après un focus.
      if (cadre.scrollLeft) cadre.scrollLeft = 0;
      const largeur = cadre.clientWidth;
      const x = Math.min(Math.max(window.scrollY - depart, 0), course);
      bande.style.transform = `translate3d(${(-x).toFixed(1)}px, 0, 0)`;
      const milieu = x + largeur / 2;
      let proche = 0;
      centres.forEach((centre, i) => {
        const ecart = Math.abs(centre - milieu);
        if (ecart < Math.abs(centres[proche] - milieu)) proche = i;
        plans[i].style.setProperty("--recul", Math.min(ecart / largeur, 0.5).toFixed(3));
      });
      choisir(proche);
    };

    const aPlat = () => {
      pellicule.classList.remove("is-defilante");
      pellicule.style.height = "";
      bande.style.transform = "";
      plans.forEach((plan) => plan.style.removeProperty("--recul"));
      if (compteur) compteur.hidden = true;
      choisir(-1);
    };

    const sauter = (y) => {
      try {
        window.scrollTo({ top: y, behavior: "instant" });
      } catch (e) {
        window.scrollTo(0, y);
      }
    };
    const mesurer = () => {
      // Fenêtre redimensionnée ou zoom pendant que la scène est fixée : on garde le même plan au centre.
      let garde = -1;
      if (defilante() && actif >= 0) {
        calculerDepart();
        if (window.scrollY >= depart && window.scrollY <= depart + course) garde = actif;
      }
      if (!mouvementPermis.matches) {
        aPlat();
        return;
      }
      pellicule.classList.add("is-defilante");
      // Écran trop bas pour la bande entière : on la laisse glisser de côté plutôt que de couper les textes.
      if (scene.scrollHeight > scene.clientHeight + 1) {
        aPlat();
        return;
      }
      // La section dure le temps que la bande défile : sa hauteur, c'est la scène plus la course de la bande.
      course = Math.max(0, bande.offsetWidth - cadre.clientWidth);
      pellicule.style.height = `${pellicule.clientTop + scene.offsetHeight + course}px`;
      centres = plans.map((plan) => plan.offsetLeft + plan.offsetWidth / 2);
      if (compteur) compteur.hidden = false;
      placer();
      if (garde >= 0) {
        const y = hauteurDuPlan(garde);
        if (Math.abs(window.scrollY - y) > 2) sauter(y);
      }
    };
    const hauteurDuPlan = (i) => {
      calculerDepart();
      return depart + centres[i] - centres[0];
    };

    // Au clavier, le plan qui reçoit le focus vient au centre de l'écran.
    bande.addEventListener("focusin", (event) => {
      const plan = event.target.closest(".pellicule-plan");
      if (!plan || !defilante() || !focusClavier(event.target)) return;
      cadre.scrollLeft = 0;
      const cible = hauteurDuPlan(plans.indexOf(plan));
      requestAnimationFrame(() => window.scrollTo({ top: cible, behavior: "smooth" }));
    });

    // En revenant d'un projet par « Retour à l'accueil », on retrouve le plan qu'on avait ouvert.
    plans.forEach((plan, i) => plan.addEventListener("click", () => setStore("pellicule-plan", String(i))));

    // Les images de la bande se chargent un peu avant son arrivée, pour ne pas apparaître en retard pendant le défilement.
    const precharger = new IntersectionObserver((entrees) => {
      if (!entrees.some((entree) => entree.isIntersecting)) return;
      bande.querySelectorAll("img[loading='lazy']").forEach((img) => {
        img.loading = "eager";
      });
      precharger.disconnect();
    }, { rootMargin: "800px 0px" });
    precharger.observe(pellicule);

    // L'aperçu ne tourne que si la section est à l'écran.
    new IntersectionObserver((entrees) => {
      enVue = entrees[entrees.length - 1].isIntersecting;
      if (actif < 0) return;
      if (enVue) lancer(plans[actif]);
      else arreter(plans[actif]);
    }).observe(pellicule);

    window.addEventListener("scroll", () => {
      if (!image && defilante()) image = requestAnimationFrame(placer);
    }, { passive: true });
    window.addEventListener("resize", () => requestAnimationFrame(mesurer));
    if (mouvementPermis.addEventListener) mouvementPermis.addEventListener("change", mesurer);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(mesurer);
    // Si on a déjà commencé à défiler pendant le chargement, on ne renvoie pas d'un coup au plan retenu.
    let aBouge = false;
    ["wheel", "touchstart", "keydown"].forEach((type) => window.addEventListener(type, () => {
      aBouge = true;
    }, { passive: true, once: true }));
    window.addEventListener("load", () => {
      mesurer();
      const memoire = Number(getStore("pellicule-plan"));
      setStore("pellicule-plan", "");
      if (aBouge || window.location.hash !== "#projets" || !defilante() || !(memoire > 0 && memoire < plans.length)) return;
      sauter(hauteurDuPlan(memoire));
    });
    // Retour par le bouton Précédent : la page revient telle quelle, sans « load ».
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      setStore("pellicule-plan", "");
      if (actif >= 0) lancer(plans[actif]);
    });
    mesurer();
  }

  // Le viseur : à la souris, le curseur devient le cadre d'une caméra. Il se pose autour de ce qu'on peut cliquer,
  // avec son nom en étiquette, et marque chaque clic d'un petit déclic. Au clavier, il suit le focus. Rien au doigt.
  // Pas de viseur en contraste forcé ni en contraste renforcé : le curseur normal y reste plus lisible.
  const pointeurFin = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const contraste = window.matchMedia("(forced-colors: active), (prefers-contrast: more)").matches;
  if (pointeurFin && !contraste) {
    const calme = window.matchMedia("(prefers-reduced-motion: reduce)");
    const viseur = document.createElement("div");
    viseur.className = "viseur";
    viseur.setAttribute("aria-hidden", "true");
    viseur.innerHTML = '<div class="viseur-cadre"><i></i><i></i><i></i><i></i><span></span></div><b class="viseur-point"></b>';
    document.body.appendChild(viseur);
    const cadreViseur = viseur.querySelector(".viseur-cadre");
    const etiquette = viseur.querySelector(".viseur-cadre span");
    const point = viseur.querySelector(".viseur-point");
    // Ce que le viseur cadre ; ce qui garde le curseur normal (vidéos avec leurs commandes, champs, YouTube) ;
    // les fonds sombres, où il passe à l'orange clair.
    const VISABLE = "a[href], button, [role='button'], summary, label";
    const SANS_VISEUR = "iframe, video[controls], input, textarea, select, [contenteditable='true']";
    const SOMBRE = ".hero-band, .pellicule-bande, .lightbox-overlay";
    const F = { x: 0, y: 0, w: 28, h: 28 };
    let mx = 0;
    let my = 0;
    let souris = false;
    let clavier = false;
    let cible = null;
    let largeurEtiquette = 0;
    let impact = 0;
    let boucle = 0;
    let dernier = 0;
    let aRevoir = false;
    let declic = 0;

    // L'étiquette : le titre et le genre pour une carte de projet, sinon le texte du lien ou du bouton.
    const nomDe = (el) => {
      const carte = el.closest(".feature-card, .pellicule-fin");
      const titre = carte && carte.querySelector(".feature-card-title");
      if (titre) {
        const meta = carte.matches(".feature-card") && carte.querySelector(".feature-card-meta");
        const genre = meta ? meta.textContent.split("·")[0].trim() : "";
        return titre.textContent.trim() + (genre ? " · " + genre : "");
      }
      if (el.matches("img[role='button']")) return "Agrandir";
      const texte = (el.textContent || "").replace("(nouvel onglet)", "").replace(/\s+/g, " ").trim();
      const nom = el.dataset.titre || (texte.length > 1 ? texte : "") || el.getAttribute("aria-label") || "";
      return nom.length > 34 ? nom.slice(0, 33).trimEnd() + "…" : nom;
    };
    const viser = (el) => {
      const nouvelle = el && el.closest && !el.closest(SANS_VISEUR) ? el.closest(VISABLE) : null;
      if (nouvelle === cible) return;
      cible = nouvelle;
      viseur.classList.toggle("pose", Boolean(cible));
      if (cible) {
        etiquette.textContent = nomDe(cible);
        largeurEtiquette = etiquette.offsetWidth;
      }
    };
    const teinter = (el) => viseur.classList.toggle("sur-sombre", Boolean(el && el.closest && el.closest(SOMBRE)));
    const but = () => {
      if (cible && cible.isConnected) {
        const r = cible.getBoundingClientRect();
        if (r.width || r.height) return { x: r.left - 6, y: r.top - 6, w: r.width + 12, h: r.height + 12 };
      }
      return { x: mx - 14, y: my - 14, w: 28, h: 28 };
    };

    const pas = (t) => {
      const dt = Math.min(4, Math.max(0.5, (t - dernier) / 16.7));
      dernier = t;
      // Après un défilement, la souris n'a pas bougé mais ce qu'il y a dessous a changé.
      if (aRevoir) {
        aRevoir = false;
        if (souris && !clavier) {
          const dessous = document.elementFromPoint(mx, my);
          viser(dessous);
          teinter(dessous);
        }
      }
      const montre = souris || clavier;
      let bouge = false;
      if (montre) {
        const g = but();
        const k = calme.matches ? 1 : 1 - Math.pow(0.7, dt);
        Object.keys(g).forEach((p) => {
          const d = g[p] - F[p];
          if (Math.abs(d) > 0.2) {
            F[p] += d * k;
            bouge = true;
          } else {
            F[p] = g[p];
          }
        });
      }
      impact = impact > 0.01 ? impact * Math.pow(0.8, dt) : 0;
      const s = impact * 5;
      cadreViseur.style.transform = `translate3d(${(F.x + s).toFixed(1)}px, ${(F.y + s).toFixed(1)}px, 0)`;
      cadreViseur.style.width = `${Math.max(10, F.w - 2 * s).toFixed(1)}px`;
      cadreViseur.style.height = `${Math.max(10, F.h - 2 * s).toFixed(1)}px`;
      viseur.classList.toggle("visible", montre);
      // Le curseur normal ne disparaît que quand le viseur le remplace, sous la souris.
      document.documentElement.classList.toggle("avec-viseur", souris);
      viseur.classList.toggle("dessous", F.y < 28);
      viseur.classList.toggle("aligne-droite", F.x + largeurEtiquette > window.innerWidth - 8);
      boucle = bouge || impact ? requestAnimationFrame(pas) : 0;
    };
    const demarrer = () => {
      if (boucle) return;
      dernier = performance.now();
      boucle = requestAnimationFrame(pas);
    };
    const declencher = () => {
      impact = calme.matches ? 0 : 1;
      viseur.classList.add("prise");
      clearTimeout(declic);
      declic = setTimeout(() => viseur.classList.remove("prise"), 160);
      demarrer();
    };

    document.addEventListener("pointermove", (event) => {
      // Stylet ou doigt : pas de viseur, le curseur normal revient.
      if (event.pointerType !== "mouse") {
        if (souris) {
          souris = false;
          demarrer();
        }
        return;
      }
      mx = event.clientX;
      my = event.clientY;
      point.style.transform = `translate3d(${mx}px, ${my}px, 0)`;
      const el = event.target;
      const libre = !(el.closest && el.closest(SANS_VISEUR));
      clavier = false;
      viser(el);
      teinter(el);
      if (libre && !souris) Object.assign(F, but());
      souris = libre;
      demarrer();
    }, { passive: true });
    document.addEventListener("pointerout", (event) => {
      // Sortie de la fenêtre, ou entrée dans une vidéo YouTube : on rend la main au curseur normal.
      if (event.relatedTarget && event.relatedTarget.tagName !== "IFRAME") return;
      souris = false;
      demarrer();
    });
    document.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && souris) declencher();
    });
    // Entrée ou Espace au clavier sur un lien ou un bouton : même déclic.
    document.addEventListener("click", (event) => {
      if (event.detail === 0 && clavier) declencher();
    });
    document.addEventListener("focusin", (event) => {
      const el = event.target;
      if (!el.closest || !el.closest(VISABLE) || !focusClavier(el)) return;
      const etait = souris || clavier;
      clavier = true;
      viser(el);
      teinter(el);
      if (!etait) Object.assign(F, but());
      demarrer();
    });
    document.addEventListener("focusout", (event) => {
      // Le focus passe à un autre lien au clavier : on laisse le viseur glisser jusqu'à lui.
      const suivant = event.relatedTarget;
      if (suivant && suivant.closest && suivant.closest(VISABLE)) return;
      clavier = false;
      aRevoir = true;
      demarrer();
    });
    window.addEventListener("scroll", () => {
      aRevoir = true;
      demarrer();
    }, { passive: true });
    window.addEventListener("resize", demarrer);
    // Clic dans une vidéo YouTube ou passage à une autre fenêtre : le viseur s'efface.
    window.addEventListener("blur", () => {
      souris = false;
      demarrer();
    });
    // Retour par le bouton Précédent : la souris n'est peut-être plus sur la page.
    window.addEventListener("pageshow", (event) => {
      if (!event.persisted) return;
      souris = false;
      clavier = false;
      demarrer();
    });
  }
});
