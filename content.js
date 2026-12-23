// ======================================================
// ATALHOS PADRÃO DA EXTENSÃO
// ======================================================

const atalhos = {
    "#agra": "A Komeco agradece pelo contato e tenha uma ótima semana! Se precisar estaremos à disposição.",
    "#bdia": "Bom dia! Como posso ajudar?",
    "#btar": "Boa tarde! Como posso ajudar?",
    "#cola": "Olá, Cliente! Tudo bem? Meu nome é ####, e vou dar continuidade ao seu atendimento a partir de agora.",
    "#cpro": "Recebi a informação que você esta com dificuldades em relação a ####. Poderia me informar melhor sobre o que esta acontecendo?",
    "#algo": "Há algo mais que eu possa te ajudar?",
    "#semc": "Por falta de comunicação estamos encerrando o atendimento. Caso precise de algo, é só entrar em contato novamente.",
    "#almo": "Estamos inciando o nosso horário de almoço, mas assim que possível retornaremos o seu atendimento.",
    "#nuos": "Poderia me informar o número da OS para que eu possa verificar melhor a situação?",
    "#nser": "Poderia me informar o número de série do equipamento?",
    "nnfe": "Poderia me enviar a nota fiscal?",
    "#fime": "Estamos finalizando o nosso período de atendimento. Continuaremos amanhã a partir das 08:00."
};


// ======================================================
// BUSCAR ATALHOS CRIADOS PELO USUÁRIO
// ======================================================

async function obterAtalhosUsuario() {

    const resultado = await chrome.storage.local.get("atalhosUsuario");

    return resultado.atalhosUsuario || {};
}


// ======================================================
// SALVAR ATALHOS DO USUÁRIO
// ======================================================

async function salvarAtalhosUsuario(novosAtalhos) {

    await chrome.storage.local.set({
        atalhosUsuario: novosAtalhos
    });
}

function obterNomeCliente() {
    const elementos = document.querySelectorAll(".text-lg.font-semibold");
    for (const elemento of elementos) {
        const nome = elemento.textContent.trim();
        if (nome && nome.toLowerCase() !== "o nome do cliente fica aqui-") {
            return nome;
        }
    }
    return "Cliente";
}

function personalizarResposta(resposta) {
    return resposta.replace(/\bcliente\b/gi, obterNomeCliente());
}


// ======================================================
// CRIAR ITEM DA LISTA
// ======================================================

function criarItemAtalho(chave, resposta, usuario = false) {

    const li = document.createElement("li");

    const conteudo = document.createElement("div");
    conteudo.className = "atalho-conteudo";

    const gatilho = document.createElement("b");
    gatilho.textContent = chave;

    const separador = document.createTextNode(" → ");

    const texto = document.createElement("span");
    texto.textContent = resposta;

    conteudo.appendChild(gatilho);
    conteudo.appendChild(separador);
    conteudo.appendChild(texto);

    li.appendChild(conteudo);

    if (usuario) {

        const botoes = document.createElement("div");
        botoes.className = "atalho-acoes";

        const botaoEditar = document.createElement("button");
        botaoEditar.className = "editar-atalho";
        botaoEditar.textContent = "Editar";
        botaoEditar.onclick = () => {
            document.querySelector("#atalhos-modal")?.remove();
            abrirAdicionarAtalho({ chave, resposta });
        };
        botoes.appendChild(botaoEditar);

        const botaoExcluir = document.createElement("button");

        botaoExcluir.className = "excluir-atalho";
        botaoExcluir.textContent = "Excluir";

        botaoExcluir.onclick = async () => {

            const confirmar = confirm(
                `Deseja excluir o atalho ${chave}?`
            );

            if (!confirmar)
                return;

            const atalhosUsuario = await obterAtalhosUsuario();

            delete atalhosUsuario[chave];

            await salvarAtalhosUsuario(atalhosUsuario);

            li.remove();
        };

        botoes.appendChild(botaoExcluir);
        li.appendChild(botoes);
    }

    return li;
}


// ======================================================
// ABRIR JANELA DE AJUDA
// ======================================================

