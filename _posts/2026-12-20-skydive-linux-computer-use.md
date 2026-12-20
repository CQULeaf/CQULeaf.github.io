---
layout: post
lang: en
language: en
translation_url: /zh/2026-12-20-skydive-linux-computer-use/
permalink: /2026-12-20-skydive-linux-computer-use/
title: Why I Gave My AI Agent the Main Screen Again
subtitle: Testing Skydive against my usual computer-use setup on Linux
tags: [Linux, Computer Use]
readtime: true
share-img: /assets/posts/skydive-linux/sorting.jpg
css: [/assets/posts/skydive-linux/article.css]
js: [/assets/posts/skydive-linux/motionlab.js]
---

Three months ago, I had a small program sample the position of my mouse pointer and the active window on my Linux desktop 193 times.

My favorite result was that neither changed in a single sample.

This week I asked Codex to put a demo on my main screen. I’d take my hands off the keyboard and mouse, watch the agent work, and go back to what I was doing once it finished.

The funny thing is, we still fight over the mouse.

## How long am I willing to wait?

In September, when I wrote [Giving My Linux AI Agent Its Own Desktop](/2026-09-08-linux-computer-use-isolated-desktop/), I had a very practical question. Could I keep working while the agent clicked through a form in another window? I set up a QEMU/KVM virtual machine for it. Even the viewer opened in read-only mode.

That worked for jobs we could do in parallel. It also added a little friction. Suppose I already have a plot open on my workstation, zoomed in on the part I care about. In the VM, I have to get the file across, open another copy of the application and find that view again. What if all I want is for the agent to point out the highest peak?

