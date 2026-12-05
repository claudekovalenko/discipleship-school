# Discipleship School

An installable, offline-first web app (PWA) for raising up disciples of Jesus according to a clear pattern.

## The pattern: eight marks of a disciple

1. **Rightly handles the Word.** Deeply biblical (2 Timothy 2:15)
2. **Keeps rhythms of prayer.** Morning, noon and evening (Psalm 55:17)
3. **Watches one hour.** Extended daily prayer (Matthew 26:40)
4. **Works hard.** Heartily, as to the Lord (Colossians 3:23)
5. **Led by the Spirit.** Soundly Spirit-led (Romans 8:14)
6. **Carries the fragrance of Christ** (2 Corinthians 2:15)
7. **Sound and salty.** Salt and light (Matthew 5:13; Titus 2:1)
8. **Advances in their sphere.** Taking ground in their field, with Christ preeminent (Colossians 1:18)

## What's in the app

- **Today:** a daily rule of life covering the three prayer rhythms, minutes toward the hour, the passage read, work done “as unto the Lord”, Spirit promptings obeyed, where Christ was carried, and one step to take ground in your field, with how Christ stays central in it. A ring shows how many of the seven daily marks you have kept.
- **Pray:** a guided hour in seven movements: praise, stillness, confession, praying the Word, intercession, petition, and listening. It can run for 30–120 minutes, chimes at each change and keeps the screen awake. It also has the fixed-hour prayers, the Lord’s Prayer and an evening examen.
- **Word:** principles for rightly dividing Scripture, an Observation → Interpretation → Application study journal, and memory verses you can practise.
- **Pattern:** each mark with its key verse, a summary, signs of growth, practices and further passages.
- **Growth:** your sphere (field, vision for it with Christ preeminent, seasonal goals), 7- and 30-day stats, a 14-day prayer chart, the hour streak, a weekly 1–5 review of all eight marks, and backup export and import.

All data is stored only on the device (localStorage). Scripture is quoted from the KJV, which is in the public domain.

## Run locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

## Deploy

The app is fully static. To publish it with GitHub Pages: open **Settings → Pages**, set the source to *Deploy from a branch*, and pick this branch with `/ (root)`. Any static host works.

The content lives in `data.js`. Edit it to refine the marks, practices and the structure of the prayer hour.
