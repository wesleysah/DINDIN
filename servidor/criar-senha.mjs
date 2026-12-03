// Gera o valor da variável DINDIN_SENHA_HASH a partir de uma senha digitada aqui.
// Uso:  node criar-senha.mjs
// A senha não aparece na tela e não é guardada em lugar nenhum: só o hash é impresso.
import readline from 'node:readline';
import crypto from 'node:crypto';

function perguntaOculta(texto) {
  return new Promise((ok) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    process.stdout.write(texto);
    rl._writeToOutput = () => {};
    rl.question('', (resp) => { rl.close(); process.stdout.write('\n'); ok(resp); });
  });
}

const senha = await perguntaOculta('Senha nova do DinDin (mínimo 10 caracteres): ');
if (senha.length < 10) { console.error('Senha curta demais. Use pelo menos 10 caracteres.'); process.exit(1); }
const conf = await perguntaOculta('Repita a senha: ');
if (conf !== senha) { console.error('As senhas não conferem. Rode de novo.'); process.exit(1); }

const salt = crypto.randomBytes(16);
const chave = crypto.scryptSync(senha, salt, 64);
console.log('\nCopie a linha abaixo inteira. Na Hostinger, o nome da variável é DINDIN_SENHA_HASH e o valor é o que vem depois do "=":\n');
console.log(`DINDIN_SENHA_HASH=scrypt:${salt.toString('hex')}:${chave.toString('hex')}`);
