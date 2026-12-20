---
layout: post
lang: zh
language: zh-CN
translation_url: /2026-12-20-skydive-linux-computer-use/
permalink: /zh/2026-12-20-skydive-linux-computer-use/
title: 为什么我又把主屏让给了 AI
subtitle: 我在 Linux 上给 Skydive 和 Computer Use 出了六道题
tags: [Linux, Computer Use]
readtime: true
share-img: /assets/posts/skydive-linux/sorting.jpg
css: [/assets/posts/skydive-linux/article.css]
js: [/assets/posts/skydive-linux/motionlab.js]
---

三个月前，我嫌 AI 抢鼠标，干脆给它装了台虚拟机。

为了看看这招管不管用，我还让 Codex 写了个小程序。AI 在虚拟机里点按钮、输中文，小程序就在主机上盯着我的鼠标和当前窗口。前后记录了 193 次，鼠标没挪过，窗口也没切换。那次折腾的经过，我写在了[《给 Linux 上的 AI 一套独立桌面》](/zh/2026-09-08-linux-computer-use-isolated-desktop/)里。

最近我在 Linux 上用上了 OpenAI 的 [Skydive](https://openai.com/index/meet-skydive/)。打几个字告诉它要做什么，它就能看着屏幕帮我操作电脑。试了几次，我又主动把主屏让给了 AI。

它还是会跟我抢鼠标。只不过这回，我挺乐意松开手，看它操作一会儿。

## 先看它们点五下鼠标

我想知道 Skydive 比我原来那套工具快多少，就和 Codex 一起做了个小程序，取名 MotionLab。里面一共六道题，差距最大的那道只需要点五下鼠标。

先看[追靶这段（00:12）](/assets/posts/skydive-linux/comparison.mp4#t={{ site.data.skydive_trials.trials[1].chapter_s }}){: .sd-cue}。屏幕上有个黄色的靶子，点中一个，下一个才会在别处亮起来。连点五个就算过关。

录像左边是 Skydive，右边是我从九月就开始用的那套工具。右边的鼠标由 [computer-use-linux](https://github.com/agent-sh/computer-use-linux) 控制，该点哪儿，交给 Codex 里的 GPT-6.3 Astra 看图判断。录像里把这套组合简称为 CUA。

{% include skydive/film.html clip="comparison" %}

**左边五个都点完了，右边才点了一个。**

留意[右边的鼠标（00:18）](/assets/posts/skydive-linux/comparison.mp4#t=18){: .sd-cue}。第二个靶子已经在画面中间亮起来了，指针还停在左边那个小小的“1”上。要是我正等着用电脑，多半就顺手替它点了。

Skydive 偶尔也会点过头。热身那次，第一个靶子都消失了，它还朝原来的位置补了一下。

## 点第二下怎么这么慢？

把下面的计时起点切到“首次命中”，让两边从点中第一个靶子开始比。

{% include skydive/timeline.html %}

从点中第一个靶子到点中第五个，Skydive 用了 **2.78 秒**，CUA 用了 18.39 秒。仔细看 CUA 那一行，光是第一下和第二下之间，就隔了 **4.41 秒**。

翻了翻追靶时的操作记录，我发现 Codex 每点一下都得重新截一次图。

换到[第三题填报告（00:37）](/assets/posts/skydive-linux/comparison.mp4#t={{ site.data.skydive_trials.trials[2].chapter_s }}){: .sd-cue}，就省事多了。表单一弹出来，Codex 通过 Linux 的无障碍接口就能读到里面的输入框和复选框。它只看了一次表单，就让工具把报告名填成 `RUN-737`，只勾选“附上曲线”，然后保存。

靶子是程序画出来的一个圆，在控件列表里压根找不到。点完第一个，Codex 得等新截图传回来，看看第二个跑哪儿去了，才能把坐标发给工具。点完第二个，还得再来一遍。

[Skydive 看的是实时画面](https://openai.com/index/meet-skydive/)。鼠标还在动，它就能看到屏幕上发生的变化。

{% include skydive/feedback.html %}

## 拖三个图形，反倒只差了半秒

再看[拖放这道题（00:58）](/assets/posts/skydive-linux/comparison.mp4#t={{ site.data.skydive_trials.trials[4].chapter_s }}){: .sd-cue}。左边有三个图形，右边有三个对应的空位，拖过去就行。

这回 Codex 一口气给出了三组起点和终点。工具拖完圆形，接着就能拖三角形，不用再等 Codex 看一遍屏幕。从抓起第一个图形到放下最后一个，CUA 用了 2.30 秒，Skydive 用了 1.86 秒。

这两道题放在一起，我才觉得，光数鼠标要动几下，还真猜不出 AI 得花多久。拖放这道题，手还没碰到鼠标，三条路线就都能看好了。追靶的时候，谁也没法提前知道下一个靶子在哪儿。

### 换你来试试

我把六道题都搬到了网页上。下面默认是追靶，点完五个黄点，切到第五题试试拖放。用手机的话，先点图形再点对应的空位也行。

{% include skydive/practice.html %}

## 让 AI 帮我挑一组策略

我平时做机器人强化学习。训练跑完，经常得对着一大张结果表挑策略。[最后一道题（01:07）](/assets/posts/skydive-linux/comparison.mp4#t={{ site.data.skydive_trials.trials[5].chapter_s }}){: .sd-cue}我就照着平时看的表格编了六组数据，让两边各挑一组。

每组策略用三个随机种子各跑 128 个回合。三列里只要有一列成功次数少于 108，或者 P95 延迟超过 45 毫秒，这组就淘汰。剩下的比总成功次数，打平了再选延迟低的。

只看总数，很容易挑中 KITE。它一共成功了 361 次，可惜第二列是 107，刚好差一次。符合条件的几组里，HALO 和 SAGE 又恰好打平，都成功了 355 次。

HALO 的延迟比 SAGE 低 3 毫秒。两边都挑中了它，算出了 92.4% 的成功率，连最后那个“保留失败样本”也没忘记勾。

六道题，两边全对。CUA 一共用了 65.61 秒，Skydive 用了 24.78 秒，相差 40 多秒。

{% include skydive/results.html %}

<details>
  <summary>这六道题怎么计时？</summary>
  <p>我的系统是 Ubuntu 24.04.5。这次用 Freefall 0.13.2 接入 Skydive，另一边用的是 computer-use-linux 0.7.52。六道题都在临时开的 X11 桌面里跑，分辨率为 1280 × 720。两边用同样的指令和数据，每题各跑一次。</p>
  <p>Skydive 从发起连接开始算，CUA 从 Codex 第一次请求画面开始算。每道题做对了，MotionLab 就停表。装好客户端后有几次没能连上服务，那几次没计时。网页练习从你第一次动手开始计时。</p>
  <p>表里的 2.65 倍是六题总用时之比。<a href="https://openai.com/index/meet-skydive/">OpenAI 发布时提到的 17 倍和 26 倍</a>，测的是看到新画面后点下鼠标有多快，对照用的是 ChatGPT 里的 GPT-6.1 Terra。</p>
</details>

## 在 Linux 上用 Skydive

Skydive 点鼠标倒是快。为了让它在我的电脑上点出第一下，还真费了点工夫。

我在工位上用的是 Ubuntu，偏偏[官方帮助页](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows)只列了 Mac 和 Windows。好在社区已经有人做了 Linux 客户端，叫 [Freefall](https://github.com/colonelpanic8/freefall/releases/tag/v0.13.2)。装完一看，账号正常，服务可用。点一下连接，HTTP 403。折腾了几轮，总算连上了。

按[项目说明](https://github.com/colonelpanic8/freefall/tree/v0.13.2#readme)，Freefall 会沿用 Codex 的登录状态，把我选定的屏幕画面传给 Skydive。在工位上对着电脑说话不太方便，我把麦克风、系统音频和语音唤醒都关了，全程打字。

一开始我给它分了块副屏。想得挺好，它在右边忙，我在左边接着干活。可我用的是 X11，两块屏幕共用一套键鼠。它在右边的窗口里点一下，我接着敲的字就可能跑到右边去了。

既然横竖都得松手，那就让它在主屏上做，我还能看个清楚。

## 坐在工位上看它干活

最后，我让 Codex 在主屏上打开了一个模拟分拣台。只共享这一块 4K 屏，倒计时十秒，我就把鼠标交给了 Skydive。

这轮演示里，Codex 分四次给 Skydive 发了文字指令。前两步是选抓取策略，把三个工件分到对应的槽里。接着要填好工单，启动模拟。等曲线画出来，我还想让它圈出夹爪用力最大的那一刻。

{% include skydive/film.html clip="sorting" %}

Skydive 选中了 VEGA。[分拣工件时（00:05）](/assets/posts/skydive-linux/sorting.mp4#t=5){: .sd-cue}，屏幕上的机械臂跟着鼠标来回跑，三个工件一拖一个准。到了填工单这一步，出了个小插曲。

工单上明明写着 `MX-427`，输入框里冒出来的却是 `MXEE`。

它自己删掉重输，中间还能看到输入法的候选框弹出来。等它点下“启动模拟”，编号已经改对了。每件 2.8 秒，三件一共 8.4 秒，工时也算对了。

只看程序的记录，表单第一次提交就通过了。看录像才知道，光是填个编号，它还来回改了好几次。

模拟跑完，屏幕上出现了一条接触力曲线。Skydive [用绿色圈住最高点（00:25）](/assets/posts/skydive-linux/sorting.mp4#t=25){: .sd-cue}，画了支箭头指过去，在旁边写下 **24 N，4.2 秒**。

**我挺喜欢这个绿圈。** 平时看实验结果，几条曲线交叉在一起，有时光靠文字还真说不清指的是哪一个峰。尤其是我已经把图放大，正盯着其中一小段看的时候，它直接在我眼前圈一下，多省事。要是还得把文件搬去虚拟机，重新打开，再放大到同一个位置，等我折腾完，自己也早找着了。

从连上到画完那个圈，Skydive 用了 22.7 秒。算上开头的倒计时和最后留给我看图的几秒，整个演示大概 41 秒。

## 以后还用不用独立桌面？

现在我让 Codex 操作桌面，默认就用 Skydive。原来的 `computer-use-linux` 还留着，需要时点名用。写代码、改配置照旧走命令行，网页上的事继续交给 [BrowserSkill](/zh/2026-09-21-browserskill-codex-browser-workflow/)。

像刚才这样，几十秒就能做完，还能顺便看它怎么把 `MXEE` 改回来，我挺愿意等的。

要是它打算用我的鼠标半个小时，那还是请它回自己的桌面吧。
