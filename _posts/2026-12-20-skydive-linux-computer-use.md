---
layout: post
lang: en
language: en
translation_url: /zh/2026-12-20-skydive-linux-computer-use/
permalink: /2026-12-20-skydive-linux-computer-use/
title: Why I Gave My AI Agent the Main Screen Again
subtitle: I gave Skydive and my usual computer-use setup the same six tasks on Linux
tags: [Linux, Computer Use]
readtime: true
share-img: /assets/posts/skydive-linux/sorting.jpg
css: [/assets/posts/skydive-linux/article.css]
js: [/assets/posts/skydive-linux/motionlab.js]
---

Three months ago, I got so tired of my AI agent taking over my mouse that I gave it a virtual machine of its own.

I even had Codex write a little program to keep an eye on my mouse. While the agent clicked buttons and typed in Chinese inside the VM, the program checked the pointer position and the active window on my desktop. All 193 readings were identical. I wrote about that experiment in [Giving My Linux AI Agent Its Own Desktop](/2026-09-08-linux-computer-use-isolated-desktop/).

Then I tried OpenAI’s [Skydive](https://openai.com/index/meet-skydive/) on Linux. I could type a few words and watch it work its way around the screen. A few sessions later, I asked Codex to put the demo on my main display.

Skydive still takes over my mouse. This time I’m happy to let go and watch.

## How long can five clicks take?

I wanted to see how much faster Skydive was than the setup I’d been using since September. Codex and I built a little app called MotionLab with six tasks. The biggest gap came on a task that took just five clicks.

Start with [the targets (00:12)](/assets/posts/skydive-linux/comparison.mp4#t={{ site.data.skydive_trials.trials[1].chapter_s }}){: .sd-cue}. Click the yellow target and another one lights up somewhere else. Hit five and you’re done.

Skydive is on the left. On the right, GPT-6.3 Astra in Codex looks at a screenshot, decides where to click and calls [computer-use-linux](https://github.com/agent-sh/computer-use-linux) to move the mouse. I’ve labeled that combination CUA in the video.

{% include skydive/film.html clip="comparison" %}

**By the time Skydive hits its fifth target, CUA has hit one.**

Look at [the pointer on the right (00:18)](/assets/posts/skydive-linux/comparison.mp4#t=18){: .sd-cue}. The second target is already glowing near the middle of the window. The pointer is still parked on that tiny “1” over on the left. If I were waiting to use my computer, I’d be tempted to reach over and click it myself.

Skydive got a little carried away during the warm-up. The first target disappeared and it gave the empty spot one more click.

## What took so long between clicks?

Set **Align at** to **First hit** below. That starts both clocks the instant each agent hits its first target.

{% include skydive/timeline.html %}

Skydive took **2.78 seconds** to hit the remaining four targets. CUA took 18.39 seconds. Look at the first two dots on the CUA row. Those two clicks alone were **4.41 seconds** apart.

I went back through the log. After each hit, Codex had to ask for another screenshot.

The [report form (00:37)](/assets/posts/skydive-linux/comparison.mp4#t={{ site.data.skydive_trials.trials[2].chapter_s }}){: .sd-cue} was easier. As soon as the window opened, Codex could read the text field and checkboxes through the Linux accessibility interface. One look at the form was enough to tell the tool to enter `RUN-737`, attach only the curve and save the report.

The target was a circle we’d drawn on a canvas. It didn’t show up in the list of controls. After the first click, Codex had to wait for a fresh screenshot to find the next target and send its coordinates back to the tool. Then it had to do it all over again.

[Skydive gets a live video feed](https://openai.com/index/meet-skydive/). It can see the screen change while the mouse is still moving.

{% include skydive/feedback.html %}

## Dragging three shapes was a much closer race

Take a look at [the drag task (00:58)](/assets/posts/skydive-linux/comparison.mp4#t={{ site.data.skydive_trials.trials[4].chapter_s }}){: .sd-cue}. Three solid shapes on the left, three matching outlines on the right. Drag each shape into place.

This time Codex sent all three pairs of coordinates in one go. As soon as the tool dropped the circle, it could pick up the triangle without waiting for Codex to look again. From the first pickup to the last drop, CUA took 2.30 seconds and Skydive took 1.86. Less than half a second apart.

I’d have had a hard time predicting that from the number of mouse movements. Try it yourself and you can see why. You can plan all three drags before your hand even touches the mouse. With the targets, you have no idea where the next one will pop up.

### Your turn

I’ve put all six tasks on this page. Start with the five yellow targets, then switch to task five and try dragging the shapes. On a phone, you can also tap a shape and then its outline.

{% include skydive/practice.html %}

## Picking a policy for my robot

I work on reinforcement learning for robots. After a training run, I often find myself staring at a big table of results trying to pick a policy. For [the last task (01:07)](/assets/posts/skydive-linux/comparison.mp4#t={{ site.data.skydive_trials.trials[5].chapter_s }}){: .sd-cue}, I made up a table like that for six policies and asked each agent to pick one.

Each policy gets 128 episodes with each of three random seeds. If any column has fewer than 108 successes, or if P95 latency exceeds 45 ms, the policy is out. Of the ones left, the highest total wins. Lower latency breaks a tie.

Go by the totals alone and you might pick KITE. It has 361 successes, but that middle column reads 107. One short. Among the qualifiers, HALO and SAGE tie at 355.

HALO wins by 3 milliseconds. Both agents picked it, worked out the success rate of 92.4% and even remembered to check the box to keep the failed samples.

Both got all six tasks right. CUA took 65.61 seconds in total and Skydive took 24.78. That’s a difference of just over 40 seconds.

{% include skydive/results.html %}

<details>
  <summary>How did I time the six tasks?</summary>
  <p>I used Ubuntu 24.04.5, Freefall 0.13.2 for Skydive and computer-use-linux 0.7.52 for CUA. Each setup ran each task once on a temporary 1280 × 720 X11 desktop, with the same instructions and data.</p>
  <p>For Skydive, I started the clock as Freefall began to connect. For CUA, I started it when Codex first requested a screenshot. MotionLab stopped the clock when it registered a correct result. I left out the earlier attempts that failed to connect. The timer in the browser exercises starts on your first move.</p>
  <p>The 2.65× in the table compares the total times for all six tasks. <a href="https://openai.com/index/meet-skydive/">OpenAI’s 17× and 26× figures</a> measure how quickly Skydive clicks in response to new information on screen, compared with GPT-6.1 Terra using ChatGPT’s existing computer use feature.</p>
</details>

## Getting Skydive running on Linux

Skydive clicks fast. Getting it to click for the first time on my machine took a while.

My workstation runs Ubuntu. [OpenAI’s help page](https://help.openai.com/en/articles/20001745-using-skydive-on-mac-and-windows) lists Mac and Windows. Fortunately, someone had already built a Linux client called [Freefall](https://github.com/colonelpanic8/freefall/releases/tag/v0.13.2). I installed it, and the checks looked good. Account recognized. Service available. I clicked Connect and got HTTP 403. It took a few tries before I got through.

As the [project’s README](https://github.com/colonelpanic8/freefall/tree/v0.13.2#readme) explains, Freefall uses my existing Codex sign-in and streams the display I choose to Skydive. I’d rather type than talk to my computer at work, so I left the microphone, system audio and wake word off.

At first I gave it my second monitor. I liked the idea of Skydive working on the right while I kept typing on the left. The catch was that both displays shared one keyboard and mouse under X11. One click in a window on the right and my next few words could land over there too.

If I was going to take my hands off the keyboard anyway, I might as well give it the main screen and get a good view.

## Watching it work at my desk

I asked Codex to open a simulated sorting station on my main display. I shared just that one 4K screen. A ten-second countdown gave me time to let go of the mouse.

Codex sent Skydive four typed instructions over the course of the demo. First, pick a grasping policy and sort the three parts into their slots. Then fill out the work order and start the simulation. Once the plot came up, I wanted Skydive to circle the point where the gripper squeezed hardest.

{% include skydive/film.html clip="sorting" %}

Skydive picked VEGA. As it [sorted the parts (00:05)](/assets/posts/skydive-linux/sorting.mp4#t=5){: .sd-cue}, the arm followed the pointer back and forth across the screen. All three parts landed on the first try. Then it got to the work order.

The batch ID was `MX-427`. What appeared in the box was `MXEE`.

Skydive deleted the letters and tried again. You can even see the input method’s list of suggestions pop up. By the time Skydive clicked the button to start the simulation, it had the ID right. It got the arithmetic right too. Three parts at 2.8 seconds each came to 8.4 seconds.

The log says the form passed on the first submission. You’d have to watch the recording to see how much trouble those six characters gave it.

A plot of gripper contact force appeared. Skydive [circled the peak (00:25)](/assets/posts/skydive-linux/sorting.mp4#t=25){: .sd-cue} in green, drew an arrow pointing to it and wrote **24 N at 4.2 seconds**.

**I like that little green circle.** When several curves cross, it can take a surprising number of words to explain which peak you mean. If I’ve already zoomed in on the part I’m looking at, Skydive can point straight at it. By the time I’d copied the file to the VM, opened it and zoomed back in to the same spot, I’d probably have found it myself.

It took 22.7 seconds from the moment Skydive connected to the final annotation. With the countdown at the start and a few seconds to look at the plot at the end, the whole demo took about 41 seconds.

## Does my agent still need its own desktop?

When I ask Codex to operate a desktop app, it now uses Skydive by default. I can still ask for `computer-use-linux` by name. I still use the command line for code and configuration, and [BrowserSkill](/2026-09-21-browserskill-codex-browser-workflow/) for web pages.

I’m happy to give up the mouse for 41 seconds. I even get to watch Skydive work out how to turn `MXEE` into `MX-427`.

If it wants my mouse for half an hour, though, it can go back to its own desktop.
