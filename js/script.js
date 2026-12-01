'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const formatarMoeda = valor => valor.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });

    function numeroDoCampo(id) {
        const campo = document.getElementById(id);
        if (!campo || campo.value.trim() === '') return NaN;
        return Number(campo.value);
    }

    function mostrarResultado(id, valor) {
        const elemento = document.getElementById(id);
        if (elemento) elemento.textContent = formatarMoeda(valor);
    }

    // Exibe no resultado os dados que a pessoa informou na calculadora.
    function mostrarResumo(id, dados) {
        const elemento = document.getElementById(id);
        if (!elemento) return;
        elemento.replaceChildren();

        const titulo = document.createElement('strong');
        titulo.className = 'result-inputs-title';
        titulo.textContent = 'Dados informados';
        elemento.appendChild(titulo);

        dados.forEach(([rotulo, valor]) => {
            const linha = document.createElement('div');
            linha.className = 'result-row result-input-row';
            const nome = document.createElement('span');
            nome.textContent = rotulo;
            const dado = document.createElement('strong');
            dado.textContent = valor;
            linha.append(nome, dado);
            elemento.appendChild(linha);
        });
    }

    /* MODAIS */
    const modais = [...document.querySelectorAll('.modal-backdrop')];
    let ultimoBotaoAtivo = null;

    function abrirModal(modal, botao) {
        if (!modal) return;
        ultimoBotaoAtivo = botao || document.activeElement;
        modal.hidden = false;
        document.body.style.overflow = 'hidden';
        const primeiroControle = modal.querySelector('button, input');
        if (primeiroControle) primeiroControle.focus();
    }

    function fecharModal(modal) {
        if (!modal) return;
        modal.hidden = true;
        if (modais.every(item => item.hidden)) {
            document.body.style.overflow = '';
            if (ultimoBotaoAtivo && typeof ultimoBotaoAtivo.focus === 'function') {
                ultimoBotaoAtivo.focus();
            }
        }
    }

    document.querySelectorAll('[data-modal-target]').forEach(botao => {
        botao.addEventListener('click', () => {
            const idModal = botao.getAttribute('data-modal-target');
            abrirModal(document.getElementById(idModal), botao);
        });
    });

    document.querySelectorAll('[data-modal-close]').forEach(botao => {
        botao.addEventListener('click', () => fecharModal(botao.closest('.modal-backdrop')));
    });

    modais.forEach(modal => {
        modal.addEventListener('click', event => {
            if (event.target === modal) fecharModal(modal);
        });
    });

    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') {
            const modalAberto = modais.find(modal => !modal.hidden);
            if (modalAberto) fecharModal(modalAberto);
        }
    });

    /* 1. CALCULADORA DE DESCONTO */
    const formDesconto = document.getElementById('form-desconto');
    if (formDesconto) {
        formDesconto.addEventListener('submit', event => {
            event.preventDefault();
            const valor = numeroDoCampo('desc-valor');
            const percentual = numeroDoCampo('desc-percent');

            if (!Number.isFinite(valor) || !Number.isFinite(percentual) ||
                valor < 0 || percentual < 0 || percentual > 100) {
                alert('Informe um preço válido e um desconto entre 0% e 100%.');
                return;
            }

            const economia = valor * percentual / 100;
            mostrarResumo('resumo-desc', [
                ['Preço original:', formatarMoeda(valor)],
                ['Desconto aplicado:', `${percentual}%`]
            ]);
            mostrarResultado('out-desc-economia', economia);
            mostrarResultado('out-desc-final', valor - economia);
        });
    }

    /* 2. DIVISOR DE DESPESAS */
    const despesas = [];
    const listaDespesas = document.getElementById('lista-despesas');
    const campoDescricao = document.getElementById('desp-descricao');
    const campoValorDespesa = document.getElementById('desp-valor');

    function atualizarDespesas() {
        if (!listaDespesas) return;
        listaDespesas.replaceChildren();

        if (despesas.length === 0) {
            const aviso = document.createElement('p');
            aviso.textContent = 'Nenhuma despesa adicionada.';
            listaDespesas.appendChild(aviso);
        }

        despesas.forEach((despesa, indice) => {
            const linha = document.createElement('div');
            linha.className = 'despesa-item';

            const descricao = document.createElement('span');
            descricao.textContent = `${despesa.descricao}: ${formatarMoeda(despesa.valor)}`;

            const remover = document.createElement('button');
            remover.type = 'button';
            remover.className = 'btn-remover';
            remover.textContent = 'Remover';
            remover.setAttribute('aria-label', `Remover ${despesa.descricao}`);
            remover.addEventListener('click', () => {
                despesas.splice(indice, 1);
                atualizarDespesas();
            });

            linha.append(descricao, remover);
            listaDespesas.appendChild(linha);
        });

        const total = despesas.reduce((soma, item) => soma + item.valor, 0);
        mostrarResultado('out-desp-total', total);
    }

    const botaoAdicionar = document.getElementById('btn-adicionar-despesa');
    if (botaoAdicionar) {
        botaoAdicionar.addEventListener('click', () => {
            const descricao = campoDescricao ? campoDescricao.value.trim() : '';
            const valor = campoValorDespesa ? Number(campoValorDespesa.value) : NaN;

            if (!Number.isFinite(valor) || valor <= 0) {
                alert('Informe um valor maior que zero para a despesa.');
                if (campoValorDespesa) campoValorDespesa.focus();
                return;
            }

            despesas.push({
                descricao: descricao || `Despesa ${despesas.length + 1}`,
                valor
            });

            if (campoDescricao) campoDescricao.value = '';
            if (campoValorDespesa) campoValorDespesa.value = '';
            atualizarDespesas();
            if (campoDescricao) campoDescricao.focus();
        });
    }

    const formDespesas = document.getElementById('form-despesas');
    if (formDespesas) {
        formDespesas.addEventListener('submit', event => {
            event.preventDefault();
            const pessoas = numeroDoCampo('desp-pessoas');

            if (despesas.length === 0) {
                alert('Adicione pelo menos uma despesa antes de dividir.');
                return;
            }
            if (!Number.isInteger(pessoas) || pessoas < 1) {
                alert('Informe uma quantidade válida de pessoas.');
                return;
            }

            const total = despesas.reduce((soma, item) => soma + item.valor, 0);
            mostrarResumo('resumo-desp', [
                ['Despesas adicionadas:', String(despesas.length)],
                ...despesas.map((item, indice) => [`Despesa ${indice + 1} — ${item.descricao}:`, formatarMoeda(item.valor)]),
                ['Quantidade de pessoas:', String(pessoas)],
                ['Total das despesas:', formatarMoeda(total)]
            ]);
            mostrarResultado('out-desp-total', total);
            mostrarResultado('out-desp-pessoa', total / pessoas);
        });
    }

    /* 3. DIVISOR DE PARCELAS (Tabela Price) */
    const formParcelas = document.getElementById('form-parcelas');
    if (formParcelas) {
        formParcelas.addEventListener('submit', event => {
            event.preventDefault();
            const valor = numeroDoCampo('parc-valor');
            const quantidade = numeroDoCampo('parc-qtd');
            const juros = numeroDoCampo('parc-juros');

            if (!Number.isFinite(valor) || !Number.isInteger(quantidade) ||
                !Number.isFinite(juros) || valor <= 0 || quantidade < 1 ||
                quantidade > 120 || juros < 0) {
                alert('Confira o valor, a quantidade de parcelas e a taxa de juros.');
                return;
            }

            const taxa = juros / 100;
            const parcela = taxa === 0
                ? valor / quantidade
                : valor * taxa / (1 - Math.pow(1 + taxa, -quantidade));

            mostrarResumo('resumo-parc', [
                ['Valor da compra:', formatarMoeda(valor)],
                ['Quantidade de parcelas:', String(quantidade)],
                ['Juros ao mês:', `${juros}%`]
            ]);
            mostrarResultado('out-parc-mensal', parcela);
            mostrarResultado('out-parc-total', parcela * quantidade);
        });
    }

    /* 4. SIMULADOR DE INVESTIMENTOS
       Aportes mensais considerados no fim de cada mês. */
    const formInvestimentos = document.getElementById('form-investimentos');
    if (formInvestimentos) {
        formInvestimentos.addEventListener('submit', event => {
            event.preventDefault();
            const inicial = numeroDoCampo('inv-inicial');
            const mensal = numeroDoCampo('inv-mensal');
            const juros = numeroDoCampo('inv-taxa');
            const meses = numeroDoCampo('inv-meses');

            if (!Number.isFinite(inicial) || !Number.isFinite(mensal) ||
                !Number.isFinite(juros) || !Number.isInteger(meses) ||
                inicial < 0 || mensal < 0 || juros < 0 ||
                meses < 1 || meses > 600) {
                alert('Confira os valores informados para a simulação.');
                return;
            }

            const taxa = juros / 100;
            const montanteInicial = inicial * Math.pow(1 + taxa, meses);
            const montanteAportes = taxa === 0
                ? mensal * meses
                : mensal * (Math.pow(1 + taxa, meses) - 1) / taxa;
            const totalInvestido = inicial + mensal * meses;
            const montanteFinal = montanteInicial + montanteAportes;
            const rendimento = montanteFinal - totalInvestido;

            mostrarResumo('resumo-inv', [
                ['Investimento inicial:', formatarMoeda(inicial)],
                ['Aporte mensal:', formatarMoeda(mensal)],
                ['Rentabilidade mensal:', `${juros}%`],
                ['Prazo:', `${meses} meses`]
            ]);
            mostrarResultado('out-inv-aplicado', totalInvestido);
            mostrarResultado('out-inv-juros', rendimento);
            mostrarResultado('out-inv-total', montanteFinal);
        });
    }
});
