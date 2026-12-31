import type { ConversationScenario } from '../types';

export const CONVERSATION_SCENARIOS: ConversationScenario[] = [
  {
    id: 's-basic-social',
    title: 'Meeting Someone New at a Coffee Event',
    setting: 'Casual community meetup',
    level: 'basic',
    context: 'social',
    toneTip: 'Keep answers short and open, then send an easy question back.',
    turns: [
      {
        speaker: 'Maya',
        line: 'Hi, is this seat taken? I am Maya.',
        note: 'Simple, friendly opener that invites a yes.',
      },
      {
        speaker: 'You',
        line: 'No, please go ahead. I am Daniel. Nice to meet you.',
      },
      {
        speaker: 'Maya',
        line: 'Nice to meet you too. Have you been to this group before?',
      },
      {
        speaker: 'You',
        line: 'This is my first time. I joined to meet people in the neighborhood. How about you?',
        note: 'Answers briefly, adds one small detail, and returns the question.',
      },
    ],
    keyPhrases: [
      {
        phrase: 'Please go ahead.',
        whyItWorks: 'Polite, natural way to welcome someone.',
      },
      {
        phrase: 'How about you?',
        whyItWorks: 'Keeps the conversation balanced without feeling like an interview.',
      },
    ],
    practicePrompt: 'Someone asks, "How is your week going?" Reply naturally and ask them a question back.',
    strongResponse: 'It has been pretty busy, but good overall. How about yours?',
  },
  {
    id: 's-basic-pro',
    title: 'Giving a Brief Morning Check-In',
    setting: 'Daily team standup',
    level: 'basic',
    context: 'professional',
    toneTip: 'Share three crisp parts: done yesterday, plan today, any blocker.',
    turns: [
      {
        speaker: 'Lead',
        line: 'Morning! How are things looking on the client slides?',
      },
      {
        speaker: 'You',
        line: 'Yesterday I finished the draft charts. Today I am updating the summary text.',
        note: 'Clear contrast between past finished work and current action.',
      },
      {
        speaker: 'Lead',
        line: 'Great. Do you need anything from the rest of the team?',
      },
      {
        speaker: 'You',
        line: 'Yes, could Priya confirm the final date before 3 p.m.?',
        note: 'Uses a specific, polite request with a clear time.',
      },
    ],
    keyPhrases: [
      {
        phrase: 'Yesterday I finished... Today I am...',
        whyItWorks: 'Easy grammar structure that sounds organized in every meeting.',
      },
      {
        phrase: 'Could you confirm... before...?',
        whyItWorks: 'Polite and prevents missed deadlines.',
      },
    ],
    practicePrompt: 'Tell a teammate you finished the report and need their quick review by Friday.',
    strongResponse: 'I finished the report draft this morning. Could you take a quick look before Friday at noon?',
  },
  {
    id: 's-int-pro',
    title: 'Disagreeing Politely in a Project Meeting',
    setting: 'Weekly planning meeting',
    level: 'intermediate',
    context: 'professional',
    toneTip: 'Acknowledge the other view first, then present your concern with data or impact.',
    turns: [
      {
        speaker: 'Alex',
        line: 'I think we should launch all five features together next Monday.',
      },
      {
        speaker: 'You',
        line: 'I see why launching everything at once sounds appealing. My concern is that testing five changes in three days could introduce bugs.',
        note: 'Validates intent before raising a calm risk.',
      },
      {
        speaker: 'Alex',
        line: 'Fair point. What would you suggest instead?',
      },
      {
        speaker: 'You',
        line: 'Could we release the top two features on Monday and follow up with the rest the week after?',
        note: 'Offers a constructive alternative rather than just saying no.',
      },
    ],
    keyPhrases: [
      {
        phrase: 'I see why ... My concern is that ...',
        whyItWorks: 'Separates the person from the idea and lowers defensiveness.',
      },
      {
        phrase: 'What would help here is ... / Could we instead ...',
        whyItWorks: 'Moves the group straight toward a solution.',
      },
    ],
    practicePrompt: 'A colleague suggests skipping user testing to save time. Disagree diplomatically.',
    strongResponse: 'I understand we want to move fast. My concern is that skipping testing might create more rework later—could we run a quick 30-minute check with three users first?',
  },
  {
    id: 's-int-social',
    title: 'Keeping a Dinner Conversation Going',
    setting: 'Friend’s birthday dinner',
    level: 'intermediate',
    context: 'social',
    toneTip: 'Follow up on feelings and stories instead of repeating basic facts.',
    turns: [
      {
        speaker: 'Sam',
        line: 'I actually started taking pottery classes last month.',
      },
      {
        speaker: 'You',
        line: 'Oh, I love that. What made you decide to try pottery?',
        note: 'Warm reaction plus a curiosity question.',
      },
      {
        speaker: 'Sam',
        line: 'I just wanted a hobby away from screens after work.',
      },
      {
        speaker: 'You',
        line: 'That is so relatable. Have you made anything you are proud of yet?',
        note: 'Reflects their feeling and opens the door to a fun story.',
      },
    ],
    keyPhrases: [
      {
        phrase: 'What made you decide to ...?',
        whyItWorks: 'Invites a genuine story instead of a one-word answer.',
      },
      {
        phrase: 'That is so relatable.',
        whyItWorks: 'Builds instant warmth and shared understanding.',
      },
    ],
    practicePrompt: 'A friend says they just adopted a rescue dog. Respond warmly and invite a story.',
    strongResponse: 'That is wonderful! How has the first week been—are they settling in okay?',
  },
  {
    id: 's-adv-pro',
    title: 'Managing Scope with a Senior Stakeholder',
    setting: 'Quarterly review call',
    level: 'advanced',
    context: 'professional',
    toneTip: 'Use calm framing and explicit trade-offs—never apologize excessively for protecting quality.',
    turns: [
      {
        speaker: 'Director',
        line: 'Can we fold the analytics redesign into the April release as well?',
      },
      {
        speaker: 'You',
        line: 'We can certainly explore that. To keep April realistic, we would need to trade off either the billing updates or a full QA pass.',
        note: 'Calm, peer-level tone that makes trade-offs transparent.',
      },
      {
        speaker: 'Director',
        line: 'Billing definitely cannot slip. Where does that leave analytics?',
      },
      {
        speaker: 'You',
        line: 'In that case, the pragmatic move is to ship billing cleanly in April and slot analytics as our lead deliverable for May.',
        note: 'Synthesizes the decision concisely and confirms the next step.',
      },
    ],
    keyPhrases: [
      {
        phrase: 'To keep [date] realistic, we would need to trade off...',
        whyItWorks: 'Frames constraints as choices rather than refusals.',
      },
      {
        phrase: 'The pragmatic move is to...',
        whyItWorks: 'Signals mature, outcome-focused judgment.',
      },
    ],
    practicePrompt: 'Your manager asks for an extra presentation deck by tomorrow morning when you are already at capacity.',
    strongResponse: 'I am happy to put that together. Since I am finishing the Q3 forecast today, would you prefer I pause the forecast or send a concise two-slide summary tomorrow morning?',
  },
  {
    id: 's-adv-social',
    title: 'Gracefully Exiting and Introducing Guests',
    setting: 'Networking reception or house gathering',
    level: 'advanced',
    context: 'social',
    toneTip: 'Leave conversations with genuine appreciation and a clean bridge, never an abrupt escape.',
    turns: [
      {
        speaker: 'You',
        line: 'I have really enjoyed hearing about your architecture work in Lisbon.',
        note: 'Names something specific from the conversation so it feels sincere.',
      },
      {
        speaker: 'Elena',
        line: 'Thank you—it has been great chatting with you too.',
      },
      {
        speaker: 'You',
        line: 'I want to make sure you meet Jonah before I step away; he just moved back from Porto. Let me grab him for a quick hello.',
        note: 'Thoughtful warm handoff that elevates both guests.',
      },
      {
        speaker: 'Elena',
        line: 'Oh, I would love that!',
      },
    ],
    keyPhrases: [
      {
        phrase: 'I have really enjoyed hearing about...',
        whyItWorks: 'Signals active listening before transitioning out.',
      },
      {
        phrase: 'Before I step away, I would love to introduce...',
        whyItWorks: 'Makes ending a chat feel generous and effortless.',
      },
    ],
    practicePrompt: 'End a friendly chat at a gathering smoothly so you can greet another friend arriving.',
    strongResponse: 'It has been wonderful talking with you about your trip. I should go say hello to a friend who just walked in, but let us definitely catch up again soon.',
  },
];
