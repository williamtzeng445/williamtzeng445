# MCP Server 設置與測試指南

## 📋 快速總結

您的 MCP Server 配置測試結果：

| Server | 狀態 | 工具數量 | 說明 |
|--------|------|---------|------|
| **Notion** | ✅ 正常 | 19 | 完全可用 |
| **n8n-mcp** | ⚠️ 需要修復 | - | 需要預先安裝 |

---

## 🚀 快速開始

### 1️⃣ Notion MCP Server (已就緒)

**狀態**: ✅ 完全正常運作

您可以立即使用以下 Notion 功能：
- 建立和管理頁面
- 查詢資料庫
- 新增和編輯區塊
- 搜尋內容
- 管理評論

**無需任何額外操作！**

### 2️⃣ n8n-mcp Server (需要修復)

**狀態**: ⚠️ 需要預先安裝套件

**問題**: npx 每次啟動都需要下載套件，導致超時

**解決方案**: 執行修復腳本

```bash
# 在終端中執行
./fix_n8n_mcp.sh
```

或手動執行：

```bash
# 1. 安裝套件
npm install -g n8n-mcp

# 2. 驗證安裝
which n8n-mcp

# 3. 更新 Claude Desktop 配置（使用絕對路徑）
```

---

## 📁 生成的檔案

本次測試生成了以下檔案：

### 1. `mcp_config.json`
您的 MCP Server 配置檔案（已匯入）

### 2. `test_mcp_servers.js`
自動化測試腳本，可重複執行測試

**使用方式**:
```bash
node test_mcp_servers.js
```

### 3. `MCP_SERVER_TEST_REPORT.md`
詳細的測試報告，包含：
- 完整測試結果
- 每個 Server 的工具列表
- 問題分析
- 解決方案建議
- 效能指標

### 4. `fix_n8n_mcp.sh`
一鍵修復 n8n-mcp 的腳本

**使用方式**:
```bash
chmod +x fix_n8n_mcp.sh
./fix_n8n_mcp.sh
```

---

## 🔧 詳細設置步驟

### 方案 A: 使用修復腳本 (推薦)

```bash
# 1. 執行修復腳本
./fix_n8n_mcp.sh

# 2. 按照腳本輸出的指示更新配置

# 3. 重啟 Claude Desktop
```

### 方案 B: 手動設置

#### 步驟 1: 安裝 n8n-mcp
```bash
npm install -g n8n-mcp
```

#### 步驟 2: 找到安裝路徑
```bash
which n8n-mcp
# 輸出例如: /opt/node22/bin/n8n-mcp
```

#### 步驟 3: 更新 Claude Desktop 配置

在您的 `claude_desktop_config.json` 中，將：

```json
"n8n-mcp": {
  "command": "npx",
  "args": ["n8n-mcp"],
  ...
}
```

改為：

```json
"n8n-mcp": {
  "command": "/opt/node22/bin/n8n-mcp",  // 使用步驟 2 的實際路徑
  "args": [],
  ...
}
```

#### 步驟 4: 重啟 Claude Desktop

完全關閉並重新啟動 Claude Desktop 應用程式。

---

## 🧪 驗證安裝

### 重新測試所有 MCP Servers

```bash
node test_mcp_servers.js
```

成功的輸出應該顯示：

```
✅ 運作正常的 MCP Servers:
   - notion (19 個工具, ~6000ms)
   - n8n-mcp (4-8 個工具, ~2000ms)
```

### 在 Claude Desktop 中測試

1. 重啟 Claude Desktop
2. 開啟新對話
3. 檢查是否可以使用 MCP 工具
4. 嘗試執行 Notion 或 n8n 操作

---

## 📊 Notion MCP Server 功能

### 已驗證的 19 個工具

#### 🔹 用戶管理 (3 個工具)
- 檢索用戶資訊
- 列出所有用戶
- 獲取當前 bot 用戶

#### 🔹 資料庫操作 (4 個工具)
- 查詢資料庫
- 建立資料庫
- 更新資料庫
- 檢索資料庫資訊

#### 🔹 頁面操作 (4 個工具)
- 檢索頁面
- 建立頁面
- 更新頁面屬性
- 檢索頁面屬性項目

