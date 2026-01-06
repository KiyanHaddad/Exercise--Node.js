const fs = require("fs");
const process = require('process');
const axios = require("axios");

function isURL(str) {
  return str.startsWith("http://") || str.startsWith("https://");
}

function readFile(path) {
  return new Promise((resolve, reject) => {
    fs.readFile(path, "utf8", (err, data) => {
      if (err) return reject(err);
      resolve(data);
    });
  });
}

async function readURL(url) {
  const resp = await axios.get(url);
  return resp.data;
}

function writeToFile(filename, content) {
  return new Promise((resolve, reject) => {
    fs.writeFile(filename, content, "utf8", (err) => {
      if (err) return reject(err);
      resolve();
    });
  });
}

async function main() {
  let outFile = null;
  let input = null;
  if (process.argv[2] === "--out") {
    outFile = process.argv[3];
    input = process.argv[4];
  } else {
    input = process.argv[2];
  }

  try {
    const contents = isURL(input) ? await readURL(input) : await readFile(input);

    if (outFile) {
      try {
        await writeToFile(outFile, contents);
        // success: intentionally no console output
      } catch (err) {
        console.error(`Couldn't write ${outFile}:`);
        console.error(err.message);
        process.exit(1);
      }
    } else {
      console.log(contents);
    }
  } catch (err) {
    if (isURL(input)) {
      console.error(`Error fetching ${input}:`);
    } else {
      console.error(`Error reading ${input}:`);
    }
    console.error(err.message);
    process.exit(1);
  }
}

main();
