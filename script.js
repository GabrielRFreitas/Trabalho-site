/* Comportamentos do site Explore Brasil.
   Cada bloco só é executado na página que tem os elementos dele.
   A biblioteca Leaflet (lib/leaflet/leaflet.js) é carregada só na página de Destinos. */

// Marca que o JavaScript está ativo: o CSS só recolhe o menu no celular quando esta classe existe.
document.documentElement.classList.add('js');

/* ---------- Funções auxiliares ---------- */

// Lê um valor do localStorage sem quebrar a página se o armazenamento estiver bloqueado.
const lerArmazenado = (chave) => {
    try {
        return localStorage.getItem(chave);
    } catch (erro) {
        return null;
    }
};

const salvarArmazenado = (chave, valor) => {
    try {
        localStorage.setItem(chave, valor);
    } catch (erro) {
        // Sem armazenamento disponível (ex.: navegação privada): a página continua funcionando.
    }
};

/* ---------- Modo claro/escuro ---------- */
(() => {
    const botao = document.querySelector('.tema-botao');
    if (!botao) return;

    const CHAVE_TEMA = 'explore-brasil-tema';
    const raiz = document.documentElement;

    // Deixa o botão coerente com o tema que tema.js aplicou ao carregar a página.
    const atualizarBotao = () => {
        const escuro = raiz.dataset.tema === 'escuro';
        botao.setAttribute('aria-pressed', String(escuro));
        botao.setAttribute('aria-label', escuro ? 'Ativar tema claro' : 'Ativar tema escuro');
    };

    botao.hidden = false;
    atualizarBotao();

    botao.addEventListener('click', () => {
        const novoTema = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro';
        raiz.dataset.tema = novoTema;
        salvarArmazenado(CHAVE_TEMA, novoTema);
        atualizarBotao();
    });
})();

/* ---------- Menu hambúrguer ---------- */
(() => {
    const botao = document.querySelector('.menu-botao');
    const menu = document.getElementById('menu-principal');
    if (!botao || !menu) return;

    botao.hidden = false;

    const definirMenu = (aberto) => {
        botao.setAttribute('aria-expanded', String(aberto));
        botao.setAttribute('aria-label', aberto ? 'Fechar menu' : 'Abrir menu');
        menu.classList.toggle('aberto', aberto);
    };

    botao.addEventListener('click', () => {
        definirMenu(botao.getAttribute('aria-expanded') !== 'true');
    });

    // A tecla Esc fecha o menu e devolve o foco ao botão.
    document.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape' && menu.classList.contains('aberto')) {
            definirMenu(false);
            botao.focus();
        }
    });
})();

/* ---------- Filtro de destinos por estilo ---------- */
(() => {
    const filtro = document.querySelector('.filtro');
    if (!filtro) return;

    const botoes = filtro.querySelectorAll('button[data-filtro]');
    const cartoes = document.querySelectorAll('#lista-destinos [data-estilo]');
    const status = document.getElementById('filtro-status');
    const nomes = { praia: 'de praia', serra: 'de serra', natureza: 'de natureza' };
    // Endereços usados pelos links das outras páginas (ex.: destinos.html#praias).
    const ancoras = { '#praias': 'praia', '#serra': 'serra', '#natureza': 'natureza' };

    filtro.hidden = false;

    const aplicarFiltro = (estilo) => {
        let visiveis = 0;

        cartoes.forEach((cartao) => {
            const mostrar = estilo === 'todos' || cartao.dataset.estilo === estilo;
            cartao.hidden = !mostrar;
            if (mostrar) visiveis++;
        });

        botoes.forEach((botao) => {
            botao.setAttribute('aria-pressed', String(botao.dataset.filtro === estilo));
        });

        const plural = visiveis === 1 ? '' : 's';
        const complemento = estilo === 'todos' ? '' : ` ${nomes[estilo]}`;
        status.textContent = `Mostrando ${visiveis} destino${plural}${complemento}.`;

        // Avisa outras partes da página (o mapa) que o filtro mudou.
        document.dispatchEvent(new CustomEvent('filtro-alterado', { detail: { estilo } }));
    };

    botoes.forEach((botao) => {
        botao.addEventListener('click', () => aplicarFiltro(botao.dataset.filtro));
    });

    // Também filtra se o endereço mudar sem recarregar a página (ex.: #praias → #natureza).
    window.addEventListener('hashchange', () => {
        if (ancoras[location.hash]) aplicarFiltro(ancoras[location.hash]);
    });

    // O mapa é criado depois deste bloco; o filtro inicial é aplicado quando a página termina de montar.
    document.addEventListener('DOMContentLoaded', () => {
        aplicarFiltro(ancoras[location.hash] || 'todos');
    });
})();

