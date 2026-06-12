const fs = require('fs');
const path = require('path');

const directoryPath = path.join(__dirname, 'src');

const replacements = [
  { regex: /bg-\[rgba\(10,16,37,0\.4\)\]/g, replacement: 'bg-[var(--glass-bg)]' },
  { regex: /border-white\/10/g, replacement: 'border-[var(--glass-border)]' },
  { regex: /border-white\/20/g, replacement: 'border-[var(--glass-border)]' },
  { regex: /text-white/g, replacement: 'text-[var(--foreground)]' },
  { regex: /bg-white\/5/g, replacement: 'bg-[var(--surface-hover)]' },
  { regex: /hover:bg-white\/10/g, replacement: 'hover:bg-[var(--surface-hover)]' },
  { regex: /hover:bg-white\/5/g, replacement: 'hover:bg-[var(--surface-hover)]' },
  { regex: /hover:text-white/g, replacement: 'hover:text-[var(--foreground)]' },
  { regex: /focus:text-white/g, replacement: 'focus:text-[var(--foreground)]' },
  { regex: /bg-\[var\(--surface-strong\)\]/g, replacement: 'bg-[var(--surface)]' },
  { regex: /text-black/g, replacement: 'text-[var(--foreground)]' },
  { regex: /bg-\[#020513\]/g, replacement: 'bg-[var(--background)]' },
];

function processDirectory(dirPath) {
  const files = fs.readdirSync(dirPath);

  files.forEach(file => {
    const fullPath = path.join(dirPath, file);
    if (fs.statSync(fullPath).isDirectory()) {
      processDirectory(fullPath);
    } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
      let content = fs.readFileSync(fullPath, 'utf8');
      let modified = false;

      replacements.forEach(({ regex, replacement }) => {
        if (regex.test(content)) {
          content = content.replace(regex, replacement);
          modified = true;
        }
      });

      if (modified) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`Updated: ${fullPath}`);
      }
    }
  });
}

processDirectory(directoryPath);
console.log('Color replacement complete!');