When OpenAI released [Skydive](https://openai.com/index/meet-skydive/), I wanted to find out how much time would pass between handing over the mouse and getting it back.

One clip from the tests captures why I changed my mind. There’s a yellow target on the screen. Hit it and the next one lights up somewhere else. Line up the two recordings at the start of each request and **by the time Skydive hits its fifth target, my usual setup has hit one.** Both eventually get all five right.

## Where does the next frame come from?

Of the tools I tried in September, the one I kept was [agent-sh/computer-use-linux](https://github.com/agent-sh/computer-use-linux). For this comparison, GPT-6.3 Astra in Codex called version 0.7.52 of that tool over MCP. I use CUA as shorthand for this particular combination in the figures.

Codex can request a screenshot or read the accessibility information a Linux application exposes. With a regular checkbox, that can include its label and whether it’s checked. In the report task, Codex could address the text field by its control index, set its value, and change two checkboxes.

A custom drawing area may expose little more than the drawing area itself. The location of the next yellow target only becomes visible after a hit. Codex has to get the updated screen, decide where to click, and send the coordinates back to the tool.

{% include skydive/feedback.html %}

In [OpenAI’s description of Skydive](https://openai.com/index/meet-skydive/), the model continues to receive screen video while actions are in progress. That gave me a pair of tasks to compare. One would need a fresh look at the screen after every click. In the other, every starting point and destination would be visible from the beginning. Both involved several mouse movements. Would the gap be similar?

## Getting it running on Linux

My workstation runs Ubuntu 24.04.5, GNOME and X11. At the time of writing, [OpenAI’s help page](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows) covers Mac and Windows. On Linux I used [Freefall 0.13.2](https://github.com/colonelpanic8/freefall/releases/tag/v0.13.2), a community client.

The account check succeeded and the service appeared available, yet my first attempts to start a live session kept returning HTTP 403. It took a while before the connection worked and I saw the first actual click in the test window. I couldn’t establish what made the difference.

[Freefall’s documentation](https://github.com/colonelpanic8/freefall/tree/v0.13.2#readme) spells out the tradeoff. The client uses an existing Codex sign-in, connects over an undocumented WebRTC protocol and streams the shared screen to the service. I have to think about what the client can see on the shared display as well as which window I want it to operate. At my desk I prefer typing. I kept the microphone, system audio and wake word off throughout.

I have two displays and initially wanted the agent to work on the second one. Under X11, both displays share a pointer, keyboard and input focus. Moving the window to the right can still interrupt what I’m typing on the left. That much hasn’t changed since September.

## Six tasks, twice each

Codex and I put together a small GTK 3 application called MotionLab. It opens real desktop windows with synthetic tables, plots and experiment results. The application receiving the input logs the clicks, checks the submitted values and decides when a task is complete.

We ran the two setups separately on isolated 1280 × 720 X11 desktops. Each pair used the same instructions, data and random seed. There was one timed run per setup per task. These were temporary test desktops. I’ll come back to my main screen in a moment.

{% include skydive/film.html clip="comparison" %}

The last task looks a lot like choosing a policy from my own experiment results. Six policies each get 128 episodes per random seed, with three seeds. To qualify, a policy needs at least 108 successes on **each** seed and a P95 latency of at most 45 ms. Among the qualifiers, the highest total wins, with lower latency breaking a tie.

KITE looks tempting at 361 successes, but its middle column reads 107. HALO and SAGE both have 355 successes, with latencies of 38 and 41 ms respectively. Both setups chose HALO, worked out that 355 out of 384 is about 92.4%, and remembered to check the box to keep failed samples. They had one chance to submit.

{% include skydive/results.html %}

Both passed all six. CUA took 65.61 seconds in total and Skydive took 24.78, a difference of 40.83 seconds. The **2.65×** figure is the ratio of those totals.

Skydive’s clock starts at session launch and includes the WebRTC connection. CUA’s starts at the first request for the state of the application and includes the model and tool round trips. Both clocks stop when the test window confirms success. The time I spent getting past the earlier connection failures is outside the table. In a warm-up, Skydive also clicked once more where the previous target had been.

If you remember the 17× and 26× figures from [OpenAI’s announcement](https://openai.com/index/meet-skydive/), those measured how quickly Skydive could click in response to new visual information at the Default and Fastest settings. The reference was ChatGPT computer use with GPT-6.1 Terra. My comparison uses a different baseline and times complete tasks, including connecting, reading tables, doing arithmetic and submitting forms.

## What if the first clicks line up?

I wondered how much of the lead in the target task came from getting the first click in early. So I moved the first hit on each side to time zero and looked at the remaining four.

{% include skydive/timeline.html %}

The next four hits took Skydive **2.78 seconds** and CUA **18.39 seconds**. In the CUA log the five clicks went out in five separate rounds. Each time, the old target had to disappear before the agent could see where the next one was.

Now look at the drag task. On the left are three solid shapes. On the right are three dashed outlines in a different order. All three pairs are visible at a glance. CUA supplied the three sets of start and end coordinates in a single round, and the tool executed them in sequence. From picking up the first shape to dropping the last, CUA took **2.30 seconds** and Skydive **1.86 seconds**.

When I look at an interface now, I find myself asking **how many times will the agent have to wait for the screen to change before it can decide what to do next?**

That explains more of what I saw in these two clips than a count of mouse actions alone. With one timed run per task and different clients, model calls and network paths, I can’t tell how much of the time went to each component.

### Try the two tasks yourself

Here are browser versions of all six tasks. Start with the targets, then switch to dragging. Try to predict where the next target will appear before you hit the current one. With the shapes, you can plan all three moves before you touch anything.

{% include skydive/practice.html %}

The practice timer starts on your first action. The forms open inside this page, while the desktop tests used separate windows. On a phone you can also tap a shape and then its slot. The exercises run in the page without connecting to a desktop client. Their times aren’t directly comparable with the table.

## Back on my main screen

I asked Codex to put a simulated sorting station on my main display. A ten-second countdown appeared. I took my hand off the mouse.

This time I shared just the 3840 × 2160 primary display. Codex sent four typed instructions in one Skydive session, waiting for the window to confirm each step before giving the next one. Skydive had to read the screen to decide which row to pick, where to drag the parts and what to put in the form.

{% include skydive/film.html clip="sorting" %}

It picked VEGA. Two of the five policies were faster, but one exceeded the error limit and the other fell short on success rate. All three parts landed on the first try. The arm following the pointer gets your attention, but I’d pause the video a few seconds later, at the batch number.

The work order says `MX-427`. For a moment, the field reads `MXEE`. Skydive clears it and tries again. You can even see the input method’s candidate window pop up. The final ID is correct. Three parts at 2.8 seconds each comes to 8.4 seconds, and it gets both checkboxes right. The form passes on its first submission.

A single “passed” in the application log would hide those few seconds.

Finally, a gripper contact force trace appears. Skydive draws a green circle around the highest point, adds an arrow and labels it **24 N at 4.2 seconds**. That’s exactly the kind of help I wanted with a plot I already had open. The circle sits on the screen and leaves the underlying plot untouched.

From the live connection to the final annotation took 22.7 seconds. Sitting at my desk, I also had to wait through the countdown, the connection and a few seconds left for me to look at the result. The full-screen window was open for about 41 seconds. The parts moved in a simulation. No physical robot was connected.

## How we share the computer now

For files, code and system configuration I still prefer to have Codex use commands or APIs. [BrowserSkill](/2026-09-21-browserskill-codex-browser-workflow/) handles web pages. When I need an agent to work in the desktop window in front of me, Skydive is now my first choice. I’ve kept `computer-use-linux` available for when I specifically ask for it.

For a short job I’m happy to pause and watch the agent work through it. If I take over, it stops. Once it’s done, we end screen sharing and I get the keyboard and mouse back. Sometimes it’s useful to watch a mistyped ID get corrected or see exactly which peak the agent thinks I’m asking about.

For a job that takes half an hour across several applications, I’d still like the agent to have a desktop of its own. I’m glad I took those 193 samples in September.