async function abrirAjuda() {

    if (document.querySelector("#atalhos-modal"))
        return;

    const atalhosUsuario = await obterAtalhosUsuario();

    const modal = document.createElement("div");

    modal.id = "atalhos-modal";

    const box = document.createElement("div");

    box.id = "atalhos-box";

    // --------------------------------------------------
    // TÍTULO
    // --------------------------------------------------

    const titulo = document.createElement("h2");

    titulo.textContent = "Atalhos disponíveis";

    box.appendChild(titulo);


    // --------------------------------------------------
    // TODOS OS ATALHOS
    // --------------------------------------------------

    const tituloUsuario = document.createElement("h3");

    tituloUsuario.textContent = "Atalhos disponíveis";

    box.appendChild(tituloUsuario);

    const listaUsuario = document.createElement("ul");

    listaUsuario.id = "atalhos-usuario-lista";

    for (const chave in atalhos) {
        listaUsuario.appendChild(
            criarItemAtalho(chave, atalhos[chave], false)
        );
    }

    const chavesUsuario = Object.keys(atalhosUsuario);

    if (chavesUsuario.length === 0 && Object.keys(atalhos).length === 0) {

        const vazio = document.createElement("li");

        vazio.className = "atalhos-vazio";

        vazio.textContent = "Nenhum atalho personalizado criado.";

        listaUsuario.appendChild(vazio);

    } else {
        for (const chave of chavesUsuario) {

            const item = criarItemAtalho(
                chave,
                atalhosUsuario[chave],
                true
            );

            listaUsuario.appendChild(item);
        }
    }

    box.appendChild(listaUsuario);


    // --------------------------------------------------
    // ÁREA DE BOTÕES
    // --------------------------------------------------

    const botoes = document.createElement("div");

    botoes.id = "atalhos-botoes";


    // BOTÃO ADICIONAR

    const adicionar = document.createElement("button");

    adicionar.id = "adicionarAtalho";

    adicionar.textContent = "Adicionar atalho";

    adicionar.onclick = () => {

        modal.remove();

        abrirAdicionarAtalho();
    };

    botoes.appendChild(adicionar);


    // BOTÃO FECHAR

    const fechar = document.createElement("button");

    fechar.id = "fecharAtalhos";

    fechar.textContent = "Fechar";

    fechar.onclick = () => modal.remove();

    botoes.appendChild(fechar);


    box.appendChild(botoes);

    modal.appendChild(box);

    document.body.appendChild(modal);
}


// ======================================================
// ABRIR JANELA PARA ADICIONAR ATALHO
// ======================================================

async function abrirAdicionarAtalho(atalhoExistente = null) {

    if (document.querySelector("#adicionar-modal"))
        return;

    const modal = document.createElement("div");

    modal.id = "adicionar-modal";


    const box = document.createElement("div");

    box.id = "adicionar-box";


    // --------------------------------------------------
    // TÍTULO
    // --------------------------------------------------

    const titulo = document.createElement("h2");

    titulo.textContent = atalhoExistente ? "Editar atalho" : "Novo atalho";

    box.appendChild(titulo);


    // --------------------------------------------------
    // CAMPO DO ATALHO
    // --------------------------------------------------

    const labelAtalho = document.createElement("label");

    labelAtalho.textContent = "Atalho";

    labelAtalho.setAttribute(
        "for",
        "novo-atalho"
    );

    box.appendChild(labelAtalho);


    const inputAtalho = document.createElement("input");

    inputAtalho.id = "novo-atalho";

    inputAtalho.type = "text";

    inputAtalho.placeholder = "#exemplo";
    if (atalhoExistente) inputAtalho.value = atalhoExistente.chave;

    box.appendChild(inputAtalho);


    // --------------------------------------------------
    // CAMPO DA RESPOSTA
    // --------------------------------------------------

    const labelResposta = document.createElement("label");

    labelResposta.textContent = "Resposta";

    labelResposta.setAttribute(
        "for",
        "nova-resposta"
    );

    box.appendChild(labelResposta);


    const textareaResposta = document.createElement("textarea");

    textareaResposta.id = "nova-resposta";

    textareaResposta.placeholder =
        "Digite a resposta pronta...";
    if (atalhoExistente) textareaResposta.value = atalhoExistente.resposta;

    box.appendChild(textareaResposta);


    // --------------------------------------------------
    // MENSAGEM DE ERRO
    // --------------------------------------------------

    const erro = document.createElement("p");

    erro.id = "atalho-erro";

    box.appendChild(erro);


    // --------------------------------------------------
    // BOTÕES
    // --------------------------------------------------

    const botoes = document.createElement("div");

    botoes.id = "adicionar-botoes";


    const cancelar = document.createElement("button");

    cancelar.id = "cancelarAtalho";

    cancelar.textContent = "Cancelar";

    cancelar.onclick = () => {

        modal.remove();

        abrirAjuda();
    };

    botoes.appendChild(cancelar);


    const salvar = document.createElement("button");

    salvar.id = "salvarAtalho";

    salvar.textContent = "Salvar";

    salvar.onclick = async () => {

        let chave = inputAtalho.value.trim();

        const resposta = textareaResposta.value.trim();


        // ----------------------------------------------
        // VALIDAR ATALHO
        // ----------------------------------------------

        if (!chave) {

            erro.textContent =
                "Digite um atalho.";

            return;
        }


        // Adiciona # automaticamente

        if (!chave.startsWith("#")) {

            chave = "#" + chave;
        }


        // ----------------------------------------------
        // VALIDAR RESPOSTA
        // ----------------------------------------------

        if (!resposta) {

            erro.textContent =
                "Digite uma resposta.";

            return;
        }


        // ----------------------------------------------
        // VERIFICAR SE É ATALHO PADRÃO
        // ----------------------------------------------

        if (Object.prototype.hasOwnProperty.call(
            atalhos,
            chave
        )) {

            erro.textContent =
                "Esse atalho já pertence à extensão.";

            return;
        }


        // ----------------------------------------------
        // BUSCAR ATALHOS EXISTENTES
        // ----------------------------------------------

        const atalhosUsuario =
            await obterAtalhosUsuario();


        // ----------------------------------------------
        // VERIFICAR DUPLICIDADE
        // ----------------------------------------------

        if (
            Object.prototype.hasOwnProperty.call(
                atalhosUsuario,
                chave
            ) && chave !== atalhoExistente?.chave
        ) {

            erro.textContent =
                "Você já possui um atalho com esse nome.";

            return;
        }


        // ----------------------------------------------
        // SALVAR
        // ----------------------------------------------

        if (atalhoExistente && chave !== atalhoExistente.chave) {
            delete atalhosUsuario[atalhoExistente.chave];
        }
        atalhosUsuario[chave] = resposta;

        await salvarAtalhosUsuario(
            atalhosUsuario
        );


        // ----------------------------------------------
        // FECHAR E ABRIR AJUDA NOVAMENTE
        // ----------------------------------------------

        modal.remove();

        abrirAjuda();
    };

    botoes.appendChild(salvar);


    box.appendChild(botoes);

    modal.appendChild(box);

    document.body.appendChild(modal);


    // Coloca o cursor no campo

    inputAtalho.focus();
}


