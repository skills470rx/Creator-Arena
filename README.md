# Creator Arena

**Discover & Rank Top Creators** - A lightweight, elegant web application for discovering and ranking creators across multiple platforms.

## Features

✨ **Simple & Elegant Design**
- Minimal, clean interface focused on usability
- Responsive design that works on all devices
- Smooth animations and transitions

🎯 **One URL = One Creator Card**
- Paste a profile URL and click Analyze
- System automatically detects platform
- Extracts creator name and profile image
- Fetches follower count when available

📊 **Creator Score Calculation**
- Followers: Base score from follower count
- Popularity: Engagement metric
- Activity: Recent activity score
- Network: Community influence score
- Confidence Indicator: 🟢 (100%), 🟡 (50%), 🔴 (0%)

🏆 **Leaderboard**
- Ranked by Total Score
- Filter by category (All, AI, Developer, Gamer, Artist, Music, Education)
- Shows verification status (✓ Verified / ⚠ Waiting Analyze)

ℹ️ **Score Breakdown Modal**
- Click ⓘ button to see detailed score breakdown
- Shows individual score components
- Displays confidence percentage

## How to Use

1. **Add a Creator**
   - Paste a profile URL (YouTube, TikTok, Instagram, GitHub, Twitter, etc.)
   - Click "Analyze"
   - Creator card will be added to leaderboard

2. **View Details**
   - Click "View Profile" to open creator's profile
   - Click "ⓘ" to see score breakdown

3. **Filter by Category**
   - Use category buttons to filter creators
   - All, AI, Developer, Gamer, Artist, Music, Education

## File Structure

```
creator-arena/
├── index.html       # Main HTML structure
├── styles.css       # Styling and responsive design
├── app.js          # JavaScript logic and interactivity
├── creators.json   # Sample data
└── README.md       # This file
```

## Technologies

- **HTML5** - Semantic markup
- **CSS3** - Modern styling with CSS variables
- **Vanilla JavaScript** - No dependencies required
- **JSON** - Data storage

## Supported Platforms

- YouTube
- TikTok
- Instagram
- GitHub
- Twitter/X
- Twitch
- Website (fallback)

## Score Calculation

```
Total Score = Followers + Popularity + Activity + Network

Followers:    follower_count / 25
Popularity:   follower_count * 0.02
Activity:     follower_count * 0.01
Network:      follower_count * 0.005
```

## Status Indicators

- **✓ Verified** - Full data available, score calculated
- **⚠ Waiting Analyze** - Incomplete data, score pending
- **🟢 100%** - All data retrieved successfully
- **🟡 50%** - Partial data available
- **🔴 0%** - No data available

## Browser Support

- Chrome/Edge (latest)
- Firefox (latest)
- Safari (latest)
- Mobile browsers

## License

MIT

---

**Created with ❤️ for discovering amazing creators**
