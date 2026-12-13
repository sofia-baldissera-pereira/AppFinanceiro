import { supabase } from '../../supabase.js';

const { data: { session }, error: erroSessao } =
    await supabase.auth.getSession();

if (erroSessao || !session) {
    window.location.href = '../Login/login.html';
}




async function listaCategoriaRelatorio() {
    
    //Buscar as categorias
    const { data: categorias, error: erroCategoria } = await supabase
    .from('categorias')
    .select('*')
    .order('nome');

    if(erroCategoria) {
        console.error('Erro ao listar categorias:', erroCategoria);
        return;
    }

    //Buscar os gastos
    const { data: gastos, error: erroGastos } = await supabase
    .from('gastos')
    .select('categoria_id, valor');

    //formatar valor
    const moeda = valor => Number(valor).toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL'
    });

    if(erroGastos) {
        console.error('Erro ao listar gastos:', erroGastos);
        return;
    }
    
    const lista = document.getElementById('listaCategorias');
    lista.innerHTML = "";

    categorias.forEach(categoria => {

        let total = 0;

        const gastosCategoria = gastos.filter(gasto => gasto.categoria_id === categoria.id);
        gastosCategoria.forEach(gasto => {
            total += Number(gasto.valor);
        });

        // porcentagem da barra
        const limite = Number(categoria.limite);
        const proporcao = limite > 0 ? total / limite : 0;
        const porcentagem = Math.min(Math.max(proporcao * 100, 0), 100);

        const card = document.createElement('div');
        card.classList.add('cardCategoria');

        const disponivel = limite - total;
        card.innerHTML = `
        <h3>${categoria.nome}</h3>
        <p>Limite: ${moeda(limite)}</p>
        <p>Total gasto: ${moeda(total)}</p>
        <p>Valor disponivel: ${moeda(disponivel)}</p>
        <div class="barra"><div class="barraPreenchida"></div></div>`

        if (total > categoria.limite) {
            card.classList.add('cardVermelho');
        }else{
            
            if (total <= categoria.limite && total >= (0.8 * categoria.limite)) {
                card.classList.add('cardAmarelo');
            }
            else {
                card.classList.add('cardVerde');
            }
        }

        lista.appendChild(card);

        // aplica a largura depois que o card entrou no DOM, para a transição animar
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                const preenchida = card.querySelector('.barraPreenchida');
                preenchida.style.width = porcentagem + '%';
            });
        });
    });
}
await listaCategoriaRelatorio()