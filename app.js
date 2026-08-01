// ===========================
// STATE MANAGEMENT
// ===========================

let allCreators = [];
let filteredCreators = [];
let currentCategory = 'All';

// ===========================
// INITIALIZATION
// ===========================

document.addEventListener('DOMContentLoaded', async () => {
  // Load creators data
  await loadCreators();
  
  // Setup event listeners
  setupEventListeners();
  
  // Render initial leaderboard
  renderLeaderboard();
});

// ===========================
// DATA LOADING
// ===========================

async function loadCreators() {
  try {
    const response = await fetch('creators.json');
    allCreators = await response.json();
    filteredCreators = [...allCreators];
  } catch (error) {
    console.error('Error loading creators:', error);
    showEmptyState();
  }
}

// ===========================
// EVENT LISTENERS
// ===========================

function setupEventListeners() {
  // Add Creator Form
  const form = document.getElementById('addCreatorForm');
  form.addEventListener('submit', handleAddCreator);
  
  // Category Filter
  const categoryBtns = document.querySelectorAll('.category-btn');
  categoryBtns.forEach(btn => {
    btn.addEventListener('click', handleCategoryFilter);
  });
  
  // Modal
  const modal = document.getElementById('scoreModal');
  const modalClose = document.querySelector('.modal-close');
  
  modalClose.addEventListener('click', () => {
    modal.classList.remove('show');
  });
  
  window.addEventListener('click', (event) => {
    if (event.target === modal) {
      modal.classList.remove('show');
    }
  });
}

// ===========================
// URL ANALYSIS
// ===========================

async function analyzeProfileUrl(url) {
  try {
    // Detect platform from URL
    const platform = detectPlatform(url);
    
    // Extract creator info based on platform
    const creatorInfo = await extractCreatorInfo(url, platform);
    
    return {
      success: true,
      platform,
      ...creatorInfo
    };
  } catch (error) {
    console.error('Error analyzing URL:', error);
    return {
      success: false,
      platform: 'Website',
      name: 'Unknown',
      followers: null,
      profileImage: null
    };
  }
}

function detectPlatform(url) {
  const urlLower = url.toLowerCase();
  
  if (urlLower.includes('youtube.com') || urlLower.includes('youtu.be')) return 'YouTube';
  if (urlLower.includes('tiktok.com')) return 'TikTok';
  if (urlLower.includes('instagram.com')) return 'Instagram';
  if (urlLower.includes('github.com')) return 'GitHub';
  if (urlLower.includes('twitter.com') || urlLower.includes('x.com')) return 'Twitter';
  if (urlLower.includes('twitch.tv')) return 'Twitch';
  
  return 'Website';
}

async function extractCreatorInfo(url, platform) {
  try {
    // For demo purposes, we'll extract basic info from URL
    // In production, this would use actual APIs or web scraping
    
    let name = 'Unknown';
    let followers = null;
    let profileImage = null;
    
    // Extract username/name from URL
    const urlObj = new URL(url);
    const pathname = urlObj.pathname;
    
    if (platform === 'YouTube') {
      // Extract channel name from YouTube URL
      const match = pathname.match(/@([^/]+)|channel\/([^/]+)|user\/([^/]+)/);
      if (match) {
        name = match[1] || match[2] || match[3];
        name = name.replace(/^@/, '');
      }
    } else if (platform === 'TikTok') {
      const match = pathname.match(/@([^/]+)/);
      if (match) name = match[1];
    } else if (platform === 'Instagram') {
      const match = pathname.match(/\/([^/]+)\/?$/);
      if (match) name = match[1];
    } else if (platform === 'GitHub') {
      const match = pathname.match(/\/([^/]+)\/?$/);
      if (match) name = match[1];
    } else if (platform === 'Twitter') {
      const match = pathname.match(/\/([^/]+)\/?$/);
      if (match) name = match[1];
    }
    
    // Capitalize first letter
    name = name.charAt(0).toUpperCase() + name.slice(1);
    
    // Generate placeholder image
    profileImage = `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random&size=100`;
    
    return {
      name,
      followers,
      profileImage
    };
  } catch (error) {
    console.error('Error extracting creator info:', error);
    return {
      name: 'Unknown',
      followers: null,
      profileImage: null
    };
  }
}

// ===========================
// FORM HANDLING
// ===========================

