---
layout: post
title: "s12：Task System——大目标拆成小任务，排好序，持久化"
description: "\"大目标拆成小任务，排好序，持久化。\" ——文件持久化的任务图，多 Agent 协作的基础。"
author: sal
categories: agent
date: 2026-08-11 23:47:00 +0800
---

# s12：Task System——大目标拆成小任务，排好序，持久化

> "大目标拆成小任务，排好序，持久化。" ——文件持久化的任务图，多 Agent 协作的基础。

## 问题

Agent 接到一个项目：搭数据库、写 API、加测试。它用 s05 的 TodoWrite 列了一张清单，然后开始写 API，写到一半发现没数据库表，回头补；加测试时发现 API 接口签名又变了......

盖房子不能先盖屋顶再打地基。任务之间有先后。

s05 的 TodoWrite 是当前任务的执行清单，保存在会话内存中。这里需要的是任务系统：每个任务是一个 JSON 文件，任务之间有 `blockedBy` 依赖，跨会话持久化在磁盘上。

## TodoWrite vs Task System

| | TodoWrite (s05) | Task System (s12) |
|---|---|---|
| 定位 | 当前任务的执行清单 | 可恢复的任务系统 |
| 存储 | 进程内 / 会话状态 | `.tasks/{id}.json` |
| 依赖 | 无 | `blockedBy` / `blocks` 依赖图 |
| 生命周期 | 当前会话 / 当前任务 | 跨会话保留 |
| 分工 | 不负责任务认领 | `owner` / claim |
| 状态 | pending / in_progress / completed | 相同 |

## 工作原理

### Task: 数据结构

```python
@dataclass
class Task:
    id: str
    subject: str
    description: str
    status: str          # pending | in_progress | completed
    owner: str | None    # Agent 名（多 Agent 场景）
    blockedBy: list[str] # 依赖的任务 ID 列表
```

每个任务是一个 JSON 文件，存于 `.tasks/` 目录。

### 状态机

```
pending ──claim──→ in_progress ──complete──→ completed
```

- **claim_task**: `pending` → `in_progress`。设置 owner，开始工作。
- **complete_task**: `in_progress` → `completed`。标记完成，解锁下游。

### 五大工具

**create_task**：创建任务 + 声明依赖：

```python
def create_task(subject, description="", blockedBy=None):
    task = Task(
        id=f"task_{int(time.time())}_{random_hex(4)}",
        subject=subject, description=description,
        status="pending", owner=None,
        blockedBy=blockedBy or [],
    )
    save_task(task)
    return task
```

**can_start**：依赖检查——一个任务只能在它的 `blockedBy` 全部 completed 之后才能开始：

```python
def can_start(task_id: str) -> bool:
    task = load_task(task_id)
    for dep_id in task.blockedBy:
        dep = load_task(dep_id)
        if dep.status != "completed":
            return False
    return True
```

**claim_task**：认领 + owner 检查：

```python
def claim_task(task_id: str, owner: str = "agent") -> str:
    task = load_task(task_id)
    if task.status != "pending":
        return f"Task {task_id} is {task.status}, cannot claim"
    if not can_start(task_id):
        return f"Blocked by: {deps}"
    task.owner = owner
    task.status = "in_progress"
    save_task(task)
    return f"Claimed {task_id} ({task.subject})"
```

**complete_task**：完成 + 自动发现刚解锁的下游任务：

```python
def complete_task(task_id: str) -> str:
    task = load_task(task_id)
    task.status = "completed"
    save_task(task)
    unblocked = [t.subject for t in list_tasks()
                 if t.status == "pending" and can_start(t.id)]
    msg = f"Completed {task_id} ({task.subject})"
    if unblocked:
        msg += f"\nUnblocked: {', '.join(unblocked)}"
    return msg
```

**get_task**：查看完整任务 JSON，跨会话恢复时 Agent 需要读完整描述。

### 使用示例

```python
schema = create_task("setup database schema")
endpoints = create_task("create API endpoints", blockedBy=[schema.id])
tests = create_task("write tests", blockedBy=[endpoints.id])
docs = create_task("write docs", blockedBy=[schema.id])

claim_task(schema.id)     # ✓ (无依赖)
complete_task(schema.id)  # ✓ → 解锁 endpoints, docs

claim_task(endpoints.id)  # ✓ (schema 已完成)
complete_task(endpoints.id) # ✓ → 解锁 tests
```

跨会话时，`.tasks/` 目录还在，Agent 读文件就能恢复进度。

## 对比上一章

| 组件 | s11 | s12 |
|------|-----|-----|
| 任务管理 | 无 | Task dataclass + 5 个工具 |
| 存储 | 无持久化 | `.tasks/{id}.json` 跨会话 |
| 依赖 | 无 | `blockedBy` 图 + `can_start` 检查 |
| 工具 | 3 | + create_task, list_tasks, get_task, claim_task, complete_task (8) |

## 试一下

```sh
python s12_task_system/code.py
```

试试：
1. 创建有依赖的任务链
2. 认领第一个未阻塞的任务并完成它
3. 观察哪些任务被解锁了

观察：`.tasks/` 目录下的 JSON 文件，完成任务后下游是否解锁？

## 接下来

任务图有了。但有些任务要跑很久——比如全量测试、部署到服务器。Agent 调 LLM 按量计费，不能干等一个慢操作。

s13 Background Tasks → 慢操作放后台。Agent 继续处理其他任务，后台跑完了通知它。