#### 🔹 區塊操作 (5 個工具)
- 檢索區塊子項
- 附加區塊子項
- 檢索區塊
- 更新區塊
- 刪除區塊

#### 🔹 其他功能 (3 個工具)
- 標題搜尋
- 檢索評論
- 建立評論

---

## 🌐 n8n API 驗證結果

### API 連線狀態
- ✅ 端點可訪問: `https://william-n8.zeabur.app/`
- ✅ API 認證正常
- ✅ HTTP 200 回應

### 可用的工作流程 (8 個)

1. **news scraper** - 新聞抓取器
2. **AI agent chat** - AI 代理聊天
3. **vibe n8n - mcp** - MCP 整合
4. **sub-workflow_get n8n workflow** - 獲取工作流程
5. **sub-search_n8n_workflow_mcp** - 搜尋工作流程
6. **sub-create_n8n_workflow_mcp** - 建立工作流程
7. **sub-update_n8n_workflow_mcp** - 更新工作流程
8. **US_Stock_Analysis_Pipeline** - 美股分析管道

---

## ⚠️ 常見問題

### Q1: n8n-mcp 仍然超時怎麼辦？

**答案**:
1. 確認已全域安裝: `npm list -g n8n-mcp`
2. 檢查路徑正確: `which n8n-mcp`
3. 使用絕對路徑而非 `npx`
4. 重啟 Claude Desktop

### Q2: Notion 工具無法使用？

**答案**:
1. 檢查 API Key 是否正確
2. 確認 Notion Integration 權限
3. 驗證網路連線
4. 查看 Claude Desktop 日誌

### Q3: 如何更新 MCP Server 版本？

**答案**:
```bash
# 更新全域套件
npm update -g n8n-mcp
npm update -g @notionhq/notion-mcp-server

# 或重新安裝
npm install -g n8n-mcp@latest
```

### Q4: 如何測試特定的 MCP Server？

**答案**:
修改 `test_mcp_servers.js`，只測試特定 Server：

```javascript
// 只測試 Notion
const serversToTest = {
  notion: config.mcpServers.notion
};
```

---

## 🔐 安全性建議

⚠️ **重要**: 配置檔案中包含敏感的 API 金鑰

### 建議措施

1. **不要分享配置檔案**
   - `mcp_config.json` 包含 API 金鑰
   - `MCP_SERVER_TEST_REPORT.md` 包含完整金鑰

2. **定期輪換金鑰**
   - Notion API Key
   - n8n API Key

3. **使用環境變數** (可選)
   ```bash
   export NOTION_API_KEY="your-key"
   export N8N_API_KEY="your-key"
   ```

4. **限制 API 權限**
   - 僅授予必要的 Notion 頁面權限
   - n8n API Key 使用最小權限原則

---

## 📚 相關文檔

### 官方文檔
- [Notion API](https://developers.notion.com/)
- [n8n Documentation](https://docs.n8n.io/)
- [Model Context Protocol](https://modelcontextprotocol.io/)
- [Claude Desktop](https://docs.anthropic.com/claude/docs/claude-desktop)

### 套件資訊
- [n8n-mcp on npm](https://www.npmjs.com/package/n8n-mcp)
- [@notionhq/notion-mcp-server](https://www.npmjs.com/package/@notionhq/notion-mcp-server)

---

## 📞 需要協助？

如果遇到問題：

1. **查看詳細報告**: `MCP_SERVER_TEST_REPORT.md`
2. **重新執行測試**: `node test_mcp_servers.js`
3. **執行修復腳本**: `./fix_n8n_mcp.sh`
4. **檢查日誌**: Claude Desktop 應用程式日誌

---

## ✅ 完成清單

設置完成後，您應該能夠：

- [x] ✅ Notion MCP Server 正常運作
- [ ] ⏳ n8n-mcp Server 需要修復
- [ ] 🔄 在 Claude Desktop 中測試功能
- [ ] 📝 備份配置檔案
- [ ] 🔐 檢查安全性設置

---

**文檔版本**: 1.0
**最後更新**: 2025-11-06
**測試環境**: Linux 4.4.0, Node.js v22
