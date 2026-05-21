const codeBlockRegex = /```(\w+)?(?:\s+([a-zA-Z0-9_.\-\/]+))?\n([\s\S]*?)```/g;
const str = "```html index.html\n<html></html>\n```\n```tsx components/Header.tsx\nconst f = 1;\n```";
let match;
while ((match = codeBlockRegex.exec(str)) !== null) {
  console.log("lang:", match[1], "file:", match[2]);
}
