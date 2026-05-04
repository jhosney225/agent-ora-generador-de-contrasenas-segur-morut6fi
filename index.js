
```javascript
#!/usr/bin/env node

import Anthropic from '@anthropic-ai/sdk';
import * as crypto from 'crypto';
import * as readline from 'readline';

const client = new Anthropic();

// Color codes for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  red: '\x1b[31m',
  cyan: '\x1b[36m',
};

// Character sets for password generation
const charSets = {
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  numbers: '0123456789',
  symbols: '!@#$%^&*()_+-=[]{}|;:,.<>?',
};

// Calculate entropy of a password
function calculateEntropy(password) {
  // Determine character set size
  let charsetSize = 0;
  
  if (/[a-z]/.test(password)) charsetSize += charSets.lowercase.length;
  if (/[A-Z]/.test(password)) charsetSize += charSets.uppercase.length;
  if (/[0-9]/.test(password)) charsetSize += charSets.numbers.length;
  if (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(password)) charsetSize += charSets.symbols.length;
  
  // Entropy = log2(charsetSize^passwordLength)
  const entropy = password.length * Math.log2(charsetSize);
  
  return {
    entropy: entropy,
    charsetSize: charsetSize,
    strength: getStrengthLevel(entropy),
  };
}

// Get password strength level based on entropy
function getStrengthLevel(entropy) {
  if (entropy < 30) return 'Very Weak';
  if (entropy < 40) return 'Weak';
  if (entropy < 60) return 'Fair';
  if (entropy < 80) return 'Good';
  if (entropy < 120) return 'Strong';
  return 'Very Strong';
}

// Generate a random password
function generatePassword(length, options = {}) {
  const useLowercase = options.lowercase !== false;
  const useUppercase = options.uppercase !== false;
  const useNumbers = options.numbers !== false;
  const useSymbols = options.symbols !== false;
  
  let availableChars = '';
  if (useLowercase) availableChars += charSets.lowercase;
  if (useUppercase) availableChars += charSets.uppercase;
  if (useNumbers) availableChars += charSets.numbers;
  if (useSymbols) availableChars += charSets.symbols;
  
  if (availableChars.length === 0) {
    availableChars = charSets.lowercase + charSets.uppercase + charSets.numbers;
  }
  
  let password = '';
  const randomBytes = crypto.randomBytes(length);
  
  for (let i = 0; i < length; i++) {
    const randomIndex = randomBytes[i] % availableChars.length;
    password += availableChars[randomIndex];
  }
  
  return password;
}

// Format entropy display
function formatEntropy(entropyData) {
  const strengthColor = 
    entropyData.strength === 'Very Strong' || entropyData.strength === 'Strong' ? colors.green :
    entropyData.strength === 'Good' || entropyData.strength === 'Fair' ? colors.yellow :
    colors.red;
  
  return `
${colors.cyan}Entropy Analysis:${colors.reset}
  Entropy: ${colors.bright}${entropyData.entropy.toFixed(2)} bits${colors.reset}
  Character Set Size: ${colors.bright}${entropyData.charsetSize}${colors.reset}
  Strength: ${strengthColor}${colors.bright}${entropyData.strength}${colors.reset}
  `;
}

// Main interactive demo with Claude
async function runInteractiveDemo() {
  console.log(`${colors.cyan}${colors.bright}=== Secure Password Generator with Entropy Meter ===${colors.reset}\n`);
  
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });
  
  const question = (prompt) => new Promise(resolve => rl.question(prompt, resolve));
  
  try {
    // Initial demo
    console.log(`${colors.green}Generating initial password samples...${colors.reset}\n`);
    
    // Generate passwords of different lengths
    const passwords = [];
    for (let length of [8, 12, 16, 20]) {
      const pwd = generatePassword(length, {
        lowercase: true,
        uppercase: true,
        numbers: true,
        symbols: true,
      });
      const entropy = calculateEntropy(pwd);
      passwords.push({ password: pwd, entropy, length });
      
      console.log(`${colors.bright}Password (${length} chars):${colors.reset} ${colors.green}${pwd}${colors.reset}`);
      console.log(formatEntropy(entropy));
    }
    
    // Use Claude to analyze and provide recommendations
    console.log(`${colors.cyan}Consulting Claude for security analysis...${colors.reset}\n`);
    
    const analysisPrompt = `I have generated several passwords with different lengths and character sets. Here are the entropy calculations:

${passwords.map((p, i) => `Sample ${i + 1}: "${p.password}"
- Length: ${p.length} characters
- Entropy: ${p.entropy.entropy.toFixed(2)} bits
- Strength: ${p.entropy.strength}`).join('\n\n')}

Please