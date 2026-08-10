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
    "#fime": "Estamos finalizando o nosso período de atendimento. Continuaremos amanhã a partir das 08:00.",
};

function abrirAjuda() {

    if (document.querySelector("#atalhos-modal"))
        return;

    let lista = "";

    for (const chave in atalhos) {
        lista += `<li><b>${chave}</b> → ${atalhos[chave]}</li>`;
    }

    const modal = document.createElement("div");

    modal.id = "atalhos-modal";

    modal.innerHTML = `
        <div id="atalhos-box">

            <h2>Atalhos disponíveis</h2>

            <ul id="atalhos-lista">
                ${lista}
            </ul>

            <hr>
            <hr>

            <p>
                Para adicionar novos atalhos entre em contato com
                <b>Igor Rodrigues da Silva</b>.
            </p>

            <button id="fecharAtalhos">
                Fechar
            </button>

        </div>
    `;

    document.body.appendChild(modal);

    document
        .querySelector("#fecharAtalhos")
        .onclick = () => modal.remove();
}

document.addEventListener("input", (e) => {

    const campo = e.target;

    if (!campo.classList.contains("twemoji-input"))
        return;

    let texto = campo.innerText;

    // Abre a ajuda
    if (texto.trim().endsWith("#help")) {

        campo.innerText = "";

        campo.dispatchEvent(new Event("input", {
            bubbles: true
        }));

        abrirAjuda();

        return;
    }

    // Procura os atalhos
    for (const [gatilho, resposta] of Object.entries(atalhos)) {

        if (texto.endsWith(gatilho)) {

            campo.innerText = texto.replace(gatilho, resposta);

            // Move o cursor para o final
            const range = document.createRange();
            const sel = window.getSelection();

            range.selectNodeContents(campo);
            range.collapse(false);

            sel.removeAllRanges();
            sel.addRange(range);

            // Atualiza React/contenteditable
            campo.dispatchEvent(new Event("input", {
                bubbles: true
            }));

            return;
        }
    }

});