const fs = require('fs');
const path = require('path');

function copyRecursiveSync(src, dest) {
  var exists = fs.existsSync(src);
  var stats = exists && fs.statSync(src);
  var isDirectory = exists && stats.isDirectory();
  if (isDirectory) {
    if (!fs.existsSync(dest)) fs.mkdirSync(dest);
    fs.readdirSync(src).forEach(function(childItemName) {
      copyRecursiveSync(path.join(src, childItemName),
                        path.join(dest, childItemName));
    });
  } else {
    fs.copyFileSync(src, dest);
  }
}

// Copy everything from temp_repo to root
fs.readdirSync('./temp_repo').forEach(file => {
  if (file !== 'node_modules' && file !== '.git') {
    copyRecursiveSync(path.join('./temp_repo', file), path.join('.', file));
  }
});
console.log('Copy complete!');
