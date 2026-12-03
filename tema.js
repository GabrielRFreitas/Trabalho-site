/* Aplica o tema (claro ou escuro) antes de a página aparecer, para não piscar.
   Este arquivo é carregado no <head>; o botão que troca o tema fica em script.js. */

(() => {
    const CHAVE_TEMA = 'explore-brasil-tema';
    let tema = null;

    try {
        tema = localStorage.getItem(CHAVE_TEMA);
    } catch (erro) {
        // localStorage bloqueado: segue sem preferência salva.
    }

    // Sem escolha salva, segue a preferência do sistema operacional.
    if (tema !== 'claro' && tema !== 'escuro') {
        const prefereEscuro = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        tema = prefereEscuro ? 'escuro' : 'claro';
    }

    document.documentElement.dataset.tema = tema;
})();
