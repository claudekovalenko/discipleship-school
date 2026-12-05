// Content for the discipleship pattern. Scripture quotations are from the KJV (public domain).

const MARKS = [
  {
    id: 'word',
    title: 'Rightly handles the Word',
    tag: 'Deeply biblical',
    verse: { ref: '2 Timothy 2:15', text: 'Study to shew thyself approved unto God, a workman that needeth not to be ashamed, rightly dividing the word of truth.' },
    summary: 'A disciple is formed by Scripture before anything else. They read whole books in context, take the plain meaning first, let Scripture interpret Scripture, and obey what they understand.',
    signs: [
      'Reads the Bible daily, and reads whole books, not only favourite verses',
      'Can trace a passage’s context, author, audience and flow',
      'Lets clear passages interpret the harder ones',
      'Sees Christ at the centre of all Scripture (Luke 24:27)',
      'Hides the Word in the heart through memorisation (Psalm 119:11)',
      'Is quick to obey and slow to speculate'
    ],
    practices: [
      'Daily reading with Observation → Interpretation → Application (Word tab)',
      'One memory verse a week',
      'Read a whole book in one sitting once a month',
      'Test every teaching against Scripture, like the Bereans'
    ],
    more: ['Psalm 1:2', 'Acts 17:11', '2 Timothy 3:16–17', 'Psalm 119:11']
  },
  {
    id: 'rhythms',
    title: 'Keeps rhythms of prayer',
    tag: 'Morning, noon & evening',
    verse: { ref: 'Psalm 55:17', text: 'Evening, and morning, and at noon, will I pray, and cry aloud: and he shall hear my voice.' },
    summary: 'Prayer is a rhythm that frames the day, not only an event. Daniel knelt three times a day “as he did aforetime.” In the same way, the disciple returns to God at set hours so the whole day is lived before His face.',
    signs: [
      'Begins the day with God before screens and people',
      'Pauses at midday to re-centre on Him',
      'Closes the day with thanks, examination and surrender',
      'Keeps the rhythm when it is costly (Daniel 6:10)',
      'Prays without ceasing in the gaps between (1 Thessalonians 5:17)'
    ],
    practices: [
      'Set three daily alarms: morning, midday, evening',
      'Pray the Lord’s Prayer slowly at midday',
      'Evening examen: Where did I see God? Where did I fail? What do I give Him?'
    ],
    more: ['Daniel 6:10', 'Acts 3:1', '1 Thessalonians 5:17', 'Mark 1:35']
  },
  {
    id: 'hour',
    title: 'Watches one hour',
    tag: 'Extended daily prayer',
    verse: { ref: 'Matthew 26:40', text: 'What, could ye not watch with me one hour?' },
    summary: 'Jesus asked His disciples to watch with Him one hour. A disciple gives God unhurried time each day: praise, waiting, confession, prayer from Scripture, intercession and listening. Depth is not built in minutes.',
    signs: [
      'Guards a daily hour like an appointment with the King',
      'Prays Scripture back to God',
      'Carries a growing list of people and nations in intercession',
      'Learns to wait in silence and listen',
      'Sees answers to prayer and keeps a record of them'
    ],
    practices: [
      'Use the guided hour in the Pray tab',
      'Same time, same place where possible',
      'Keep a prayer list and record the answers',
      'Fast from time to time to sharpen prayer (Matthew 6:16–18)'
    ],
    more: ['Mark 1:35', 'Luke 6:12', 'Luke 18:1', 'Acts 6:4']
  },
  {
    id: 'work',
    title: 'Works hard',
    tag: 'Heartily, as to the Lord',
    verse: { ref: 'Colossians 3:23', text: 'And whatsoever ye do, do it heartily, as to the Lord, and not unto men.' },
    summary: 'Faithfulness in prayer shows up as faithfulness in work. The disciple is diligent, reliable and excellent. They work this way because Christ is the real Master, not to be seen by people. Laziness is not spirituality.',
    signs: [
      'Does what they said they would do',
      'Shows up early and finishes well',
      'Works the same whether watched or not',
      'Provides for themselves and others (1 Thessalonians 4:11–12)',
      'Rests on purpose, not out of avoidance'
    ],
    practices: [
      'Each morning, name one task to do “as unto the Lord”',
      'Finish before starting something new',
      'Keep a weekly Sabbath rest'
    ],
    more: ['Proverbs 6:6–11', '2 Thessalonians 3:10–12', 'Proverbs 22:29', 'Ecclesiastes 9:10']
  },
  {
    id: 'spirit',
    title: 'Led by the Spirit',
    tag: 'Soundly Spirit-led',
    verse: { ref: 'Romans 8:14', text: 'For as many as are led by the Spirit of God, they are the sons of God.' },
    summary: 'The disciple keeps in step with the Holy Spirit. They are sensitive to His promptings, quick to obey and sound in discernment. True leading never contradicts Scripture. It is confirmed by its fruit and tested in godly community.',
    signs: [
      'Notices promptings and acts on them promptly',
      'Tests every impression by the Word (1 John 4:1)',
      'Bears the fruit of the Spirit, not only gifts',
      'Submits guidance to wise, mature believers',
      'Grows in sensitivity and is quick to repent'
    ],
    practices: [
      'Write down promptings and what you did with them (Today tab)',
      'Ask: Does this agree with Scripture? Does it produce Christlikeness? Is there peace and confirmation?',
      'Begin each day: “Holy Spirit, lead me today.”'
    ],
    more: ['Galatians 5:16', 'Galatians 5:25', 'John 16:13', '1 John 4:1']
  },
  {
    id: 'fragrance',
    title: 'Carries the fragrance of Christ',
    tag: 'Christlike presence',
    verse: { ref: '2 Corinthians 2:15', text: 'For we are unto God a sweet savour of Christ, in them that are saved, and in them that perish.' },
    summary: 'Time with Jesus leaves a fragrance. When a disciple enters a room, people should sense Christ in their humility, gentleness, joy and love. It is the overflow of a hidden life with God, not a performance.',
    signs: [
      'The fruit of the Spirit is more and more evident (Galatians 5:22–23)',
      'Humble and teachable; quick to honour others',
      'At peace under pressure',
      'People are drawn to Jesus, not to them',
      'Others notice that they have been with Jesus (Acts 4:13)'
    ],
    practices: [
      'Ask each evening: How did I carry Christ today?',
      'Bless someone on purpose every day',
      'When you sour a room, confess and make it right quickly'
    ],
    more: ['2 Corinthians 2:14', 'Galatians 5:22–23', 'Acts 4:13', 'Ephesians 5:2']
  },
  {
    id: 'salt',
    title: 'Sound and salty',
    tag: 'Salt & light',
    verse: { ref: 'Matthew 5:13', text: 'Ye are the salt of the earth: but if the salt have lost his savour, wherewith shall it be salted?' },
    summary: 'Salt preserves and gives flavour, and it must not lose its saltiness. The disciple is sound in doctrine and in life. They are distinct from the world yet engaged in it. Their speech is gracious and seasoned with salt, and their life makes the gospel attractive.',
    signs: [
      'Holds sound doctrine and can explain the gospel clearly',
      'Lives distinctly, with integrity, purity and honesty',
      'Speaks with grace and truth together (Colossians 4:6)',
      'Preserves what is good in their workplace, home and city',
      'Shares their faith naturally'
    ],
    practices: [
      'Be able to explain the gospel in two minutes',
      'Have one intentional gospel conversation a week',
      'Ask: Where did I preserve or season something today?'
    ],
    more: ['Titus 2:1', 'Colossians 4:6', 'Matthew 5:14–16', 'Titus 2:7–8']
  },
  {
    id: 'advance',
    title: 'Advances in their sphere',
    tag: 'Christ central in every field',
    verse: { ref: 'Colossians 1:18', text: 'That in all things he might have the preeminence.' },
    summary: 'The disciple does not keep Christ inside church walls. They take ground in their sphere, whether family, business, education, the arts, health, government, the trades or the church. They gain real excellence and influence, and they keep Jesus abundantly central the whole time. Like Joseph and Daniel, they rise in their field without bowing to its idols. They are more than conquerors through Him (Romans 8:37). Success that pushes Christ to the edge is not advance.',
    signs: [
      'Knows the sphere God has placed them in and owns it as a mission field',
      'Pursues excellence and skill: “ten times better” (Daniel 1:20)',
      'Gains ground year by year in competence, influence and fruit',
      'Brings every thought and practice under Christ (2 Corinthians 10:5)',
      'Refuses compromise that would dethrone Christ, whatever the cost (Daniel 3:18)',
      'Turns truth into concrete steps: a doer, not only a hearer (James 1:22)',
      'Raises others up in the same field (2 Timothy 2:2)'
    ],
    practices: [
      'Write a vision for your sphere: what does it look like with Christ preeminent? (Growth tab)',
      'Set two or three goals for the season and take one step a day (Today tab)',
      'Ask daily: How was Christ central in my work today?',
      'Find a mentor in your field and someone to pour into',
      'Review each week: Where did I take ground? Where did I compromise?'
    ],
    more: ['Romans 8:37', 'Daniel 1:17–20', 'Genesis 39:2–5', '1 Corinthians 10:31', '2 Corinthians 10:5', 'Matthew 6:33', 'Philippians 3:13–14', 'James 1:22']
  }
];

