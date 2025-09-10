/* app.js
 * Handles login/signup, board creation, tile management and persistence using localStorage.
 */

// DOM elements
const authSection = document.getElementById('auth-section');
const loginForm = document.getElementById('login-form');
const signupForm = document.getElementById('signup-form');
const authError = document.getElementById('auth-error');
const homeSection = document.getElementById('home-section');
const boardSection = document.getElementById('board-section');
const boardsContainer = document.getElementById('boards-container');
const createBoardBtn = document.getElementById('create-board-btn');
const dailyInspirationEl = document.getElementById('daily-inspiration');
const boardTitleEl = document.getElementById('board-title');
const tilesContainer = document.getElementById('tiles-container');
const winsSection = document.getElementById('wins-section');
const winsContainer = document.getElementById('wins-container');
const addTileBtn = document.getElementById('add-tile-btn');

// Modal elements
const modalOverlay = document.getElementById('modal-overlay');
const tileModal = document.getElementById('tile-modal');
const tileTextInput = document.getElementById('tile-text');
const tileImageInput = document.getElementById('tile-image');
const tileSizeSelect = document.getElementById('tile-size');
const saveTileBtn = document.getElementById('save-tile-btn');
const closeModalBtn = document.getElementById('close-modal-btn');

// Navigation buttons
const logoutBtn = document.getElementById('logout-btn');
const logoutBtnBoard = document.getElementById('logout-btn-board');
const backHomeBtn = document.getElementById('back-home-btn');

// Switch forms
const showSignupLink = document.getElementById('show-signup');
const showLoginLink = document.getElementById('show-login');

// Current state
let currentBoardId = null;

// Utility functions to manage localStorage
function loadUsers() {
  return JSON.parse(localStorage.getItem('vb_users')) || [];
}

function saveUsers(users) {
  localStorage.setItem('vb_users', JSON.stringify(users));
}

function setCurrentUser(username) {
  localStorage.setItem('vb_current_user', username);
}

function getCurrentUserName() {
  return localStorage.getItem('vb_current_user');
}

function getCurrentUser() {
  const username = getCurrentUserName();
  if (!username) return null;
  const users = loadUsers();
  return users.find(u => u.username === username);
}

function updateCurrentUser(updatedUser) {
  const users = loadUsers();
  const idx = users.findIndex(u => u.username === updatedUser.username);
  if (idx !== -1) {
    users[idx] = updatedUser;
    saveUsers(users);
  }
}

function generateId() {
  return 'id-' + Math.random().toString(36).substr(2, 9);
}

// Authentication handling
function handleLogin() {
  const username = document.getElementById('login-username').value.trim();
  const password = document.getElementById('login-password').value;
  authError.textContent = '';
  if (!username || !password) {
    authError.textContent = 'Please enter username and password.';
    return;
  }
  const users = loadUsers();
  const user = users.find(u => u.username === username && u.password === password);
  if (user) {
    setCurrentUser(username);
    showHome();
  } else {
    authError.textContent = 'Invalid credentials.';
  }
}

function handleSignup() {
  const username = document.getElementById('signup-username').value.trim();
  const password = document.getElementById('signup-password').value;
  authError.textContent = '';
  if (!username || !password) {
    authError.textContent = 'Please enter username and password.';
    return;
  }
  let users = loadUsers();
  if (users.some(u => u.username === username)) {
    authError.textContent = 'Username already exists.';
    return;
  }
  const newUser = {
    username,
    password,
    boards: []
  };
  users.push(newUser);
  saveUsers(users);
  setCurrentUser(username);
  showHome();
}

function showHome() {
  authSection.classList.add('hidden');
  boardSection.classList.add('hidden');
  homeSection.classList.remove('hidden');
  loadBoards();
  renderDailyInspiration();
}

function logout() {
  localStorage.removeItem('vb_current_user');
  currentBoardId = null;
  // Clear inputs
  document.getElementById('login-username').value = '';
  document.getElementById('login-password').value = '';
  document.getElementById('signup-username').value = '';
  document.getElementById('signup-password').value = '';
  authError.textContent = '';
  // Show auth section
  authSection.classList.remove('hidden');
  homeSection.classList.add('hidden');
  boardSection.classList.add('hidden');
}

