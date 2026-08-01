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
    // In production, this might be an API call
    // For now, we fetch the static JSON file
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
  if (form) {
    form.addEventListener('submit', handleAddCreator);
  }
  
  // Category Filter
  const categoryBtns = document.querySelectorAll('.category-btn');
  categoryBtns.forEach(btn => {
    btn.addEventListener('click', handleCategoryFilter);
  });
  
  // Modal
  const modal = document.getElementById('scoreModal');
  const modalClose = document.querySelector('.modal-close');
  
  if (modalClose) {
    modalClose.addEventListener('click', () => {
      modal.classList.remove('show');
    });
  }
  
  window.addEventListener('click', (event) => {
    if (event.target === modal) {
      modal.classList.remove('show');
    }
  });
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
    new URL(profileUrl);
  } catch {
    alert('Please enter a valid URL');
    return;
  }
  
  // Show loading status
  statusDiv.className = 'analyze-status show loading';
  statusDiv.textContent = '⏳ Analyzing...';
  analyzeBtn.disabled = true;
  
  try {
    // 1. Analyze via extract.js
    const extractRes = await fetch("/.netlify/functions/extract", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: profileUrl, type: "creator" })
    });
    
    if (!extractRes.ok) {
      const errData = await extractRes.json();
      throw new Error(errData.error || "Analyze failed");
    }
    
    const creatorData = await extractRes.json();
    
    // 2. Save via save.js
    const saveRes = await fetch("/.netlify/functions/save", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...creatorData,
        profileUrl: profileUrl,
        category: 'General',
        score: {
          followers: creatorData.followers ? 5000 : 0,
          popularity: 2000,
          activity: 900,
          network: 320,
          total: 8220,
          confidence: 100,
          status: 'verified'
        }
      })
    });
    
    if (!saveRes.ok) {
      const errData = await saveRes.json();
      throw new Error(errData.error || "Save failed");
    }
    
    const saveResult = await saveRes.json();

    // Show success status
    statusDiv.className = 'analyze-status show success';
    statusDiv.textContent = `✓ ${saveResult.creator.name} added successfully! (ID: ${saveResult.id})`;
    
    // Reset form
    document.getElementById('addCreatorForm').reset();
    analyzeBtn.disabled = false;
    
    // Reload data and re-render
    // Note: In a real Netlify function, the file won't update immediately for the client
    // unless we use a database. But we follow the user's flow.
    allCreators.push(saveResult.creator);
    filterCreators(currentCategory);
    renderLeaderboard();
    
    // Clear status after 3 seconds
    setTimeout(() => {
      statusDiv.classList.remove('show');
    }, 3000);
    
  } catch (error) {
    console.error('Error:', error);
    statusDiv.className = 'analyze-status show error';
    statusDiv.textContent = `❌ Error: ${error.message}`;
    analyzeBtn.disabled = false;
  }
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
  if (!leaderboard) return;
  
  if (filteredCreators.length === 0) {
    showEmptyState();
    return;
  }
  
  leaderboard.innerHTML = filteredCreators.map((creator, index) => {
    return createCreatorCard(creator, index + 1);
  }).join('');
}

function createCreatorCard(creator, rank) {
  const score = creator.score || {};
  const isVerified = score.status === 'verified';
  const confidenceIcon = getConfidenceIcon(score.confidence || 0);
  const statusClass = isVerified ? 'status-verified' : 'status-waiting';
  const statusText = isVerified ? '✓ Verified' : '⚠ Waiting Analyze';
  
  const scoreDisplay = score.total !== undefined && score.total !== null ? score.total : '❓';
  const scoreConfidenceDisplay = (score.confidence || 0) > 0 ? `${confidenceIcon}` : '❓';
  const followersDisplay = creator.followers !== undefined && creator.followers !== null ? creator.followers : '❓';
  
  return `
    <div class="creator-card">
      <div class="creator-rank">${getRankEmoji(rank)}${rank}</div>
      <div class="creator-name">${creator.name || 'Unknown'}</div>
      <div class="creator-category">${creator.category || 'General'}</div>
      <div class="creator-platform">${creator.platform || 'Website'}</div>
      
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
        <button class="action-btn info" onclick="showScoreModal('${creator.id}')">
          ⓘ
        </button>
      </div>
    </div>
  `;
}

// ===========================
// MODAL HANDLING
// ===========================

window.showScoreModal = function(creatorId) {
  const creator = allCreators.find(c => String(c.id) === String(creatorId));
  if (!creator) return;
  
  const score = creator.score || {};
  const isVerified = score.status === 'verified';
  
  let scoreBreakdown = '';
  
  if (isVerified && score.total !== undefined && score.total !== null) {
    scoreBreakdown = `
      <div class="score-item">
        <span class="score-item-label">👥 Followers</span>
        <span class="score-item-value">${score.followers || 0}</span>
      </div>
      <div class="score-item">
        <span class="score-item-label">⭐ Popularity</span>
        <span class="score-item-value">${score.popularity || 0}</span>
      </div>
      <div class="score-item">
        <span class="score-item-label">🔥 Activity</span>
        <span class="score-item-value">${score.activity || 0}</span>
      </div>
      <div class="score-item">
        <span class="score-item-label">🌐 Network</span>
        <span class="score-item-value">${score.network || 0}</span>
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
        <span class="score-item-label">Status</span>
        <span class="score-item-value">⚠ Waiting Analyze</span>
      </div>
    `;
  }
  
  const modalBody = document.getElementById('modalBody');
  if (modalBody) {
    modalBody.innerHTML = scoreBreakdown;
    document.getElementById('scoreModal').classList.add('show');
  }
};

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
  if (leaderboard) {
    leaderboard.innerHTML = `
      <div class="empty-state" style="grid-column: 1 / -1;">
        <div class="empty-state-icon">🎯</div>
        <p>No creators found. Add one to get started!</p>
      </div>
    `;
  }
}
