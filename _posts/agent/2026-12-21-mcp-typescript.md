---
layout: post
title: "让 AI 真正连接外部世界：MCP 原理与 TypeScript 实战"
description: "先用 USB-C 的比方讲清 MCP 是什么、Host / Client / Server 怎么配合，再按 TypeScript 实战把 EVE Online 价格查询做成 MCP Server，接到 Claude Desktop，并发布成 npm 包。"
author: sal
categories: agent
date: 2026-12-21 15:12:09 +0800
image: assets/images/agent/mcp-typescript/cover.png
---

## 一、AI 不应该只会聊天，还应该能够帮我们做事

现在我们使用 ChatGPT、Claude 这类 AI 产品时，通常会有这样的体验：

你可以问它：

- JavaScript 中的 Promise 是什么？
    
- 帮我写一个 Python 脚本。
    
- 解释一下某段代码为什么报错。
    
- 帮我规划一次旅行。
    

AI 可以给出非常不错的回答。

但如果我们继续提出一些实际问题呢？

比如：

- 帮我查询一下京东上某款商品的价格。
    
- 看看我最近的 GitHub 项目有哪些 Issue。
    
- 查询一下 PostgreSQL 数据库中的用户数量。
    
- 帮我检查今天的日历安排。
    
- 查询 EVE Online 中某个物品在 Jita 的最低卖价。
    

这时候，AI 就遇到了一个问题：

**它虽然知道应该怎么做，却不一定拥有执行这些操作的能力。**

AI 本身并不能天然访问你的数据库、GitHub、浏览器、文件系统或者各种第三方服务。

即使它知道京东是什么，也不意味着它能够直接访问京东的实时商品数据。

过去，我们通常需要为每个 AI 应用单独开发各种接口，让 AI 能够连接外部系统。

这不仅麻烦，而且不同 AI 应用之间很难共享这些集成能力。

有没有一种标准，可以让 AI 应用使用统一的方式连接各种外部工具？

这就是 MCP 要解决的问题。

## 二、MCP 是什么？

MCP，全称是 Model Context Protocol，中文可以理解为：

**模型上下文协议。**

它是一个开放标准，用于连接 AI 应用与外部数据源、工具和工作流。

简单来说：

**MCP 就是 AI 世界里的 USB-C 接口。**

我们可以用 USB-C 来理解它。

以前，不同设备可能需要不同的数据线：

- 手机使用一种接口。
    
- 相机使用另一种接口。
    
- 电脑又使用另一种接口。
    

后来 USB-C 逐渐成为一种通用接口标准。只要设备支持 USB-C，就可以按照统一的规则连接。

MCP 的思路也非常类似。

以前：

- Claude 想访问 GitHub，需要单独开发 GitHub 集成。
    
- ChatGPT 想访问 GitHub，也需要自己的集成方式。
    
- Cursor 想访问 GitHub，同样需要另外实现。
    

有了 MCP 之后，我们可以开发一个 GitHub MCP Server。

只要 AI 应用支持 MCP，就可以按照统一协议连接这个服务，使用它提供的能力。

这意味着：

**开发者只需要实现一次 MCP Server，就可以让多个兼容 MCP 的 AI 客户端使用它。**

这也是 MCP 最有价值的地方之一。

![以前每个客户端单独集成，现在统一走 MCP](/assets/images/agent/mcp-typescript/01-comparison-usb-c.png)

## 三、MCP 能做什么？有哪些有趣的应用？

理解 MCP 最好的方式，就是看看它能让 AI 做哪些以前不容易做到的事情。

### 1. 让 AI 访问京东、淘宝

假设你想买一台显示器。

以前，你需要自己打开京东和淘宝，搜索商品，再比较价格、优惠和评价。

现在，如果有一个连接电商平台的 MCP Server，就可以直接告诉 AI：

> 帮我查询京东和淘宝上某款显示器的价格，并比较它们的配置和优惠信息。

AI 可以通过 MCP 调用对应的搜索工具，获取商品数据，再帮你整理结果。

还可以进一步扩展：

- 查询商品。
    