// Board management
function loadBoards() {
  const user = getCurrentUser();
  boardsContainer.innerHTML = '';
  if (!user || !user.boards || user.boards.length === 0) {
    boardsContainer.innerHTML = '<p>No boards yet. Click "Create New Board" to start.</p>';
    return;
  }
  user.boards.forEach(board => {
    const card = document.createElement('div');
    card.className = 'board-card';
    card.style.borderColor = board.theme || '#40E0D0';
    card.textContent = board.name;
    card.addEventListener('click', () => openBoard(board.id));
    boardsContainer.appendChild(card);
  });
}

function createBoard() {
  const name = prompt('Enter board name:');
  if (!name) return;
  const user = getCurrentUser();
  const newBoard = {
    id: generateId(),
    name: name.trim(),
    theme: '#40E0D0',
    tiles: [],
    wins: []
  };
  user.boards.push(newBoard);
  updateCurrentUser(user);
  loadBoards();
}

function openBoard(boardId) {
  const user = getCurrentUser();
  const board = user.boards.find(b => b.id === boardId);
  if (!board) return;
  currentBoardId = boardId;
  boardTitleEl.textContent = board.name;
  // Show board section
  homeSection.classList.add('hidden');
  authSection.classList.add('hidden');
  boardSection.classList.remove('hidden');
  renderBoard(board);
}

function renderBoard(board) {
  // Render tiles
  tilesContainer.innerHTML = '';
  if (board.tiles.length === 0) {
    tilesContainer.innerHTML = '<p>No tiles yet. Click "Add Tile" to get started.</p>';
  } else {
    board.tiles.forEach((tile, index) => {
      const tileEl = createTileElement(tile, index);
      tilesContainer.appendChild(tileEl);
    });
  }
  // Render wins
  if (board.wins && board.wins.length > 0) {
    winsSection.classList.remove('hidden');
    winsContainer.innerHTML = '';
    board.wins.forEach((tile, index) => {
      const tileEl = createTileElement(tile, index, true);
      winsContainer.appendChild(tileEl);
    });
  } else {
    winsSection.classList.add('hidden');
  }
}

function createTileElement(tile, index, isWin = false) {
  const div = document.createElement('div');
  div.className = `tile ${tile.size || 'medium'}`;
  div.setAttribute('draggable', !isWin);
  div.dataset.index = index;
  // Image
  if (tile.image) {
    const img = document.createElement('img');
    img.src = tile.image;
    img.alt = 'Tile Image';
    div.appendChild(img);
  }
  // Text
  if (tile.text) {
    const p = document.createElement('p');
    p.textContent = tile.text;
    div.appendChild(p);
  }
  // Actions (only if not completed)
  if (!isWin) {
    const actions = document.createElement('div');
    actions.className = 'tile-actions';
    const completeBtn = document.createElement('button');
    completeBtn.className = 'complete-btn';
    completeBtn.textContent = 'Complete';
    completeBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      markTileComplete(index);
    });
    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'delete-btn';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      deleteTile(index);
    });
    actions.appendChild(completeBtn);
    actions.appendChild(deleteBtn);
    div.appendChild(actions);
  }
  // Drag events
  if (!isWin) {
    div.addEventListener('dragstart', handleDragStart);
    div.addEventListener('dragover', handleDragOver);
    div.addEventListener('drop', handleDrop);
    div.addEventListener('dragend', handleDragEnd);
  }
  return div;
}

function markTileComplete(index) {
  const user = getCurrentUser();
  const board = user.boards.find(b => b.id === currentBoardId);
  const tile = board.tiles.splice(index, 1)[0];
  board.wins.push(tile);
  updateCurrentUser(user);
  renderBoard(board);
}

function deleteTile(index) {
  if (!confirm('Are you sure you want to delete this tile?')) return;
  const user = getCurrentUser();
  const board = user.boards.find(b => b.id === currentBoardId);
  board.tiles.splice(index, 1);
  updateCurrentUser(user);
  renderBoard(board);
}