// Guided hour. Minutes are for a 60-minute hour and scale to other lengths.
const HOUR_SEGMENTS = [
  { title: 'Praise & Thanksgiving', min: 5, ref: 'Psalm 100:4', text: 'Enter into his gates with thanksgiving, and into his courts with praise.',
    prompts: ['Declare who God is: His names, His character, His works.', 'Thank Him for specific things from the last day.'] },
  { title: 'Waiting & Stillness', min: 5, ref: 'Psalm 46:10', text: 'Be still, and know that I am God.',
    prompts: ['Quiet your heart. Lay down the noise.', 'Give Him your attention without words.'] },
  { title: 'Confession', min: 5, ref: '1 John 1:9', text: 'If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.',
    prompts: ['“Search me, O God” (Psalm 139:23–24).', 'Confess specifically. Receive His forgiveness by faith.'] },
  { title: 'Praying the Word', min: 15, ref: 'Psalm 119:18', text: 'Open thou mine eyes, that I may behold wondrous things out of thy law.',
    prompts: ['Read today’s passage slowly.', 'Turn each line into praise, confession, request or a promise.'] },
  { title: 'Intercession', min: 15, ref: '1 Timothy 2:1', text: 'I exhort therefore, that, first of all, supplications, prayers, intercessions, and giving of thanks, be made for all men.',
    prompts: ['Family and household.', 'Your church and its leaders; those in authority.', 'People far from God, by name.', 'A nation or unreached people.'] },
  { title: 'Petition', min: 5, ref: 'Philippians 4:6', text: 'Be careful for nothing; but in every thing by prayer and supplication with thanksgiving let your requests be made known unto God.',
    prompts: ['Bring your own needs honestly.', 'Commit the day ahead and your work to Him.'] },
  { title: 'Listening & Surrender', min: 10, ref: '1 Samuel 3:10', text: 'Speak; for thy servant heareth.',
    prompts: ['Write down what you sense. Test it by the Word.', 'Surrender the day: “Not my will, but thine, be done.”'] }
];