- 比较不同平台的价格。
    
- 查询订单和物流。
    
- 分析商品评价。
    
- 监控商品价格变化。
    

需要注意：这并不意味着京东、淘宝已经提供了官方 MCP 服务。实际实现需要使用平台授权 API，或者在符合网站规则的前提下使用浏览器自动化。登录、支付、下单等操作还需要额外的权限和确认机制。

### 2. 让 AI 管理 GitHub 项目

如果你是开发者，可以为 GitHub 接入 MCP。

之后就可以直接对 AI 说：

> 帮我看看最近项目中有哪些未解决的 Bug。

AI 可以调用 GitHub 工具：

- 查询 Repository。
    
- 查看 Issues。
    
- 分析 Pull Requests。
    
- 阅读代码。
    
- 总结提交记录。
    
- 协助定位 Bug。
    

这样，AI 就不只是帮你写代码，还可以了解你的项目实际情况。

### 3. 让 AI 查询数据库

假设你有一个 PostgreSQL 数据库，里面存放着用户、订单和商品信息。

你可以开发一个数据库 MCP Server，让 AI 使用经过授权的查询工具。

然后直接问：

> 最近一个月新增了多少用户？

AI 可以调用数据库查询工具，获得真实数据，再用自然语言解释结果。

这相当于给数据库增加了一个自然语言交互入口。

### 4. 让 AI 访问本地文件

通过文件系统 MCP Server，AI 可以在授权范围内访问本地文件。

例如：

> 帮我总结一下项目目录中所有 Markdown 文档。

或者：

> 找出这个目录中重复的文件。

AI 可以通过 MCP 提供的工具读取文件、搜索内容，甚至在得到授权后执行文件操作。

### 5. 让 AI 操作设计软件

这是一个比较有意思的方向。

例如，将 Figma 和 AI 连接起来：

1. AI 读取 Figma 中的设计信息。
    
2. 理解页面结构和组件。
    
3. 根据设计生成前端代码。
    
4. 结合项目中的其他工具继续完成开发。
    

类似地，还可以连接 Blender，让 AI 辅助创建 3D 模型。

### 6. 让 AI 玩游戏

甚至可以给游戏开发 MCP Server。

例如实现一个井字棋 MCP Server，提供：

- 查看棋盘。
    
- 执行落子。
    
- 判断游戏是否结束。
    
- 查询当前玩家。
    

AI 就可以通过调用这些工具参与游戏。

可以看到，MCP 并不局限于某个特定行业。

只要一个系统能够提供可调用的能力，就有机会通过 MCP 把它开放给 AI。

## 四、MCP 的核心架构：到底是怎么工作的？

理解 MCP，需要先认识三个核心角色。

### 1. MCP Host：AI 应用

Host 是用户实际使用的 AI 应用。

例如：

- Claude Desktop
    
- ChatGPT
    
- Cursor
    
- VS Code 中支持 MCP 的 AI 工具
    

你可以把 Host 理解为 AI 助手所在的应用程序。

用户在这里输入问题，AI 根据问题决定是否需要调用外部工具。

### 2. MCP Client：协议客户端

MCP Client 负责在 Host 内部与 MCP Server 通信。

它负责建立连接、发送请求、接收结果，并按照 MCP 协议处理消息。

通常一个 MCP Client 对应一个 MCP Server 连接。

### 3. MCP Server：能力提供者

MCP Server 是我们开发的服务。

它负责把外部系统的能力包装成 AI 能够理解和调用的标准接口。

例如：

我们开发一个 EVE Online MCP Server，可以提供：

- 查询物品信息。
    
- 查询市场价格。
    
- 查询区域买卖订单。
    
- 查询历史价格。
    

AI 应用连接这个 Server 后，就能够使用这些能力。

### 一张图理解 MCP

整体结构可以理解为：

用户提出问题 → AI 应用判断需求 → MCP Client → MCP Server → 外部 API → 返回结果 → AI 整理回答。

例如：

用户：Rifter 在 Jita 的最低卖价是多少？

1. AI 理解用户想查询 EVE Online 的市场价格。
    