async function handleAddCreator(e) {
  e.preventDefault();
  
  const profileUrl = document.getElementById('profileUrl').value.trim();
  const statusDiv = document.getElementById('analyzeStatus');
  const analyzeBtn = document.getElementById('analyzeBtn');
  
  if (!profileUrl) {
    alert('Please enter a profile URL');
    return;
  }
  
  try {
    // Validate URL
    new URL(profileUrl);
  } catch {
    alert('Please enter a valid URL');
    return;
  }
  
  // Show loading status
  statusDiv.className = 'analyze-status show loading';
  statusDiv.textContent = '⏳ Analyzing...';
  analyzeBtn.disabled = true;
  
  // Analyze URL
  const result = await analyzeProfileUrl(profileUrl);

  async function analyzeCreator(url){

    const res = await fetch("/.netlify/functions/extract",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({
            url
        })

    });

    const json = await res.json();

    if(!json.success){

        alert("Analyze failed");

        return;

    }

    createCreatorCard(json.creator);

  }
  
  // Create new creator
  const newCreator = {
    id: allCreators.length + 1,
    name: result.name,
    platform: result.platform,
    profileUrl: profileUrl,
    followers: result.followers || null,
    category: 'General',
    score: {
      followers: result.followers ? Math.min(result.followers / 25, 10000) : null,
      popularity: result.followers ? Math.floor(result.followers * 0.02) : null,
      activity: result.followers ? Math.floor(result.followers * 0.01) : null,
      network: result.followers ? Math.floor(result.followers * 0.005) : null,
      total: null,
      confidence: result.followers ? 100 : 0,
      status: result.followers ? 'verified' : 'waiting'
    },
    profileImage: result.profileImage
  };
  
  // Calculate total score if followers available
  if (result.followers) {
    const scoreComponents = [
      newCreator.score.followers,
      newCreator.score.popularity,
      newCreator.score.activity,
      newCreator.score.network
    ];
    newCreator.score.total = Math.round(scoreComponents.reduce((a, b) => a + b, 0));
  }
  
  // Add to creators list
  allCreators.push(newCreator);
  
  // Show success status
  statusDiv.className = 'analyze-status show success';
  statusDiv.textContent = `✓ ${newCreator.name} added successfully!`;
  
  // Reset form
  document.getElementById('addCreatorForm').reset();
  analyzeBtn.disabled = false;
  
  // Clear status after 3 seconds
  setTimeout(() => {
    statusDiv.classList.remove('show');
  }, 3000);
  
  // Re-render leaderboard
  filterCreators(currentCategory);
  renderLeaderboard();
}

// ===========================
// FILTERING
// ===========================

function handleCategoryFilter(e) {
  const category = e.target.dataset.category;
  
  // Update active button
  document.querySelectorAll('.category-btn').forEach(btn => {
    btn.classList.remove('active');
  });
  e.target.classList.add('active');
  
  // Filter and render
  filterCreators(category);
  renderLeaderboard();
}

function filterCreators(category) {
  currentCategory = category;
  
  if (category === 'All') {
    filteredCreators = [...allCreators];
  } else {
    filteredCreators = allCreators.filter(creator => creator.category === category);
  }
  
  // Sort by total score descending
  filteredCreators.sort((a, b) => {
    const scoreA = a.score?.total || 0;
    const scoreB = b.score?.total || 0;
    return scoreB - scoreA;
  });
}

// ===========================
// RENDERING
// ===========================

function renderLeaderboard() {
  const leaderboard = document.getElementById('leaderboard');
  
  if (filteredCreators.length === 0) {
    showEmptyState();
    return;
  }
  
  leaderboard.innerHTML = filteredCreators.map((creator, index) => {
    return createCreatorCard(creator, index + 1);
  }).join('');
  
  // Add event listeners to action buttons
  setupCardEventListeners();
}

