# 编辑并重发

在当前会话里修改一条已经发出的提示，并从此处重新发送。不会新建会话，也不会删除已经写到磁盘上的文件。被替换的后续对话会从界面和后续模型请求里隐藏。

适用于 DeepSeek Harness `0.2.2-rc.1`，以及同一 `0.2.2` 版本线上仍满足 `engines.dsh` 的构建。

## 安装

```sh
dsh plugin --profile web add github:lintaojlu/dsh-inplace-edit
```

桌面版在插件页安装同一个包。装完后重启 DSH。

从本目录安装：

```sh
dsh plugin --profile web add ./dsh-inplace-edit
```

## 使用

回合结束后，回答下方会出现 **编辑并重发**。

![回合下方的编辑并重发](docs/edit-button.png)

点开后，编辑器里是这条提示的原文。改完点 **发送**，或按 Ctrl/Cmd+Enter。Esc 或 **取消** 会关掉编辑器，不改对话。

![原地编辑并重新发送](docs/edit-editor.png)

发送之后，这条提示之后的内容不再出现在当前对话里，智能体按修改后的文字继续。任务还在跑时，按钮不可用，需要先停止当前任务。

## English

Edit an earlier prompt in the same session and send it again. The plugin does not create another session and does not delete files the agent already wrote. The replaced tail is hidden from the transcript and from later model requests.

```sh
dsh plugin --profile web add github:lintaojlu/dsh-inplace-edit
```

Restart DSH after installing. On a finished turn, choose **Edit and resend**, change the original prompt, and send it.
