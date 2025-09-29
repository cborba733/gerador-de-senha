
// Gerador de senha seguro (usa crypto.getRandomValues)
const lower = "abcdefghijklmnopqrstuvwxyz";
const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const numbers = "0123456789";
const symbols = "!@#$%^&*()-_=+[]{};:,.<>/?`~|\"\\\'";

const lengthEl = document.getElementById('length');
const lenVal = document.getElementById('len-val');
const lowerEl = document.getElementById('lower');
const upperEl = document.getElementById('upper');
const numbersEl = document.getElementById('numbers');
const symbolsEl = document.getElementById('symbols');
const generateBtn = document.getElementById('generate');
const copyBtn = document.getElementById('copy');
const passwordEl = document.getElementById('password');
const strengthEl = document.getElementById('strength');

lengthEl.addEventListener('input', ()=>{ lenVal.textContent = lengthEl.value; });

function secureRandomIndex(max){
  // retorna inteiro aleatório em [0, max)
  const uint32 = new Uint32Array(1);
  window.crypto.getRandomValues(uint32);
  return uint32[0] % max;
}

function buildCharset(){
  let set = "";
  if(lowerEl.checked) set += lower;
  if(upperEl.checked) set += upper;
  if(numbersEl.checked) set += numbers;
  if(symbolsEl.checked) set += symbols;
  return set;
}

function generatePassword(len){
  const charset = buildCharset();
  if(!charset) return "";
  let pass = "";
  // garantir que pelo menos um de cada categoria selecionada esteja presente
  const required = [];
  if(lowerEl.checked) required.push(lower);
  if(upperEl.checked) required.push(upper);
  if(numbersEl.checked) required.push(numbers);
  if(symbolsEl.checked) required.push(symbols);

  for(let i=0;i<required.length && i<len;i++){
    const chunk = required[i];
    pass += chunk[secureRandomIndex(chunk.length)];
  }
  for(let i=pass.length;i<len;i++){
    pass += charset[secureRandomIndex(charset.length)];
  }
  // embaralhar usando Fisher-Yates com crypto
  const arr = pass.split('');
  for(let i=arr.length-1;i>0;i--){
    const j = secureRandomIndex(i+1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join('');
}

function estimateStrength(pw){
  let score = 0;
  if(pw.length >= 8) score++;
  if(pw.length >= 12) score++;
  if(/[a-z]/.test(pw)) score++;
  if(/[A-Z]/.test(pw)) score++;
  if(/[0-9]/.test(pw)) score++;
  if(/[^A-Za-z0-9]/.test(pw)) score++;
  // pontuação de 0..6
  if(score <= 2) return {text: 'Fraca', color: 'red'};
  if(score <= 4) return {text: 'Média', color: 'orange'};
  return {text: 'Forte', color: 'green'};
}

generateBtn.addEventListener('click', ()=>{
  const len = Number(lengthEl.value);
  const pw = generatePassword(len);
  passwordEl.value = pw;
  const s = estimateStrength(pw);
  strengthEl.textContent = `Força: ${s.text} (${pw.length} caracteres)`;
  strengthEl.style.color = s.color;
});

copyBtn.addEventListener('click', async ()=>{
  if(!passwordEl.value) return;
  try{
    await navigator.clipboard.writeText(passwordEl.value);
    copyBtn.textContent = 'Copiado!';
    setTimeout(()=>copyBtn.textContent = 'Copiar', 1200);
  }catch(e){
    alert('Não foi possível copiar: ' + e);
  }
});

// gerar uma senha inicial
generateBtn.click();
