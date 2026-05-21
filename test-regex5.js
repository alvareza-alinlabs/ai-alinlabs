const codeBlockRegex = /```(\w+)?(?:\s+([a-zA-Z0-9_.\-\/]+))?[ \t]*\r?\n([\s\S]*?)(?:```|$)/g;
const str = "```js a.js\n111\n```\nSome text\n```html b.html\n222";
let match;
while ((match = codeBlockRegex.exec(str)) !== null) {
  console.log("MATCH:", match[1], match[2], "CONTENT:", match[3]);
}
