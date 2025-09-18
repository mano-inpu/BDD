const sqlite3 = require("sqlite3").verbose(); //Biblioteca para Banco de dados
const { open } = require("sqlite"); //Variavel atribuida as funções do sqlite3
const prompt = require("prompt-sync")(); //Permite receber dados do usuário no terminal
const fs = require("fs"); //Permite ler e escrever arquivos HTML
const { setTimeout } = require("timers/promises");

//Função para criar a conexão com o banco de dados
async function conectar() {
    return open({
        filename: "tomatometro.db", //Nome do banco de dados
        driver: sqlite3.Database //Define o driver SQlite
    });
}
//Função para criar a tabela "filmes" caso ela não exista
async function criarTabela(db) {
    await db.exec(`
        CREATE TABLE IF NOT EXISTS filmes (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            titulo TEXT,
            nota REAL
        )
    `);
}

//Função para adicionar um filme ao banco de dados (CRUD - C = Create)
async function adicionarFilme(db) {
    try{
        let titulo = prompt("Digite o nome do filme: ");
        let nota = parseFloat(prompt("Digite a nota: "));
        await db.run("INSERT INTO filmes (titulo, nota) VALUES (?,?)", [titulo, nota]); //Inserindo os valores ao minha tabela filmes
        console.log(`✅ Filme ${titulo} adicionado com nota ${nota}`); //Feedback de funcionamento
    } catch (error){
        console.log("Erro ao adicionar a Tabela", error.message);
    }
}

//Função para listar todos os filmes (CRUD - R read)
async function listarFilmes(db) {
    try{ //tentativa de leitura da DB
        const filmes = await db.all("SELECT * FROM filmes"); //Busca todos os filmes
        console.log("\n Lista de Filmes - Tomatômetro 🍅");
        filmes.forEach(r => {
            console.log(`${r.id} - ${r.titulo} | ${r.nota} `);//Mostra cada filme com ID, tpitulo e nota
        });
    }catch (error){ //Caso não consiga ler ele retorna um erro
        console.log("Erro ao ler a lista", error.message);
    }
}

//Função para atualizar a nota de um filme (CRUD - U - Update)
async function atualizarNota(db) {
    try{
        let id = prompt("Digite o ID do filme: "); 
        let novaNota = parseFloat(prompt("Digite a nota do filme: ")); 
        await db.run("UPDATE filmes SET nota = ? WHERE id = ?",[novaNota, id]);//Atualiza a nota apartir do ID do filme
        console.log(`✅ Nota do filme ${id} atualizada para ${novaNota}`);
    }catch (error){
        console.log("Erro a atualizar o Banco de dados", error.message);
    }
}

//Função para Deletar um filme (CRUD - D - Delete)
async function deletarFilme(db) {
    try{
        let id = prompt("Digite o ID do filme: ");
        await db.run("DELETE FROM filmes WHERE id = ?", [id]);
        console.log(`✅ Filme deletado com sucesso ${id}`);
    }catch (error){
        console.log("Erro ao deletar filme", error.message)
    }
}


//Função do menu principal 
async function menu(db) {
    while(true){
        try{
            console.log("\n====🍅🎬 TOMATÔMETRO 🍅🎬===")
            console.log("1 - Adicionar Filme");
            console.log("2 - Listar Filme");
            console.log("3 - Atualizar Filme");
            console.log("4 - Deletar Filme");
            console.log("5 - Sair");
            let opcao = prompt("Escolha uma opção: ");

            switch (opcao){
                case "1": await adicionarFilme(db); break;
                case "2": await listarFilmes(db); break;
                case "3": await atualizarNota(db); break;
                case "4": await deletarFilme(db); break;
                case "5": await console.log("Saindo..."); process.exit();
                default: console.log("Opção Invalida")

            }
        }catch (error){
            console.log("Erro de opção", error.message);
        }
    }
    setTimeout(() => menu(db), 500);
}
//Função auto-executável 
(async () => {
    const db = await conectar(); //Conecta ao banco de dados
    await criarTabela(db); //Cria a tabela, caso já exista conecta a tabela
    menu(db); //Inicia o menu
})();