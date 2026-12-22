// ===============================
// 2. MODAL DE PROJETOS
// ===============================
const modal = document.getElementById("modalProjetos");
const abrir = document.getElementById("abrirProjetos");
const fechar = document.getElementById("fecharModal");

function fecharModalProjetos() {
    modal.classList.remove("ativo");
    document.body.style.overflow = "";
}

if (abrir && modal) {
    abrir.addEventListener("click", () => {
        modal.classList.add("ativo");
        document.body.style.overflow = "hidden";
    });
}
if (fechar && modal) {
    fechar.addEventListener("click", fecharModalProjetos);
}
if (modal) {
    window.addEventListener("click", (e) => {
        if (e.target === modal) fecharModalProjetos();
    });
    // Fecha com a tecla Escape
    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal.classList.contains("ativo")) fecharModalProjetos();
    });
}

// ===============================
// 4. CARROSSEL DE CERTIFICADOS
// ===============================
(function () {
    const track   = document.getElementById("certTrack");
    const btnPrev = document.getElementById("certPrev");
    const btnNext = document.getElementById("certNext");
    const dotsEl  = document.getElementById("certDots");

    if (!track || !btnPrev || !btnNext || !dotsEl) return;

    const cards = track.querySelectorAll(".cert-card");
    const total = cards.length;
    let current = 0;
    let timer;

    // Gera os dots dinamicamente
    cards.forEach((_, i) => {
        const dot = document.createElement("button");
        dot.className = "carrossel-dot" + (i === 0 ? " ativo" : "");
        dot.setAttribute("aria-label", `Certificado ${i + 1}`);
        dot.addEventListener("click", () => goTo(i));
        dotsEl.appendChild(dot);
    });

    function goTo(index) {
        current = (index + total) % total;
        track.style.transform = `translateX(-${current * 100}%)`;
        dotsEl.querySelectorAll(".carrossel-dot").forEach((d, i) => {
            d.classList.toggle("ativo", i === current);
        });
        resetTimer();
    }

    function resetTimer() {
        clearInterval(timer);
        timer = setInterval(() => goTo(current + 1), 5000);
    }

    btnPrev.addEventListener("click", () => goTo(current - 1));
    btnNext.addEventListener("click", () => goTo(current + 1));

    // Pausa o auto-play ao passar o mouse no carrossel
    const container = document.querySelector(".carrossel-container");
    if (container) {
        container.addEventListener("mouseenter", () => clearInterval(timer));
        container.addEventListener("mouseleave", resetTimer);
    }

    resetTimer();
})();

// Menu inferior: destaca a secao visivel
(function () {
    var items = document.querySelectorAll('.menu-inferior-item');
    if (!items.length || !('IntersectionObserver' in window)) return;
    var map = {};
    items.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (e.isIntersecting && map[e.target.id]) {
                items.forEach(function (a) { a.classList.remove('ativo'); });
                map[e.target.id].classList.add('ativo');
            }
        });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) {
        var el = document.getElementById(id);
        if (el) obs.observe(el);
    });
})();

// Deslize suave e lento ao clicar nas categorias
(function () {
    var links = document.querySelectorAll('a[href^="#"]');
    if (!links.length) return;
    function easeInOutCubic(t) {
        return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    }
    var animando = null;
    links.forEach(function (a) {
        a.addEventListener('click', function (ev) {
            var id = a.getAttribute('href').slice(1);
            var alvo = id && document.getElementById(id);
            if (!alvo) return;
            ev.preventDefault();
            var respiro = window.innerWidth <= 768 ? 16 : 96;
            var destino = Math.max(0, alvo.getBoundingClientRect().top + window.scrollY - respiro);
            if (document.documentElement.classList.contains('sem-animacao')) {
                window.scrollTo(0, destino);
                history.replaceState(null, '', '#' + id);
                return;
            }
            var inicio = window.scrollY;
            var distancia = destino - inicio;
            var duracao = Math.min(1400, Math.max(700, Math.abs(distancia) * 0.55));
            var comeco = null;
            if (animando) cancelAnimationFrame(animando);
            function passo(ts) {
                if (!comeco) comeco = ts;
                var p = Math.min(1, (ts - comeco) / duracao);
                window.scrollTo(0, inicio + distancia * easeInOutCubic(p));
                if (p < 1) {
                    animando = requestAnimationFrame(passo);
                } else {
                    animando = null;
                    history.replaceState(null, '', '#' + id);
                }
            }
            animando = requestAnimationFrame(passo);
        });
    });
})();
// Painel de acessibilidade
(function () {
    var botao = document.querySelector('.acessibilidade-botao');
    var painel = document.getElementById('acessibilidade-painel');
    if (!botao || !painel) return;
    var opcoes = painel.querySelectorAll('.acessibilidade-opcao');
    var salvas = {};
    try { salvas = JSON.parse(localStorage.getItem('acessibilidade') || '{}'); } catch (e) { salvas = {}; }
    function aplicar() {
        opcoes.forEach(function (op) {
            var nome = op.getAttribute('data-opcao');
            var ativo = !!salvas[nome];
            document.documentElement.classList.toggle(nome, ativo);
            op.setAttribute('aria-pressed', ativo ? 'true' : 'false');
        });
    }
    aplicar();
    botao.addEventListener('click', function () {
        var abrir = painel.hidden;
        painel.hidden = !abrir;
        botao.setAttribute('aria-expanded', abrir ? 'true' : 'false');
    });
    document.addEventListener('click', function (ev) {
        if (!painel.hidden && !ev.target.closest('.acessibilidade')) {
            painel.hidden = true;
            botao.setAttribute('aria-expanded', 'false');
        }
    });
    document.addEventListener('keydown', function (ev) {
        if (ev.key === 'Escape' && !painel.hidden) {
            painel.hidden = true;
            botao.setAttribute('aria-expanded', 'false');
            botao.focus();
        }
    });
    opcoes.forEach(function (op) {
        op.addEventListener('click', function () {
            var nome = op.getAttribute('data-opcao');
            salvas[nome] = !salvas[nome];
            try { localStorage.setItem('acessibilidade', JSON.stringify(salvas)); } catch (e) {}
            aplicar();
        });
    });
})();

// Menu PC: destaca a secao visivel
(function () {
    var links = document.querySelectorAll('.navegacao .menu-link');
    if (!links.length || !('IntersectionObserver' in window)) return;
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var obs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (e.isIntersecting && map[e.target.id]) {
                links.forEach(function (a) { a.classList.remove('ativo'); });
                map[e.target.id].classList.add('ativo');
            }
        });
    }, { rootMargin: '-40% 0px -55% 0px' });
    Object.keys(map).forEach(function (id) {
        var el = document.getElementById(id);
        if (el) obs.observe(el);
    });
})();