function createCreatorCard(creator, rank) {
  const score = creator.score;
  const isVerified = score.status === 'verified';
  const confidenceIcon = getConfidenceIcon(score.confidence);
  const statusClass = isVerified ? 'status-verified' : 'status-waiting';
  const statusText = isVerified ? '✓ Verified' : '⚠ Waiting Analyze';
  
  const scoreDisplay = score.total !== null ? score.total : '❓';
  const scoreConfidenceDisplay = score.confidence > 0 ? `${confidenceIcon}` : '❓';
  const followersDisplay = creator.followers !== null ? creator.followers.toLocaleString() : '❓';
  
  return `
    <div class="creator-card">
      <div class="creator-rank">${getRankEmoji(rank)}${rank}</div>
      <div class="creator-name">${creator.name}</div>
      <div class="creator-category">${creator.category}</div>
      <div class="creator-platform">${creator.platform}</div>
      
      ${creator.profileImage ? `<img src="${creator.profileImage}" alt="${creator.name}" style="width: 60px; height: 60px; border-radius: 50%; margin: 0.5rem 0; object-fit: cover;">` : ''}
      
      <div class="creator-info">
        <div class="creator-info-item">
          <span class="creator-info-label">👥 Followers</span>
          <span>${followersDisplay}</span>
        </div>
        <div class="creator-info-item">
          <span class="creator-info-label">⭐ Score</span>
          <span>${scoreDisplay}</span>
        </div>
      </div>
      
      <div class="creator-score">
        ${scoreDisplay}
        <span class="score-confidence">${scoreConfidenceDisplay}</span>
      </div>
      
      <div class="creator-status ${statusClass}">
        ${statusText}
      </div>
      
      <div class="creator-actions">
        <a href="${creator.profileUrl}" target="_blank" rel="noopener noreferrer" class="action-btn">
          🔗 View Profile
        </a>
        <button class="action-btn info" data-creator-id="${creator.id}" onclick="showScoreModal(${creator.id})">
          ⓘ
        </button>
      </div>
    </div>
  `;
}

function setupCardEventListeners() {
  // Event listeners are already set up in the HTML with onclick attributes
}

// ===========================
// MODAL HANDLING
// ===========================

function showScoreModal(creatorId) {
  const creator = allCreators.find(c => c.id === creatorId);
  if (!creator) return;
  
  const score = creator.score;
  const isVerified = score.status === 'verified';
  
  let scoreBreakdown = '';
  
  if (isVerified && score.total !== null) {
    scoreBreakdown = `
      <div class="score-item">
        <span class="score-item-label">👥 Followers</span>
        <span class="score-item-value">${Math.round(score.followers)}</span>
      </div>
      <div class="score-item">
        <span class="score-item-label">⭐ Popularity</span>
        <span class="score-item-value">${Math.round(score.popularity)}</span>
      </div>
      <div class="score-item">
        <span class="score-item-label">🔥 Activity</span>
        <span class="score-item-value">${Math.round(score.activity)}</span>
      </div>
      <div class="score-item">
        <span class="score-item-label">🌐 Network</span>
        <span class="score-item-value">${Math.round(score.network)}</span>
      </div>
      <div class="score-total">
        <div class="score-total-label">Total Score</div>
        <div class="score-total-value">${score.total}</div>
      </div>
      <div class="score-item">
        <span class="score-item-label">Confidence</span>
        <span class="score-item-value">${getConfidenceIcon(score.confidence)} ${score.confidence}%</span>
      </div>
    `;
  } else {
    scoreBreakdown = `
      <div class="score-item">
        <span class="score-item-label">👥 Followers</span>
        <span class="score-item-value">❓</span>
      </div>
      <div class="score-item">
        <span class="score-item-label">⭐ Popularity</span>
        <span class="score-item-value">❓</span>
      </div>
      <div class="score-item">
        <span class="score-item-label">🔥 Activity</span>
        <span class="score-item-value">❓</span>
      </div>
      <div class="score-item">
        <span class="score-item-label">🌐 Network</span>
        <span class="score-item-value">❓</span>
      </div>
      <div class="score-item">
        <span class="score-item-label">Status</span>
        <span class="score-item-value">⚠ Waiting Analyze</span>
      </div>
    `;
  }
  
  document.getElementById('modalBody').innerHTML = scoreBreakdown;
  document.getElementById('scoreModal').classList.add('show');
}

// ===========================
// UTILITY FUNCTIONS
// ===========================

function getRankEmoji(rank) {
  if (rank === 1) return '🥇';
  if (rank === 2) return '🥈';
  if (rank === 3) return '🥉';
  return '';
}

function getConfidenceIcon(confidence) {
  if (confidence >= 80) return '🟢';
  if (confidence >= 50) return '🟡';
  return '🔴';
}

function showEmptyState() {
  const leaderboard = document.getElementById('leaderboard');
  leaderboard.innerHTML = `
    <div class="empty-state" style="grid-column: 1 / -1;">
      <div class="empty-state-icon">🎯</div>
      <p>No creators found. Add one to get started!</p>
    </div>
  `;
}
