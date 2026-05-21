import fetch from 'node-fetch';
async function run() {
  const res = await fetch("http://localhost:3000/demo/responses/coding/index.html");
  const text = await res.text();
  console.log("Length:", text.length);
  if (text.length < 1000) {
     console.log(text);
  }
}
run();
