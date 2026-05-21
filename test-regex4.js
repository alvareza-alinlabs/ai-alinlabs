const codeBlockRegex = /```(\w+)?(?:\s+([a-zA-Z0-9_.\-\/]+))?\s*\n([\s\S]*?)```/g;
const str = "```html index.html\r\n<html></html>\r\n```";
let match = codeBlockRegex.exec(str);
console.log(match);
