# Generative AI Talk

A talk for my team of developers and testers, meant to get them adopting and excited about generative AI.

## Language

**Talk**:
The whole session given to the team: the slides plus the two demos, delivered once on a screen-shared call.
_Avoid_: Presentation, session, deck (when meaning the whole thing)

**Slides**:
The slide deck shown during the talk, excluding the demos.
_Avoid_: Deck, presentation

**Demo**:
A part of the talk where the presenter drives a real generative AI tool live in front of the team. The talk has two: the grilling demo and, later, the making-of demo.
_Avoid_: Walkthrough, showcase

**Grilling demo**:
The first demo: a live grilling session on a task.

**Making-of demo**:
The second demo: a deeper look at how this talk was made with the ideas it teaches.

**Talk spec**:
The decided plan for the talk (outline, the point of each slide, and the demo scripts), ready to hand off for building.
_Avoid_: Plan, outline (when meaning the whole spec)

**Slide point**:
The one-line point of a slide, shown as a caption at its bottom. The talk spec states one per slide.
_Avoid_: Speaker note, takeaway, caption (when meaning this)

**Audience**:
The team the talk is given to: developers and testers with limited exposure to generative AI.
_Avoid_: Attendees, users

**Copilot Chat group**:
The part of the audience whose only AI tool at work is Microsoft Copilot Chat.
_Avoid_: Chat users, basic group

**IDE group**:
The part of the audience who have, at work, Copilot Chat plus an AI coding tool in their IDE, either Cursor or Claude.
_Avoid_: Agent group, advanced group, power users

## Ideas the talk teaches

**Grilling**:
Having the AI question you, one round at a time, until you and it share an understanding, instead of writing a long prompt yourself. Usually about a task you want done; it also works on material you are learning, such as a document, to check that you understood it.
_Avoid_: Prompt engineering (when meaning this), interviewing

**Shared understanding**:
What grilling always ends in: you and the AI agree on the task, so either of you would describe it the same way. A small task doesn't need grilling to get there.
_Avoid_: Plan, alignment

**Spec**:
A shared understanding written down, so a later step can build from it. Only worth writing for a task of large scope.
_Avoid_: Plan, requirements doc

**Skill**:
A reusable prompt that sets how the AI works on a kind of task, such as grilling. An agent tool loads it on demand; in a chat tool you paste it in at the start of every new chat, or put it in the tool's custom instructions setting so it applies to every chat.
_Avoid_: Template, system prompt, custom instructions

**Custom instructions**:
The text the Copilot Chat group puts in Copilot Chat's custom instructions setting: all the handout's skills, with rules for when the AI uses each one.
_Avoid_: System prompt, skill bundle

**Environment inspection**:
Letting the AI look at the real material (files, command output, the actual document or error) instead of working from your description of it.
_Avoid_: Context gathering, giving context

**Prototype**:
A cheap, rough version of the output that you make so you can react to something concrete before deciding.
_Avoid_: Draft, mockup, POC
