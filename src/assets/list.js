const fs = require('fs');
const path = require('path');

const folderPath = './village'; // Replace with the folder path you want to list

function getFilePaths(dir) {
  let filePaths = [];
  const files = fs.readdirSync(dir);

  files.forEach((file) => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      filePaths = filePaths.concat(getFilePaths(filePath)); // Recursively get files from subdirectories
    } else {
      const relativePath = path.relative(folderPath, filePath);
      filePaths.push(`village/${relativePath.replace(/\\/g, '/')}`); // Ensure Unix-style forward slashes
    }
  });

  return filePaths;
}

const filesList = getFilePaths(folderPath);
const jsonOutput = JSON.stringify(filesList, null, 2); // Convert to JSON format with pretty printing

fs.writeFileSync('filesList.json', jsonOutput); // Save the JSON to a file