/* ---------- Mapa dos destinos (biblioteca Leaflet) ---------- */
(() => {
    const elementoMapa = document.getElementById('mapa-destinos');
    if (!elementoMapa) return;

    const aviso = document.getElementById('mapa-aviso');

    // Se o arquivo da biblioteca não carregou, mostra um aviso no lugar do mapa.
    if (typeof L === 'undefined') {
        elementoMapa.hidden = true;
        aviso.hidden = false;
        return;
    }

    // Cores dos marcadores por estilo (as mesmas da legenda em style.css).
    const cores = { praia: '#0b78b5', serra: '#c2560f', natureza: '#2b8a3e' };

    const mapa = L.map(elementoMapa, { scrollWheelZoom: false });

    // Imagens do mapa (blocos) do serviço gratuito da Esri, carregadas da internet; o crédito é obrigatório.
    L.tileLayer('https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}', {
        maxZoom: 18,
        attribution: 'Mapa &copy; <a href="https://www.esri.com/">Esri</a> e colaboradores'
    }).on('tileerror', () => {
        aviso.hidden = false;
    }).addTo(mapa);

    // Cria um marcador para cada cartão da lista, usando as coordenadas do próprio HTML.
    const marcadores = Array.from(document.querySelectorAll('#lista-destinos [data-lat]')).map((cartao) => {
        const nome = cartao.querySelector('h3').textContent;
        const link = cartao.querySelector('a');
        const estilo = cartao.dataset.estilo;

        // Conteúdo do balão montado com elementos do DOM.
        const balao = document.createElement('div');
        const titulo = document.createElement('strong');
        titulo.textContent = nome;
        const roteiro = document.createElement('a');
        roteiro.href = link.getAttribute('href');
        roteiro.textContent = link.textContent;
        balao.append(titulo, roteiro);

        const marcador = L.circleMarker([Number(cartao.dataset.lat), Number(cartao.dataset.lng)], {
            radius: 10,
            color: '#ffffff',
            weight: 2,
            fillColor: cores[estilo],
            fillOpacity: 1
        }).bindPopup(balao).bindTooltip(nome);

        return { marcador, estilo };
    });

    // Mostra só os marcadores do estilo escolhido e ajusta o enquadramento.
    const mostrarEstilo = (estilo) => {
        const visiveis = [];
        mapa.closePopup();

        marcadores.forEach((item) => {
            if (estilo === 'todos' || item.estilo === estilo) {
                item.marcador.addTo(mapa);
                visiveis.push(item.marcador.getLatLng());
            } else {
                item.marcador.remove();
            }
        });

        mapa.fitBounds(L.latLngBounds(visiveis), { padding: [50, 50], maxZoom: 7 });
    };

    document.addEventListener('filtro-alterado', (evento) => mostrarEstilo(evento.detail.estilo));
    mostrarEstilo('todos');
})();

