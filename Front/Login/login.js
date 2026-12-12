import { supabase } from '../../supabase.js';

const form = document.getElementById('formLogin');
const mensagem = document.getElementById('mensagem');

form.addEventListener('submit', async function(event) {
    event.preventDefault();

    const email = document.getElementById('Email').value;
    const senha = document.getElementById('Senha').value;

    const {data, error} = await supabase.auth.signInWithPassword({ //verificar o email e a senha
        email: email,
        password: senha
    });

    if(error) {
        alert('E-mail ou senha incorretos.');
        console.error(error);
        form.reset();
        return;
    }

    window.location.href = '../TelaInicial/index.html';
})