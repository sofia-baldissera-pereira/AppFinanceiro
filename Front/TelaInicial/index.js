import { supabase } from '../../supabase.js';

const { data: { session }, error: erroSessao } =
    await supabase.auth.getSession();

if (erroSessao || !session) {
    window.location.href = '../Login/login.html';
}


const form = document.getElementById('formGasto');
//Listar Categorias:

async function ListarCategorias() {
 
    const { data: categorias, error } = await supabase
    .from('categorias')
    .select('*')
    .order('nome');

    if(error) {
        console.error('Erro ao listar categorias:', error);
        return;
    }

    const select = document.getElementById('categoria');

    select.innerHTML = '<option value="">Selecione uma categoria</option>';

    categorias.forEach(categoria => {
        const opcao = document.createElement('option');

        opcao.value = categoria.id;
        opcao.textContent = categoria.nome
        select.appendChild(opcao);
    })
}
await ListarCategorias();


//Cadastrar um gasto novo
form.addEventListener('submit', async function(event) {
    event.preventDefault();

    //recebendo os dados
    const valor = document.getElementById('valorId');
    const valorConvertido = Math.round(
        Number(valor.value.replace(',', '.')) * 100
    );

    const categoria = document.getElementById('categoria').value;
    const descricao = document.getElementById('descricaoId').value;

    const {data: {user}, error: erroUsuario } =
        await supabase.auth.getUser();
    
    if (erroUsuario || !user) {
        alert('Usuário não autenticado!');
        return;
    }

    const novoGasto = {
        user_id: user.id,
        valor: Number(valorConvertido / 100), //divide por 100 pra enviar o valor sem alteração pro banco
        categoria_id: Number(categoria),
        descricao: descricao
    };

    const {error} = await supabase
    .from('gastos')
    .insert(novoGasto);

    if(error) {
        console.error('Erro ao inserir gasto:', error);
        alert('Erro ao inserir gasto');
        return;
    }

    alert('Gasto inserido');
    form.reset(); //limpar os campos toda vez que cadastrar
    await ListarUltimosGastos(); // atualizar a lista de gastos recentes a cada cadastro

});

//Listar os últimos gastos
async function ListarUltimosGastos() {
    
    const { data: gastos, error, } = await supabase
    .from('gastos')
    .select(`id, valor, descricao, data_criacao, categorias (nome)`)
    .order('data_criacao', {ascending: false})
    .limit(3);

    if(error) {
        console.error('Erro ao listar gastos recentes: ', error);
        return;
    }

    const lista = document.getElementById('listaUltimosGastos');
    lista.innerHTML = '';

    if (gastos.length === 0) {
        lista.innerHTML = '<p style="color:#6f6674">Nenhum gastos registrado</p>';
        return;
    }

    gastos.forEach(gasto => {
        
        const moeda = valor => Number(valor).toLocaleString('pt-BR', {
            style: 'currency',
            currency: 'BRL',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2 //essas duas ultimas linhas definem que devem ser exibidas 2 casas decimais
        });

        const nomeCategoria = gasto.categorias?.nome || 'Não encontrada';

        const item = document.createElement('div');
        item.classList.add('itemGasto');
        item.innerHTML = `
        <span class="categoria">${nomeCategoria}</span>
        <span class="valor">${moeda(gasto.valor)}</span>`;

        lista.appendChild(item);
    });
}

await ListarUltimosGastos();

