#!/bin/bash

echo "================================================"
echo "  n8n-mcp 修復腳本"
echo "================================================"
echo ""

# 檢查 Node.js 版本
echo "📦 檢查 Node.js 版本..."
node --version
npm --version
echo ""

# 安裝 n8n-mcp
echo "⬇️  安裝 n8n-mcp 套件..."
npm install -g n8n-mcp

if [ $? -eq 0 ]; then
    echo "✅ n8n-mcp 安裝成功！"
else
    echo "❌ 安裝失敗，請檢查網路連線和 npm 配置"
    exit 1
fi

echo ""

# 檢查安裝位置
echo "📍 檢查安裝位置..."
N8N_MCP_PATH=$(which n8n-mcp)
if [ -n "$N8N_MCP_PATH" ]; then
    echo "✅ n8n-mcp 安裝在: $N8N_MCP_PATH"
else
    echo "⚠️  無法找到 n8n-mcp，可能需要設置 PATH"
    exit 1
fi

echo ""

# 測試執行
echo "🧪 測試 n8n-mcp..."
echo "發送測試請求..."

# 建立測試腳本
cat > /tmp/test_n8n_mcp.js << 'EOF'
const { spawn } = require('child_process');

const proc = spawn('n8n-mcp', [], {
  env: {
    ...process.env,
    MCP_MODE: 'stdio',
    LOG_LEVEL: 'error',
    DISABLE_CONSOLE_OUTPUT: 'true',
    N8N_API_URL: 'https://william-n8.zeabur.app/',
    N8N_API_KEY: 'your-n8n-api-key-here'
  }
});

let output = '';
const timeout = setTimeout(() => {
  console.log('❌ 測試超時');
  proc.kill();
  process.exit(1);
}, 5000);

proc.stdout.on('data', (data) => {
  output += data.toString();
  try {
    const response = JSON.parse(output);
    if (response.result) {
      clearTimeout(timeout);
      console.log('✅ n8n-mcp 測試成功！');
      console.log('可用工具數量:', response.result.tools?.length || 0);
      proc.kill();
      process.exit(0);
    }
  } catch (e) {
    // 繼續等待完整 JSON
  }
});

proc.stderr.on('data', (data) => {
  console.error('錯誤:', data.toString());
});

proc.on('error', (error) => {
  clearTimeout(timeout);
  console.log('❌ 執行失敗:', error.message);
  process.exit(1);
});

// 發送 tools/list 請求
const request = JSON.stringify({
  jsonrpc: '2.0',
  id: 1,
  method: 'tools/list',
  params: {}
}) + '\n';

proc.stdin.write(request);
EOF

node /tmp/test_n8n_mcp.js

if [ $? -eq 0 ]; then
    echo ""
    echo "================================================"
    echo "✅ n8n-mcp 已成功安裝並測試通過！"
    echo "================================================"
    echo ""
    echo "📝 請更新您的 Claude Desktop 配置："
    echo ""
    echo "將以下內容替換到您的 claude_desktop_config.json："
    echo ""
    cat << CONFIGEOF
{
  "mcpServers": {
    "notion": {
      "command": "npx",
      "args": ["-y", "@notionhq/notion-mcp-server"],
      "env": {
        "NOTION_API_KEY": "your-notion-api-key-here"
      }
    },
    "n8n-mcp": {
      "command": "$N8N_MCP_PATH",
      "args": [],
      "env": {
        "MCP_MODE": "stdio",
        "LOG_LEVEL": "error",
        "DISABLE_CONSOLE_OUTPUT": "true",
        "N8N_API_URL": "https://william-n8.zeabur.app/",
        "N8N_API_KEY": "your-n8n-api-key-here"
      }
    }
  }
}
CONFIGEOF
    echo ""
    echo "⚠️  注意：請將 \$N8N_MCP_PATH 替換為: $N8N_MCP_PATH"
    echo ""
    echo "🔄 更新配置後，請重啟 Claude Desktop"
else
    echo ""
    echo "❌ 測試失敗，請查看錯誤訊息"
    exit 1
fi