2. AI 选择调用 `get-market-orders` 工具。
    
3. MCP Client 将请求发送给 EVE Price MCP Server。
    
4. MCP Server 调用 EVE Online ESI API。
    
5. ESI 返回市场订单。
    
6. MCP Server 计算最低卖价和最高买价。
    
7. 查询结果返回给 AI。
    
8. AI 用自然语言告诉用户结果。
    

这里有一个非常重要的概念：

**MCP 并不是 AI 模型本身，而是 AI 应用与外部工具之间的标准通信协议。**

## 五、MCP 不只是 Tools：还有哪些核心能力？

MCP 不只是简单地把 API 包装成工具。

它还定义了几种重要的能力。

### 1. Tools：工具

Tools 是最容易理解的能力。

开发者可以定义一些函数，让 AI 根据用户的问题决定是否调用。

例如：

```
get-market-orders({
  item_name: "Rifter",
  region_id: 10000002
})
```

它可以查询指定物品在指定区域的市场订单。

其他例子：

- `search-github-issues`
    
- `query-database`
    
- `search-products`
    
- `get-weather`
    

### 2. Resources：资源

Resources 用于向 AI 提供可读取的数据或上下文。

例如：

- 项目配置文件。
    
- 数据库中的某类数据。
    
- 文档。
    
- 日志。
    
- 游戏世界中的静态信息。
    

可以把 Resources 理解为 AI 可以读取的数据入口。

### 3. Prompts：提示模板

Prompts 用于提供可复用的提示模板。

例如，我们可以提供一个：

`analyze-market-price`

让 AI 按照统一的分析流程完成市场价格分析。

它可以包含：

- 查询商品价格。
    
- 比较买卖订单。
    
- 分析价格差异。
    
- 输出分析报告。
    

简单总结：

|能力|主要作用|可以理解为|
|---|---|---|
|Tools|执行操作|函数|
|Resources|提供数据|数据资源|
|Prompts|提供可复用提示|提示模板|

![MCP 怎么工作：Host、Client、Server，以及 Tools、Resources、Prompts](/assets/images/agent/mcp-typescript/02-framework-host-client-server.png)

## 六、实战：使用 TypeScript 开发一个 EVE Online 价格查询 MCP Server

前面讲的都是概念。

接下来，我们通过一个真实的小项目，看看 MCP 到底应该怎么开发。

这个项目的目标很简单：

**开发一个 EVE Online 市场价格查询 MCP Server，让 Claude 可以直接查询游戏中的物品价格。**

为什么选择 EVE Online？

因为 EVE Online 提供了公开的 ESI API，可以查询游戏中的物品、区域和市场订单。

我们不需要自己维护一份价格数据库，而是可以通过 API 获取真实的市场数据。

最终效果是：

在 Claude 中输入：

> Rifter 在 Jita 的最低卖价是多少？

Claude 就能自动调用我们开发的 MCP 工具，查询 EVE Online 的市场数据并返回结果。

### 第一步：了解 EVE Online 的 ESI API

首先需要了解 EVE Online 提供了哪些 API。

官方文档：

