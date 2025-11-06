#!/usr/bin/env node

const { spawn } = require('child_process');
const fs = require('fs');

// 讀取配置檔案
const config = JSON.parse(fs.readFileSync('./mcp_config.json', 'utf8'));

// 測試單個 MCP Server
async function testMCPServer(name, serverConfig) {
  console.log(`\n${'='.repeat(60)}`);
  console.log(`測試 MCP Server: ${name}`);
  console.log(`${'='.repeat(60)}`);

  return new Promise((resolve) => {
    const startTime = Date.now();
    let stdout = '';
    let stderr = '';
    let responseReceived = false;

    // 啟動 MCP Server 進程
    const proc = spawn(serverConfig.command, serverConfig.args, {
      env: { ...process.env, ...serverConfig.env },
      stdio: ['pipe', 'pipe', 'pipe']
    });

    // 設置超時
    const timeout = setTimeout(() => {
      if (!responseReceived) {
        console.log(`⏱️  超時：10秒內未收到回應`);
        proc.kill();
        resolve({ name, success: false, error: 'Timeout' });
      }
    }, 10000);

    proc.stdout.on('data', (data) => {
      stdout += data.toString();

      // 嘗試解析 JSON-RPC 回應
      try {
        const lines = stdout.split('\n');
        for (const line of lines) {
          if (line.trim()) {
            const response = JSON.parse(line);
            if (response.result && response.result.tools) {
              responseReceived = true;
              clearTimeout(timeout);

              const elapsed = Date.now() - startTime;
              console.log(`✅ 連線成功！(耗時: ${elapsed}ms)`);
              console.log(`\n📦 可用工具數量: ${response.result.tools.length}`);

              if (response.result.tools.length > 0) {
                console.log(`\n🔧 工具列表:`);
                response.result.tools.forEach((tool, idx) => {
                  console.log(`   ${idx + 1}. ${tool.name}`);
                  console.log(`      描述: ${tool.description || '無描述'}`);
                });
              }

              proc.kill();
              resolve({
                name,
                success: true,
                tools: response.result.tools,
                elapsed
              });
              return;
            }
          }
        }
      } catch (e) {
        // 繼續等待有效的 JSON
      }
    });

    proc.stderr.on('data', (data) => {
      stderr += data.toString();
    });

    proc.on('error', (error) => {
      clearTimeout(timeout);
      console.log(`❌ 啟動失敗: ${error.message}`);
      resolve({ name, success: false, error: error.message });
    });

    proc.on('close', (code) => {
      clearTimeout(timeout);
      if (!responseReceived) {
        console.log(`❌ 進程退出 (code: ${code})`);
        if (stderr) {
          console.log(`錯誤輸出:\n${stderr.substring(0, 500)}`);
        }
        resolve({ name, success: false, error: `Exit code ${code}`, stderr });
      }
    });

    // 發送 JSON-RPC 請求
    const request = JSON.stringify({
      jsonrpc: '2.0',
      id: 1,
      method: 'tools/list',
      params: {}
    }) + '\n';

    proc.stdin.write(request);
  });
}

// 主測試函數
async function main() {
  console.log('🚀 開始測試 MCP Servers...\n');
  console.log(`測試時間: ${new Date().toLocaleString('zh-TW')}`);

  const results = [];

  for (const [name, serverConfig] of Object.entries(config.mcpServers)) {
    const result = await testMCPServer(name, serverConfig);
    results.push(result);
  }

  // 輸出總結
  console.log(`\n${'='.repeat(60)}`);
  console.log('📊 測試總結');
  console.log(`${'='.repeat(60)}`);

  const successful = results.filter(r => r.success);
  const failed = results.filter(r => !r.success);

  console.log(`\n成功: ${successful.length}/${results.length}`);

  if (successful.length > 0) {
    console.log('\n✅ 運作正常的 MCP Servers:');
    successful.forEach(r => {
      console.log(`   - ${r.name} (${r.tools?.length || 0} 個工具, ${r.elapsed}ms)`);
    });
  }

  if (failed.length > 0) {
    console.log('\n❌ 連線失敗的 MCP Servers:');
    failed.forEach(r => {
      console.log(`   - ${r.name}: ${r.error}`);
    });
  }

  console.log('\n');
}

main().catch(console.error);