const RHYTHMS = [
  { id: 'morning', label: 'Morning', ref: 'Psalm 5:3', text: 'My voice shalt thou hear in the morning, O LORD; in the morning will I direct my prayer unto thee, and will look up.' },
  { id: 'midday', label: 'Midday', ref: 'Psalm 55:17', text: 'Evening, and morning, and at noon, will I pray.' },
  { id: 'evening', label: 'Evening', ref: 'Psalm 141:2', text: 'Let my prayer be set forth before thee as incense; and the lifting up of my hands as the evening sacrifice.' }
];

const STUDY_PRINCIPLES = [
  ['Context', 'Read what comes before and after. Who wrote it, to whom, and why?'],
  ['Plain meaning', 'Take the plain sense first, as the first hearers would have understood it.'],
  ['Scripture with Scripture', 'Let clear passages explain the harder ones. Hold the whole counsel of God.'],
  ['Christ at the centre', 'Ask how the passage points to Jesus and His gospel (Luke 24:27).'],
  ['Obey', 'Understanding is complete only when it becomes obedience (James 1:22).']
];

const SPHERES = ['Family & home', 'Church & ministry', 'Business & enterprise', 'Education', 'Government & law',
  'Media & communication', 'Arts & entertainment', 'Health & science', 'Trades & craftsmanship', 'Other'];