// ======================================================
// DETECTAR OS ATALHOS DIGITADOS
// ======================================================

document.addEventListener("input", async (e) => {

    const campo = e.target;

    if (!campo.classList.contains("twemoji-input"))
        return;

    let texto = campo.innerText;


    // ==================================================
    // #HELP
    // ==================================================

    if (texto.trim().endsWith("#help")) {

        campo.innerText = "";

        campo.dispatchEvent(
            new Event("input", {
                bubbles: true
            })
        );

        abrirAjuda();

        return;
    }


    // ==================================================
    // #ADD
    // ==================================================

    if (texto.trim().endsWith("#add")) {

        campo.innerText = "";

        campo.dispatchEvent(
            new Event("input", {
                bubbles: true
            })
        );

        abrirAdicionarAtalho();

        return;
    }


    // ==================================================
    // ATALHOS PADRÃO
    // ==================================================

    for (
        const [gatilho, resposta]
        of Object.entries(atalhos)
    ) {

        if (texto.endsWith(gatilho)) {

            campo.innerText =
                texto.substring(
                    0,
                    texto.length - gatilho.length
                ) + personalizarResposta(resposta);


            moverCursorParaFinal(campo);

            campo.dispatchEvent(
                new Event("input", {
                    bubbles: true
                })
            );

            return;
        }
    }


    // ==================================================
    // ATALHOS DO USUÁRIO
    // ==================================================

    const atalhosUsuario =
        await obterAtalhosUsuario();


    for (
        const [gatilho, resposta]
        of Object.entries(atalhosUsuario)
    ) {

        if (texto.endsWith(gatilho)) {

            campo.innerText =
                texto.substring(
                    0,
                    texto.length - gatilho.length
                ) + personalizarResposta(resposta);


            moverCursorParaFinal(campo);

            campo.dispatchEvent(
                new Event("input", {
                    bubbles: true
                })
            );

            return;
        }
    }

});


// ======================================================
// MOVER CURSOR PARA O FINAL
// ======================================================

function moverCursorParaFinal(campo) {

    const range = document.createRange();

    const sel = window.getSelection();

    range.selectNodeContents(campo);

    range.collapse(false);

    sel.removeAllRanges();

    sel.addRange(range);
}
