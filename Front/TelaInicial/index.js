import { supabase } from '../../supabase.js';

const { data: { session }, error: erroSessao } =
    await supabase.auth.getSession();

if (erroSessao || !session) {
    window.location.href = '../Login/login.html';
}


const form = document.getElementById('formGasto');

//Inserindo texto no h1
const h1 = document.getElementById('h1');
const user = "Sofia";
h1.textContent = `Gastando outra vez, ${user}`;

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
    const valor = document.getElementById('valorId').value;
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
        valor: Number(valor),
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

    gastos.forEach(gasto => {
        const opcao = document.createElement('h3');

        opcao.textContent = `R$ ${gasto.valor} - Categoria: ${gasto.categorias?.nome || 'Não encontrada'}`;

        lista.appendChild(opcao);
    });
}

await ListarUltimosGastos();