// Drag and Drop Handlers
let dragSrcIndex = null;

function handleDragStart(e) {
  dragSrcIndex = parseInt(this.dataset.index);
  this.classList.add('dragging');
}

function handleDragOver(e) {
  e.preventDefault();
}

function handleDrop(e) {
  e.preventDefault();
  const destIndex = parseInt(this.dataset.index);
  if (dragSrcIndex === null || dragSrcIndex === destIndex) return;
  const user = getCurrentUser();
  const board = user.boards.find(b => b.id === currentBoardId);
  const moved = board.tiles.splice(dragSrcIndex, 1)[0];
  board.tiles.splice(destIndex, 0, moved);
  updateCurrentUser(user);
  renderBoard(board);
}

function handleDragEnd(e) {
  this.classList.remove('dragging');
  dragSrcIndex = null;
}

// Tile modal management
function openModal() {
  tileTextInput.value = '';
  tileImageInput.value = '';
  tileSizeSelect.value = 'medium';
  modalOverlay.classList.remove('hidden');
}

function closeModal() {
  modalOverlay.classList.add('hidden');
}

function saveTile() {
  const text = tileTextInput.value.trim();
  const size = tileSizeSelect.value;
  const file = tileImageInput.files[0];
  const user = getCurrentUser();
  const board = user.boards.find(b => b.id === currentBoardId);
  const saveTileToBoard = (imageData) => {
    const newTile = {
      id: generateId(),
      text,
      image: imageData,
      size,
    };
    board.tiles.push(newTile);
    updateCurrentUser(user);
    renderBoard(board);
    closeModal();
  };
  if (file) {
    const reader = new FileReader();
    reader.onload = (e) => {
      saveTileToBoard(e.target.result);
    };
    reader.readAsDataURL(file);
  } else {
    // If no image selected, use placeholder asset
    fetch('assets/placeholder-tile.png')
      .then(response => response.blob())
      .then(blob => {
        const placeholderReader = new FileReader();
        placeholderReader.onload = (e) => {
          saveTileToBoard(e.target.result);
        };
        placeholderReader.readAsDataURL(blob);
      })
      .catch(() => {
        saveTileToBoard(null);
      });
  }
}

// Daily inspiration
function renderDailyInspiration() {
  const user = getCurrentUser();
  dailyInspirationEl.innerHTML = '';
  let allTiles = [];
  if (user && user.boards) {
    user.boards.forEach(b => {
      if (b.tiles && b.tiles.length > 0) {
        allTiles = allTiles.concat(b.tiles);
      }
    });
  }
  if (allTiles.length === 0) {
    dailyInspirationEl.innerHTML = '<p>Welcome! Start by creating a board and adding a tile to see your daily affirmation here.</p>';
    return;
  }
  const randomTile = allTiles[Math.floor(Math.random() * allTiles.length)];
  const tileEl = createTileElement(randomTile, 0, true);
  dailyInspirationEl.appendChild(tileEl);
}

// Event listeners
document.getElementById('login-btn').addEventListener('click', handleLogin);
document.getElementById('signup-btn').addEventListener('click', handleSignup);
logoutBtn.addEventListener('click', logout);
logoutBtnBoard.addEventListener('click', logout);
backHomeBtn.addEventListener('click', showHome);
createBoardBtn.addEventListener('click', createBoard);
addTileBtn.addEventListener('click', openModal);
saveTileBtn.addEventListener('click', saveTile);
closeModalBtn.addEventListener('click', closeModal);
showSignupLink.addEventListener('click', () => {
  loginForm.classList.add('hidden');
  signupForm.classList.remove('hidden');
  authError.textContent = '';
});
showLoginLink.addEventListener('click', () => {
  signupForm.classList.add('hidden');
  loginForm.classList.remove('hidden');
  authError.textContent = '';
});

// On page load
window.addEventListener('DOMContentLoaded', () => {
  const username = getCurrentUserName();
  if (username) {
    showHome();
  } else {
    // Show login by default
    authSection.classList.remove('hidden');
  }
});