[https://developers.eveonline.com/docs/services/esi/overview/](https://developers.eveonline.com/docs/services/esi/overview/)

ESI 是 EVE Online 提供的公开 API 服务。

在这个项目中，我们主要使用三个接口。

**接口一：查询物品 ID**

`POST /universe/ids/`

EVE Online 的市场 API 主要使用物品的 `type_id`，而不是物品名称。

例如：

```
Rifter → type_id
PLEX   → type_id
Tritanium → type_id
```

所以我们首先需要把物品名称转换成 ID。

**接口二：查询市场订单**

`GET /markets/{region_id}/orders/`

这个接口可以查询指定区域的市场买卖订单。

常见区域：

|区域|Region ID|
|---|---|
|The Forge（Jita）|10000002|
|Domain（Amarr）|10000043|
|Sinq Laison（Dodixie）|10000032|
|Heimatar（Rens）|10000030|

例如：

```
GET /markets/10000002/orders/
    ?type_id=物品ID
    &order_type=all
```

**接口三：查询全宇宙平均价格**

`GET /markets/prices/`

这个接口返回物品的平均价格和调整价格。

它适合用于了解物品的整体价格参考，但如果想知道 Jita 当前的实际买卖报价，市场订单接口更合适。

### 第二步：初始化 TypeScript 项目

创建项目：

```
mkdir eve-price-mcp
cd eve-price-mcp

npm init -y

npm pkg set type=module

npm install @modelcontextprotocol/server zod

npm install -D typescript tsx @types/node

mkdir src
```

这里介绍一下几个依赖：

- `@modelcontextprotocol/server`：MCP Server SDK，负责创建 MCP 服务和注册工具。
    
- `zod`：定义工具输入参数的数据结构和校验规则。
    
- `typescript`：使用 TypeScript 编写代码。
    
- `tsx`：开发阶段直接运行 TypeScript 文件。
    

注意：MCP TypeScript SDK 的包名、API 和 Zod 版本需要以实际选定的 SDK 版本为准。本文代码沿用本次实战采用的接口写法，正式发布前应锁定并验证兼容版本。

### 第三步：实现 ESI API 请求封装

在 `src/index.ts` 中，首先封装一个统一的 API 请求函数。

```
const ESI_BASE = "https://esi.evetech.net/latest";

const USER_AGENT =
  "eve-price-mcp/1.0 (your-email@example.com)";

async function esiFetch(
  path: string,
  options: RequestInit = {}
) {
  const res = await fetch(`${ESI_BASE}${path}`, {
    ...options,
    headers: {
      "User-Agent": USER_AGENT,
      Accept: "application/json",
      ...options.headers,
    },
  });

  if (!res.ok) {
    throw new Error(
      `ESI ${res.status}: ${await res.text()}`
    );
  }

  return res.json();
}
```

为什么需要封装这个函数？

因为后面会调用多个 ESI API。

如果每次都重复写：

- API 地址。
    
- 请求 Headers。
    
- User-Agent。
    
- 错误处理。
    

代码就会变得比较重复。

所以我们把这些通用逻辑集中起来，后续只需要传入 API 路径即可。

### 第四步：实现物品名称到 ID 的转换

用户通常不会记住 EVE Online 的物品 ID。

所以我们需要提供一个辅助函数：

```
async function resolveTypeId(
  name: string
): Promise<number | null> {
  const data = await esiFetch("/universe/ids/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify([name]),
  });

  return data.inventory_types?.[0]?.id ?? null;
}
```

这个函数完成的事情是：

1. 接收物品名称。
    
2. 调用 ESI 的 Universe API。
    
3. 从返回结果中获取物品 ID。
    
4. 如果没有找到，就返回 `null`。
    

例如：

```
const typeId = await resolveTypeId("Rifter");
```

后面就可以使用这个 ID 查询市场订单。

### 第五步：创建 MCP Server

接下来是整个项目最重要的部分。

创建 MCP Server：

```
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import * as z from "zod/v4";

function createServer(): McpServer {
  const server = new McpServer({
    name: "eve-price",
    version: "1.0.0",
  });

  return server;
}
```

这里发生了什么？

我们创建了一个名为 `eve-price` 的 MCP Server。

你可以把它理解为：

我们正在开发一个对外提供 EVE Online 市场查询能力的服务。

接下来，就可以向这个 Server 注册工具。

### 第六步：注册第一个 MCP Tool——查询市场订单

我们先实现最有价值的功能：

根据物品名称查询某个区域的市场订单。

```
server.registerTool(
  "get-market-orders",
  {
    description:
      "按物品名称查询指定区域的当前买卖订单",
    inputSchema: z.object({
      item_name: z.string().describe(
        '物品名称，例如 "Rifter" 或 "PLEX"'
      ),
      region_id: z.number()
        .default(10000002)
        .describe(
          "区域 ID，默认 10000002（The Forge / Jita）"
        ),
    }),
  },
  async ({ item_name, region_id }) => {
    const typeId = await resolveTypeId(item_name);

    if (!typeId) {
      return {
        content: [
          {
            type: "text",
            text: `未找到物品: ${item_name}`,
          },
        ],
        isError: true,
      };
    }

    const orders = await esiFetch(
      `/markets/${region_id}/orders/?type_id=${typeId}&order_type=all`
    );

    const sells = orders.filter(
      (o: any) => !o.is_buy_order
    );

    const buys = orders.filter(
      (o: any) => o.is_buy_order
    );

    const summary = {
      type_id: typeId,
      item_name,
      region_id,

      lowest_sell: sells.length
        ? Math.min(...sells.map((o: any) => o.price))
        : null,

      highest_buy: buys.length
        ? Math.max(...buys.map((o: any) => o.price))
        : null,

      sell_order_count: sells.length,
      buy_order_count: buys.length,

      orders: orders.slice(0, 50),
    };

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(summary, null, 2),
        },
      ],
    };
  }
);
```

这段代码是整个实战的核心。

我们来拆解一下它的工作流程。

**1. 定义工具名称**

```
"get-market-orders"
```

这是 AI 看到的工具名称。

AI 可以根据工具描述判断什么时候需要使用它。

**2. 定义输入参数**

```
inputSchema: z.object({
  item_name: z.string(),
  region_id: z.number(),
})
```

我们告诉 MCP：

这个工具需要两个参数：

- `item_name`：物品名称。
    
- `region_id`：区域 ID。
    

Zod 会帮助我们校验输入参数。

**3. 执行业务逻辑**

```
const typeId = await resolveTypeId(item_name);
```

首先查询物品 ID。

然后通过 ESI 查询市场订单。

**4. 处理市场数据**

EVE Online 的市场订单中：

- `is_buy_order = true`：买单。
    
- `is_buy_order = false`：卖单。
    

所以我们分别计算：

- 最低卖价。
    
- 最高买价。
    
- 买单数量。
    
- 卖单数量。
    

**5. 返回工具结果**

```
return {
  content: [
    {
      type: "text",
      text: JSON.stringify(summary, null, 2),
    },
  ],
};
```

MCP Server 将结果返回给 AI 客户端。

AI 再根据这些数据生成用户能够理解的回答。

这就是一个 MCP Tool 从定义到执行的完整过程。

![查一次 Rifter 在 Jita 的价格](/assets/images/agent/mcp-typescript/03-flowchart-eve-price.png)

### 第七步：注册其他工具

除了市场订单，我们还可以提供平均价格查询。

例如：

```
server.registerTool(
  "get-average-prices",
  {
    description:
      "获取 EVE Online 物品的平均价格和调整价格",
    inputSchema: z.object({
      type_ids: z.array(z.number()).optional(),
    }),
  },
  async ({ type_ids }) => {
    const prices = await esiFetch("/markets/prices/");

    const result = type_ids?.length
      ? prices.filter((p: any) =>
          type_ids.includes(p.type_id)
        )
      : prices;

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(result, null, 2),
        },
      ],
    };
  }
);
```

现在，我们的 MCP Server 至少提供两个工具：

|Tool|功能|
|---|---|
|get-market-orders|查询区域市场买卖订单|
|get-average-prices|查询物品平均价格|

后面还可以继续增加：

- `search-item`：搜索物品。
    
- `get-market-history`：查询历史价格。
    
- `compare-regions`：比较不同区域的价格。
    
- `get-best-trading-opportunity`：分析不同区域之间的价格差异。
    

需要注意：完整的订单查询可能涉及分页。上面的代码是入门版本，实际发布时应根据 ESI 返回的 `X-Pages` 处理分页，并考虑 API 缓存时间、限流和异常重试。

### 第八步：启动 MCP Server

在文件末尾启动服务：

```
void serveStdio(createServer);

console.error(
  "EVE Price MCP server running on stdio"
);
```

这里使用的是 stdio 传输方式。

stdio 是一种非常常见的本地 MCP 通信方式。

简单理解：

Claude Desktop 启动我们的 Node.js 程序，然后通过标准输入和标准输出与 MCP Server 通信。

它不需要我们额外启动一个 HTTP 服务，也不需要占用一个固定端口。

注意：stdio 模式下，标准输出需要留给 MCP 协议通信，因此日志应该写入 `console.error`，而不是 `console.log`。

### 第九步：使用 MCP Inspector 调试

开发完成后，不建议直接接入 Claude 就开始测试。

我们可以先使用 MCP Inspector。

运行：

```
npx @modelcontextprotocol/inspector \
  npx tsx src/index.ts
```

Inspector 是 MCP 官方提供的调试工具。

它可以帮助我们：

- 查看 MCP Server 是否成功启动。
    
- 查看注册了哪些 Tools。
    
- 查看每个 Tool 的参数定义。
    
- 手动调用 Tool。
    
- 查看返回结果。
    
- 排查通信和参数错误。
    

例如，我们可以手动调用：

```
{
  "item_name": "Rifter",
  "region_id": 10000002
}
```

如果成功返回市场订单数据，就说明我们的 MCP Tool 基本工作正常。

### 第十步：接入 Claude Desktop

接下来，让 Claude 真正使用我们的 MCP Server。

Claude Desktop 支持通过配置文件连接本地 MCP Server。

找到配置文件：

Windows：

```
%APPDATA%\Claude\claude_desktop_config.json
```

macOS：

```
~/Library/Application Support/Claude/claude_desktop_config.json
```

添加：

```
{
  "mcpServers": {
    "eve-price": {
      "command": "npx",
      "args": [
        "tsx",
        "/你的项目绝对路径/src/index.ts"
      ]
    }
  }
}
```

保存配置后，重启 Claude Desktop。

如果连接成功，Claude 就可以看到我们注册的 MCP Tools。

现在，你可以直接问 Claude：

```
Rifter 在 Jita 的最低卖价是多少？
```

或者：

```
帮我比较 Rifter 在 Jita 和 Amarr 的市场价格。
```

Claude 会根据问题选择合适的工具，调用 ESI API，获取数据并生成回答。

到这里，我们就完成了一个真正能够被 AI 使用的 MCP Server。

## 七、进阶：如何把 MCP Server 发布成 npm 包？

前面开发的 MCP Server 只能在自己的电脑上运行。

如果想让其他开发者也能使用，我们可以把它发布到 npm。

这样，别人不需要下载你的源代码、安装项目依赖、手动构建，只需要通过 npx 就可以启动服务。

这也是开发一个开源 MCP Server 很常见的发布方式。

### 1. 调整项目结构

建议项目结构如下：

```
eve-price-mcp/
├── src/
│   └── index.ts
├── dist/
│   └── index.js
├── package.json
├── tsconfig.json
├── README.md
└── LICENSE
```

其中：

- `src`：TypeScript 源代码。
    
- `dist`：编译后的 JavaScript。
    
- `package.json`：npm 包配置。
    
- `README.md`：项目说明和使用文档。
    
- `LICENSE`：开源许可证。
    

### 2. 配置 TypeScript

创建 `tsconfig.json`：

```
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "outDir": "./dist",
    "rootDir": "./src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src/**/*"]
}
```

### 3. 修改 package.json

为了让其他用户能够通过 npx 启动我们的 MCP Server，需要配置 `bin` 字段。

示意配置：

```
{
  "name": "@你的用户名/eve-price-mcp",
  "version": "0.1.0",
  "type": "module",
  "bin": {
    "eve-price-mcp": "./dist/index.js"
  },
  "files": [
    "dist"
  ],
  "scripts": {
    "build": "tsc",
    "start": "node dist/index.js",
    "dev": "tsx src/index.ts"
  }
}
```

另外，入口文件需要添加：

```
#!/usr/bin/env node
```

这样 npm 安装包后就可以把它作为命令行程序执行。

这里需要注意，实际发布时还必须确保依赖声明、SDK 版本和编译产物完整，不能只复制示意配置。

### 4. 构建项目

执行：

```
npm run build
```

TypeScript 会把 `src/index.ts` 编译到 `dist/index.js`。

### 5. 发布到 npm

首先登录：

```
npm login
```

然后发布：

```
npm publish --access public
```

发布成功后，其他开发者就可以通过：

```
npx -y @你的用户名/eve-price-mcp
```

直接运行你的 MCP Server。

### 6. 其他用户如何接入 Claude？

用户只需要在 Claude Desktop 配置中写入：

```
{
  "mcpServers": {
    "eve-price": {
      "command": "npx",
      "args": [
        "-y",
        "@你的用户名/eve-price-mcp"
      ]
    }
  }
}
```

重启 Claude Desktop，就可以使用这个服务了。

整个使用过程不需要用户自己下载 GitHub 仓库，也不需要手动编译代码。

这就是 npm 包分发的价值。

![从 TypeScript 到别人也能用](/assets/images/agent/mcp-typescript/04-flowchart-dev-publish.png)

## 八、开发 MCP Server 时，还有哪些值得注意的地方？

如果只是做一个 Demo，前面的代码已经能够帮助我们理解基本原理。

但如果准备把项目真正发布给其他开发者使用，还需要考虑一些问题。

### 1. 缓存

例如 EVE Online 的市场价格数据并不是每次都需要重新请求。

可以使用 Map 加时间戳实现简单的内存缓存，减少重复请求。

### 2. 分页

市场订单可能有很多条。

如果只请求第一页，就可能遗漏其他订单。

所以需要根据 ESI 返回的分页信息，决定是否继续请求。

### 3. 错误处理

需要考虑：

- 网络连接失败。
    
- ESI 返回错误。
    
- 物品不存在。
    
- 区域 ID 无效。
    
- API 超时。
    
- 请求频率限制。
    

尽量将错误转化为清晰的提示，而不是直接把底层异常暴露给用户。

### 4. 参数校验

不要完全相信 AI 传入的参数。

例如：

- `item_name` 不能为空。
    
- `region_id` 必须是有效的区域 ID。
    
- 查询数量应该有上限。
    

通过 Zod 可以在工具入口进行参数校验。

### 5. 权限与安全

MCP Server 能够访问外部系统，因此需要特别注意权限控制。

例如：

- 不要把 API Key 硬编码在代码中。
    
- 只开放必要的工具。
    
- 限制文件访问范围。
    
- 对数据库操作使用最小权限。
    
- 对有实际影响的操作增加用户确认。
    

查询 EVE Online 公开市场数据风险相对较低，但如果以后扩展到游戏账号、个人数据或者其他需要授权的服务，就必须认真设计权限管理。

## 九、总结：MCP 为什么值得开发者关注？

回顾整个项目，我们实际上只做了几件事情：

1. 找到 EVE Online 提供的 ESI API。
    
2. 使用 TypeScript 封装 API 请求。
    
3. 创建一个 MCP Server。
    
4. 将市场查询功能注册为 MCP Tools。
    
5. 使用 Inspector 测试工具。
    
6. 将 MCP Server 接入 Claude Desktop。
    
7. 将项目编译并发布为 npm 包。
    

整个过程最值得关注的并不是查询价格本身，而是我们通过 MCP 建立了一种标准化的 AI 工具接入方式。

以后如果想增加 GitHub 查询、数据库查询、商品搜索，或者其他外部服务，我们都可以使用类似的方式开发对应的 MCP Server。

我觉得 MCP 最有意思的地方在于：

**过去，我们需要学习如何使用每一个软件；现在，我们可以尝试把这些软件的能力开放给 AI，让 AI 帮助我们使用它们。**

AI 不再只是一个回答问题的窗口，而是逐渐成为连接各种软件、数据和服务的统一入口。

而 MCP，就是实现这种连接的重要基础设施。

对于开发者来说，这也意味着一个新的开发方向：

我们不仅可以开发传统的软件和 API，还可以开发专门供 AI 使用的工具和服务。

也许未来会有越来越多的开发者，把自己开发的服务包装成 MCP Server，发布到 npm 或其他服务目录中，让全世界的 AI 应用都能使用。

这可能就是 MCP 带来的一个很有意思的变化。
