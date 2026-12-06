// Galeria dos projetos (pop-gallery): clicar numa foto de "Projetos" abre o projeto num
// cartão sobre o fundo desfocado. À esquerda, as fotos em carrossel: setas sobre a foto,
// bolinhas embaixo e arrastar com o dedo no celular. Depois da última foto volta para a
// primeira do mesmo projeto. À direita, a história e a ficha técnica, com botões discretos
// para o projeto anterior/próximo. Teclado: ← → trocam a foto, Esc fecha.
// Fotos e textos vêm de .portfolio-projects em index.html.
document.addEventListener('DOMContentLoaded', () => {
    const dialog = document.getElementById('gallery');
    const triggers = [...document.querySelectorAll('.portfolio-open')];
    if (!dialog || !triggers.length || typeof dialog.showModal !== 'function') return;

    const FICHA = [['tipo', 'Tipo'], ['local', 'Local'], ['ano', 'Ano'], ['area', 'Área']];
    const projects = [...document.querySelectorAll('.portfolio-projects > [data-projeto]')].map((el) => ({
        id: el.dataset.projeto,
        name: el.dataset.nome,
        tipo: el.dataset.tipo,
        facts: FICHA.filter(([k]) => el.dataset[k]).map(([k, label]) => [label, el.dataset[k]]),
        story: el.querySelector('.projeto-texto').innerHTML,
        photos: [...el.querySelectorAll('img')].map((im) => ({ src: im.getAttribute('src'), alt: im.alt })),
    }));
    if (!projects.length) return;

    const track = dialog.querySelector('.pop-track');
    const dots = dialog.querySelector('.pop-dots');
    const title = dialog.querySelector('.pop-title');
    const story = dialog.querySelector('.pop-story');
    const sheet = dialog.querySelector('.pop-sheet');
    const closeBtn = dialog.querySelector('.gallery-close');
    const cta = dialog.querySelector('.pop-cta');
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    let project = 0;
    let photo = 0;
    let target = null; // foto de destino durante uma troca animada
    let opener = null;
    let openedByKeyboard = false;

    function mark(index) {
        photo = index;
        dots.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', String(i === index)));
    }

    // Vai até a foto (em laço dentro do projeto). smooth=false para abrir já na foto certa.
    function goTo(index, smooth = true) {
        const n = projects[project].photos.length;
        const i = (index + n) % n;
        const moving = smooth && !reduce.matches && i !== photo;
        target = moving ? i : null; // até chegar, a rolagem não remarca as bolinhas do caminho
        track.scrollTo({ left: i * track.clientWidth, behavior: smooth && !reduce.matches ? 'smooth' : 'auto' });
        mark(i);
    }

    function showProject(index, photoIndex = 0) {
        project = (index + projects.length) % projects.length;
        const p = projects[project];
        title.textContent = p.name;
        cta.dataset.tipo = p.tipo || '';
        cta.dataset.projeto = p.name;
        story.innerHTML = p.story;
        sheet.replaceChildren(...p.facts.map(([label, value]) => {
            const row = document.createElement('div');
            const dt = document.createElement('dt');
            const dd = document.createElement('dd');
            dt.textContent = label;
            dd.textContent = value;
            row.append(dt, dd);
            return row;
        }));
        track.replaceChildren(...p.photos.map((ph, i) => {
            const slide = document.createElement('div');
            slide.className = 'pop-slide';
            slide.setAttribute('aria-roledescription', 'foto');
            slide.setAttribute('aria-label', `${i + 1} de ${p.photos.length}`);
            const im = document.createElement('img');
            im.src = ph.src;
            im.alt = ph.alt;
            im.decoding = 'async';
            slide.appendChild(im);
            return slide;
        }));
        dots.replaceChildren(...p.photos.map((ph, i) => {
            const b = document.createElement('button');
            b.type = 'button';
            b.className = 'pop-dot';
            b.setAttribute('aria-label', `Foto ${i + 1} de ${p.photos.length}`);
            b.addEventListener('click', () => goTo(i));
            return b;
        }));
        dialog.classList.toggle('is-single', p.photos.length < 2);
        dialog.setAttribute('aria-label', p.name);
        goTo(photoIndex, false);
    }

    // Arrastar/rolar o carrossel (dedo ou trackpad): a bolinha acompanha, já no meio do caminho
    track.addEventListener('scroll', () => {
        const i = Math.round(track.scrollLeft / track.clientWidth);
        if (target !== null) { if (i === target) target = null; return; }
        if (i !== photo) mark(i);
    }, { passive: true });
    // um toque no meio de uma troca devolve o controle ao dedo
    track.addEventListener('pointerdown', () => { target = null; });

    triggers.forEach((trigger) => {
        trigger.addEventListener('click', (e) => {
            opener = trigger;
            openedByKeyboard = e.detail === 0; // Enter/Espaço geram clique sem contagem de cliques
            const id = trigger.closest('.portfolio-item').dataset.projeto;
            const index = Math.max(0, projects.findIndex((p) => p.id === id));
            const src = trigger.querySelector('img').getAttribute('src');
            dialog.showModal(); // abre antes de posicionar: fechado, o carrossel não tem largura
            showProject(index, Math.max(0, projects[index].photos.findIndex((ph) => ph.src === src)));
            closeBtn.focus();
        });
    });

    dialog.querySelector('.pop-prev').addEventListener('click', () => goTo(photo - 1));
    dialog.querySelector('.pop-next').addEventListener('click', () => goTo(photo + 1));
    dialog.querySelector('.pop-project-prev').addEventListener('click', () => showProject(project - 1));
    dialog.querySelector('.pop-project-next').addEventListener('click', () => showProject(project + 1));
    closeBtn.addEventListener('click', () => dialog.close());
    // vai ao formulário: o foco não volta para a foto
    cta.addEventListener('click', () => { opener = null; dialog.close(); });

    // clique fora do cartão fecha
    dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });

    dialog.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(photo - 1); }
        if (e.key === 'ArrowRight') { e.preventDefault(); goTo(photo + 1); }
    });

    // janela mudou de tamanho: mantém a foto atual enquadrada
    window.addEventListener('resize', () => { if (dialog.open) goTo(photo, false); });

    // Aberta pelo teclado: o foco volta para a foto que abriu a galeria (com a moldura de foco).
    // Aberta com o mouse: o foco sai da foto, para a moldura não ficar presa depois que o mouse sai.
    dialog.addEventListener('close', () => {
        if (!opener) return;
        opener.focus({ preventScroll: true });
        if (!openedByKeyboard) opener.blur();
    });
});
