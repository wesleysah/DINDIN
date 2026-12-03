// Gera o valor da variável DINDIN_SENHA_HASH a partir de uma senha digitada aqui.
// Uso:  node criar-senha.mjs
// A senha aparece na tela enquanto você digita (só você está vendo) e não é guardada
// em lugar nenhum: só o hash é impresso.
import readline from 'node:readline/promises';
import crypto from 'node:crypto';

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
console.log('\n=== Criar a senha do DinDin ===\n');
const senha = (await rl.question('Digite a senha que você quer usar no site e aperte Enter:\n> ')).trim();
rl.close();

if (senha.length < 10) {
  console.log('\nSenha curta demais: use pelo menos 10 letras ou números. Rode o comando de novo.\n');
  process.exit(1);
}

const salt = crypto.randomBytes(16);
const chave = crypto.scryptSync(senha, salt, 64);
console.log('\nPronto! Sua senha é: ' + senha + '   (anote num lugar seguro)\n');
console.log('Agora copie a linha abaixo INTEIRA e cole na conversa com o Claude:\n');
console.log(`DINDIN_SENHA_HASH=scrypt:${salt.toString('hex')}:${chave.toString('hex')}`);
console.log('\nDepois feche ou limpe este terminal (comando: cls) para a senha sair da tela.\n');