/* ---------- Checklist da mala ---------- */
(() => {
    const lista = document.getElementById('checklist-mala');
    if (!lista) return;

    const CHAVE_CHECKLIST = 'explore-brasil-checklist-mala';
    const caixas = lista.querySelectorAll('input[type="checkbox"]');
    const barra = document.getElementById('checklist-progresso');
    const texto = document.getElementById('checklist-texto');
    const limpar = document.getElementById('checklist-limpar');
    const painel = lista.closest('.checklist');

    // Lê os itens salvos; se o valor estiver corrompido, começa com a lista vazia.
    const lerSalvos = () => {
        try {
            const salvos = JSON.parse(lerArmazenado(CHAVE_CHECKLIST));
            return Array.isArray(salvos) ? salvos : [];
        } catch (erro) {
            return [];
        }
    };

    const atualizarProgresso = () => {
        const marcados = Array.from(caixas).filter((caixa) => caixa.checked).map((caixa) => caixa.value);
        const total = caixas.length;
        const feitos = marcados.length;

        salvarArmazenado(CHAVE_CHECKLIST, JSON.stringify(marcados));
        barra.max = total;
        barra.value = feitos;
        texto.textContent = feitos === total
            ? `Tudo pronto! ${total} de ${total} itens na mala.`
            : `${feitos} de ${total} itens na mala.`;
        painel.classList.toggle('completo', feitos === total);
    };

    const salvos = lerSalvos();
    caixas.forEach((caixa) => {
        caixa.checked = salvos.includes(caixa.value);
        caixa.addEventListener('change', atualizarProgresso);
    });

    limpar.hidden = false;
    limpar.addEventListener('click', () => {
        caixas.forEach((caixa) => {
            caixa.checked = false;
        });
        atualizarProgresso();
    });

    atualizarProgresso();
})();

/* ---------- Validação do formulário de contato ---------- */
(() => {
    const form = document.getElementById('form-contato');
    if (!form) return;

    const sucesso = document.getElementById('form-sucesso');
    const emailValido = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    // Cada campo tem uma função que devolve a mensagem de erro, ou '' se estiver certo.
    const regras = {
        nome: (valor) => {
            if (!valor) return 'Informe seu nome.';
            if (valor.length < 2) return 'O nome precisa ter pelo menos 2 letras.';
            return '';
        },
        email: (valor) => {
            if (!valor) return 'Informe seu e-mail.';
            if (!emailValido.test(valor)) return 'Digite um e-mail válido, como nome@exemplo.com.';
            return '';
        },
        destino: (valor) => (valor ? '' : 'Escolha um destino da lista.'),
        mensagem: (valor) => {
            if (!valor) return 'Escreva uma mensagem.';
            if (valor.length < 10) return 'A mensagem precisa ter pelo menos 10 caracteres.';
            return '';
        }
    };
    const nomesCampos = Object.keys(regras);

    // Com JavaScript ativo, a validação do grupo substitui a validação nativa do navegador.
    form.noValidate = true;

    const validarCampo = (nome) => {
        const campo = form.elements[nome];
        const erro = document.getElementById(`erro-${nome}`);
        const mensagem = regras[nome](campo.value.trim());

        erro.textContent = mensagem;
        if (mensagem) {
            campo.setAttribute('aria-invalid', 'true');
        } else {
            campo.removeAttribute('aria-invalid');
        }
        return !mensagem;
    };

    // Os erros aparecem ao enviar; depois disso, cada um some assim que o campo é corrigido.
    nomesCampos.forEach((nome) => {
        const campo = form.elements[nome];
        const tipoEvento = campo.tagName === 'SELECT' ? 'change' : 'input';
        campo.addEventListener(tipoEvento, () => {
            if (campo.getAttribute('aria-invalid') === 'true') validarCampo(nome);
        });
    });

    form.addEventListener('submit', (evento) => {
        evento.preventDefault();
        sucesso.hidden = true;

        // Valida todos os campos (para mostrar todos os erros de uma vez) e guarda o primeiro inválido.
        const invalidos = nomesCampos.filter((nome) => !validarCampo(nome));
        if (invalidos.length > 0) {
            form.elements[invalidos[0]].focus();
            return;
        }

        const primeiroNome = form.elements.nome.value.trim().split(' ')[0];
        const destino = form.elements.destino.value;
        sucesso.querySelector('p').textContent = destino === 'Ainda não decidi'
            ? `Obrigado, ${primeiroNome}! Que tal dar uma olhada nos nossos destinos para escolher o seu?`
            : `Obrigado, ${primeiroNome}! Anotamos seu interesse em ${destino}. Boa viagem!`;
        sucesso.hidden = false;
        form.reset();
        sucesso.focus();
    });
})();
