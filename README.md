# 编辑并重发

在当前会话里修改一条已经发出的提示，并从此处重新发送。不新建会话，也不删除已经写到磁盘上的文件。被替换的后续对话会从界面和之后的模型请求里隐藏。

适用于 DeepSeek Harness `0.2.2-rc.1`。`engines.dsh` 的范围是 `>=0.2.2-rc.1 <0.3.0-0`。

## 安装

```sh
dsh plugin --profile web add github:lintaojlu/dsh-inplace-edit
```

装完后重启 DSH。桌面版在插件页安装同一个包。本地目录安装：

```sh
dsh plugin --profile web add /Users/nil/Experiment/dsh-edit-resend
```

## 使用

回合结束后，回答下方出现铅笔按钮。悬停提示是「编辑消息」。

![回合下方的铅笔按钮](docs/edit-button.png)

点开后，编辑器里是这条提示的原文。改完点 **发送**，或按 Ctrl/Cmd+Enter。Esc 或 **取消** 会关掉编辑器，不改对话。

![原地编辑并重新发送](docs/edit-editor.png)

发送之后，这条提示之后的内容不再出现在当前对话里，智能体按修改后的文字继续。当前任务还在跑时，铅笔不可用，需要先停止任务。

## 收录

收录申请是 [awesome-dsh-plugin#19056](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/19056)，尚未合并。列表要求仓库创建满 1 天，自动检查通过后由维护者对照源码确认，再合并。

合并后会出现在：

- 列表的「会话与消息」一节
- [awesome-dsh-plugin.com/zh/p/lintaojlu/dsh-inplace-edit](https://awesome-dsh-plugin.com/zh/p/lintaojlu/dsh-inplace-edit/)

安装命令仍是上面的 `github:lintaojlu/dsh-inplace-edit`。DSH「插件 → 发现」的索引主要收录已发布到 npm 的版本；这个插件目前只在 GitHub 上，发现页里不一定能搜到。

## English

Edit an earlier prompt in the same session and send it again. The plugin does not create another session and does not delete files the agent already wrote. The replaced tail is hidden from the transcript and from later model requests.

```sh
dsh plugin --profile web add github:lintaojlu/dsh-inplace-edit
```

Restart DSH after installing. On a finished turn, use the pencil under the answer. Its tooltip is “Edit message”. Change the original prompt and send it. Stop the current task first when the pencil is unavailable.

The listing pull request is [awesome-dsh-plugin#19056](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/19056). After it merges, the entry is under Sessions & Messages and at [awesome-dsh-plugin.com/p/lintaojlu/dsh-inplace-edit](https://awesome-dsh-plugin.com/p/lintaojlu/dsh-inplace-edit/). The Discover index mainly lists packages published on npm, so this GitHub-only plugin may be absent there.
